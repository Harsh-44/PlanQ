// src/components/calendar/DayTaskList.jsx
import { formatTime12h } from "../../pages/Calendar";

function CategorySection({ group }) {
    const [open, setOpen] = useState(true);

    return (
        <div className="mb-2 rounded-[8px] overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="w-full flex items-center justify-between px-4 py-2 text-left"
                style={{ backgroundColor: group.color }}
            >
        <span className="text-[13px] font-semibold text-white">
          {group.category}
        </span>
                <span className="text-white text-[18px]">
          {open ? "▾" : "▸"}
        </span>
            </button>
            {open && (
                <div className="bg-white px-4 py-2">
                    {group.tasks.map((t) => (
                        <div
                            key={t.id}
                            className="flex items-center gap-3 py-[3px]"
                        >
                            <div
                                className="w-[3px] rounded-full"
                                style={{ backgroundColor: group.color }}
                            />
                            <div className="text-[13px] text-[#017484] flex-1">
                <span className="mr-2 text-[#FF6B6B] font-medium">
                  {formatTime12h(t.time)}
                </span>
                                {t.title}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

import { useState } from "react";

export default function DayTaskList({ dayLabel, grouped }) {
    const { categorySections, leftoverTasks } = grouped;

    return (
        <div className="mt-4">
            {/* header "10 Mon" */}
            <div className="flex items-baseline gap-2 mb-2">
        <span className="text-[22px] font-semibold text-[#017484]">
          {dayLabel.num}
        </span>
                <span className="text-[15px] text-[#017484]">
          {dayLabel.weekday}
        </span>
            </div>

            {/* category sections */}
            {categorySections.map((group) => (
                <CategorySection key={group.category} group={group} />
            ))}

            {/* leftover flat list */}
            {leftoverTasks.map((t) => (
                <div
                    key={t.id}
                    className="flex items-center gap-3 py-[4px]"
                >
                    <div
                        className="w-[3px] rounded-full"
                        style={{ backgroundColor: t.color || "#00C5C7" }}
                    />
                    <div className="text-[13px] text-[#017484] flex-1">
                        <div className="font-semibold text-[#333333]">
                            {t.time && (
                                <span className="mr-2 text-[#FF6B6B]">
                  {formatTime12h(t.time)}
                </span>
                            )}
                            {t.title}
                        </div>
                    </div>
                </div>
            ))}

            {!categorySections.length && !leftoverTasks.length && (
                <p className="text-[13px] text-[#7BA7AC]">
                    No tasks scheduled for this day.
                </p>
            )}
        </div>
    );
}
