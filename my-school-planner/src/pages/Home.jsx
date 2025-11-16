// src/pages/Home.jsx
import { useState, useEffect } from "react";
import { createTask, getTasks } from "../services/tasks";
import AddTaskButton from "../components/AddTaskButton";
import SegmentedTabs from "../components/SegmentedTabs";

export default function Home() {
    const [title, setTitle] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [notes, setNotes] = useState("");
    const [tasks, setTasks] = useState([]);
    const [showAddSheet, setShowAddSheet] = useState(false);

    // Load tasks from backend
    useEffect(() => {
        async function loadTasks() {
            const data = await getTasks();
            setTasks(data || []);
        }
        loadTasks();
    }, []);

    function resetForm() {
        setTitle("");
        setDate("");
        setTime("");
        setCategoryId("");
        setNotes("");
    }

    // Create Task
    async function handleCreateTask(e) {
        if (e) e.preventDefault();

        try {
            await createTask({
                title,
                date,
                time,
                category_id: categoryId,
                notes,
            });

            const data = await getTasks(); // refresh
            setTasks(data || []);

            resetForm();
            setShowAddSheet(false);
            alert("Task created!");
        } catch (err) {
            console.error(err);
            alert("Error creating task — check console");
        }
    }

    function truncate(text, max = 60) {
        if (!text) return "";
        return text.length > max ? text.slice(0, max) + "..." : text;
    }

    function formatTime(t) {
        if (!t) return "";
        const [hStr, mStr] = t.split(":");
        let h = parseInt(hStr, 10);
        const suffix = h >= 12 ? "PM" : "AM";
        if (h === 0) h = 12;
        else if (h > 12) h -= 12;
        return `${h}:${mStr} ${suffix}`;
    }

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
                <div className="rounded-[22px] bg-[#F2FDFF] px-4 py-5 text-[14px] text-[#4E7E84]">
                    Schedule view coming soon.
                </div>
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
                {formatTime(t.time)}
              </span>
                        </div>
                    ))}
                </div>
            ),
        },
    ];

    return (
        <>
            <div className="min-h-screen bg-white px-5 pb-[140px] font-[system-ui]">
                {/* HEADER */}
                <div className="mb-5 flex items-center">
                    <div>
                        <h2 className="m-0 mb-1 text-[28px] font-extrabold text-[#017484]">
                            Hey Ashley! 👋
                        </h2>
                        <p className="m-0 text-[16px] font-medium text-[#4E7E84]">
                            Ready to be productive?
                        </p>
                    </div>

                    {/* Avatar placeholder */}
                    <div className="ml-auto h-11 w-11 rounded-full border-[3px] border-[#E6FAFF] bg-[#F5D9E6]" />
                </div>

                {/* BANNER */}
                <div className="mb-6 flex items-center rounded-[26px] bg-[#E6FAFF] px-[18px] py-4">
                    <div className="mr-3 flex h-[34px] w-[34px] items-center justify-center rounded-full border-2 border-[#19C1C3] text-[18px]">
                        🔁
                    </div>

                    <div className="flex-1">
                        <div className="mb-1 text-[17px] font-bold text-[#017484]">
                            Get help, stay on track
                        </div>
                        <div className="text-[13px] leading-snug text-[#7BA7AC]">
                            head over to the chatbot to upload your schedule to extract
                            deadlines, or quickly add tasks (and more!)
                        </div>
                    </div>

                    <button
                        type="button"
                        className="ml-3 flex h-[26px] w-[26px] items-center justify-center rounded-full border-0 bg-[#F2FDFF] text-[18px] text-[#7BA7AC]"
                    >
                        ×
                    </button>
                </div>

                {/* UPCOMING */}
                <div className="mb-3">
                    <h3 className="m-0 text-[22px] font-extrabold text-[#017484]">
                        Upcoming
                    </h3>
                </div>

                <div className="mb-6 space-y-3">
                    {tasks.map((t) => (
                        <div
                            key={t.id}
                            className="rounded-[26px] bg-[#F2FDFF] px-[18px] py-[14px] shadow-[0_2px_8px_rgba(0,0,0,0.02)]"
                        >
                            <div className="mb-2 flex items-center">
                                <div className="mr-[10px] h-4 w-4 rounded-full border-[3px] border-[#57B7FF]" />
                                <div className="flex-1 text-[17px] font-bold text-[#035C67]">
                                    {t.title || "Untitled task"}
                                </div>
                                <div className="rounded-full bg-[#FFD7F5] px-[10px] py-1 text-[12px] font-semibold text-[#B1459D]">
                                    To-do
                                </div>
                            </div>

                            {t.notes && (
                                <div className="mb-2 ml-[26px] text-[13px] text-[#7BA7AC]">
                                    {truncate(t.notes)}
                                </div>
                            )}

                            <div className="ml-[26px] flex items-center text-[14px] font-semibold text-[#FF6B6B]">
                                <span className="mr-1">🕒</span>
                                <span>{formatTime(t.time)}</span>
                            </div>
                        </div>
                    ))}

                    {tasks.length === 0 && (
                        <p className="mt-1 text-[14px] text-[#7BA7AC]">
                            No tasks yet. Tap the + button to add your first task!
                        </p>
                    )}
                </div>

                {/* PLANNER */}
                <div className="mb-3">
                    <h3 className="m-0 text-[22px] font-extrabold text-[#017484]">
                        Planner
                    </h3>
                </div>

                <SegmentedTabs tabs={plannerTabs} defaultTabId="overview" />
            </div>

            {/* Floating Add Task Button */}
            <AddTaskButton onClick={() => setShowAddSheet(true)} />

            {/* Add Task Sheet */}
            {showAddSheet && (
                <div className="fixed inset-0 z-[400] flex items-end justify-center bg-black/20">
                    <div className="w-full max-w-[430px] rounded-t-[24px] bg-white px-5 pb-6 pt-4">
                        <div className="mb-3 flex items-center">
                            <h3 className="m-0 text-[18px] font-bold text-[#017484]">
                                New Task
                            </h3>
                            <button
                                type="button"
                                onClick={() => {
                                    resetForm();
                                    setShowAddSheet(false);
                                }}
                                className="ml-auto border-0 bg-transparent text-[22px] text-[#7BA7AC]"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleCreateTask} className="space-y-3">
                            <input
                                placeholder="Task title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                className="w-full rounded-[10px] border border-[#D6EDEE] px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-[#00C5C7]"
                            />

                            <div className="flex gap-2">
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="flex-1 rounded-[10px] border border-[#D6EDEE] px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-[#00C5C7]"
                                />
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="flex-1 rounded-[10px] border border-[#D6EDEE] px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-[#00C5C7]"
                                />
                            </div>

                            <input
                                placeholder="Category ID (UUID)"
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="w-full rounded-[10px] border border-[#D6EDEE] px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-[#00C5C7]"
                            />

                            <textarea
                                placeholder="Notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                rows={3}
                                className="w-full resize-none rounded-[10px] border border-[#D6EDEE] px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-[#00C5C7]"
                            />

                            <button
                                type="submit"
                                className="w-full rounded-[18px] bg-[#00C5C7] py-3 text-[15px] font-bold text-white"
                            >
                                Create Task
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
