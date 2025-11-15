import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useState, useRef, useEffect } from "react";
import type { RootState } from "../store/store";
import { updateProfile } from "../features/user/Userslice";
import CreatePostButton from "../components/CreatePostButton";
import PostCard from "../components/post/PostCard";

export default function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const userState = useSelector((state: RootState) => state.user);
  const user = userState.currentUser;
  const posts = useSelector((state: RootState) => state.posts ?? []);
  const dispatch = useDispatch();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [pic, setPic] = useState(user?.profile_picture ?? "");
  const [preview, setPreview] = useState<string | null>(user?.profile_picture ?? null);
  const slug = (s?: string) => (s ? s.toLowerCase().replace(/\s+/g, "-") : "");
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Actualizar estados locales cuando cambia el usuario
  useEffect(() => {
    if (user) {
      setName(user.name);
      setPic(user.profile_picture);
      setPreview(user.profile_picture);
    }
  }, [user]);

  // Verifica que el usuario exista y coincida con el username 
  if (!user || slug(user.name) !== username) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[#907E72]">Perfil no encontrado</p>
      </div>
    );
  }

  const handleSave = () => {
    const newPic = preview ?? pic;
    const updatedUser = {
      ...user,
      name,
      profile_picture: newPic
    };
    
    // Actualizar Redux primero
    dispatch(updateProfile({ name, profile_picture: newPic }));
    
    // Actualizar localStorage después de Redux
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));
    
    // Actualizar estado local
    setPic(newPic);
    setPreview(newPic);
    setEditing(false);
    
    // Forzar actualización de la URL si el nombre cambió
    const newSlug = slug(name);
    if (username !== newSlug) {
      navigate(`/profile/${newSlug}`, { replace: true });
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-[#FFF0F5] px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-shrink-0 text-center">
            <div className="relative">
              <img
                src={preview ?? user.profile_picture}
                alt={user.name}
                className="w-28 h-28 rounded-full mx-auto object-cover border-4 border-white shadow-md"
              />
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
              {editing ? (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-1 right-0 bg-white border rounded-full p-1 shadow-md"
                >
                  Edit
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            {!editing ? (
              <>
                <h2 className="text-2xl font-bold text-[#4B4B4B]">{user.name}</h2>
                <p className="text-sm text-[#B0A89F]">@{slug(user.name)}</p>
                <div className="mt-4 flex flex-col sm:flex-row items-center gap-3 justify-center md:justify-start">
                  <button
                    onClick={() => setEditing(true)}
                    className="bg-[#FF6B81] text-white px-4 py-2 rounded-md hover:bg-[#e85c72]"
                  >
                    Edit Profile
                  </button>
                  <CreatePostButton />
                </div>
              </>
            ) : (
              <div className="mt-2 text-left">
                <label className="block text-sm mb-1">Name</label>
                <input className="w-full mb-2 p-2 border rounded" value={name} onChange={(e) => setName(e.target.value)} />
                <div className="flex gap-2 mt-4">
                  <button onClick={handleSave} className="px-4 py-2 bg-green-500 text-white rounded-md">Save</button>
                  <button onClick={() => setEditing(false)} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-semibold text-[#4B4B4B] mb-4">Your posts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts
              .filter((p) => slug(p.user?.name) === slug(user.name))
              .map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
          </div>
        </div>
      </div>
    </div>
  );

}
