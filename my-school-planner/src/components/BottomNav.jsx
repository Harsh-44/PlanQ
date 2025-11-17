import { NavLink } from "react-router-dom";

function linkClasses({ isActive }) {
    return [
        "text-[#006B72] transition-transform duration-200",
        isActive ? "opacity-100 scale-110" : "opacity-60",
    ].join(" ");
}

export default function BottomNav() {
    return (
        <nav
            className="
                fixed bottom-4 left-1/2 -translate-x-1/2
                w-[calc(100vw-32px)] max-w-[430px]
                h-[70px]
                bg-[#B8E7F8]/50 backdrop-blur-sm
                rounded-full
                flex justify-around items-center
                text-xl
                z-[200]s
            "
        >
            <NavLink to="/" end className={linkClasses}>
                🏠
            </NavLink>
            <NavLink to="/chatbot" className={linkClasses}>
                💬
            </NavLink>
            <NavLink to="/calendar" className={linkClasses}>
                📅
            </NavLink>
            <NavLink to="/resources" className={linkClasses}>
                📁
            </NavLink>
            <NavLink to="/settings" className={linkClasses}>
                ⚙️
            </NavLink>
        </nav>
    );
}
