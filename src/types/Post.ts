import type { User } from "./User";
import type { Comment } from "./Comment";

export type Post = {
  id: number | string;
  user?: Partial<User> & { id?: string };
  user_id?: string;
  content: string;
  image?: string | null;
  likes?: number;
  comments?: Comment[] | any[];
};
