import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "../pages/Landing";
import Feed from "../pages/Feed/Feed";
import Profile from "../pages/Profile"; 
import CreatePost from "../pages/Createpost";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import RequireAuth from "./RequireAuth";

export default function AppRouter() {
  // use Vite's BASE_URL so BrowserRouter works when app is served from a subpath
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

        <Route path="/profile/:username" element={
          <RequireAuth>
            <Profile />
          </RequireAuth>
        } />
        
        <Route path="/create-post" element={
          <RequireAuth>
            <CreatePost />
          </RequireAuth>
        } />
      </Routes>
    </BrowserRouter>
  );
}
