export type User = {
  // opcional para soportar usuarios de postsData que no tienen id
  id?: string;
  name: string;
  username?: string;
  email?: string;
  profile_picture?: string | null;
  [k: string]: any;
};
