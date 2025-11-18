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
import DateHeader from "../components/DateHeader";
import PlannerStatCard from "../components/PlannerStatCard";

import useToast from "../hooks/useToast";
import Toast from "../components/Toast";

// ---- ICON IMPORTS ----
import ClassesIcon from "../assets/icons/Filled/classes_fill.svg";
import TasksIcon from "../assets/icons/Filled/tasks_fill.svg";
import RemindersIcon from "../assets/icons/Filled/reminders_fill.svg";
import ChatbotIcon from "../assets/icons/Outlined/chatbot_outline.svg";
import CloseIcon from "../assets/icons/Outlined/close_circled_outline.svg";

/* ---------- Helpers ---------- */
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
        .filter((e) => sameDay(e.start_date, selectedDate))
        .map((e) => ({
            id: e.id,
            start: e.is_all_day ? "All day" : formatTime12h(e.start_time),
            end: e.is_all_day ? "" : formatTime12h(e.end_time),
            title: e.title || "Untitled event",
        }));
}

/* ---------- Page Component ---------- */
export default function Home() {
    const [tasks, setTasks] = useState([]);
    const [events, setEvents] = useState([]);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showTip, setShowTip] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [removedAnim, setRemovedAnim] = useState(null);

    const { toast, showToast, closeToast } = useToast();

    // ---- Fetch Data ----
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
        }
    }

    useEffect(() => {
        refreshData().finally(() => {
            setTimeout(() => setLoading(false), 600);
        });
    }, []);

    const scheduleItems = mapEvents(events, selectedDate);

    // ---- Complete Task ----
    function completeTask(task) {
        setRemovedAnim(task.id);

        setTimeout(() => {
            const updated = tasks.filter((t) => t.id !== task.id);
            setTasks(updated);

            showToast(`Completed "${task.title}"`, () => undo(task));
        }, 220);

        if (navigator?.vibrate) navigator.vibrate(15);
    }

    function undo(task) {
        setRemovedAnim(null);
        setTasks((prev) => [...prev, task].sort((a, b) => a.id - b.id));
    }

    /* ---------- Planner Tabs (unchanged except icons) ---------- */
    const plannerTabs = [
        {
            id: "overview",
            label: "Overview",
            content: (
                <div className="flex gap-3">
                    <PlannerStatCard icon={ClassesIcon} label="Classes" value={3} />
                    <PlannerStatCard icon={TasksIcon} label="Tasks" value={tasks.length} />
                    <PlannerStatCard icon={RemindersIcon} label="Reminders" value={4} />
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
                <div className="space-y-2 rounded-[22px] text-[14px] text-[#4E7E84]">
                    {loading && (
                        <div className="flex justify-center py-7">
                            <div
                                style={{
                                    width: "28px",
                                    height: "28px",
                                    border: "4px solid #DFF7F8",
                                    borderTopColor: "#00C5C7",
                                    borderRadius: "50%",
                                    animation: "spinAnim 0.8s linear infinite",
                                }}
                            />
                        </div>
                    )}

                    {!loading &&
                        tasks
                            .filter((t) => sameDay(t.date, selectedDate))
                            .sort((a, b) => a.time?.localeCompare(b.time))
                            .map((t) => (
                                <div
                                    key={t.id}
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        background: "white",
                                        padding: "10px 14px",
                                        borderRadius: "16px",
                                        marginBottom: "6px",
                                        transition: "all 0.25s ease",
                                        opacity: removedAnim === t.id ? 0 : 1,
                                        transform: `translateY(${
                                            removedAnim === t.id ? "8px" : "0"
                                        })`,
                                    }}
                                >
                                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                        <button
                                            onClick={() => completeTask(t)}
                                            style={{
                                                height: "24px",
                                                width: "24px",
                                                background:
                                                    removedAnim === t.id ? "#00C5C7" : "transparent",
                                                border: "3px solid #57B7FF",
                                                borderRadius: "6px",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: "14px",
                                                color: "#fff",
                                                transition: "all 0.25s ease",
                                            }}
                                        >
                                            {removedAnim === t.id ? "✓" : ""}
                                        </button>

                                        <span
                                            style={{
                                                fontSize: "14px",
                                                fontWeight: 600,
                                                color: "#035C67",
                                            }}
                                        >
                                            {t.title}
                                        </span>
                                    </div>

                                    <span
                                        style={{
                                            fontSize: "12px",
                                            fontWeight: 500,
                                            color: "#FF6B6B",
                                        }}
                                    >
                                        {formatTime12h(t.time)}
                                    </span>
                                </div>
                            ))}

                    {!loading &&
                        tasks.filter((t) => sameDay(t.date, selectedDate)).length === 0 && (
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
                        <h2 className="m-0 text-xl font-bold text-[#086C76]">
                            Hey Ashley! 👋
                        </h2>
                        <p className="m-0 text-[13px] font-medium text-[#086C76]">
                            Ready to be productive?
                        </p>
                    </div>
                    <div className="ml-auto h-11 w-11 rounded-full border-[3px] border-[#E6FAFF] bg-[#F5D9E6]" />
                </div>

                {/* TIP */}
                {showTip && (
                    <TipMessage
                        title="Get help, stay on track"
                        body="Head over to the chatbot to upload your schedule to extract deadlines, or quickly add tasks."
                        onClose={() => setShowTip(false)}
                        icon={ChatbotIcon}
                        closeIcon={CloseIcon}
                    />
                )}

                {/* UPCOMING */}
                <div className="mt-3 mb-3">
                    <h3 className="m-0 text-lg font-semibold text-[#017484]">Upcoming</h3>
                </div>

                <div className="space-y-3">
                    {loading ? (
                        <div className="flex justify-center py-10">
                            <div
                                style={{
                                    width: "32px",
                                    height: "32px",
                                    border: "4px solid #DFF7F8",
                                    borderTopColor: "#00C5C7",
                                    borderRadius: "50%",
                                    animation: "spinAnim 0.8s linear infinite",
                                }}
                            />
                        </div>
                    ) : tasks.length > 0 ? (
                        tasks.map((t) => (
                            <UpcomingTaskCard
                                title="English Assignment"
                                notes="Finish essay"
                                timeLabel="3:00 PM"
                                taskTime="15:00"   // <-- required for urgency calc
                            />

                        ))
                    ) : (
                        <p className="text-[#7BA7AC] text-[13px]">No upcoming tasks found.</p>
                    )}
                </div>

                {/* PLANNER */}
                <div className="mt-3">
                    <h3 className="m-0 text-lg font-semibold text-[#017484]">Planner</h3>
                </div>

                <DateHeader selectedDate={selectedDate} onChange={setSelectedDate} />

                <SegmentedTabs tabs={plannerTabs} defaultTabId="overview" />
            </div>

            <AddTaskButton onClick={() => setShowTaskModal(true)} />

            {showTaskModal && (
                <TaskModal onClose={() => setShowTaskModal(false)} refresh={refreshData} />
            )}

            <Toast toast={toast} onClose={closeToast} />

            <style>
                {`
                @keyframes spinAnim {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                `}
            </style>
        </>
    );
}
