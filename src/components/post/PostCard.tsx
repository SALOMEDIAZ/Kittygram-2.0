import type { Post } from "../../types/Post";
import type { Comment } from "../../types/Comment";
import { useState, useEffect } from "react";
import PostEngagement from "./PostEngagement.tsx";
import CommentInput from "../common/CommentInput.tsx";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { likePost, updateComments } from "../../features/post/Postslice";

const DEFAULT_AVATAR = "https://i.pinimg.com/736x/73/b1/96/73b1962e04f2f052f736f921e11da140.jpg";

type Props = { post: Post };

export default function PostCard({ post }: Props) {
  const [comments, setComments] = useState<Comment[]>((post.comments ?? []) as Comment[]);
  const [likes, setLikes] = useState<number>(post.likes ?? 0);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    setComments((post.comments ?? []) as Comment[]);
  }, [post.comments]);

  const handleAddComment = (text: string) => {
    const newComment: Comment = {
      id: Date.now(),
      user: {
        name: "You",
        profile_picture: (post as any)?.user?.profile_picture ?? DEFAULT_AVATAR,
      },
      content: text,
      likes: 0,
      liked: false,
    };
    const next = [...comments, newComment];
    setComments(next);
    dispatch(updateComments({ id: post.id as any, comments: next }));
  };

  const handleLike = () => {
    setLikes((prev) => prev + 1);
    dispatch(likePost(post.id as any));
  };

  const postWithUpdatedData = { ...post, comments, likes };

  // Resolve author: prefer post.user, fallback to flattened fields
  const author = (post as any).user ?? {
    id: (post as any).user_id,
    name: (post as any).user_name ?? "Unknown",
    profile_picture: (post as any).user_profile_picture,
  };

  // Safe values
  const authorId = (author as any)?.id ?? (post as any).user_id;
  const authorUsername = (author as any)?.username;
  const authorName = (author as any)?.name ?? "Unknown";
  const authorAvatar = (author as any)?.profile_picture && String((author as any).profile_picture).trim()
    ? String((author as any).profile_picture)
    : DEFAULT_AVATAR;

  // Determine if this is a JSON user (no user_id UUID, has user.name from JSON)
  const isJsonUser = !authorId || (typeof authorId === 'string' && authorId.length < 20);

  // Link: prefer user_id (UUID) for Supabase users, fallback to name slug for JSON users
  let profileLink = "#";
  if (authorId && typeof authorId === 'string' && authorId.length > 20 && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(authorId)) {
    // UUID from Supabase
    profileLink = `/profile/${encodeURIComponent(String(authorId))}`;
  } else if (authorUsername) {
    // Username from Supabase
    profileLink = `/profile/${encodeURIComponent(authorUsername)}`;
  } else if (authorName && authorName !== "Unknown") {
    // JSON user - use profile-public route
    const slugify = (s?: string) => (s ? String(s).toLowerCase().replace(/\s+/g, "-") : "");
    profileLink = `/profile-public/${encodeURIComponent(slugify(authorName))}`;
  }

  // Safe image
  const hasImage = post.image && String(post.image).trim() !== "";

  // Handle post click - navigate to profile
  const handlePostClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on interactive elements
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input') || target.closest('textarea') || target.closest('a')) {
      return;
    }
    if (profileLink !== "#") {
      navigate(profileLink);
    }
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-[#E5E5E5] p-4 w-[250px] text-left flex flex-col gap-4 cursor-pointer hover:shadow-md transition-shadow"
      onClick={handlePostClick}
    >
      {hasImage && (
        <img src={String(post.image)} alt="Post" className="w-full aspect-square object-cover rounded-lg" />
      )}

      <div className="flex items-center gap-2">
        <Link 
          to={profileLink} 
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          onClick={(e) => e.stopPropagation()} // Prevent double navigation
        >
          <img 
            src={authorAvatar} 
            alt={authorName} 
            className="w-8 h-8 rounded-full object-cover border-2 border-[#FF6B81]"
          />
          <div>
            <span className="text-sm font-semibold text-[#907E72]">{authorName}</span>
            <p className="text-xs text-[#B0A89F]">2 hours ago</p>
          </div>
        </Link>
      </div>

      <p className="text-sm text-[#4B4B4B]">{post.content}</p>

      <div onClick={(e) => e.stopPropagation()}>
        <PostEngagement post={postWithUpdatedData} onLike={handleLike} />
      </div>

      <div className="border-t border-[#E5E5E5]" />

      <div className="flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        {comments.map((comment, idx) => (
          <div key={`${String(post.id)}-c-${idx}`} className="flex items-start gap-3">
            <img
              src={comment.user?.profile_picture && String(comment.user.profile_picture).trim() ? String(comment.user.profile_picture) : DEFAULT_AVATAR}
              alt={comment.user?.name ?? ""}
              className="w-8 h-8 rounded-full object-cover mt-1"
            />
            <div className="bg-[#F9F9F9] rounded-lg px-3 py-2 w-full">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-[#907E72]">{comment.user?.name ?? "User"}</span>
                <span className="text-xs text-[#B0A89F]">Just now</span>
              </div>
              <p className="text-sm text-[#4B4B4B] mt-1">{comment.content}</p>
            </div>
          </div>
        ))}
      </div>

      <div onClick={(e) => e.stopPropagation()}>
        <CommentInput onAddComment={handleAddComment} />
      </div>
    </div>
  );
}