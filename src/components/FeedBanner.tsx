import logo from "../assets/images/Kittygram-logo.png";
import { Link } from 'react-router-dom';

type Props = {
  user?: {
    name?: string;
    profile_picture?: string;
  } | null;
};

export default function FeedBanner({ user }: Props) {
  const displayName = user?.name ?? "Guest";
  const usernameSlug = (user?.name ?? "guest").toLowerCase().replace(/\s+/g, "-");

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
        <Link to={`/profile/${usernameSlug}`} aria-label={`Ver perfil de ${displayName}`}>
          {user?.profile_picture ? (
            <img
              src={user.profile_picture}
              alt={displayName}
              className="w-7 sm:w-8 h-7 sm:h-8 rounded-full border-2 border-[#FF6B81] object-cover"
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
