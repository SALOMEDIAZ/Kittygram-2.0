import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Post } from "../../types/Post";
import postsData from "../../../public/data/postsData.json";

function normalizeComment(c: any) {
    return {
        id: c.id ?? Date.now(),
        user: {
            name: c.user?.name ?? "Unknown",
            profile_picture: c.user?.profile_picture ?? "",
        },
        content: c.content ?? "",
    };
}

const initialState: Post[] = (postsData as { posts: any[] }).posts.map((p: any) => ({
    id: p.id,
    user: {
        name: p.user?.name ?? "Unknown",
        profile_picture: p.user?.profile_picture ?? "",
    },
    content: p.content ?? "",
    image: p.image ?? "",
    likes: p.likes ?? 0,
    comments: (p.comments ?? []).map(normalizeComment),
}));

const postSlice = createSlice({
    name: "posts",
    initialState,
    reducers: {
        // Add a new post to the feed
        addPost(state, action: PayloadAction<Post>) {
            state.push(action.payload);
        },

        // Increment likes for the post with the given id
        likePost(state, action: PayloadAction<PostId>) {
            const id = action.payload as PostId;
            const post = state.find((p) => p.id === id);
            if (post) post.likes = (post.likes ?? 0) + 1;
        },

        // Replace comments array for a post (used when adding local comments)
        updateComments(state, action: PayloadAction<{ id: PostId; comments: any[] }>) {
            const { id, comments } = action.payload;
            const post = state.find((p) => p.id === id);
            if (post) post.comments = comments;
        },

        // Replace an entire post (used for edits)
        updatePost(state, action: PayloadAction<Post>) {
            const idx = state.findIndex((p) => p.id === action.payload.id);
            if (idx >= 0) state[idx] = action.payload;
        },
    },
});

export const { addPost, likePost, updateComments, updatePost } = postSlice.actions;
export default postSlice.reducer;

type PostId = string | number;
