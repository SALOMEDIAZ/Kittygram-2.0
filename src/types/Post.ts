import type { User } from "./User";
import type { Comment } from "./Comment";

export type Post = {
  id: number;
  user: User;
  content: string;
  image: string;
  likes?: number;
  comments: Comment[];
};
