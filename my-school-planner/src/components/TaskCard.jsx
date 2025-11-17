// src/components/UpcomingTaskCard.jsx

export default function UpcomingTaskCard({
                                             title,
                                             notes,
                                             timeLabel,
                                             status = "To-do",
                                         }) {
    return (
        <div className="rounded-[26px] bg-[#F2FDFF] px-[18px] py-[14px] shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="mb-2 flex items-center">
                <div className="mr-[10px] h-4 w-4 rounded-full border-[3px] border-[#57B7FF]" />
                <div className="flex-1 text-[17px] font-bold text-[#035C67]">
                    {title}
                </div>
                <div className="rounded-full bg-[#FFD7F5] px-[10px] py-1 text-[12px] font-semibold text-[#B1459D]">
                    {status}
                </div>
            </div>

            {notes && (
                <div className="mb-2 ml-[26px] text-[13px] text-[#7BA7AC]">
                    {notes}
                </div>
            )}

            <div className="ml-[26px] flex items-center text-[14px] font-semibold text-[#FF6B6B]">
                <span className="mr-1">🕒</span>
                <span>{timeLabel}</span>
            </div>
        </div>
    );
}
