import { useDispatch, useSelector } from "react-redux";
import { addPost } from "../features/post/Postslice";
import type { RootState } from "../store/store";
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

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

  const handleCreatePost = async () => {
    try {
      // Get authenticated user
      const { data: authRes } = await supabase.auth.getUser();
      const userId = authRes?.user?.id;

      if (!userId) {
        alert("Debes estar logueado para crear un post");
        return;
      }

      if (!text.trim()) {
        alert("El contenido del post no puede estar vacío");
        return;
      }

      // Get user data from Supabase if not in Redux
      let userData = user;
      if (!userData || !userData.name) {
        const { data: userInfo } = await supabase
          .from("User-new")
          .select("id, name, username, profile_picture")
          .eq("id", userId)
          .maybeSingle();
        
        if (userInfo) {
          userData = {
            id: userInfo.id,
            name: userInfo.name,
            username: userInfo.username,
            profile_picture: userInfo.profile_picture,
          };
        }
      }

      // Create post in Supabase (without likes - that column doesn't exist)
      const { data, error } = await supabase
        .from("Post-new")
        .insert({
          user_id: userId,
          content: text.trim(),
          image: imageUrl || null,
          // Note: likes column doesn't exist in Supabase, it's handled in Redux
          // created_at is handled automatically by Supabase
        })
        .select()
        .single();

      if (error) {
        console.error("Error creating post:", error);
        alert(`Error al crear el post: ${error.message || "Error desconocido"}`);
        return;
      }

      // Also dispatch to Redux for instant feedback
      dispatch(
        addPost({
          id: data.id,
          user_id: userId,
          user: { 
            id: userData?.id || userId,
            name: userData?.name ?? "You", 
            username: userData?.username,
            profile_picture: userData?.profile_picture 
          },
          content: text.trim(),
          image: imageUrl || null,
          likes: 0, // Likes are stored in Redux, not Supabase
          comments: [],
          created_at: data.created_at || new Date().toISOString(),
        })
      );

      setText("");
      setImageUrl("");
      setPreview("");
      navigate("/feed");
    } catch (err) {
      console.error("Unexpected error creating post:", err);
      alert("Error inesperado al crear el post. Por favor intenta de nuevo.");
    }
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
          onClick={handleCreatePost}
          disabled={!text.trim()}
          className="w-full bg-[#FF6B81] text-white py-2 rounded-md hover:bg-[#e85c72] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Share the cuteness! 🐾
        </button>
      </div>
    </div>
  );
}
