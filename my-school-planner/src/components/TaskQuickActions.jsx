import { useState } from "react";

export default function TaskQuickActions({
                                             dateLabel,
                                             onDateClick,
                                             onPriorityClick,
                                             onReminderClick,
                                             onMoreClick
                                         }) {
    return (
        <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar">

            {/* Date pill */}
            <button
                onClick={onDateClick}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#E8FFEC] text-[#0A8A10] text-[13px] font-medium whitespace-nowrap"
            >
                📅 {dateLabel}
            </button>

            {/* Priority */}
            <button
                onClick={onPriorityClick}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#777] text-[13px] text-[#ddd] whitespace-nowrap"
            >
                ⚡ Priority
            </button>

            {/* Reminder */}
            <button
                onClick={onReminderClick}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#777] text-[13px] text-[#ddd] whitespace-nowrap"
            >
                ⏰ Reminder
            </button>

            {/* More (repeat, labels, etc — just like Todoist) */}
            <button
                onClick={onMoreClick}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#777] text-[13px] text-[#ddd] whitespace-nowrap"
            >
                ⋯ More
            </button>
        </div>
    );
}
