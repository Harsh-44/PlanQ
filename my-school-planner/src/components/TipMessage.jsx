// src/components/TipMessage.jsx
import ChatbotIcon from "../assets/icons/Outlined/chatbot_outline.svg";
import CloseIcon from "../assets/icons/Outlined/close_circled_outline.svg";

export default function TipMessage({ title, body, onClose }) {
    return (
        <div className="rounded-4xl bg-[#F5FCFF] px-4 py-4">

            {/* Top Row: Icon + Title + Close */}
            <div className="flex items-center">

                {/* Chatbot Icon */}
                <img
                    src={ChatbotIcon}
                    alt="Tip Icon"
                    className="h-[22px] w-[22px] mr-2 opacity-90"
                />

                {/* Title */}
                <div className="flex-1 text-[16px] font-bold text-[#017484]">
                    {title}
                </div>

                {/* Close Button (optional) */}
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex items-center justify-center h-[26px] w-[26px] rounded-full bg-[#F2FDFF] border-0"
                        aria-label="Dismiss tip"
                    >
                        <img
                            src={CloseIcon}
                            alt="Close"
                            className="h-[16px] w-[16px] opacity-65"
                        />
                    </button>
                )}
            </div>

            {/* Body Text */}
            <div className="text-[11px] leading-snug text-[#7BA7AC] mt-1">
                {body}
            </div>
        </div>
    );
}
