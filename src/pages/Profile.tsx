import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useState, useRef, useEffect } from "react";
import type { RootState } from "../store/store";
import { updateProfile } from "../features/user/Userslice";
import CreatePostButton from "../components/CreatePostButton";
import PostCard from "../components/post/PostCard";
import { supabase } from "../supabaseClient";

type UserProfile = {
  id: string;
  name: string;
  username?: string;
  email?: string;
  profile_picture?: string;
};

export default function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const posts = useSelector((state: RootState) => state.posts ?? []);
  const dispatch = useDispatch();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [userName, setUserName] = useState(""); // Nuevo estado para username
  const [pic, setPic] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  // posts that belong to the profile being displayed
  const [profilePosts, setProfilePosts] = useState<any[]>([]);
  const slug = (s?: string) => (s ? String(s).toLowerCase().replace(/\s+/g, "-") : "");
  const fileRef = useRef<HTMLInputElement | null>(null);
  const DEFAULT_AVATAR = "https://i.pinimg.com/736x/73/b1/96/73b1962e04f2f052f736f921e11da140.jpg";

  
  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      const { data: authRes } = await supabase.auth.getUser();
      const authId = authRes?.user?.id ?? null;

      let profileData: any = null;

      if (username) {
        // 1) Buscar por username exacto
        const byUsername = await supabase
          .from("User-new")
          .select("id, name, username, email, profile_picture")
          .eq("username", username)
          .maybeSingle();
        profileData = byUsername.data ?? null;

        // 2) si no, si parece uuid, intentar buscar por id
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(username));
        if (!profileData && isUuid) {
          const byId = await supabase
            .from("User-new")
            .select("id, name, username, email, profile_picture")
            .eq("id", username)
            .maybeSingle();
          profileData = byId.data ?? null;
        }

     
        if (!profileData) {
          const paramSpaces = String(username).replace(/-/g, " ");
          const byName = await supabase
            .from("User-new")
            .select("id, name, username, email, profile_picture")
            .ilike("name", `%${paramSpaces}%`)
            .limit(1)
            .maybeSingle();
          profileData = byName.data ?? null;
        }

        // 4) fallback: if still not found in Supabase, check mock postsData.json
        if (!profileData) {
			try {
				let json: any = null;
				const base = import.meta.env.BASE_URL ?? "/";
				const candidates = [
					`${base}data/postsData.json`,
					`/data/postsData.json`,
					`data/postsData.json`,
				];
				for (const url of candidates) {
					try {
						const resp = await fetch(url);
						if (!resp.ok) continue;
						const ct = (resp.headers.get("content-type") || "").toLowerCase();
						if (!ct.includes("application/json")) continue;
						json = await resp.json();
						break;
					} catch {
						continue;
					}
				}
				if (json) {
					const all: any[] = json.posts ?? [];
					const slug = (s?: string) => (s ? String(s).toLowerCase().replace(/\s+/g, "-") : "");
					let matched = all.find((p) => p.user?.name === username);
					if (!matched) matched = all.find((p) => slug(p.user?.name) === username);
					if (!matched) matched = all.find((p) => p.user?.name?.toLowerCase() === String(username).toLowerCase());
					if (matched) {
						const publicName = slug(matched.user.name);
						navigate(`/profile-public/${encodeURIComponent(publicName)}`, { replace: true });
						setLoading(false);
						return;
					}
				}
			} catch (err) {
				console.warn("Error checking postsData fallback:", err);
			}
		}
      } else if (authId) {
        // No hay param: mostrar perfil del usuario autenticado
        const me = await supabase.from("User-new").select("id, name, username, email, profile_picture").eq("id", authId).maybeSingle();
        profileData = me.data ?? null;
      }

      if (profileData && typeof profileData.id === "string") {
        setUser({
          id: profileData.id,
          name: profileData.name ?? "",
          username: profileData.username ?? "",
          email: profileData.email,
          profile_picture: profileData.profile_picture ?? DEFAULT_AVATAR,
        });
        setName(profileData.name ?? "");
        setUserName(profileData.username ?? "");
        setPic(profileData.profile_picture ?? DEFAULT_AVATAR);
        setPreview(profileData.profile_picture ?? DEFAULT_AVATAR);
        setIsOwner(authId === profileData.id);
      } else {
        setUser(null);
        setIsOwner(false);
      }
      setLoading(false);
    };
    fetchUser();
  }, [username, navigate]);

  // Load posts for the shown profile (prefer Redux store, fallback to Supabase tables)
  useEffect(() => {
		const loadProfilePosts = async () => {
			if (!user) {
				setProfilePosts([]);
				return;
			}

			// 1) Prefer posts already in Redux store
			const fromStore = posts.filter((p) => {
				if (p.user_id && String(p.user_id) === String(user.id)) return true;
				if (p.user && (p.user as any).id && String((p.user as any).id) === String(user.id)) return true;
				if ((p as any).author_id && String((p as any).author_id) === String(user.id)) return true;
				return false;
			});
			if (fromStore.length > 0) {
				setProfilePosts(fromStore);
				return;
			}

			// 2) Fallback: try several possible Supabase table names (first that returns rows)
			const candidateTables = ["Post-new", "posts", "Posts", "Post"];
			for (const table of candidateTables) {
				try {
					const res = await supabase.from(table).select("*").eq("user_id", user.id);
					if ((res as any).error) continue;
					const data = (res as any).data;
					if (Array.isArray(data) && data.length > 0) {
						setProfilePosts(data);
						return;
					}
				} catch {
					// ignore and try next table
					continue;
				}
			}

			// 3) No posts found
			setProfilePosts([]);
		};
		loadProfilePosts();
	}, [user, posts, supabase]);

  // Solo muestra el perfil si el usuario tiene username
  if (loading) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[#907E72]">Cargando perfil...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[#907E72]">Perfil no encontrado</p>
      </div>
    );
  }

  // Guarda los cambios en Supabase
  const handleSave = async () => {
    const newPic = preview ?? pic ?? DEFAULT_AVATAR;
    const { data, error } = await supabase
      .from("User-new")
      .update({ name, username: userName, profile_picture: newPic })
      .eq("id", user.id)
      .select()
      .single();
    if (!error && data) {
      setUser(data);
      setName(data.name);
      setUserName(data.username);
      setPic(newPic);
      setPreview(newPic);
      setEditing(false);
      dispatch(updateProfile({ name: data.name, username: data.username, profile_picture: newPic }));
      localStorage.setItem("currentUser", JSON.stringify(data));
      const newSlug = slug(data.username);
      if (username !== newSlug) {
        navigate(`/profile/${newSlug}`, { replace: true });
      }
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
    <div className="min-h-screen bg-[#FFF0F5] px-2 py-4 sm:px-4 sm:py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 flex flex-col md:flex-row items-center gap-4 sm:gap-6">
          <div className="flex-shrink-0 text-center w-full md:w-auto">
            <div className="relative mx-auto">
              <img
                src={(preview ?? user.profile_picture ?? DEFAULT_AVATAR) ? String(preview ?? user.profile_picture ?? DEFAULT_AVATAR) : undefined}
                alt={user.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full mx-auto object-cover border-4 border-white shadow-md"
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

          <div className="flex-1 text-center md:text-left w-full">
            {!editing ? (
              <>
                <h2 className="text-xl sm:text-2xl font-bold text-[#4B4B4B]">{user.name}</h2>
                <p className="text-sm text-[#B0A89F]">@{user.username}</p>
                <div className="mt-4 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 justify-center md:justify-start">
                  {isOwner && (
                    <button onClick={() => setEditing(true)} className="bg-[#FF6B81] text-white px-4 py-2 rounded-md hover:bg-[#e85c72] w-full sm:w-auto">
                      Edit Profile
                    </button>
                  )}
                  <CreatePostButton />
                </div>
              </>
            ) : (
              <div className="mt-2 text-left">
                <label className="block text-sm mb-1">Name</label>
                <input className="w-full mb-2 p-2 border rounded" value={name} onChange={(e) => setName(e.target.value)} />
                <label className="block text-sm mb-1">Username</label>
                <input className="w-full mb-2 p-2 border rounded" value={userName} onChange={(e) => setUserName(e.target.value)} />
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {profilePosts.map((post, idx) => (
              <PostCard
                key={`${String(post.id)}-${((post as any).user?.id ?? (post as any).user?.name ?? post.user_id ?? idx)}`}
                post={post}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
