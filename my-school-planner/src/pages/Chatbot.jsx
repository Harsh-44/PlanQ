// src/components/Chatbot.jsx
import { useState } from "react";
import ChatbotSidebar from "../components/chatbot/ChatbotSidebar.jsx";

import SidebarIcon from "../assets/icons/Outlined/sidebar_outline.svg";
import AttachmentIcon from "../assets/icons/Outlined/attachment_outline.svg";
import ArrowIcon from "../assets/icons/Outlined/arrow_outline.svg";

export default function Chatbot() {
    const [message, setMessage] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="h-[85vh] flex flex-col bg-white relative overflow-hidden">

            {/* SIDEBAR */}
            <ChatbotSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* BACKDROP */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            {/* HEADER */}
            <header className="p-4 flex items-center justify-between relative z-10">
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="p-2 border rounded-full border-teal-700"
                >
                    <img src={SidebarIcon} alt="menu" className="w-5 h-5" />
                </button>
            </header>

            {/* MAIN CONTENT */}
            <main className="flex-1 flex flex-col justify-center items-center text-center px-8 relative z-10">
                <h1 className="text-4xl font-bold text-teal-700">PlanQ AI</h1>

                <p className="text-gray-600 mt-2 text-[14px] max-w-[90%]">
                    Choose from one of the suggested prompts below!
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-4 max-w-xs">
                    <button className="px-4 py-3 text-teal-700 border border-teal-700 rounded-full font-semibold text-xs transition-all active:scale-95">
                        Plan my week
                    </button>

                    <button className="px-3 py-3 text-teal-700 border border-teal-700 rounded-full font-semibold text-xs transition-all active:scale-95">
                        Upload course handouts
                    </button>
                </div>
            </main>

            {/* FOOTER CHAT INPUT */}
            <footer className="px-4 py-6 flex items-center gap-3 bg-white relative z-10">

                {/* Attachment */}
                <button className="p-3 rounded-full border border-teal-700 flex items-center justify-center">
                    <img src={AttachmentIcon} alt="attach" className="w-5 h-5" />
                </button>

                {/* Input */}
                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="I'm ready"
                        className="w-full border text-center font-semibold text-black rounded-full pr-12 px-4 py-3 border-teal-700 text-[12px] outline-none"
                    />
                </div>
            </footer>
        </div>
    );
}
