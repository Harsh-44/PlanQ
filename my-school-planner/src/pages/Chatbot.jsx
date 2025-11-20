// src/components/Chatbot.jsx (or src/pages/Chatbot.jsx)
import { useState } from "react";
import ChatbotSidebar from "../components/chatbot/ChatbotSidebar.jsx";

import SidebarIcon from "../assets/icons/Outlined/sidebar_outline.svg";
import AttachmentIcon from "../assets/icons/Outlined/attachment_outline.svg";
import ArrowIcon from "../assets/icons/Outlined/arrow_outline.svg";

import ScenarioUploadCourseHandouts from "../components/chatbot/ScenarioUploadCourseHandouts.jsx";
import ScenarioWeeklyPrioritisation from "../components/chatbot/ScenarioWeeklyPrioritisation.jsx";

export default function Chatbot() {
    const [message, setMessage] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeScenario, setActiveScenario] = useState(null); // null | "upload-course" | "prioritise-week"

    const isScenarioRunning = activeScenario !== null;

    return (
        <div className="h-screen flex flex-col bg-white relative overflow-y-auto">
            {/* SIDEBAR */}
            <ChatbotSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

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
                <h1 className="text-lg font-semibold text-teal-700">PlanQ AI</h1>
                <div className="w-9" /> {/* spacer */}
            </header>

            {/* MAIN CONTENT */}
            <main className="flex-1 flex flex-col relative z-10">
                {!isScenarioRunning && (
                    <div className="flex-1 flex flex-col justify-center items-center text-center px-8">
                        <h2 className="text-3xl font-bold text-teal-700">
                            PlanQ AI
                        </h2>

                        <p className="text-gray-600 mt-2 text-[14px] max-w-[90%]">
                            Choose from one of the suggested prompts below!
                        </p>

                        <div className="mt-6 flex flex-wrap justify-center gap-4 max-w-xs">
                            {/* Plan my term -> upload handouts scenario */}
                            <button
                                onClick={() => setActiveScenario("upload-course")}
                                className="px-4 py-3 text-teal-700 border border-teal-700 rounded-full font-semibold text-xs transition-all active:scale-95"
                            >
                                Plan my term
                            </button>

                            {/* Prioritise my week -> weekly prioritisation scenario */}
                            <button
                                onClick={() => setActiveScenario("prioritise-week")}
                                className="px-3 py-3 text-teal-700 border border-teal-700 rounded-full font-semibold text-xs transition-all active:scale-95"
                            >
                                Prioritise my week
                            </button>
                        </div>
                    </div>
                )}

                {activeScenario === "upload-course" && (
                    <ScenarioUploadCourseHandouts onEnd={() => setActiveScenario(null)} />
                )}


                {activeScenario === "prioritise-week" && (
                    <ScenarioWeeklyPrioritisation
                        onEnd={() => setActiveScenario(null)}
                    />
                )}
            </main>
        </div>
    );
}
