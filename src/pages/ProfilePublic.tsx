import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import PostCard from "../components/post/PostCard";

type PostItem = {
	id: number | string;
	user: { name: string; profile_picture?: string; [k: string]: any };
	content: string;
	image?: string;
	comments?: any[];
	[others: string]: any;
};

const DEFAULT_AVATAR = "https://i.pinimg.com/736x/73/b1/96/73b1962e04f2f052f736f921e11da140.jpg";

export default function ProfilePublic() {
	const { name } = useParams<{ name: string }>();
	const [posts, setPosts] = useState<PostItem[]>([]);
	const [profileUser, setProfileUser] = useState<PostItem["user"] | null>(null);
	const [loading, setLoading] = useState(true);

	const slug = (s?: string) => (s ? s.toLowerCase().replace(/\s+/g, "-") : "");

	useEffect(() => {
		const fetchData = async () => {
			setLoading(true);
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
						const res = await fetch(url);
						if (!res.ok) continue;
						const ct = (res.headers.get("content-type") || "").toLowerCase();
						if (!ct.includes("application/json")) continue;
						json = await res.json();
						break;
					} catch (err) {
						continue;
					}
				}

				if (!json) {
					console.warn("Could not load postsData.json from any candidate path");
					setProfileUser(null);
					setPosts([]);
					return;
				}

				const all: PostItem[] = json.posts ?? [];

				// Try exact match (name), then slug(name), then case-insensitive
				let matched = all.filter((p) => p.user?.name === name);
				if (matched.length === 0) matched = all.filter((p) => slug(p.user?.name) === name);
				if (matched.length === 0) matched = all.filter((p) => p.user?.name?.toLowerCase() === String(name ?? "").toLowerCase());

				if (matched.length > 0) {
					const source = matched[0].user;
					setProfileUser({
						...source,
						profile_picture: source.profile_picture ?? DEFAULT_AVATAR,
					});
					setPosts(matched);
				} else {
					setProfileUser(null);
					setPosts([]);
				}
			} catch (e) {
				console.error("Error loading postsData:", e);
				setProfileUser(null);
				setPosts([]);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, [name]);

	if (loading) {
		return (
			<div className="p-4 text-center">
				<p className="text-sm text-[#907E72]">Cargando perfil...</p>
			</div>
		);
	}
	if (!profileUser) {
		return (
			<div className="p-4 text-center">
				<p className="text-sm text-[#907E72]">Perfil público no encontrado</p>
				<div className="mt-3">
					<Link to="/feed" className="text-sm text-[#FF6B81]">Volver al feed</Link>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-[#FFF0F5] px-2 py-6 sm:px-4 sm:py-8">
			<div className="max-w-4xl mx-auto">
				{/* Profile header - similar style to private Profile */}
				<div className="bg-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row items-center gap-4">
					<img
						src={(profileUser.profile_picture && String(profileUser.profile_picture).trim()) ? String(profileUser.profile_picture) : DEFAULT_AVATAR}
						alt={profileUser.name}
						className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-md"
					/>
					<div className="flex-1 text-center md:text-left">
						<h2 className="text-2xl font-bold text-[#4B4B4B]">{profileUser.name}</h2>
						<p className="text-sm text-[#B0A89F]">@{slug(profileUser.name)}</p>
						<div className="mt-3 flex gap-3 justify-center md:justify-start">
							<Link to="/feed" className="text-sm text-[#FF6B81]">Back to feed</Link>
						</div>
					</div>
				</div>

				{/* Posts grid */}
				<div className="mt-8">
					<h3 className="text-lg font-semibold text-[#4B4B4B] mb-4">Posts</h3>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
						{posts.map((p, idx) => (
							<PostCard key={`${String(p.id)}-${idx}`} post={p} />
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
