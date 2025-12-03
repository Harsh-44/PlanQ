// src/components/chatbot/ChatMessageList.jsx
import React, { useEffect, useRef } from "react";
import TypingDots from "./TypingDots.jsx";

export default function ChatMessageList({ messages, isTyping }) {
    const bottomRef = useRef(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isTyping]);

    return (
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">

            {/* --- Bubble Animation Styles --- */}
            <style>
                {`
                @keyframes bubblePopIn {
                    0% {
                        opacity: 0;
                        transform: translateY(6px) scale(0.97);
                    }
                    60% {
                        opacity: 1;
                        transform: translateY(0px) scale(1.02);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0px) scale(1);
                    }
                }

                .bubble-pop {
                    animation: bubblePopIn 0.26s ease-out;
                }
                `}
            </style>

            {messages.map((msg) => (
                <div
                    key={msg.id}
                    className={`flex w-full ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                >
                    <div
                        className={`
                            max-w-[80%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed bubble-pop
                            ${
                            msg.role === "user"
                                ? "bg-teal-700 text-white"
                                : "bg-gray-100 text-gray-800"
                        }
                        `}
                    >
                        {msg.content}
                    </div>
                </div>
            ))}

            {isTyping && (
                <div className="flex w-full justify-start">
                    <div className="max-w-[80%] rounded-2xl px-4 py-2 bg-gray-100 bubble-pop">
                        <TypingDots />
                    </div>
                </div>
            )}

            <div ref={bottomRef} />
        </div>
    );
}
