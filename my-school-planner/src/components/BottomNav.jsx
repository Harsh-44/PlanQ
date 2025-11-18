import { NavLink } from "react-router-dom";

// Import icons
import home_filled from "../assets/icons/Filled/home_fill.svg";
import home_outline from "../assets/icons/Outlined/home_outline.svg";

import chatbot_filled from "../assets/icons/Filled/chatbot_fill.svg";
import chatbot_outline from "../assets/icons/Outlined/chatbot_outline.svg";

import calendar_filled from "../assets/icons/Filled/calendar_fill.svg";
import calendar_outline from "../assets/icons/Outlined/calendar_outline.svg";

import resources_filled from "../assets/icons/Filled/resources_fill.svg";
import resources_outline from "../assets/icons/Outlined/resources_outline.svg";

import settings_filled from "../assets/icons/Filled/settings_fill.svg";
import settings_outline from "../assets/icons/Outlined/settings_outline.svg";

// Config mapping per route
const navItems = [
    { path: "/", exact: true, filled: home_filled, outline: home_outline },
    { path: "/chatbot", filled: chatbot_filled, outline: chatbot_outline },
    { path: "/calendar", filled: calendar_filled, outline: calendar_outline },
    { path: "/resources", filled: resources_filled, outline: resources_outline },
    { path: "/settings", filled: settings_filled, outline: settings_outline },
];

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
                z-[200]
            "
        >
            {navItems.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.exact}
                    className={({ isActive }) =>
                        [
                            "transition-transform duration-200",
                            isActive ? "scale-110 opacity-100" : "opacity-60",
                        ].join(" ")
                    }
                >
                    {({ isActive }) => (
                        <img
                            src={isActive ? item.filled : item.outline}
                            alt="nav-icon"
                            style={{
                                width: "26px",
                                height: "26px",
                                transition: "all .25s cubic-bezier(.18,.89,.32,1.28)",
                            }}
                        />
                    )}
                </NavLink>
            ))}
        </nav>
    );
}
