import CreatePostButton from "../../components/CreatePostButton";
import FeedBanner from "../../components/FeedBanner";
import UserGreeting from "../../components/user/UserGreeting";
import CommentCard from "../../components/post/CommentCard";
import PostCard from "../../components/post/PostCard";

import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import type { Post } from "../../types/Post";

export default function Feed() {
  const posts = useSelector((state: RootState) => state.posts ?? []);
  const randomUser = posts.length > 0 ? posts[0].user : { name: "Guest", profile_picture: "" };


  console.log("[debug] feed posts sample:", posts.slice(0, 5));

  return (
    <div id="feed-page" className="flex flex-col items-center text-center">
      <FeedBanner user={randomUser} />
      <UserGreeting user={randomUser} />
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
                .sort((a, b) => (b.likes || 0) - (a.likes || 0))
                .slice(0, 5)
                .map((post: Post) => (
                  <CommentCard key={`comment-${post.id}`} post={post} />
                ))
              }
            </div>
          </div>        <div className="flex w-full flex-col mt-8">
          <div className="border-t border-[#E5E5E5] my-4" />
          <h3 className="font-sf text-sm font-normal text-[#907E72] text-left mb-4">
            Newest adventures
          </h3>
          <div className="overflow-x-auto w-full scroll-pink">
            <div className="flex gap-4 px-2 py-2 w-max">
              {[...posts]
                .sort((a, b) => b.id - a.id)
                .map((post: Post) => (
                  <PostCard key={`post-${post.id}`} post={post} />
                ))
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
