import logo from "../assets/images/Kittygram-logo.png";
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

type Props = {
  user?: {
    name?: string;
    profile_picture?: string;
    id?: string;
    username?: string;
  } | null;
};

export default function FeedBanner({ user }: Props) {
  const [profileLink, setProfileLink] = useState("/profile");
  const displayName = user?.name ?? "Guest";

  useEffect(() => {
    const determineProfileLink = async () => {
      // If user has id (Supabase user), use that
      if (user?.id) {
        setProfileLink(`/profile/${encodeURIComponent(user.id)}`);
        return;
      } 
      // If user has username, use that
      if (user?.username) {
        setProfileLink(`/profile/${encodeURIComponent(user.username)}`);
        return;
      }
      // Try to get user from Supabase auth
      try {
        const { data } = await supabase.auth.getUser();
        const authId = data?.user?.id;
        if (authId) {
          const { data: userData } = await supabase
            .from("User-new")
            .select("id, username")
            .eq("id", authId)
            .maybeSingle();
          
          if (userData?.id) {
            setProfileLink(`/profile/${encodeURIComponent(userData.id)}`);
          } else if (userData?.username) {
            setProfileLink(`/profile/${encodeURIComponent(userData.username)}`);
          }
        }
      } catch (err) {
        console.error("Error determining profile link:", err);
      }
    };

    determineProfileLink();
  }, [user]);

  return (
    <header className="relative w-full bg-[#A7E3FF] flex items-center justify-center py-3 shadow-sm">
      {/* Logo */}
      <div className="flex justify-center">
        <img
          src={logo}
          alt="Kittygram logo"
          className="w-32 sm:w-36 md:w-40 h-auto object-contain"
        />
      </div>

      {/*Dynamic user*/}
      <div className="absolute left-4 sm:left-6 flex items-center gap-2">
        <Link to={profileLink} aria-label={`Ver perfil de ${displayName}`}>
          {user?.profile_picture ? (
            <img
              src={user.profile_picture}
              alt={displayName}
              className="w-7 sm:w-8 h-7 sm:h-8 rounded-full border-2 border-[#FF6B81] object-cover hover:opacity-80 transition-opacity"
            />
          ) : (
            <div className="w-7 sm:w-8 h-7 sm:h-8 rounded-full border-2 border-[#FF6B81] bg-white flex items-center justify-center text-xs text-[#907E72]">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
        </Link>
        <span className="font-sf text-[10px] sm:text-xs text-[#907E72] font-medium">
          {displayName}
        </span>
      </div>
    </header>
  );
}
