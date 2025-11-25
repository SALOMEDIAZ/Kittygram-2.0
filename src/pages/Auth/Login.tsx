import { useDispatch } from "react-redux";
import { login } from "../../features/user/Userslice";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "../../assets/images/Kittygram-logo.png";
import { supabase } from "../../supabaseClient";

export default function LoginPage() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authError) {
      setError("Credenciales incorrectas");
      return;
    }
    let { data: profile } = await supabase
      .from("User-new")
      .select("*")
      .eq("id", data.user.id)
      .single();
    if (!profile) {
      const user = data.user;
      const username = user.user_metadata?.username || user.email?.split("@")[0] || "nouser";
      const name = user.user_metadata?.name || username;
      const DEFAULT_AVATAR = "https://i.pinimg.com/736x/73/b1/96/73b1962e04f2f052f736f921e11da140.jpg";
      const { data: newProfile, error: insertError } = await supabase
        .from("User-new")
        .insert({
          id: user.id,
          name,
          username,
          email: user.email,
          profile_picture: DEFAULT_AVATAR,
        })
        .select()
        .single();
      if (insertError) {
        setError("No se pudo crear el perfil automáticamente: " + insertError.message);
        return;
      }
      profile = newProfile;
    }
    dispatch(login(profile));
    localStorage.setItem("currentUser", JSON.stringify(profile));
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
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
          {error && <div className="text-red-500 mb-2">{error}</div>}
        </div>
      </div>
    </div>
  );
}
