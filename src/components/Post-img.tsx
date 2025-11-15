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
    petName?: string;
    description?: string;
    image?: string;
    likes?: number;
    comments?: Comment[];
};

type PostProps = {
    id: number;
    fallbackImage?: string;
};

function PostImg({ id, fallbackImage = "/images/image-fallback.png" }: PostProps) {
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

        // Si no hay nada guardado, obtener del JSON
        const url = "/data/postsData.json";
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
                const found: Post | undefined = data.posts.find((p: any) => String(p.id) === String(id));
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
        const dataToSave = {
            post,
            likes,
            liked,
            comments,
        };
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

    const imageSrc = post.image ?? fallbackImage;

    return (
        <div className="post-card">
            <div className="post-header">
                <img src={`https://i.pravatar.cc/40?u=${post.username}`} alt="user avatar" className="post-avatar" />
                <div className="post-user-info">
                    <p className="post-username">{post.username}</p>
                    <p className="post-time">2 hours ago</p>
                </div>
            </div>

            <p className="post-description">{post.description}</p>

            <div className="post-image-container">
                <img src={imageSrc} alt={post.petName ?? "Pet"} className="post-image" />
            </div>

            <div className="post-stats">
                <button className={`like-btn ${liked ? "liked" : ""}`} onClick={toggleLike}>
                    {liked ? (
                        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M15.8944 27C15.5672 27 15.349 26.8899 15.0218 26.7798C11.7494 24.3571 8.47707 21.7143 5.96826 18.0803C5.20471 16.7589 4.00484 14.7768 4.00484 12.3541C3.89576 9.38091 5.64102 6.62793 8.14983 5.52674C10.6586 4.42554 13.7128 5.08626 15.8944 7.17853L16.0035 7.39877C16.1126 7.28865 16.2216 7.17853 16.3307 7.06841C18.7305 4.86602 22.0028 4.42554 24.6207 5.96721C27.2386 7.619 28.5475 10.9226 27.784 14.116C27.1295 16.869 25.3843 19.0714 23.8572 20.8333C21.6756 23.2559 19.1668 25.128 16.9852 26.7798C16.767 26.8899 16.3307 27 15.8944 27Z"
                                fill="#FF6B81"
                            />
                        </svg>
                    ) : (
                        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M15.8944 27C15.5672 27 15.349 26.8899 15.0218 26.7798C11.7494 24.3571 8.47707 21.7143 5.96826 18.0803C5.20471 16.7589 4.00484 14.7768 4.00484 12.3541C3.89576 9.38091 5.64102 6.62793 8.14983 5.52674C10.6586 4.42554 13.7128 5.08626 15.8944 7.17853L16.0035 7.39876C16.1126 7.28865 16.2216 7.17853 16.3307 7.06841C18.7305 4.86602 22.0028 4.42554 24.6207 5.96721C27.2386 7.619 28.5475 10.9226 27.784 14.116C27.1295 16.869 25.3843 19.0714 23.8572 20.8333C21.6756 23.2559 19.1668 25.128 16.9852 26.7798C16.767 26.8899 16.3307 27 15.8944 27ZM10.6586 7.17853C10.1132 7.17853 9.45877 7.28865 8.91338 7.50888C7.2772 8.27972 6.18641 10.2619 6.18641 12.3541C6.18641 13.7857 6.73181 15.2172 7.82259 16.869C10.0042 20.0625 13.0584 22.4851 16.0035 24.6875C18.076 23.1458 20.2576 21.3839 22.221 19.1815C23.639 17.5297 25.057 15.7678 25.6024 13.4553C26.1478 11.2529 25.2752 8.83032 23.4208 7.72912C21.6756 6.62793 19.494 6.95829 17.7488 8.61008C17.5306 8.83032 17.3124 9.05055 17.0943 9.27079L16.0035 10.4821L14.2582 8.7202C13.2765 7.72912 11.9676 7.17853 10.6586 7.17853Z"
                                fill="#FF6B81"
                            />
                        </svg>
                    )}{" "}
                    <span>{likes}</span>
                </button>
                <div className="comments-count">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M16 6.3335C10.6613 6.3335 6.33334 10.6614 6.33334 16.0002C6.33334 21.3389 10.6613 25.6668 16 25.6668C17.8135 25.6668 19.5076 25.1684 20.956 24.3016C21.1883 24.1626 21.4669 24.1237 21.7283 24.1938L25.1036 25.0982L24.1985 21.7203C24.1285 21.4592 24.1673 21.1808 24.3059 20.9487C25.1699 19.5019 25.6667 17.8106 25.6667 16.0002C25.6667 10.6614 21.3388 6.3335 16 6.3335ZM4.33334 16.0002C4.33334 9.55684 9.55669 4.3335 16 4.3335C22.4433 4.3335 27.6667 9.55684 27.6667 16.0002C27.6667 18.0279 27.1485 19.9373 26.2369 21.6004L27.4837 26.2536C27.5762 26.5986 27.4776 26.9669 27.2249 27.2195C26.9723 27.4721 26.6041 27.5708 26.259 27.4783L21.609 26.2323C19.9438 27.1469 18.0313 27.6668 16 27.6668C9.55669 27.6668 4.33334 22.4435 4.33334 16.0002Z"
                            fill="#907E72"
                        />
                    </svg>
                    {comments.length}
                </div>
            </div>

            <div className="comments-section">
                {comments.map((c, i) => (
                    <div key={i} className="comment">
                        <img src={`https://i.pravatar.cc/30?u=${c.user}`} alt="comment user" className="comment-avatar" />
                        <div className="comment-body">
                            <p className="comment-user">{c.user}</p>
                            <p className="comment-text">{c.text}</p>
                        </div>
                        <button className={`comment-like-icon ${c.liked ? "liked" : ""}`} onClick={() => toggleCommentLike(i)}>
                            {c.liked ? (
                                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M15.8944 27C15.5672 27 15.349 26.8899 15.0218 26.7798C11.7494 24.3571 8.47707 21.7143 5.96826 18.0803C5.20471 16.7589 4.00484 14.7768 4.00484 12.3541C3.89576 9.38091 5.64102 6.62793 8.14983 5.52674C10.6586 4.42554 13.7128 5.08626 15.8944 7.17853L16.0035 7.39877C16.1126 7.28865 16.2216 7.17853 16.3307 7.06841C18.7305 4.86602 22.0028 4.42554 24.6207 5.96721C27.2386 7.619 28.5475 10.9226 27.784 14.116C27.1295 16.869 25.3843 19.0714 23.8572 20.8333C21.6756 23.2559 19.1668 25.128 16.9852 26.7798C16.767 26.8899 16.3307 27 15.8944 27Z"
                                        fill="#FF6B81"
                                    />
                                </svg>
                            ) : (
                                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M15.8944 27C15.5672 27 15.349 26.8899 15.0218 26.7798C11.7494 24.3571 8.47707 21.7143 5.96826 18.0803C5.20471 16.7589 4.00484 14.7768 4.00484 12.3541C3.89576 9.38091 5.64102 6.62793 8.14983 5.52674C10.6586 4.42554 13.7128 5.08626 15.8944 7.17853L16.0035 7.39876C16.1126 7.28865 16.2216 7.17853 16.3307 7.06841C18.7305 4.86602 22.0028 4.42554 24.6207 5.96721C27.2386 7.619 28.5475 10.9226 27.784 14.116C27.1295 16.869 25.3843 19.0714 23.8572 20.8333C21.6756 23.2559 19.1668 25.128 16.9852 26.7798C16.767 26.8899 16.3307 27 15.8944 27ZM10.6586 7.17853C10.1132 7.17853 9.45877 7.28865 8.91338 7.50888C7.2772 8.27972 6.18641 10.2619 6.18641 12.3541C6.18641 13.7857 6.73181 15.2172 7.82259 16.869C10.0042 20.0625 13.0584 22.4851 16.0035 24.6875C18.076 23.1458 20.2576 21.3839 22.221 19.1815C23.639 17.5297 25.057 15.7678 25.6024 13.4553C26.1478 11.2529 25.2752 8.83032 23.4208 7.72912C21.6756 6.62793 19.494 6.95829 17.7488 8.61008C17.5306 8.83032 17.3124 9.05055 17.0943 9.27079L16.0035 10.4821L14.2582 8.7202C13.2765 7.72912 11.9676 7.17853 10.6586 7.17853Z"
                                        fill="#FF6B81"
                                    />
                                </svg>
                            )}
                        </button>
                    </div>
                ))}
            </div>

            <form className="comment-form" onSubmit={handleAddComment}>
                <input type="text" placeholder="Add a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} />
                <button type="submit">Post</button>
            </form>
        </div>
    );
}

export default PostImg;
