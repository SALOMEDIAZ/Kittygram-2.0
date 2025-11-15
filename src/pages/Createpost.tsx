import { useDispatch, useSelector } from "react-redux";
import { addPost } from "../features/post/Postslice";
import { addUserPost } from "../features/user/Userslice";
import type { RootState } from "../store/store";
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function CreatePost() {
  const dispatch = useDispatch();
  const userState = useSelector((state: RootState) => state.user);
  const user = userState.currentUser;
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [preview, setPreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImageUrl(result);
        setPreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = () => {
    if (!user) return;
    const name = user.name || "Anonymous";
    const newPost = {
      id: Date.now(),
      user: {
        name: name,
        profile_picture: user.profile_picture || "https://images.dog.ceo/breeds/labradoodle/Cali.jpg",
      },
      content: text,
      image: imageUrl,
      likes: 0,
      comments: [],
    };

  // add to global feed
  dispatch(addPost(newPost));
  // also add to current user's profile posts
  dispatch(addUserPost(newPost));
  // Redirect to feed immediately
  setText("");
  setImageUrl("");
  setPreview("");
  navigate("/feed");
  };

  return (
    <div className="min-h-screen bg-[#FFF0F5] flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-lg">
        <h2 className="text-xl font-bold text-[#FF6B81] mb-4">What's {user?.name} up to today?</h2>
        <p className="text-sm text-[#907E72] mb-4">Share your furry friend's latest adventures!</p>
        
        <div className="mb-4">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            ref={fileInputRef}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-[#FF6B81] rounded-md p-4 text-[#907E72] hover:bg-[#FFF0F5] transition-colors"
          >
            Click to upload an image 📸
          </button>
          {preview && (
            <div className="mt-4">
              <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded-md"/>
            </div>
          )}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a caption that makes tails wag 🐶 or whiskers twitch 😺"
          className="w-full border border-[#E5E5E5] rounded-md p-3 mb-4 resize-none"
        />
        
        <button
          onClick={handleCreate}
          disabled={!text.trim()}
          className="w-full bg-[#FF6B81] text-white py-2 rounded-md hover:bg-[#e85c72] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Share the cuteness! 🐾
        </button>
      </div>
    </div>
  );
}
