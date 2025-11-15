type Comment = {
  id: number;
  user: {
    name: string;
    profile_picture: string;
  };
  content: string;
  likes?: number;
  liked?: boolean;
};
export type { Comment }