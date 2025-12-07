import { useState, useEffect } from "react";
import { getTasks, createTask, deleteTask, reorderTasks } from "../services/tasks"; // ⭐ ADDED reorderTasks
import { getEvents } from "../services/events";

import AddTaskButton from "../components/AddTaskButton";
import SegmentedTabs from "../components/SegmentedTabs";
import DeadlineCard from "../components/DeadlineCard.jsx";
import TaskCard from "../components/TaskCard.jsx";
import SortableTaskCard from "../components/SortableTaskCard.jsx";
import TipMessage from "../components/TipMessage";
import ScheduleTimeline from "../components/ScheduleTimeline";
import TaskModal from "../components/TaskModal";
import DateHeader from "../components/DateHeader";
import OverviewStatCard from "../components/OverviewStatCard.jsx";
import DetailsModal from "../components/DetailsModal.jsx";

import useToast from "../hooks/useToast";
import Toast from "../components/Toast";

import {
    DndContext,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    SortableContext,
    verticalListSortingStrategy,
    arrayMove,
} from "@dnd-kit/sortable";

import ClassesIcon from "../assets/icons/Filled/classes_fill.svg?url";
import TasksIcon from "../assets/icons/Filled/tasks_fill.svg?url";
import RemindersIcon from "../assets/icons/Filled/reminders_fill.svg?url";
import ChatbotIcon from "../assets/icons/Outlined/chatbot_outline.svg?url";
import CloseIcon from "../assets/icons/Outlined/close_circled_outline.svg?url";
import AshleyAvatar from "../assets/ashley.png";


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
            raw: e,                    // ⭐ KEEP ORIGINAL EVENT OBJECT
        }));
}



export default function Home() {
    const [tasks, setTasks] = useState([]);
    const [events, setEvents] = useState([]);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showTip, setShowTip] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [selectedDetails, setSelectedDetails] = useState(null);

    const { toast, showToast, closeToast } = useToast();

    async function refreshData() {
        try {
            const [tasksData, eventsData] = await Promise.all([
                getTasks(),
                getEvents(),
            ]);

            const mappedTasks = (tasksData || []).map((t) => ({
                ...t,
                reminder: t.reminder ?? t.reminder_time ?? t.reminder_minutes_before ?? 0,
            }));

            const mappedEvents = (eventsData || []).map((e) => ({
                ...e,
                reminder: e.reminder ?? e.reminder_time ?? e.reminder_minutes_before ?? 0,
            }));

            setTasks(mappedTasks);
            setEvents(mappedEvents);
        } catch (err) {
            console.error(err);
        }
    }

    useEffect(() => {
        refreshData().finally(() => {
            setTimeout(() => setLoading(false), 600);
        });
    }, []);

    useEffect(() => {
        console.log("TASKS:", tasks);
    }, [tasks]);


    useEffect(() => {
        const handler = (e) => showToast(e.detail);
        window.addEventListener("showToast", handler);
        return () => window.removeEventListener("showToast", handler);
    }, []);

    const scheduleItems = mapEvents(events, selectedDate);

    const todaysTasks = tasks
        .filter(t => sameDay(t.date, selectedDate))
        .sort((a, b) => a.sort_order - b.sort_order);

    const todaysEvents = events.filter((e) => sameDay(e.start_date, selectedDate));

    const remindersCount =
        [...tasks, ...events].filter(
            (i) => i.reminder_value && i.reminder_value > 0
        ).length;

    function pluralize(count, word) {
        return count === 1 ? word : word + "s";
    }

    // ---------------- DRAG & DROP ----------------
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 },
        })
    );

    const [taskOrder, setTaskOrder] = useState([]);

    useEffect(() => {
        const ids = todaysTasks.map(t => t.id);
        setTaskOrder(ids);
    }, [selectedDate, tasks]);


    // ⭐ FULLY UPDATED: SAVE ORDER TO SUPABASE
    async function handleDragEnd(event) {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = taskOrder.indexOf(active.id);
        const newIndex = taskOrder.indexOf(over.id);

        const newOrder = arrayMove(taskOrder, oldIndex, newIndex);
        setTaskOrder(newOrder);

        try {
            await reorderTasks(newOrder);   // ⭐ SAVE PERSISTENT ORDER
        } catch (err) {
            console.error("Failed to save task order", err);
        }
    }


    // ---------------- TABS ----------------
    const plannerTabs = [
        {
            id: "overview",
            label: "Overview",
            content: (
                <div className="flex gap-3">
                    <OverviewStatCard
                        icon={ClassesIcon}
                        label={pluralize(todaysEvents.length, "event")}
                        value={todaysEvents.length}
                    />
                    <OverviewStatCard
                        icon={TasksIcon}
                        label={pluralize(todaysTasks.length, "task")}
                        value={todaysTasks.length}
                    />
                    <OverviewStatCard
                        icon={RemindersIcon}
                        label={pluralize(remindersCount, "reminder")}
                        value={remindersCount}
                    />
                </div>
            ),
        },
        {
            id: "schedule",
            label: "Schedule",
            content: (
                <ScheduleTimeline
                    items={scheduleItems.length ? scheduleItems : undefined}
                    onView={(fullEvent) => setSelectedDetails(fullEvent)}
                />

            ),
        },
        {
            id: "tasks",
            label: "Tasks",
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

                    {!loading && (
                        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                            <SortableContext
                                items={taskOrder}
                                strategy={verticalListSortingStrategy}
                            >
                                {taskOrder.map((id) => {
                                    const task = todaysTasks.find(
                                        (t) => t.id === id
                                    );
                                    if (!task) return null;

                                    return (
                                        <SortableTaskCard
                                            key={task.id}
                                            id={task.id}
                                            task={task}
                                            onView={() =>
                                                setSelectedDetails(task)
                                            }
                                            onRemove={(removedTask) => {
                                                setTasks((prev) =>
                                                    prev.filter(
                                                        (item) =>
                                                            item.id !==
                                                            removedTask.id
                                                    )
                                                );

                                                showToast(
                                                    `Completed "${removedTask.title}"`,
                                                    async () => {
                                                        await createTask({
                                                            title:
                                                            removedTask.title,
                                                            date: removedTask.date,
                                                            time: removedTask.time,
                                                            notes:
                                                            removedTask.notes,
                                                            category_id:
                                                            removedTask.category_id,
                                                            subcategory_id:
                                                                removedTask.subcategory_id ??
                                                                null,
                                                            location:
                                                                removedTask.location ??
                                                                "",
                                                            reminder_value:
                                                                removedTask.reminder_value ??
                                                                null,
                                                            reminder_unit:
                                                                removedTask.reminder_unit ??
                                                                null,
                                                            repeat:
                                                                removedTask.repeat ??
                                                                "none",
                                                        });

                                                        refreshData();
                                                    }
                                                );
                                            }}
                                        />
                                    );
                                })}
                            </SortableContext>
                        </DndContext>
                    )}

                    {!loading && todaysTasks.length === 0 && (
                        <p className="text-[#7BA7AC] text-[13px]">
                            No tasks for this day.
                        </p>
                    )}
                </div>
            ),
        },
    ];


    const deadlineEvents = events.filter((e) =>
        e.categories?.name?.toLowerCase().includes("dead")
    );

    const sortedDeadlines = deadlineEvents.sort((a, b) =>
        (a.start_time || "").localeCompare(b.start_time || "")
    );


    return (
        <>
            <div className="min-h-screen bg-white px-5 pb-[140px]">
                <div className="py-4 flex items-center">
                    <div>
                        <h2 className="m-0 text-xl font-bold text-[#086C76]">
                            Hey Ashley! 👋
                        </h2>
                        <p className="m-0 text-[13px] font-medium text-[#086C76]">
                            Ready to be productive?
                        </p>
                    </div>
                    <img
                        src={AshleyAvatar}
                        alt="Ashley"
                        className="ml-auto h-11 w-11 rounded-full border-[2px] border-teal-600 object-cover"
                    />
                </div>

                {showTip && (
                    <TipMessage
                        title="Get help, stay on track"
                        body="head over to the chatbot to upload your schedule to extract deadlines, or quickly add tasks."
                        onClose={() => setShowTip(false)}
                        icon={ChatbotIcon}
                        closeIcon={CloseIcon}
                    />
                )}

                <div className="mt-3 mb-3">
                    <h3 className="m-0 text-lg font-semibold text-[#017484]">
                        Deadlines
                    </h3>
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
                    ) : sortedDeadlines.length > 0 ? (
                        sortedDeadlines.map((e) => (
                            <DeadlineCard
                                key={e.id}
                                title={e.title}
                                notes={e.notes}
                                timeLabel={formatTime12h(e.start_time)}
                                taskTime={e.start_time}
                                categoryColor={e.categories?.color_code}
                                eventDate={e.start_date}
                                onView={() => setSelectedDetails(e)}
                            />
                        ))
                    ) : (
                        <p className="text-[#7BA7AC] text-[13px]">
                            No deadlines yet.
                        </p>
                    )}
                </div>

                <div className="mt-3">
                    <h3 className="m-0 text-lg font-semibold text-[#017484]">
                        Planner
                    </h3>
                </div>

                <DateHeader
                    selectedDate={selectedDate}
                    onChange={setSelectedDate}
                />

                <SegmentedTabs tabs={plannerTabs} defaultTabId="overview" />
            </div>

            <AddTaskButton onClick={() => setShowTaskModal(true)} />

            {showTaskModal && (
                <TaskModal
                    onClose={() => setShowTaskModal(false)}
                    refresh={refreshData}
                    showToast={showToast}
                />
            )}

            {selectedDetails && (
                <DetailsModal
                    data={selectedDetails}
                    onClose={() => setSelectedDetails(null)}
                    refresh={refreshData}
                />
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
