import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../../features/user/Userslice";
import logo from "../../assets/images/Kittygram-logo.png";
import catImg from "../../assets/images/Cat.png";

export default function RegisterPage() {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: "", username: "", profilePhoto: "" });
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = () => {
    const payload = {
      username: form.username,
      name: form.name,
      profile_picture: form.profilePhoto || catImg,
    };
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
          <h2 className="text-3xl font-bold text-[#B8F2C8] mb-2">Join Kittygram</h2>
          <p className="text-sm text-[#907E72] mb-6">Ready to see some pawsome moments?</p>

          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-[#EFE6E7] rounded-full px-4 py-3 mb-3 shadow-sm"
          />
          <input
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="w-full border border-[#EFE6E7] rounded-full px-4 py-3 mb-3 shadow-sm"
          />

          <input
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            className="w-full border border-[#EFE6E7] rounded-full px-4 py-3 mb-3 shadow-sm"
          />
          <div className="mb-4">
            <button
              onClick={handleRegister}
              disabled={!form.name.trim() || !form.username.trim() || password.length < 6}
              className={`w-full py-3 rounded-full transition-colors shadow-md mb-3 ${
                !form.name.trim() || !form.username.trim() || password.length < 6
                  ? "bg-[#DDEBD9] text-[#9AA79A] cursor-not-allowed"
                  : "bg-[#B8F2C8] text-[#4B4B4B] hover:bg-[#aeeac0]"
              }`}
            >
              Sign Up
            </button>
          </div>

          <p className="text-sm text-[#907E72]">
            Already have an account?{' '}
            <Link to="/auth/login" className="text-[#FF6B81] font-medium">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
