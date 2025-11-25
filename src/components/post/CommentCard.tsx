import { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import type { Post } from "../../types/Post";
import type { Comment } from "../../types/Comment";
import CommentInput from "../common/CommentInput";
import PostEngagement from "../post/PostEngagement.tsx";
import { useDispatch } from 'react-redux';
import { updateComments } from '../../features/post/Postslice';

type Props = {
  post: Post;
};

const DEFAULT_AVATAR = "https://i.pinimg.com/736x/73/b1/96/73b1962e04f2f052f736f921e11da140.jpg";

export default function CommentCard({ post }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [likes, setLikes] = useState(post.likes ?? 0);
  const dispatch = useDispatch();

  const usernameSlug = post.user?.name
    ? post.user.name.toLowerCase().replace(/\s+/g, "-")
    : "";

  const userProfilePic =
    "https://i.pinimg.com/736x/45/f1/a8/45f1a8c2cc7d65b2e9ab4f93ab60b16e.jpg";

  useEffect(() => {
    setComments(post.comments ?? []);
  }, [post.comments]);

  const handleAddComment = (text: string) => {
    if (!text.trim()) return;
    const newComment: Comment = {
      id: Date.now(),
      user: {
        name: "You",
        profile_picture: userProfilePic,
      },
      content: text,
    };
    const next = [...comments, newComment];
    setComments(next);
    dispatch(updateComments({ id: post.id, comments: next }));
  };

  const handleLike = () => setLikes((prev) => prev + 1);
  const postWithUpdatedData: Post = { ...post, comments, likes };

  const postIdKey = String(post.id);

  return (
    <div className="bg-white rounded-xl shadow-sm border p-5 w-[250px] flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Link to={`/profile/${usernameSlug}`}>
          <img
            src={post.user?.profile_picture ?? DEFAULT_AVATAR}
            alt={post.user?.name ?? ""}
            className="w-10 h-10 rounded-full object-cover"
          />
        </Link>
        <div>
          <Link to={`/profile/${usernameSlug}`} className="text-sm font-semibold text-[#907E72]">
            {post.user?.name ?? ""}
          </Link>
          <p className="text-xs text-[#B0A89F]">2 hours ago</p>
        </div>
      </div>

      <p className="text-sm text-[#4B4B4B]">{post.content}</p>

      <PostEngagement post={postWithUpdatedData} onLike={handleLike} />

      <div className="border-t border-[#E5E5E5]" />
      <div className="flex flex-col gap-3">
        {comments.map((comment, i) => (
          <div key={`${postIdKey}-c-${String(comment.id ?? "")}-${i}`} className="flex items-start gap-3">
            <img
              src={comment.user?.profile_picture && String(comment.user.profile_picture).trim() !== "" ? comment.user.profile_picture : DEFAULT_AVATAR}
              alt={comment.user?.name ?? ""}
              className="w-8 h-8 rounded-full object-cover mt-1"
            />
            <div className="bg-[#F9F9F9] rounded-lg px-3 py-2 w-full">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-[#907E72]">
                  {comment.user.name}
                </span>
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
