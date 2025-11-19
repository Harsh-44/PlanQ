import { useEffect, useRef } from "react";

export default function ChatMessageList({ messages }) {
    const bottomRef = useRef(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    return (
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((msg) => (
                <div
                    key={msg.id}
                    className={`flex w-full ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                >
                    <div
                        className={`max-w-[80%] rounded-xl px-4 py-3 text-[13px] leading-relaxed ${
                            msg.role === "user"
                                ? "bg-teal-700 text-white"
                                : "bg-gray-100 text-gray-800"
                        }`}
                    >
                        {msg.content}
                    </div>
                </div>
            ))}
            <div ref={bottomRef} />
        </div>
    );
}
