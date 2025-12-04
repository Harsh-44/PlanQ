export default function SubtaskCard({
                                        s,
                                        onToggle,
                                        onDelete,
                                        isEditing
                                    }) {
    const checked = s.done;

    return (
        <div
            className="flex items-center gap-3 px-3 py-2 rounded-xl border border-[#A1DADD] bg-white transition-all"
            style={{
                opacity: checked ? 0.45 : 1,
                transform: checked ? "scale(0.98)" : "scale(1)",
                transition: "0.25s ease"
            }}
        >
            {/* Checkbox */}
            <button
                onClick={onToggle}
                disabled={!isEditing}
                className="h-[26px] w-[26px] rounded-full border border-[#7BA7AC] flex items-center justify-center transition-all"
                style={{
                    background: checked ? "#7BA7AC" : "transparent",
                    color: "white"
                }}
            >
                {checked ? "✓" : ""}
            </button>

            {/* Title */}
            <span
                className={`flex-1 text-[15px] ${
                    checked ? "line-through opacity-60" : "text-[#02646E]"
                }`}
            >
                {s.title}
            </span>

            {isEditing && (
                <button
                    onClick={onDelete}
                    className="text-[#7BA7AC] text-[14px] font-bold px-1"
                >
                    ✕
                </button>
            )}
        </div>
    );
}
