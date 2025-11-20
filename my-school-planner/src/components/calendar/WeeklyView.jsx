import { useState, useRef } from "react";

function getWeekDates(baseDate) {
    const d = new Date(baseDate);
    const weekday = (d.getDay() + 6) % 7; // start Monday
    d.setDate(d.getDate() - weekday);

    return [...Array(7)].map((_, i) => {
        const day = new Date(d);
        day.setDate(d.getDate() + i);
        return day;
    });
}

function formatTime12h(t) {
    if (!t) return "";
    const [hStr, mStr] = t.split(":");
    let h = +hStr;
    const suffix = h >= 12 ? "PM" : "AM";
    h = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h}:${mStr} ${suffix}`;
}

/**
 * WeeklyView now supports:
 *  onSelect(item) → open details modal
 */
export default function WeeklyView({ tasks, events, onSelect }) {
    const [startDate, setStartDate] = useState(new Date("2025-09-22"));
    const todayISO = new Date().toISOString().slice(0, 10);

    const containerRef = useRef(null);

    function animateWeekChange(delta) {
        if (!containerRef.current) return;

        containerRef.current.style.opacity = 0;
        containerRef.current.style.transform = `translateY(${delta > 0 ? "12px" : "-12px"}) scale(0.97)`;

        setTimeout(() => {
            const newDate = new Date(startDate);
            newDate.setDate(newDate.getDate() + delta * 7);
            setStartDate(newDate);

            setTimeout(() => {
                if (containerRef.current) {
                    containerRef.current.style.opacity = 1;
                    containerRef.current.style.transform = "translateY(0) scale(1)";
                }
            }, 10);
        }, 160);
    }

    const weekDates = getWeekDates(startDate);

    return (
        <div className="space-y-2">
            {/* ---------- Week Navigation ---------- */}
            <div className="flex border-b border-[#D6EBED] items-center justify-between select-none">
                <button
                    onClick={() => animateWeekChange(-1)}
                    style={{ padding: "6px", transition: "transform .15s", borderRadius: "50%" }}
                    onTouchStart={(e) => (e.currentTarget.style.transform = "scale(0.9)")}
                    onTouchEnd={(e) => (e.currentTarget.style.transform = "scale(1)")}
                    className="text-[#017484] text-xl font-bold"
                >
                    ‹
                </button>

                <div className="text-[14px] font-semibold text-[#017484]">
                    Week of{" "}
                    {startDate.toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                    })}
                </div>

                <button
                    onClick={() => animateWeekChange(1)}
                    style={{ padding: "6px", transition: "transform .15s", borderRadius: "50%" }}
                    onTouchStart={(e) => (e.currentTarget.style.transform = "scale(0.9)")}
                    onTouchEnd={(e) => (e.currentTarget.style.transform = "scale(1)")}
                    className="text-[#017484] text-xl font-bold"
                >
                    ›
                </button>
            </div>

            {/* ---------- Agenda List ---------- */}
            <div
                ref={containerRef}
                style={{ transition: "all .25s ease" }}
                className="overflow-hidden"
            >
                {weekDates.map((day) => {
                    const iso = day.toISOString().slice(0, 10);
                    const dayTasks = tasks.filter((t) => t.date === iso);
                    const dayEvents = events.filter((e) => e.date === iso);
                    const isToday = iso === todayISO;

                    return (
                        <div
                            key={iso}
                            style={{
                                background: isToday ? "#DDF7FF" : "white",
                                padding: "22px 18px",
                                borderBottom: "1px solid #D6EBED",
                                borderLeft: isToday ? "6px solid #00C5C7" : "6px solid transparent",
                                transition: "all .25s ease",
                            }}
                        >
                            <div className="flex gap-4 items-start">
                                {/* DATE COLUMN */}
                                <div className="flex flex-col items-center w-[50px]">
                                    <div className="text-[24px] mb-1 font-bold text-[#3A4E52] leading-5">
                                        {day.getDate()}
                                    </div>
                                    <div className="text-[10px] text-[#4E7E84] text-center truncate">
                                        {day.toLocaleDateString("en-US", { weekday: "long" })}
                                    </div>
                                </div>

                                {/* EVENTS + TASKS COLUMN */}
                                <div className="flex-1 space-y-1">
                                    {dayEvents.length === 0 && dayTasks.length === 0 && (
                                        <p className="text-[13px] text-[#8FB1B5]">No events or tasks</p>
                                    )}

                                    {/* Events */}
                                    {dayEvents.length > 0 && (
                                        <div className="mb-1">
                                            <div className="text-[11px] font-semibold text-[#4E7E84] mb-1">
                                                Events
                                            </div>
                                            {dayEvents.map((event) => (
                                                <div
                                                    key={event.id}
                                                    onClick={() => onSelect && onSelect(event)}
                                                    className="flex items-center gap-3 mb-1 select-none cursor-pointer"
                                                    style={{ transition: "transform .15s" }}
                                                    onTouchStart={(e) => (e.currentTarget.style.transform = "scale(0.98)")}
                                                    onTouchEnd={(e) => (e.currentTarget.style.transform = "scale(1)")}
                                                >
                                                    <div
                                                        style={{
                                                            width: "4px",
                                                            height: "26px",
                                                            borderRadius: "4px",
                                                            backgroundColor: event.color,
                                                        }}
                                                    />
                                                    <span className="text-[10px] text-[#222] font-medium w-[50px]">
                                                        {formatTime12h(event.time)}
                                                    </span>
                                                    <span
                                                        className="text-[12px] text-[#000] font-semibold whitespace-nowrap overflow-hidden text-ellipsis"
                                                        style={{ maxWidth: "60%" }}
                                                    >
                                                        {event.title}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Tasks */}
                                    {dayTasks.length > 0 && (
                                        <div>
                                            <div className="text-[11px] font-semibold text-[#4E7E84] mb-1">
                                                Tasks
                                            </div>
                                            {dayTasks.map((task) => (
                                                <div
                                                    key={task.id}
                                                    onClick={() => onSelect && onSelect(task)}
                                                    className="flex items-center gap-3 mb-1 select-none cursor-pointer"
                                                    style={{ transition: "transform .15s" }}
                                                    onTouchStart={(e) => (e.currentTarget.style.transform = "scale(0.98)")}
                                                    onTouchEnd={(e) => (e.currentTarget.style.transform = "scale(1)")}
                                                >
                                                    <div
                                                        style={{
                                                            width: "4px",
                                                            height: "26px",
                                                            borderRadius: "4px",
                                                            backgroundColor: task.color,
                                                        }}
                                                    />
                                                    <span className="text-[10px] text-[#222] font-medium w-[50px]">
                                                        {formatTime12h(task.time)}
                                                    </span>
                                                    <span
                                                        className="text-[12px] text-[#000] font-semibold whitespace-nowrap overflow-hidden text-ellipsis"
                                                        style={{ maxWidth: "60%" }}
                                                    >
                                                        {task.title}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
