import { NavLink } from "react-router-dom";

function linkClasses({ isActive }) {
    return [
        "text-[#006B72] transition-transform",
        isActive ? "opacity-100 scale-110" : "opacity-60",
    ].join(" ");
}

export default function BottomNav() {
    return (
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-[min(430px,100vw)] h-[90px] bg-[#E6FAFF] rounded-t-[40px] flex justify-around items-center text-[26px] pb-2 z-[200]">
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
