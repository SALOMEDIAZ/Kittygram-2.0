import { useState } from "react";

type Props = {
  onAddComment: (text: string) => void;
};

export default function CommentInput({ onAddComment }: Props) {
  const [text, setText] = useState("");

  const handlePost = () => {
    const t = text.trim();
    if (!t) return;
    onAddComment(t);
    setText("");
  };

  return (
    <div className="flex items-center gap-1 mt-1 w-full">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        type="text"
        placeholder="Add a comment..."
        className="w-full px-2 py-1 text-xs text-[#907E72] bg-[#F5F5F5] border border-[#E0E0E0] rounded-md focus:outline-none focus:ring-1 focus:ring-[#B8F2C8]"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handlePost();
          }
        }}
      />
      <button
        onClick={handlePost}
        className="px-2 py-1 text-xs font-medium text-white bg-[#FF6B81] rounded-md hover:bg-[#e85c72] transition-colors"
        type="button"
      >
        Post!
      </button>
    </div>
  );
}
