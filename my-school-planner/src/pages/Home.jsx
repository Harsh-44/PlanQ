import { useState, useEffect } from "react";
import { getTasks } from "../services/tasks";
import { getEvents } from "../services/events";

import AddTaskButton from "../components/AddTaskButton";
import SegmentedTabs from "../components/SegmentedTabs";
import UpcomingTaskCard from "../components/TaskCard";
import TipMessage from "../components/TipMessage";
import ScheduleTimeline from "../components/ScheduleTimeline";
import TaskModal from "../components/TaskModal";
import DateHeader from "../components/DateHeader"; // ⬅ NEW

function formatTime12h(t) {
    if (!t) return "";
    const [hStr, mStr] = t.split(":");
    let h = parseInt(hStr, 10);
    const suffix = h >= 12 ? "PM" : "AM";
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return `${h}:${mStr} ${suffix}`;
}

const sameDay = (d1, d2) =>
    new Date(d1).toDateString() === new Date(d2).toDateString();

function mapEvents(events, selectedDate) {
    return events
        .filter(e => sameDay(e.start_date, selectedDate))
        .map(e => ({
            id: e.id,
            start: e.is_all_day ? "All day" : formatTime12h(e.start_time),
            end: e.is_all_day ? "" : formatTime12h(e.end_time),
            title: e.title || "Untitled event",
        }));
}

export default function Home() {
    const [tasks, setTasks] = useState([]);
    const [events, setEvents] = useState([]);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showTip, setShowTip] = useState(true);

    const [selectedDate, setSelectedDate] = useState(new Date()); // ⬅ NEW

    async function refreshData() {
        try {
            const [tasksData, eventsData] = await Promise.all([getTasks(), getEvents()]);
            setTasks(tasksData || []);
            setEvents(eventsData || []);
        } catch (err) {
            console.error(err);
        }
    }

    useEffect(() => {
        refreshData();
    }, []);

    const scheduleItems = mapEvents(events, selectedDate);

    const plannerTabs = [
        {
            id: "overview",
            label: "Overview",
            content: (
                <div className="flex gap-3">
                    <div className="flex-1 rounded-[22px] bg-[#F2FDFF] px-3 py-[14px]">
                        <div className="mb-2 text-[24px]">🔖</div>
                        <div className="text-[14px] text-[#4E7E84]">3 Classes</div>
                    </div>
                    <div className="flex-1 rounded-[22px] bg-[#F2FDFF] px-3 py-[14px]">
                        <div className="mb-2 text-[24px]">📋</div>
                        <div className="text-[14px] text-[#4E7E84]">{tasks.length} tasks</div>
                    </div>
                    <div className="flex-1 rounded-[22px] bg-[#F2FDFF] px-3 py-[14px]">
                        <div className="mb-2 text-[24px]">🔔</div>
                        <div className="text-[14px] text-[#4E7E84]">4 reminders</div>
                    </div>
                </div>
            ),
        },
        {
            id: "schedule",
            label: "Schedule",
            content: <ScheduleTimeline items={scheduleItems.length ? scheduleItems : undefined} />,
        },
        {
            id: "todos",
            label: "To-dos",
            content: (
                <div className="space-y-2 rounded-[22px] bg-[#F2FDFF] px-4 py-4 text-[14px] text-[#4E7E84]">
                    {tasks
                        .filter(t => sameDay(t.date, selectedDate)) // ⬅ Only today's tasks
                        .map(t => (
                            <div
                                key={t.id}
                                className="flex items-center justify-between rounded-[16px] bg-white px-3 py-2"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-full border-[3px] border-[#57B7FF]" />
                                    <span className="text-[14px] font-semibold text-[#035C67]">
                                        {t.title}
                                    </span>
                                </div>
                                <span className="text-[12px] font-medium text-[#FF6B6B]">
                                    {formatTime12h(t.time)}
                                </span>
                            </div>
                        ))}

                    {tasks.filter(t => sameDay(t.date, selectedDate)).length === 0 && (
                        <p className="text-[#7BA7AC] text-[13px]">No tasks for this day.</p>
                    )}
                </div>
            ),
        },
    ];

    return (
        <>
            <div className="min-h-screen bg-white px-5 pb-[140px]">
                {/* HEADER */}
                <div className="py-4 flex items-center">
                    <div>
                        <h2 className="m-0 text-xl font-bold text-[#086C76]">Hey Ashley! 👋</h2>
                        <p className="m-0 text-[13px] font-medium text-[#086C76]">Ready to be productive?</p>
                    </div>
                    <div className="ml-auto h-11 w-11 rounded-full border-[3px] border-[#E6FAFF] bg-[#F5D9E6]" />
                </div>

                {/* TIP */}
                {showTip && (
                    <TipMessage
                        icon="🔁"
                        title="Get help, stay on track"
                        body="head over to the chatbot to upload your schedule to extract deadlines, or quickly add tasks (and more!)"
                        onClose={() => setShowTip(false)}
                    />
                )}

                {/* 🗓️ DATE NAVIGATION */}
                <DateHeader selectedDate={selectedDate} onChange={setSelectedDate} />

                {/* UPCOMING */}
                <div className="mb-3">
                    <h3 className="m-0 text-lg font-semibold text-[#017484]">Upcoming</h3>
                </div>

                <div className="mb-6 space-y-3">
                    {tasks.map((t) => (
                        <UpcomingTaskCard
                            key={t.id}
                            title={t.title}
                            notes={t.notes}
                            timeLabel={formatTime12h(t.time)}
                            status="To-do"
                        />
                    ))}
                </div>

                {/* PLANNER */}
                <div className="mb-3">
                    <h3 className="m-0 text-lg font-semibold text-[#017484]">Planner</h3>
                </div>

                <SegmentedTabs tabs={plannerTabs} defaultTabId="overview" />
            </div>

            <AddTaskButton onClick={() => setShowTaskModal(true)} />

            {showTaskModal && <TaskModal onClose={() => setShowTaskModal(false)} refresh={refreshData} />}
        </>
    );
}
