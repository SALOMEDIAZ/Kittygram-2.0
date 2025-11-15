import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../types/User";
import type { Post } from "../../types/Post";

interface UserState {
  currentUser: User | null;
  posts: Post[];
}

const initialState: UserState = {
  currentUser: null,
  posts: [],
};

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        // Set the current user (login)
        login: (state, action: PayloadAction<User>) => {
            state.currentUser = action.payload;
        },

        // Clear the current user (logout)
        logout: (state) => {
            state.currentUser = null;
        },

        updateProfile: (state, action: PayloadAction<Partial<User>>) => {
            const payload = action.payload;
            if (!state.currentUser) return;

        
            state.currentUser = {
                username: payload.username ?? state.currentUser.username,
                name: payload.name ?? state.currentUser.name,
                profile_picture: payload.profile_picture ?? state.currentUser.profile_picture,
            } as User;
        },

        addUserPost: (state, action: PayloadAction<Post>) => {
            state.posts.push(action.payload);
        },
    },
});

export const { login, logout, updateProfile, addUserPost } = userSlice.actions;
export default userSlice.reducer;
