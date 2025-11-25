import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "../pages/Landing";
import Feed from "../pages/Feed/Feed";
import Profile from "../pages/Profile"; 
import ProfilePublic from "../pages/ProfilePublic"; 
import CreatePost from "../pages/Createpost";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import RequireAuth from "./RequireAuth";

export default function AppRouter() {
  const basename = import.meta.env.BASE_URL || '/';

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />
        
        <Route path="/feed" element={
          <RequireAuth>
            <Feed />
          </RequireAuth>
        } />

        <Route path="/profile" element={
          <RequireAuth>
            <Profile />
          </RequireAuth>
        } />

        <Route path="/profile/:username" element={
          <RequireAuth>
            <Profile />
          </RequireAuth>
        } />

        <Route path="/profile-public/:name" element={<ProfilePublic />} />

        <Route path="/create-post" element={
          <RequireAuth>
            <CreatePost />
          </RequireAuth>
        } />
      </Routes>
    </BrowserRouter>
  );
}
