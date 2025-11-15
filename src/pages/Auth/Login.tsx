import { useDispatch } from "react-redux";
import { login } from "../../features/user/Userslice";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "../../assets/images/Kittygram-logo.png";
import catImg from "../../assets/images/Cat.png";

export default function LoginPage() {
  const dispatch = useDispatch();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    const payload = { username, name: "Mateo", profile_picture: catImg };
    dispatch(login(payload));
    localStorage.setItem("currentUser", JSON.stringify(payload));
    navigate("/feed");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF0F5] px-4">
      <div className="w-full max-w-lg">
        <div className="flex justify-center mb-6">
          <img src={logo} alt="Kittygram" className="w-48" />
        </div>

        <div className="bg-white/80 rounded-xl shadow-lg p-8 text-center backdrop-blur-sm">
          <h2 className="text-3xl font-bold text-[#FF6B81] mb-2">Welcome Back!</h2>
          <p className="text-sm text-[#907E72] mb-6">Ready to see some pawsome moments?</p>

          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="w-full border border-[#EFE6E7] rounded-full px-4 py-3 mb-4 shadow-sm"
          />

          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            type="password"
            className="w-full border border-[#EFE6E7] rounded-full px-4 py-3 mb-4 shadow-sm"
          />

          <button
            onClick={handleLogin}
            className="w-full bg-[#FF6B81] text-white py-3 rounded-full hover:bg-[#e85c72] transition-colors shadow-md mb-4"
          >
            Log in
          </button>

          <p className="mt-2 text-sm text-[#907E72]">
            Don’t have an account yet?{' '}
            <Link to="/auth/register" className="text-[#FF6B81] font-medium">
              Create one!
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
