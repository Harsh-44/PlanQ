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

/* ----------------- constants ----------------- */
const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
export const WEEKDAY_LABELS_CONST = WEEKDAY_LABELS;

/* ----------------- helpers ----------------- */
// 🔹 Fixed: no more UTC shifting
export function toISODate(date) {
    return date.toLocaleDateString("en-CA"); // YYYY-MM-DD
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

/* ==================== MAIN PAGE ==================== */

export default function CalendarPage() {

    const today = new Date("2025-09-22");


    const [mode, setMode] = useState("monthly");
    const [currentMonth] = useState(today);
    const [selectedDate, setSelectedDate] = useState(today);

    const [tasks, setTasks] = useState([]);
    const [events, setEvents] = useState([]);

    const [quickText, setQuickText] = useState("");
    const [listExpanded, setListExpanded] = useState(true);

    const [selectedItem, setSelectedItem] = useState(null); // NEW

    const calendarTabs = [
        { id: "weekly", label: "Weekly" },
        { id: "monthly", label: "Monthly" },
    ];

    useEffect(() => {
        async function load() {
            try {
                const [taskRows, eventRows] = await Promise.all([
                    getTasks(),
                    getEvents(),
                ]);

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

    /* -------- memoized mapping -------- */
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
            if (!map.has(e.date)) map.set(e.date, []);
            map.get(e.date).push(e);
        });
        return map;
    }, [events]);

    const tasksToday = tasksByDate.get(toISODate(selectedDate)) || [];
    const eventsToday = eventsByDate.get(toISODate(selectedDate)) || [];
    const grouped = groupDayItems(tasksToday, eventsToday);

    const dayLabel = {
        num: selectedDate.toLocaleDateString("en-US", { day: "numeric" }),
        weekday: selectedDate.toLocaleDateString("en-US", { weekday: "short" }),
    };

    async function refreshAll() {
        const [taskRows, eventRows] = await Promise.all([getTasks(), getEvents()]);
        setTasks(taskRows);
        setEvents(eventRows);
    }

    return (
        <div className="min-h-screen bg-white px-5 pb-[110px]">

            {/* Top Bar */}
            <div className="flex items-center pt-4 pb-3 justify-between">
                <button type="button" className="text-2xl text-[#017484]">☰</button>

                <div className="flex-1 flex justify-center">
                    <div className="w-[220px]">
                        <SegmentedTabs
                            tabs={calendarTabs}
                            defaultTabId={mode}
                            onTabChange={setMode}
                        />
                    </div>
                </div>

                <div className="w-[40px]" />
            </div>

            {/* Calendar Section */}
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
                    onSelect={setSelectedItem}  // 🔥 ADDED
                />
            )}

            {/* Day List */}
            {mode === "monthly" && listExpanded && (
                <DayTaskList
                    dayLabel={dayLabel}
                    grouped={grouped}
                    onSelect={setSelectedItem} // 🔥 ADDED
                />
            )}

            {/* Quick Add */}
            <QuickAddBar
                value={quickText}
                onChange={setQuickText}
                refresh={refreshAll}
            />

            {/* DETAILS MODAL */}
            {selectedItem && (
                <DetailsModal
                    data={selectedItem}
                    onClose={() => setSelectedItem(null)}
                    refresh={() => {
                        refreshAll();
                        setSelectedItem(null);
                    }}
                />
            )}
        </div>
    );
}
