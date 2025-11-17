// src/components/TipMessage.jsx

export default function TipMessage({ icon = "💡", title, body, onClose }) {
    return (
        <div className="mb-6 rounded-4xl bg-[#E6FAFF] px-4 py-4">
            {/* Top row: icon + title + close */}
            <div className="flex items-center">
                {/* Icon bubble */}
                <div className="flex h-4 w-4 mr-2 items-center justify-center">
                    {icon}
                </div>

                {/* Title */}
                <div className="flex-1 text-[16px] font-bold text-[#017484]">
                    {title}
                </div>

                {/* Close button (optional) */}
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-[26px] w-[26px] items-center justify-center rounded-full border-0 bg-[#F2FDFF] text-[18px] text-[#7BA7AC]"
                        aria-label="Dismiss tip"
                    >
                        ×
                    </button>
                )}
            </div>

            {/* Second row: body text, aligned under title */}
            <div className="text-[11px] leading-snug text-[#7BA7AC]">
                {body}
            </div>
        </div>
    );
}
