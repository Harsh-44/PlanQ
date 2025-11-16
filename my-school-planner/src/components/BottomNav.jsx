import { NavLink } from "react-router-dom";
import "./BottomNav.css";

export default function BottomNav() {
    return (
        <nav className="bottom-nav">
            <NavLink to="/" end>🏠</NavLink>
            <NavLink to="/chatbot">💬</NavLink>
            <NavLink to="/calendar">📅</NavLink>
            <NavLink to="/resources">📁</NavLink>
            <NavLink to="/settings">⚙️</NavLink>
        </nav>
    );
}
