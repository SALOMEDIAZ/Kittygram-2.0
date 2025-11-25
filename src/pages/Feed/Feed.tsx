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
  const posts = useSelector((state: RootState) => state.posts ?? []);
  // headerUser: prefer authenticated user (from localStorage or Supabase), fallback to first post or Guest
  const [headerUser, setHeaderUser] = useState<{ name: string; profile_picture?: string }>({
    name: "Guest",
    profile_picture: "",
  });

  useEffect(() => {
    const loadHeader = async () => {
      try {
        const stored = localStorage.getItem("currentUser");
        if (stored) {
          const u = JSON.parse(stored);
          setHeaderUser({ name: u.name ?? "Guest", profile_picture: (u.profile_picture && String(u.profile_picture).trim()) ? u.profile_picture : undefined });
          return;
        }
        const { data } = await supabase.auth.getUser();
        const authId = data?.user?.id ?? null;
        if (authId) {
          const res = await supabase.from("User-new").select("name, profile_picture").eq("id", authId).maybeSingle();
          const dbUser = res.data;
          if (dbUser) {
            setHeaderUser({ name: dbUser.name ?? "Guest", profile_picture: dbUser.profile_picture ?? "" });
            return;
          }
        }
        // fallback to first post user
        if (posts.length > 0) {
          setHeaderUser({ name: posts[0].user?.name ?? "Guest", profile_picture: posts[0].user?.profile_picture ?? "" });
        }
      } catch {
        // keep Guest
      }
    };
    loadHeader();
  }, [posts]);

  console.log("[debug] feed posts sample:", posts.slice(0, 5));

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
            {[...posts]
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
              {[...posts]
                .sort((a, b) => {
                  const aId = Number(a.id) || 0;
                  const bId = Number(b.id) || 0;
                  return bId - aId;
                })
                .map((post: Post, idx) => (
                  <PostCard
                    key={`${String(post.id)}-${((post as any).user?.id ?? (post as any).user?.name ?? post.user_id ?? idx)}`}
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
