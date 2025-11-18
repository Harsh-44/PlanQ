// src/components/calendar/MonthlyCalendar.jsx
import { useState } from "react";
import {
    getMonthMatrix,
    toISODate,
    isSameDay,
    WEEKDAY_LABELS_CONST,
} from "../../pages/Calendar";

export default function MonthlyCalendar({
                                            baseDate,
                                            selectedDate,
                                            tasksByDate,
                                            onSelectDate,
                                            onExpandListBySwipe,
                                        }) {

    const [visibleMonth, setVisibleMonth] = useState(baseDate);
    const monthMatrix = getMonthMatrix(visibleMonth);

    /* --- Month Navigation --- */
    function changeMonth(delta) {
        const nextMonth = new Date(visibleMonth);
        nextMonth.setMonth(nextMonth.getMonth() + delta);
        setVisibleMonth(nextMonth);
    }

    /* --- Swipe Expand --- */
    const touchStartRef = { current: null };

    function handleTouchStart(e) {
        if (e.touches.length !== 1) return;
        touchStartRef.current = e.touches[0].clientY;
    }

    function handleTouchMove(e) {
        if (touchStartRef.current == null) return;

        const dy = e.touches[0].clientY - touchStartRef.current;
        if (dy > 35) {
            touchStartRef.current = null;
            onExpandListBySwipe();
        }
    }

    return (
        <div
            className="select-none"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
        >
            {/* --- Month Header --- */}
            <div className="flex items-center justify-between mb-2">
                <button onClick={() => changeMonth(-1)} className="text-[#017484] text-xl font-bold p-1">
                    ‹
                </button>

                <span className="text-[15px] font-semibold text-[#017484]">
                    {visibleMonth.toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                    })}
                </span>

                <button onClick={() => changeMonth(1)} className="text-[#017484] text-xl font-bold p-1">
                    ›
                </button>
            </div>

            {/* --- Weekday Labels --- */}
            <div className="grid grid-cols-7 mb-2 text-[11px] text-[#7BA7AC] font-medium text-center">
                {WEEKDAY_LABELS_CONST.map((d) => (
                    <div key={d}>{d}</div>
                ))}
            </div>

            {/* --- Grid --- */}
            {monthMatrix.map((week, rowIndex) => (
                <div key={rowIndex} className="grid grid-cols-7 gap-y-2">
                    {week.map((day, colIndex) => {
                        if (!day) return <div key={colIndex} className="h-16" />; // <-- increased height for blank cells

                        const iso = toISODate(day);
                        const tasks = tasksByDate.get(iso) || [];
                        const isSelected = isSameDay(day, selectedDate);
                        const isToday = isSameDay(day, new Date());

                        return (
                            <button
                                key={colIndex}
                                type="button"
                                onClick={() => onSelectDate(day)}
                                className="relative flex flex-col items-center justify-start h-16 overflow-hidden"
                                // ↑ was h-12 — now taller (64px)
                            >
                                {/* Highlight */}
                                <div
                                    className="absolute rounded-[10px] transition-all ease-out"
                                    style={{
                                        inset: "4px",
                                        background: isSelected
                                            ? "#CFF4F7"
                                            : isToday
                                                ? "#F2FDFF"
                                                : "transparent",
                                    }}
                                />

                                {/* Date Label */}
                                <span className="relative z-10 text-[12px] font-semibold text-[#017484] mt-[3px]">
                        {day.getDate().toString().padStart(2, "0")}
                    </span>

                                {/* Pills */}
                                <div
                                    className="relative z-10 flex flex-col items-center gap-[2px] mt-[4px]"
                                    style={{ maxWidth: "44px", overflow: "hidden" }}
                                    // ↑ wider spacing because we increased height
                                >
                                    {tasks.slice(0, 2).map((t) => (
                                        <span
                                            key={t.id}
                                            className="px-[4px] rounded-[5px] text-white text-[9px] leading-[12px] truncate"
                                            style={{
                                                backgroundColor: t.color,
                                                maxWidth: "44px"
                                            }}
                                        >
                                {t.title}
                            </span>
                                    ))}

                                    {tasks.length > 2 && (
                                        <span className="text-[9px] text-[#6B9EA4] font-semibold">
                                +{tasks.length - 2}
                            </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            ))}

        </div>
    );
}
