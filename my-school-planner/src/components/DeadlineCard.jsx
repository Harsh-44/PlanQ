// src/components/DeadlineCard.jsx
import ClockIcon from "../assets/icons/Outlined/clock_outline.svg?url";

export default function DeadlineCard({
                                         title,
                                         notes,
                                         timeLabel,
                                         taskTime, // "HH:MM"
                                         eventDate,
                                         categoryColor = "#57B7FF",
                                         onView
                                     }) {
    // --- Build a proper Date for the deadline ---
    function getDeadlineDateTime() {
        if (!eventDate || !taskTime) return null;

        const [hours, minutes] = taskTime.split(":").map(Number);
        const fullDate = new Date(eventDate);
        fullDate.setHours(hours, minutes, 0, 0);
        return fullDate;
    }

    // --- Urgency color based on time remaining ---
    function getUrgencyColor() {
        const deadline = getDeadlineDateTime();
        if (!deadline) return "#2E8B57";

        const now = new Date();
        const diffHours = (deadline - now) / (1000 * 60 * 60);

        if (diffHours <= 1) return "#E85050";
        if (diffHours <= 4) return "#DAA41A";
        return "#2E8B57";
    }

    const urgencyColor = getUrgencyColor();

    // --- Remaining / overdue label ---
    function getRemainingLabel() {
        const deadline = getDeadlineDateTime();
        if (!deadline) return "";

        const now = new Date();
        const diffMs = deadline - now;
        const diffMinutes = Math.abs(Math.round(diffMs / (1000 * 60)));
        const diffHours = diffMinutes / 60;

        // Overdue
        if (diffMs < 0) {
            if (diffHours > 10) return "Overdue";

            const hours = Math.floor(diffMinutes / 60);
            const minutes = diffMinutes % 60;

            if (hours >= 24) {
                const days = Math.floor(hours / 24);
                return `Overdue by ${days} day${days > 1 ? "s" : ""}`;
            }

            let formatted = "";
            if (hours > 0) formatted += `${hours}h `;
            if (minutes > 0) formatted += `${minutes}m`;

            return `Overdue by ${formatted}`;
        }

        // Upcoming
        if (diffHours >= 24) {
            const days = Math.floor(diffHours / 24);
            return `Due in ${days} day${days > 1 ? "s" : ""}`;
        }

        if (diffMinutes < 1) return "Now";

        const hours = Math.floor(diffMinutes / 60);
        const minutes = diffMinutes % 60;

        let formatted = "";
        if (hours > 0) formatted += `${hours}h `;
        if (minutes > 0) formatted += `${minutes}m`;

        return `Due in ${formatted}`;
    }

    const timeLabelText = getRemainingLabel();

    // --- Normalize hex to 90% opacity ---
    function with90Opacity(hex) {
        if (!hex || typeof hex !== "string") return hex;

        // #RRGGBB
        if (hex.length === 7 && hex.startsWith("#")) {
            return hex + "E6";
        }

        // #RRGGBBAA → strip old alpha, add E6
        if (hex.length === 9 && hex.startsWith("#")) {
            return hex.slice(0, 7) + "40";
        }

        // Anything else (e.g. rgb(), var(), malformed) → leave as-is
        return hex;
    }

    const translucentColor = with90Opacity(categoryColor);

    return (
        <div
            className="rounded-[26px] bg-[#F2FDFF] px-[18px] py-[14px] shadow-[0_2px_8px_rgba(0,0,0,0.02)] cursor-pointer"
            onClick={() => onView && onView({ title, notes, time: timeLabel, type: "deadline" })}
        >
            {/* HEADER */}
            <div className="mb-2 flex items-center">
                {/* Category Dot (90% opacity, solid border) */}
                <div
                    className="mr-[10px] h-4 w-4 rounded-full border-[2px]"
                    style={{
                        background: translucentColor,
                        borderColor: categoryColor,
                    }}
                />

                <div className="flex-1 text-[17px] font-bold text-[#035C67]">
                    {title}
                </div>
            </div>

            {/* NOTES (single-line truncated) */}
            {notes && (
                <div
                    className="mb-2 ml-2 text-[13px] text-[#7BA7AC] truncate"
                    style={{ maxWidth: "90%" }}
                >
                    {notes}
                </div>
            )}

            {/* FOOTER ROW */}
            <div className="ml-2 flex items-center justify-between">
                {/* Time + icon */}
                <div
                    className="flex items-center gap-[6px] text-[14px] font-semibold"
                    style={{ color: urgencyColor }}
                >
                    <img
                        src={ClockIcon}
                        alt="Clock"
                        className="w-[14px] h-[14px]"
                        style={{
                            filter: `
                                brightness(0)
                                saturate(100%)
                                invert(48%)
                                sepia(30%)
                                saturate(600%)
                                hue-rotate(${urgencyColor === "#E85050" ? 340 : urgencyColor === "#DAA41A" ? 10 : 80}deg)
                                contrast(95%)
                            `,
                        }}
                    />
                    <span>{timeLabel}</span>
                </div>

                {/* Dynamic urgency text */}
                {timeLabelText && (
                    <div className="text-[12px] font-medium" style={{ color: urgencyColor }}>
                        {timeLabelText}
                    </div>
                )}
            </div>
        </div>
    );
}
