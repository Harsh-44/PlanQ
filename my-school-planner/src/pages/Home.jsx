// src/pages/Home.jsx
import { useState, useEffect } from "react";
import { getTasks } from "../services/tasks";
import { getEvents } from "../services/events";

import AddTaskButton from "../components/AddTaskButton";
import SegmentedTabs from "../components/SegmentedTabs";
import UpcomingTaskCard from "../components/TaskCard";
import TipMessage from "../components/TipMessage";
import ScheduleTimeline from "../components/ScheduleTimeline";
import TaskModal from "../components/TaskModal";

function formatTime12h(t) {
    if (!t) return "";
    const [hStr, mStr] = t.split(":");
    let h = parseInt(hStr, 10);
    const suffix = h >= 12 ? "PM" : "AM";
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return `${h}:${mStr} ${suffix}`;
}

function mapEventsToTimelineItems(events) {
    if (!events || events.length === 0) return [];
    return events.map((e) => ({
        id: e.id,
        start: e.is_all_day ? "All day" : formatTime12h(e.start_time),
        end: e.is_all_day ? "" : formatTime12h(e.end_time),
        title: e.title || "Untitled event",
        professor: e.categories?.name || "", // placeholder usage
        pillar: "", // you can map pillar later
    }));
}

export default function Home() {
    const [tasks, setTasks] = useState([]);
    const [events, setEvents] = useState([]);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showTip, setShowTip] = useState(true);

    // Reusable fetch for both tasks + events
    async function refreshData() {
        try {
            const [tasksData, eventsData] = await Promise.all([
                getTasks(),
                getEvents(),
            ]);
            setTasks(tasksData || []);
            setEvents(eventsData || []);
        } catch (err) {
            console.error(err);
            alert("Failed to load tasks/events. Check console for details.");
        }
    }

    // Load on mount
    useEffect(() => {
        refreshData();
    }, []);

    function truncate(text, max = 60) {
        if (!text) return "";
        return text.length > max ? text.slice(0, max) + "..." : text;
    }

    function formatTaskTime(t) {
        return formatTime12h(t);
    }

    const scheduleItems = mapEventsToTimelineItems(events);

    // ----- Tab contents for SegmentedTabs -----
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
                        <div className="text-[14px] text-[#4E7E84]">
                            {tasks.length || 0} tasks
                        </div>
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
            content: (
                <ScheduleTimeline
                    items={scheduleItems.length ? scheduleItems : undefined}
                />
            ),
        },
        {
            id: "todos",
            label: "To-dos",
            content: (
                <div className="space-y-2 rounded-[22px] bg-[#F2FDFF] px-4 py-4 text-[14px] text-[#4E7E84]">
                    {tasks.length === 0 && (
                        <p className="m-0 text-[#7BA7AC]">
                            No to-dos yet. Tap the + button to add one!
                        </p>
                    )}

                    {tasks.map((t) => (
                        <div
                            key={t.id}
                            className="flex items-center justify-between rounded-[16px] bg-white px-3 py-2"
                        >
                            <div className="flex items-center gap-2">
                                <span className="h-3 w-3 rounded-full border-[3px] border-[#57B7FF]" />
                                <span className="text-[14px] font-semibold text-[#035C67]">
                  {t.title || "Untitled"}
                </span>
                            </div>
                            <span className="text-[12px] font-medium text-[#FF6B6B]">
                {formatTaskTime(t.time)}
              </span>
                        </div>
                    ))}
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
                        <h2 className="m-0 text-xl font-bold text-[#086C76]">
                            Hey Ashley! 👋
                        </h2>
                        <p className="m-0 text-[13px] font-medium text-[#086C76]">
                            Ready to be productive?
                        </p>
                    </div>

                    {/* Avatar placeholder */}
                    <div className="ml-auto h-11 w-11 rounded-full border-[3px] border-[#E6FAFF] bg-[#F5D9E6]" />
                </div>

                {/* TIP MESSAGE (chatbot info) */}
                {showTip && (
                    <TipMessage
                        icon="🔁"
                        title="Get help, stay on track"
                        body="head over to the chatbot to upload your schedule to extract deadlines, or quickly add tasks (and more!)"
                        onClose={() => setShowTip(false)}
                    />
                )}

                {/* UPCOMING */}
                <div className="mb-3">
                    <h3 className="m-0 text-lg font-semibold text-[#017484]">
                        Upcoming
                    </h3>
                </div>

                <div className="mb-6 space-y-3">
                    {tasks.map((t) => (
                        <UpcomingTaskCard
                            key={t.id}
                            title={t.title || "Untitled task"}
                            notes={t.notes ? truncate(t.notes) : ""}
                            timeLabel={formatTaskTime(t.time)}
                            status="To-do"
                        />
                    ))}

                    {tasks.length === 0 && (
                        <p className="mt-1 text-[14px] text-[#7BA7AC]">
                            No tasks yet. Tap the + button to add your first task!
                        </p>
                    )}
                </div>

                {/* PLANNER */}
                <div className="mb-3">
                    <h3 className="m-0 text-lg font-semibold text-[#017484]">Planner</h3>
                </div>

                <SegmentedTabs tabs={plannerTabs} defaultTabId="overview" />
            </div>

            {/* Floating Add Task Button */}
            <AddTaskButton onClick={() => setShowTaskModal(true)} />

            {/* Task/Event Modal */}
            {showTaskModal && (
                <TaskModal onClose={() => setShowTaskModal(false)} refresh={refreshData} />
            )}
        </>
    );
}
