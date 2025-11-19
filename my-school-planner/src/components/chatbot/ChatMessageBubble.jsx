// src/components/chatbot/ChatMessageBubble.jsx
import React from "react";

export default function ChatMessageBubble({ role, children }) {
    const isUser = role === "user";

    return (
        <div
            className={`w-full flex mb-3 ${
                isUser ? "justify-end" : "justify-start"
            }`}
        >
            <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    isUser
                        ? "bg-teal-700 text-white rounded-br-sm"
                        : "bg-gray-100 text-gray-900 rounded-bl-sm"
                }`}
            >
                {children}
            </div>
        </div>
    );
}
