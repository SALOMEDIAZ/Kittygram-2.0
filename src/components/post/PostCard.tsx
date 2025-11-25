import type { Post } from "../../types/Post";
import type { Comment } from "../../types/Comment";
import { useState, useEffect } from "react";
import PostEngagement from "./PostEngagement.tsx";
import CommentInput from "../common/CommentInput.tsx";
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { likePost, updateComments } from '../../features/post/Postslice';

const DEFAULT_AVATAR = "https://i.pinimg.com/736x/73/b1/96/73b1962e04f2f052f736f921e11da140.jpg";

type Props = { post: Post };

export default function PostCard({ post }: Props) {
  const [comments, setComments] = useState<Comment[]>((post.comments ?? []) as Comment[]);
  const [likes, setLikes] = useState<number>(post.likes ?? 0);
  const dispatch = useDispatch();
  const postIdKey = String(post.id);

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

  // resolve author tolerant (DB object or mock flat fields)
  const author =
    (post as any).user ??
    (post as any).author ??
    ((post as any).user_id || (post as any).user_name || (post as any).user_username
      ? {
          id: (post as any).user_id,
          username: (post as any).user_username,
          name: (post as any).user_name || (post as any).user_username,
          profile_picture: (post as any).user_profile_picture,
        }
      : null);

  const slugify = (s?: string) => (s ? String(s).toLowerCase().replace(/\s+/g, "-") : "");

  // decide profile link:
  // - prefer username -> internal /profile/:username (real user)
  // - else if name -> public /profile-public/:slug(name) (mocked user)
  // - else if id -> /profile/:id
  let profileLink = "#";
  if (author) {
    if ((author as any).username) profileLink = `/profile/${encodeURIComponent((author as any).username)}`;
    else if ((author as any).name) profileLink = `/profile-public/${encodeURIComponent(slugify((author as any).name))}`;
    else if ((author as any).id) profileLink = `/profile/${encodeURIComponent((author as any).id)}`;
  }

  // normalize avatar and post image to string | undefined (no null)
  const rawAvatar = (author as any)?.profile_picture;
  const avatarSrc: string | undefined = rawAvatar && String(rawAvatar).trim() !== "" ? String(rawAvatar) : DEFAULT_AVATAR;
  const imageSrc: string | undefined = post.image && String(post.image).trim() !== "" ? String(post.image) : undefined;

  const authorName = (author as any)?.name ?? (author as any)?.username ?? "Unknown";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-[#E5E5E5] p-4 w-[250px] text-left flex flex-col gap-4">
      {imageSrc ? (
        <img src={imageSrc} alt="Post image" className="w-full aspect-square object-cover rounded-lg" />
      ) : null}

      <div className="flex items-center gap-2">
        <Link to={profileLink} className="flex items-center gap-2">
          <img src={avatarSrc} alt={authorName} className="w-8 h-8 rounded-full object-cover" />
          <div>
            <span className="text-sm font-semibold text-[#907E72]">{authorName}</span>
            <p className="text-xs text-[#B0A89F]">2 hours ago</p>
          </div>
        </Link>
      </div>

      <p className="text-sm text-[#4B4B4B]">{post.content}</p>

      <PostEngagement post={postWithUpdatedData} onLike={handleLike} />

      <div className="border-t border-[#E5E5E5]" />

      <div className="flex flex-col gap-3">
        {comments.map((comment, idx) => (
          <div
            // composite key: postId + comment id (if any) + index
            key={`${postIdKey}-c-${String((comment as any).id ?? "")}-${idx}`}
            className="flex items-start gap-3"
          >
            <img
              src={comment.user?.profile_picture ?? DEFAULT_AVATAR}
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

      <CommentInput onAddComment={handleAddComment} />
    </div>
  );
}
