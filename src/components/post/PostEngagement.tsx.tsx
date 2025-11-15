import { useState } from "react";
import type { Post } from "../../types/Post";

type Props = {
  post: Post;
  onLike?: () => void;
};

export default function PostEngagement({ post, onLike }: Props) {
  const [liked, setLiked] = useState(false);

  const handleClick = () => {
    if (liked) return;
    setLiked(true);
    onLike?.();
  };

  return (
    <div className="flex items-center justify-start gap-6 text-[#907E72]">
      <button
        onClick={handleClick}
        className="flex items-center gap-1 hover:text-[#FF6B81] transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          fill={liked ? "#FF6B81" : "none"}
          viewBox="0 0 24 24"
          stroke={liked ? "#FF6B81" : "#907E72"}
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.364 4.318 12.682a4.5 4.5 0 010-6.364z"
          />
        </svg>
        <span className="text-sm font-medium">{post.likes ?? 0}</span>
      </button>

      <div className="flex items-center gap-1">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="#907E72"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.77 9.77 0 01-4-.83L3 20l1.83-4.47A7.96 7.96 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        <span className="text-sm font-medium">{post.comments.length}</span>
      </div>
    </div>
  );
}
