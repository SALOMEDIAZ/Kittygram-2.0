import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/user/Userslice";
import postsReducer from "../features/post/Postslice";
import { loadState, saveState } from "./localStorageUtils";

const persisted = loadState();
const preloaded: any = persisted ?? undefined;

export const store = configureStore({
  reducer: {
    user: userReducer,
    posts: postsReducer,
  },
  preloadedState: preloaded,
});

store.subscribe(() => {
  saveState(store.getState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
