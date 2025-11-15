import { Link } from "react-router-dom";
import { useMemo } from "react";

import logo from "../assets/images/Kittygram-logo.png";
import catImg from "../assets/images/Cat.png";
import pol0 from "../assets/images/Polaroid 600 Format.png";
import pol1 from "../assets/images/Polaroid 600 Format (1).png";
import pol2 from "../assets/images/Polaroid 600 Format (2).png";
import pol3 from "../assets/images/Polaroid 600 Format (3).png";
import pol4 from "../assets/images/Polaroid 600 Format (4).png";
import pol5 from "../assets/images/Polaroid 600 Format (5).png";

export default function Landing() {
  const polaroidOptions = [pol0, pol1, pol2, pol3, pol4, pol5];

  const [polaroidA, polaroidB] = useMemo(() => {
    const arr = [...polaroidOptions];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return [arr[0], arr[1]];
  }, []);

  return (
    <div className="min-h-screen bg-[#FFF0F5] flex flex-col items-center justify-between px-4 pb-8 pt-40 relative overflow-hidden">
      {/* Logo */}
  <img src={logo} alt="Kittygram logo" className="w-64 sm:w-72 md:w-80 mb-4 mx-auto z-30 relative -mt-12" />

      {/* Gato central */}
      <img
        src={catImg}
        alt="Main cat"
        className="w-full max-h-[320px] object-cover absolute top-[120px] left-0 right-0 z-20 pointer-events-none"
      />

  {/* Blue divider covering upward from its position */}
  <div className="absolute top-0 left-0 right-0 h-[360px] bg-[#BFE8FF] z-10 rounded-b-[40px] opacity-95" />

      {/* Texto principal */}
  <div className="text-center mt-28 z-30">
        {/* make text more readable over the hero */}
        <div className="inline-block bg-white/60 backdrop-blur-sm px-6 py-4 rounded-md">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#FF6B81] mb-2">
          Welcome to Kittygram
        </h1>
        <p className="text-[#907E72] text-sm sm:text-base mb-4">
          Because every pet deserves the spotlight!
        </p>
        <p className="text-[#4B4B4B] text-sm sm:text-base max-w-md mx-auto mb-6">
          Create your pet's profile, share adorable moments, and connect with other pet lovers.
        </p>

  {/* Botones principales (pequeños, estilo polaroid UI) */}
  <div className="flex items-center justify-center gap-4 mb-8">
          <Link to="/create-post">
            <button className="text-sm px-5 py-2 border border-[#EDE0DF] rounded-full text-[#907E72] bg-white shadow-sm hover:shadow-md transition">
              Post your pet's adventures
            </button>
          </Link>
          <Link to="/profile/yourusername">
            <button className="text-sm px-5 py-2 border border-[#EDE0DF] rounded-full text-[#907E72] bg-white shadow-sm hover:shadow-md transition">
              Connect with pet lovers
            </button>
          </Link>
          <Link to="/celebrate">
            <button className="text-sm px-5 py-2 border border-[#EDE0DF] rounded-full text-[#907E72] bg-white shadow-sm hover:shadow-md transition">
              Celebrate every pet
            </button>
          </Link>
        </div>
        </div>
      </div>

      {/* Polaroids */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-between w-full max-w-4xl mx-auto px-4 z-10 items-end pointer-events-none">
        <div className="w-56 sm:w-64 transform -rotate-6 -translate-x-12">
          <img src={polaroidA} alt="Pet polaroid 1" className="w-full rounded-sm shadow-xl" />
          <p className="text-xs text-center text-[#907E72] mt-2">Having fun at the park!</p>
        </div>
        <div className="w-56 sm:w-64 transform rotate-6 translate-x-12">
          <img src={polaroidB} alt="Pet polaroid 2" className="w-full rounded-sm shadow-xl" />
          <p className="text-xs text-center text-[#907E72] mt-2">Having fun at the park!</p>
        </div>
      </div>

      {/* Botón inferior */}
      <Link to="/auth/register">
        <button className="mt-8 bg-[#B8F2C8] text-[#4B4B4B] px-6 py-2 rounded-md shadow hover:bg-[#aeeac0] transition z-10">
          Join the pack!
        </button>
      </Link>

      {/* Botón login arriba derecha */}
      <Link to="/auth/login">
        <button className="absolute top-4 right-4 bg-[#FF6B81] text-white px-4 py-1 rounded-md hover:bg-[#e85c72] transition z-20">
          Log in
        </button>
      </Link>
    </div>
  );
}
