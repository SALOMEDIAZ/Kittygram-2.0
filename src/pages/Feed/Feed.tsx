import CreatePostButton from "../../components/CreatePostButton";
import FeedBanner from "../../components/FeedBanner";
import UserGreeting from "../../components/user/UserGreeting";
import CommentCard from "../../components/post/CommentCard";
import PostCard from "../../components/post/PostCard";

import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import type { Post } from "../../types/Post";
import { useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";

export default function Feed() {
  const reduxPosts = useSelector((state: RootState) => state.posts ?? []);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  // headerUser: prefer authenticated user (from localStorage or Supabase), fallback to first post or Guest
  const [headerUser, setHeaderUser] = useState<{ 
    name: string; 
    profile_picture?: string;
    id?: string;
    username?: string;
  }>({
    name: "Guest",
    profile_picture: "",
  });

  useEffect(() => {
    const loadHeader = async () => {
      try {
        const stored = localStorage.getItem("currentUser");
        if (stored) {
          const u = JSON.parse(stored);
          setHeaderUser({ 
            name: u.name ?? "Guest", 
            profile_picture: (u.profile_picture && String(u.profile_picture).trim()) ? u.profile_picture : undefined,
            id: u.id,
            username: u.username,
          });
          return;
        }
        const { data } = await supabase.auth.getUser();
        const authId = data?.user?.id ?? null;
        if (authId) {
          const res = await supabase.from("User-new").select("id, name, username, profile_picture").eq("id", authId).maybeSingle();
          const dbUser = res.data;
          if (dbUser) {
            setHeaderUser({ 
              name: dbUser.name ?? "Guest", 
              profile_picture: dbUser.profile_picture ?? "",
              id: dbUser.id,
              username: dbUser.username,
            });
            return;
          }
        }
        // fallback to first post user
        if (reduxPosts.length > 0) {
          setHeaderUser({ 
            name: reduxPosts[0].user?.name ?? "Guest", 
            profile_picture: reduxPosts[0].user?.profile_picture ?? "",
            id: reduxPosts[0].user?.id,
            username: reduxPosts[0].user?.username,
          });
        }
      } catch {
        // keep Guest
      }
    };
    loadHeader();
  }, [reduxPosts]);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const allMergedPosts: Post[] = [];
        
        // 1) Load posts from Supabase
        const { data, error } = await supabase
          .from("Post-new")
          .select("id, user_id, content, image, created_at, comments")
          .order("created_at", { ascending: false })
          .limit(100);

        if (error) {
          console.error("Error loading posts from Supabase:", error);
        } else if (Array.isArray(data) && data.length > 0) {
          console.log("[Feed] Loaded posts from Supabase:", data.length);
          // Enrich posts with user data from Redux or fetch from Supabase
          const enrichedSupabasePosts = await Promise.all(
            data.map(async (post: any) => {
              const reduxPost = reduxPosts.find((p) => String(p.id) === String(post.id));
              
              // Try to get user data from Supabase if not in Redux
              let userData = reduxPost?.user;
              if (!userData && post.user_id) {
                try {
                  const { data: userInfo } = await supabase
                    .from("User-new")
                    .select("id, name, username, profile_picture")
                    .eq("id", post.user_id)
                    .maybeSingle();
                  if (userInfo) {
                    userData = {
                      id: userInfo.id,
                      name: userInfo.name,
                      username: userInfo.username,
                      profile_picture: userInfo.profile_picture,
                    };
                  }
                } catch (err) {
                  console.error("Error fetching user data:", err);
                }
              }
              
              return {
                ...post,
                likes: reduxPost?.likes ?? 0,
                user: userData || { id: post.user_id, name: "Unknown" },
              };
            })
          );
          allMergedPosts.push(...enrichedSupabasePosts);
        }

        // 2) Add Redux posts (from JSON) that aren't already in Supabase posts
        reduxPosts.forEach((reduxPost) => {
          const exists = allMergedPosts.some((p) => String(p.id) === String(reduxPost.id));
          if (!exists) {
            allMergedPosts.push(reduxPost);
          }
        });

        // Sort by created_at or id (newest first)
        allMergedPosts.sort((a, b) => {
          const aDate = a.created_at ? new Date(a.created_at).getTime() : (Number(a.id) || 0);
          const bDate = b.created_at ? new Date(b.created_at).getTime() : (Number(b.id) || 0);
          return bDate - aDate;
        });

        setAllPosts(allMergedPosts);
      } catch (err) {
        console.error("Error in loadPosts:", err);
        setAllPosts(reduxPosts);
      }
    };

    loadPosts();
  }, [reduxPosts]);

  console.log("[debug] feed posts sample:", allPosts.slice(0, 5));

  return (
    <div id="feed-page" className="flex flex-col items-center text-center">
      <FeedBanner user={headerUser} />
      <UserGreeting user={headerUser} />
      <h3 className="font-sf text-base font-normal text-[#907E72] mt-2">
        Here’s what your PetGram friends have been doing...
      </h3>
      <CreatePostButton />

      <div className="w-full px-4 mt-2">
        <h3 className="font-sf text-sm font-normal text-[#907E72] text-left mb-4">
          Trending pets today
        </h3>
        <div className="overflow-x-auto w-full scroll-pink">
          <div className="flex gap-4 px-2 py-2 w-max">
            {[...allPosts]
              .sort((a, b) => (Number(b.likes) || 0) - (Number(a.likes) || 0))
              .slice(0, 5)
              .map((post: Post, idx) => (
                <CommentCard key={`comment-${String(post.id)}-${idx}`} post={post} />
              ))}
          </div>
        </div>

        <div className="flex w-full flex-col mt-8">
          <div className="border-t border-[#E5E5E5] my-4" />
          <h3 className="font-sf text-sm font-normal text-[#907E72] text-left mb-4">
            Newest adventures
          </h3>
          <div className="overflow-x-auto w-full scroll-pink">
            <div className="flex gap-4 px-2 py-2 w-max">
              {[...allPosts]
                .sort((a, b) => {
                  const aId = Number(a.id) || 0;
                  const bId = Number(b.id) || 0;
                  return bId - aId;
                })
                .map((post: Post, idx) => (
                  <PostCard
                    key={`${String(post.id)}-${String(post.user_id)}-${idx}`}
                    post={post}
                  />
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
