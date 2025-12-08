// src/pages/Calendar.jsx
import { useMemo, useState, useEffect } from "react";
import SegmentedTabs from "../components/SegmentedTabs";

import MonthlyCalendar from "../components/calendar/MonthlyCalendar";
import WeeklyView from "../components/calendar/WeeklyView.jsx";
import DayTaskList from "../components/calendar/DayTaskList";
import QuickAddBar from "../components/calendar/QuickAddBar";
import DetailsModal from "../components/DetailsModal";

import { getTasks } from "../services/tasks";
import { getEvents } from "../services/events";
import { groupDayItems } from "../utils/groupDayItems.js";

import MiniDrawer from "../components/MiniDrawer.jsx";
import { deleteGeneratedDeliverables } from "../services/events";


import ImportIcon from "../assets/icons/Outlined/import_outline.svg";

/* ----------------- constants ----------------- */
const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
export const WEEKDAY_LABELS_CONST = WEEKDAY_LABELS;

/* ----------------- helpers ----------------- */
export function toISODate(date) {
    return date.toLocaleDateString("en-CA");
}

export function formatTime12h(t) {
    if (!t) return "";
    const [hStr, mStr] = t.split(":");
    let h = parseInt(hStr, 10);
    const suffix = h >= 12 ? "PM" : "AM";
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return `${h}:${mStr} ${suffix}`;
}

export function isSameDay(a, b) {
    return toISODate(a) === toISODate(b);
}

export function getMonthMatrix(baseDate) {
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    const first = new Date(year, month, 1);

    const firstWeekday = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

    while (cells.length % 7 !== 0) cells.push(null);

    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) {
        weeks.push(cells.slice(i, i + 7));
    }
    return weeks;
}

export function getWeekStart(date) {
    const d = new Date(date);
    const day = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d;
}

/* ========================================================= */

export default function CalendarPage() {

    const today = new Date("2025-09-22");

    const [mode, setMode] = useState("monthly");
    const [currentMonth] = useState(today);
    const [selectedDate, setSelectedDate] = useState(today);

    const [tasks, setTasks] = useState([]);
    const [events, setEvents] = useState([]);

    const [quickText, setQuickText] = useState("");
    const [listExpanded, setListExpanded] = useState(true);

    const [selectedItem, setSelectedItem] = useState(null);

    const [menuOpen, setMenuOpen] = useState(false);

    /* -------- ICS Import -------- */
    const [icsModalOpen, setIcsModalOpen] = useState(false);
    const [icsStep, setIcsStep] = useState("idle");
    const [importedPreview, setImportedPreview] = useState([]);

    /* Prevent ICS ghosts */
    const [deletedLocalIds, setDeletedLocalIds] = useState([]);

    const calendarTabs = [
        { id: "weekly", label: "Weekly" },
        { id: "monthly", label: "Monthly" },
    ];

    /* -------- Load DB tasks/events -------- */
    useEffect(() => {
        async function load() {
            try {
                const [taskRows, eventRows] = await Promise.all([getTasks(), getEvents()]);

                const DEFAULT_COLOR = "#02646EB3";

                const mappedTasks = (taskRows || []).map((t) => ({
                    id: t.id,
                    date: t.date,
                    time: t.time,
                    title: t.title,
                    kind: "task",
                    category: t.categories?.name || null,
                    color: t.categories?.color_code || DEFAULT_COLOR,
                    subcategory: t.subcategories?.name || null,
                    notes: t.notes,
                    location: t.location,
                    reminder_value: t.reminder_value,
                    reminder_unit: t.reminder_unit
                }));

                const mappedEvents = (eventRows || []).map((e) => ({
                    id: e.id,
                    date: e.start_date,
                    time: e.start_time,
                    title: e.title,
                    kind: "event",
                    category: e.categories?.name || null,
                    color: e.categories?.color_code || DEFAULT_COLOR,
                    subcategory: e.subcategories?.name || null,
                    notes: e.notes,
                    location: e.location,
                    start_date: e.start_date,
                    end_date: e.end_date,
                    start_time: e.start_time,
                    end_time: e.end_time,
                    reminder_value: e.reminder_value,
                    reminder_unit: e.reminder_unit
                }));

                setTasks(mappedTasks);
                setEvents(mappedEvents);
            } catch (err) {
                console.error("Failed to load calendar data", err);
            }
        }
        load();
    }, []);

    /* -------- ICS importer logic -------- */

    function startIcsImport() {
        setIcsModalOpen(true);
        setIcsStep("loading");

        setTimeout(() => {
            const mock = [
                {
                    id: "ics1",
                    title: "Lecture: Operating Systems",
                    kind: "event",
                    date: "2025-09-23",
                    time: "14:00",
                    start_date: "2025-09-23",
                    end_date: "2025-09-23",
                    start_time: "14:00",
                    end_time: "16:00",
                    color: "#017484",
                    location: "LT4",
                },
                {
                    id: "ics2",
                    title: "Group Meeting: HCI Project",
                    kind: "event",
                    date: "2025-09-24",
                    time: "10:00",
                    start_date: "2025-09-24",
                    end_date: "2025-09-24",
                    start_time: "10:00",
                    end_time: "12:00",
                    color: "#D97706",
                    location: "FabLab",
                },
                {
                    id: "ics3",
                    title: "Tutor Consultation",
                    kind: "event",
                    date: "2025-09-24",
                    time: "17:00",
                    start_date: "2025-09-24",
                    end_date: "2025-09-24",
                    start_time: "17:00",
                    end_time: "18:00",
                    color: "#8B5CF6",
                    location: "Think Tank 2",
                },
                {
                    id: "ics4",
                    title: "Submission Deadline: DB Assignment",
                    kind: "event",
                    date: "2025-09-26",
                    time: "23:59",
                    start_date: "2025-09-26",
                    end_date: "2025-09-26",
                    start_time: "23:59",
                    end_time: "23:59",
                    color: "#EF4444",
                },
            ];

            setImportedPreview(mock);
            setIcsStep("preview");
        }, 1800);
    }

    function confirmIcsImport() {
        setEvents(prev => [
            ...prev,
            ...importedPreview
                .filter(e => !deletedLocalIds.includes(e.id))
                .map(e => ({ ...e, isLocal: true }))
        ]);

        setIcsModalOpen(false);
        setIcsStep("idle");
    }

    /* -------- Local filtering helpers -------- */

    function removeLocalItem(item) {
        if (item.kind === "task") {
            setTasks(prev => prev.filter(t => t.id !== item.id));
        } else {
            setEvents(prev => prev.filter(e => e.id !== item.id));
            setDeletedLocalIds(prev => [...prev, item.id]);
        }
    }

    /* -------- mapping -------- */

    const tasksByDate = useMemo(() => {
        const map = new Map();
        tasks.forEach((t) => {
            if (!t.date) return;
            if (!map.has(t.date)) map.set(t.date, []);
            map.get(t.date).push(t);
        });
        return map;
    }, [tasks]);

    const eventsByDate = useMemo(() => {
        const map = new Map();
        events.forEach((e) => {
            if (!e.date) return;
            if (deletedLocalIds.includes(e.id)) return;
            if (!map.has(e.date)) map.set(e.date, []);
            map.get(e.date).push(e);
        });
        return map;
    }, [events, deletedLocalIds]);

    const tasksToday = tasksByDate.get(toISODate(selectedDate)) || [];
    const eventsToday = eventsByDate.get(toISODate(selectedDate)) || [];
    const grouped = groupDayItems(tasksToday, eventsToday);

    const dayLabel = {
        num: selectedDate.toLocaleDateString("en-US", { day: "numeric" }),
        weekday: selectedDate.toLocaleDateString("en-US", { weekday: "short" }),
    };

    async function refreshAll() {
        const [taskRows, eventRows] = await Promise.all([getTasks(), getEvents()]);
        const DEFAULT_COLOR = "#02646EB3";

        const mappedTasks = (taskRows || []).map((t) => ({
            id: t.id,
            date: t.date,
            time: t.time,
            title: t.title,
            kind: "task",
            category: t.categories?.name || null,
            color: t.categories?.color_code || DEFAULT_COLOR,
            subcategory: t.subcategories?.name || null,
            notes: t.notes,
            location: t.location,
            reminder_value: t.reminder_value,
            reminder_unit: t.reminder_unit
        }));

        const mappedEvents = (eventRows || []).map((e) => ({
            id: e.id,
            date: e.start_date,
            time: e.start_time,
            title: e.title,
            kind: "event",
            category: e.categories?.name || null,
            color: e.categories?.color_code || DEFAULT_COLOR,
            subcategory: e.subcategories?.name || null,
            notes: e.notes,
            location: e.location,
            start_date: e.start_date,
            end_date: e.end_date,
            start_time: e.start_time,
            end_time: e.end_time,
            reminder_value: e.reminder_value,
            reminder_unit: e.reminder_unit
        }));

        const local = events.filter(e => e.isLocal && !deletedLocalIds.includes(e.id));

        setTasks(mappedTasks);
        setEvents([...mappedEvents, ...local]);
    }

    /* ========================================================= */

    return (
        <div className="min-h-screen bg-white px-5 pb-[110px]">

            {/* Top Bar */}
            <div className="flex items-center pt-4 pb-3 justify-between">
                <button
                    type="button"
                    className="text-2xl text-[#017484]"
                    onClick={() => setMenuOpen(true)}
                >
                    ☰
                </button>


                <div className="flex-1 flex justify-center">
                    <div className="w-[220px]">
                        <SegmentedTabs
                            tabs={calendarTabs}
                            defaultTabId={mode}
                            onTabChange={setMode}
                        />
                    </div>
                </div>

                <button
                    onClick={startIcsImport}
                    className="p-2 rounded-lg active:scale-95 transition"
                >
                    <img src={ImportIcon} alt="Import .ics" className="w-7 h-7" />
                </button>
            </div>

            {/* Calendar */}
            {mode === "monthly" ? (
                <MonthlyCalendar
                    baseDate={currentMonth}
                    selectedDate={selectedDate}
                    tasksByDate={tasksByDate}
                    eventsByDate={eventsByDate}
                    onSelectDate={(d) => {
                        setSelectedDate(d);
                        setListExpanded(true);
                    }}
                />
            ) : (
                <WeeklyView
                    tasks={tasks}
                    events={events}
                    onSelect={setSelectedItem}
                />
            )}

            {/* Day List */}
            {mode === "monthly" && listExpanded && (
                <DayTaskList
                    dayLabel={dayLabel}
                    grouped={grouped}
                    onSelect={setSelectedItem}
                />
            )}

            {/* Quick Add */}
            <QuickAddBar
                value={quickText}
                onChange={setQuickText}
                refresh={refreshAll}
                selectedDate={selectedDate}
            />


            {/* DETAILS MODAL */}
            {selectedItem && (
                <DetailsModal
                    data={selectedItem}
                    onClose={() => setSelectedItem(null)}
                    refresh={refreshAll}
                    removeLocalItem={removeLocalItem}
                />
            )}

            {/* ICS Modal */}
            {icsModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end z-[9999]">
                    <div className="w-full flex justify-center">
                        <div className="bg-white w-full max-w-[430px] rounded-t-[22px] px-5 pt-6 pb-4 shadow-[0_-4px_20px_rgba(0,0,0,0.12)] animate-[slideUp_0.25s_ease-out]">

                            {icsStep === "loading" && (
                                <div className="text-center py-12">
                                    <div className="animate-spin h-9 w-9 border-4 border-[#017484] border-t-transparent rounded-full mx-auto mb-4"></div>
                                    <p className="text-[#017484] text-[15px] font-medium tracking-wide">
                                        Scanning calendar file…
                                    </p>
                                </div>
                            )}

                            {icsStep === "preview" && (
                                <div>
                                    <h2 className="text-[18px] font-bold text-[#017484] mb-4 tracking-tight">
                                        Preview Imported Events
                                    </h2>

                                    <div className="space-y-3 mb-6">
                                        {importedPreview
                                            .filter(ev => !deletedLocalIds.includes(ev.id))
                                            .map(ev => (
                                                <div
                                                    key={ev.id}
                                                    className="p-4 rounded-[14px] border border-[#DCEFF1] bg-[#FAFEFE] shadow-sm"
                                                >
                                                    <span className="font-semibold text-[15px] text-[#01606A]">
                                                        {ev.title}
                                                    </span>

                                                    <span className="block mt-1 text-[12px] text-[#4D7C82]">
                                                        {ev.date} — {formatTime12h(ev.time)}
                                                    </span>

                                                    {ev.location && (
                                                        <span className="block mt-0.5 text-[12px] text-[#79A8AD]">
                                                            {ev.location}
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                    </div>

                                    <div className="h-[1px] bg-[#E4F1F2] mb-4"></div>

                                    <button
                                        className="w-full bg-[#017484] text-white py-3.5 rounded-xl font-semibold text-[15px] tracking-wide shadow-sm active:scale-[0.97] transition"
                                        onClick={confirmIcsImport}
                                    >
                                        Import Events
                                    </button>

                                    <button
                                        className="w-full mt-3 text-[#017484] py-2 text-[14px] active:opacity-60 transition"
                                        onClick={() => setIcsModalOpen(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            )}
            {menuOpen && (
                <MiniDrawer onClose={() => setMenuOpen(false)}>
                    <div className="px-4 py-2">
                        <button
                            className="w-full bg-red-500 text-white py-3 rounded-xl text-sm font-semibold shadow-sm active:scale-[0.97]"
                            onClick={async () => {
                                await deleteGeneratedDeliverables();
                                await refreshAll();
                                setMenuOpen(false);
                            }}
                        >
                            Delete Extracted Deliverables
                        </button>
                    </div>
                </MiniDrawer>
            )}
        </div>


    );
}
