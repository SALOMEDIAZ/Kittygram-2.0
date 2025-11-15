import type { Post } from "../../types/Post";
import type { Comment } from "../../types/Comment";
import { useState, useEffect } from "react";
import PostEngagement from "./PostEngagement.tsx";
import CommentInput from "../common/CommentInput.tsx";
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { likePost, updateComments } from '../../features/post/Postslice';

type Props = { post: Post };

export default function PostCard({ post }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [likes, setLikes] = useState(post.likes ?? 0);

  const usernameSlug = post.user?.name ? post.user.name.toLowerCase().replace(/\s+/g, "-") : "";

  useEffect(() => {
    setComments(post.comments || []);
  }, [post.comments]);

  const handleAddComment = (text: string) => {
    const newComment: Comment = {
      id: Date.now(),
      user: {
        name: "You",
        profile_picture: post.user.profile_picture,
      },
      content: text,
      likes: 0,
      liked: false,
    };
    const next = [...comments, newComment];
    setComments(next);
    // persist to redux store
    dispatch(updateComments({ id: post.id, comments: next }));
  };

  const dispatch = useDispatch();
  const handleLike = () => {
    setLikes((prev) => prev + 1);
    dispatch(likePost(post.id));
  };

  const postWithUpdatedData = { ...post, comments, likes };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-[#E5E5E5] p-4 w-[250px] text-left flex flex-col gap-4">
      <img
        src={post.image}
        alt="Post image"
        className="w-full aspect-square object-cover rounded-lg"
      />

      <div className="flex items-center gap-2">
        <Link to={`/profile/${usernameSlug}`} className="flex items-center gap-2">
          <img src={post.user?.profile_picture} alt={post.user?.name ?? ""} className="w-8 h-8 rounded-full object-cover" />
          <div>
            <span className="text-sm font-semibold text-[#907E72]">{post.user?.name ?? ""}</span>
            <p className="text-xs text-[#B0A89F]">2 hours ago</p>
          </div>
        </Link>
      </div>

      <p className="text-sm text-[#4B4B4B]">{post.content}</p>

      <PostEngagement post={postWithUpdatedData} onLike={handleLike} />

      <div className="border-t border-[#E5E5E5]" />

      <div className="flex flex-col gap-3">
        {comments.map((comment) => (
          <div key={comment.id} className="flex items-start gap-3">
            <img
              src={comment.user.profile_picture}
              alt={comment.user.name}
              className="w-8 h-8 rounded-full object-cover mt-1"
            />
            <div className="bg-[#F9F9F9] rounded-lg px-3 py-2 w-full">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-[#907E72]">{comment.user.name}</span>
                <span className="text-xs text-[#B0A89F]">Just now</span>
              </div>
              <p className="text-sm text-[#4B4B4B] mt-1">{comment.content}</p>
            </div>
          </div>
        ))}
      </div>

      <CommentInput onAddComment={handleAddComment} />
    </div>
  );
}
