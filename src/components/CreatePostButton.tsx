import { Link } from 'react-router-dom';

export default function CreatePostButton() {
    return (
        <div className="flex items-center w-full gap-4 px-4">
            <div className="flex-grow h-px bg-[#907E72]" />
            <Link to="/create-post" className="flex items-center gap-2 px-4 py-2 bg-[#B8F2C8] text-[#907E72] font-sf text-sm font-medium rounded-md border border-[#907E72] shadow-sm hover:bg-[#aeeac0] transition-colors">
                <div className="flex items-center justify-center w-5 h-5 bg-[#907E72] rounded-sm">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                </div>
                Create Post
            </Link>
            <div className="flex-grow h-px bg-[#907E72]" />
        </div>
    );
}
