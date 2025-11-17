import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BottomNav from "./components/BottomNav";

import Home from "./pages/Home";
import Chatbot from "./pages/Chatbot";
import Calendar from "./pages/Calendar";
import Resources from "./pages/Resources";
import Settings from "./pages/Settings";

export default function App() {
    return (
        <Router>
            <div className="app-container w-full min-h-screen relative bg-white">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/chatbot" element={<Chatbot />} />
                    <Route path="/calendar" element={<Calendar />} />
                    <Route path="/resources" element={<Resources />} />
                    <Route path="/settings" element={<Settings />} />
                </Routes>
                <BottomNav />
            </div>
        </Router>
    );
}
