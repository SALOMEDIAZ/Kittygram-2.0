import { useEffect, useState } from "react";
import "../index.css";

type Comment = {
  user: string;
  text: string;
  likes?: number;
  liked?: boolean;
};

type Post = {
  id: number;
  username: string;
  description?: string;
  likes?: number;
  comments?: Comment[];
};

type PostProps = {
  id: number;
};

function PostText({ id }: PostProps) {
    const [post, setPost] = useState<Post | null>(null);
    const [likes, setLikes] = useState<number>(0);
    const [liked, setLiked] = useState<boolean>(false);
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const savedData = localStorage.getItem(`post_${id}`);
        if (savedData) {
            const parsed = JSON.parse(savedData);
            setPost(parsed.post);
            setLikes(parsed.likes);
            setLiked(parsed.liked);
            setComments(parsed.comments);
            setLoading(false);
            return;
        }

        const url = "/data/comments.json";
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        fetch(url, { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then((data) => {
                if (!Array.isArray(data.posts)) {
                    setError("Invalid data");
                    return;
                }
                const found: Post | undefined = data.posts.find(
                    (p: unknown) => String(p.id) === String(id)
                );
                if (!found) {
                    setError("Post not found");
                    return;
                }
                const initialComments = (found.comments ?? []).map((c: Comment) => ({
                    ...c,
                    likes: c.likes ?? 0,
                    liked: false,
                }));
                setPost(found);
                setLikes(found.likes ?? 0);
                setComments(initialComments);
            })
            .catch((err: any) => {
                if (err.name === "AbortError") return;
                setError(err?.message ?? "Failed to load data");
            })
            .finally(() => setLoading(false));

        return () => controller.abort();
    }, [id]);

    useEffect(() => {
        if (!post) return;
        const dataToSave = { post, likes, liked, comments };
        localStorage.setItem(`post_${id}`, JSON.stringify(dataToSave));
    }, [post, likes, liked, comments, id]);

    function toggleLike() {
        setLiked((prev) => !prev);
        setLikes((n) => (liked ? n - 1 : n + 1));
    }

    function handleAddComment(e: React.FormEvent) {
        e.preventDefault();
        if (!newComment.trim()) return;
        const comment: Comment = { user: "You", text: newComment, likes: 0, liked: false };
        setComments((prev) => [...prev, comment]);
        setNewComment("");
    }

    function toggleCommentLike(index: number) {
        setComments((prev) =>
            prev.map((c, i) =>
                i === index
                    ? {
                        ...c,
                        liked: !c.liked,
                        likes: c.liked ? (c.likes ?? 0) - 1 : (c.likes ?? 0) + 1,
                    }
                    : c
            )
        );
    }

    if (loading) return <div className="post-card">Loading...</div>;
    if (error) return <div className="post-card error">{error}</div>;
    if (!post) return null;

    return (
        <div className="post-card">
            <div className="post-header">
                <img
                    src={`https://i.pravatar.cc/40?u=${post.username}`}
                    alt="user avatar"
                    className="post-avatar"
                />
                <div className="post-user-info">
                    <p className="post-username">{post.username}</p>
                    <p className="post-time">2 hours ago</p>
                </div>
            </div>

            <p className="post-description">{post.description}</p>

            <div className="post-stats">
                <button className={`like-btn ${liked ? "liked" : ""}`} onClick={toggleLike}>
                    {liked ? "❤︎" : "⁠♡"} <span>{likes}</span>
                </button>
                <div className="comments-count">
          💬 {comments.length}
                </div>
            </div>

            <div className="comments-section">
                {comments.map((c, i) => (
                    <div key={i} className="comment">
                        <img
                            src={`https://i.pravatar.cc/30?u=${c.user}`}
                            alt="comment user"
                            className="comment-avatar"
                        />
                        <div className="comment-body">
                            <p className="comment-user">{c.user}</p>
                            <p className="comment-text">{c.text}</p>
                        </div>
                        <button
                            className={`comment-like-icon ${c.liked ? "liked" : ""}`}
                            onClick={() => toggleCommentLike(i)}
                        >
                            {c.liked ? "❤︎" : "⁠♡"}
                        </button>
                    </div>
                ))}
            </div>

            <form className="comment-form" onSubmit={handleAddComment}>
                <input
                    type="text"
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                />
                <button type="submit">Post</button>
            </form>
        </div>
    );
}

export default PostText;
