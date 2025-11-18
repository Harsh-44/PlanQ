// src/components/DeadlineCard.jsx
import ClockIcon from "../assets/icons/Outlined/clock_outline.svg?url";

export default function DeadlineCard({
                                         title,
                                         notes,
                                         timeLabel,
                                         taskTime, // "HH:MM"
                                         onView
                                     }) {

    function getUrgencyColor() {
        if (!taskTime) return "#2ECC71";

        const [h, m] = taskTime.split(":").map(Number);
        const now = new Date();
        const deadline = new Date();
        deadline.setHours(h, m, 0, 0);

        const diffHours = (deadline - now) / (1000 * 60 * 60);

        if (diffHours <= 1) return "#FF6B6B"; // Red
        if (diffHours <= 4) return "#F5C542"; // Yellow
        return "#2ECC71"; // Green
    }

    const urgencyColor = getUrgencyColor();

    return (
        <div
            className="rounded-[26px] bg-[#F2FDFF] px-[18px] py-[14px] shadow-[0_2px_8px_rgba(0,0,0,0.02)] cursor-pointer"
            onClick={() => onView && onView({ title, notes, time: timeLabel, type: "deadline" })}
        >
            {/* HEADER */}
            <div className="mb-2 flex items-center">
                <div className="mr-[10px] h-4 w-4 rounded-full border-[3px] border-[#57B7FF]" />
                <div className="flex-1 text-[17px] font-bold text-[#035C67]">{title}</div>

                <div className="rounded-full bg-[#FFD7F5] px-[10px] py-1 text-[12px] font-semibold text-[#B1459D]">
                    Deadline
                </div>
            </div>

            {/* NOTES */}
            {notes && (
                <div className="mb-2 ml-[26px] text-[13px] text-[#7BA7AC]">
                    {notes}
                </div>
            )}

            {/* TIME */}
            <div
                className="ml-[26px] flex items-center gap-[6px] text-[14px] font-semibold"
                style={{ color: urgencyColor }}
            >
                <img
                    src={ClockIcon}
                    alt="Clock"
                    className="w-[14px] h-[14px]"
                    style={{
                        filter:
                            urgencyColor === "#FF6B6B"
                                ? "invert(47%) sepia(94%) saturate(2561%) hue-rotate(347deg) brightness(101%) contrast(101%)"
                                : urgencyColor === "#F5C542"
                                    ? "invert(86%) sepia(49%) saturate(804%) hue-rotate(349deg) brightness(98%) contrast(93%)"
                                    : "invert(61%) sepia(41%) saturate(656%) hue-rotate(81deg) brightness(97%) contrast(91%)",
                    }}
                />
                <span>{timeLabel}</span>
            </div>
        </div>
    );
}
