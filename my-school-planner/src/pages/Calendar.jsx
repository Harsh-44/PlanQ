// src/pages/Calendar.jsx
import { useMemo, useState } from "react";
import SegmentedTabs from "../components/SegmentedTabs";

import MonthlyCalendar from "../components/calendar/MonthlyCalendar";
import WeeklyView from "../components/calendar/WeeklyView.jsx";
import DayTaskList from "../components/calendar/DayTaskList";
import QuickAddBar from "../components/calendar/QuickAddBar";

/* ----------------- constants + mock data ----------------- */

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
export const WEEKDAY_LABELS_CONST = WEEKDAY_LABELS; // used by MonthlyCalendar

// MOCK ONLY – replace with backend later
const MOCK_TASKS = [
    {
        id: 1,
        date: "2025-11-10",
        time: "20:00",
        title: "Task name",
        category: "Category Name",
        color: "#00B3C7",
    },
    {
        id: 2,
        date: "2025-11-10",
        time: "20:00",
        title: "This is a much longer task name",
        category: "Category Name",
        color: "#00B3C7",
    },
    {
        id: 3,
        date: "2025-11-10",
        time: "20:00",
        title: "Task name",
        category: "Category Name",
        color: "#00B3C7",
    },
    {
        id: 4,
        date: "2025-11-10",
        time: "20:00",
        title: "Task name",
        category: "Other Category",
        color: "#41C94C",
    },
    {
        id: 5,
        date: "2025-11-10",
        time: "20:00",
        title: "Task name",
        category: null,
        color: "#F55D5D",
    },
    {
        id: 6,
        date: "2025-11-11",
        time: "20:00",
        title: "Task name",
        category: null,
        color: "#F55D5D",
    },
    {
        id: 7,
        date: "2025-11-12",
        time: "20:00",
        title: "This is a much longer task name",
        category: null,
        color: "#F55D5D",
    },
    {
        id: 8,
        date: "2025-11-13",
        time: "20:00",
        title: "Task name",
        category: null,
        color: "#F55D5D",
    },
    {
        id: 9,
        date: "2025-11-14",
        time: "20:00",
        title: "Task name",
        category: null,
        color: "#F55D5D",
    },
];

/* ----------------- helpers (exported for other components) ----------------- */

export function toISODate(date) {
    return date.toISOString().slice(0, 10);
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

export function formatMonthYear(date) {
    return date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });
}

// build matrix for full month (Mon–Sun columns)
export function getMonthMatrix(baseDate) {
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    const first = new Date(year, month, 1);
    const firstWeekday = (first.getDay() + 6) % 7; // convert so Mon = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
        cells.push(new Date(year, month, d));
    }
    while (cells.length % 7 !== 0) cells.push(null);

    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) {
        weeks.push(cells.slice(i, i + 7));
    }
    return weeks;
}

// week start (Monday) for given date
export function getWeekStart(date) {
    const d = new Date(date);
    const day = (d.getDay() + 6) % 7; // Mon=0
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d;
}

/**
 * Group tasks for a single day:
 * - If any category has >=3 tasks AND there is at least one other distinct
 *   category or uncategorised task, those big categories become sections.
 * - Remaining tasks stay as a flat list.
 */
export function groupTasksForDay(tasksForDay) {
    const byCat = new Map();
    const uncategorised = [];

    tasksForDay.forEach((t) => {
        if (!t.category) {
            uncategorised.push(t);
            return;
        }
        if (!byCat.has(t.category)) {
            byCat.set(t.category, {
                category: t.category,
                color: t.color || "#00B3C7",
                tasks: [],
            });
        }
        byCat.get(t.category).tasks.push(t);
    });

    const groups = Array.from(byCat.values());
    const bigCats = groups.filter((g) => g.tasks.length >= 3);
    const distinctCats = groups.length;
    const hasOtherKinds = distinctCats > 1 || uncategorised.length > 0;

    let categorySections = [];
    let leftoverTasks = [];

    if (bigCats.length >= 1 && hasOtherKinds) {
        categorySections = bigCats;
        groups.forEach((g) => {
            const isBig = bigCats.some(
                (b) => b.category === g.category
            );
            if (!isBig) leftoverTasks.push(...g.tasks);
        });
        leftoverTasks.push(...uncategorised);
    } else {
        leftoverTasks = [...tasksForDay];
    }

    leftoverTasks.sort((a, b) =>
        (a.time || "").localeCompare(b.time || "")
    );

    return { categorySections, leftoverTasks };
}

/* ==================== MAIN PAGE ==================== */

export default function CalendarPage() {
    const [mode, setMode] = useState("monthly"); // "weekly" | "monthly"
    const [currentMonth] = useState(new Date(2025, 10, 10)); // November 2025
    const [selectedDate, setSelectedDate] = useState(
        new Date(2025, 10, 10)
    );
    const [weekStart, setWeekStart] = useState(
        getWeekStart(new Date(2025, 10, 10))
    );

    const [tasks, setTasks] = useState(MOCK_TASKS);
    const [quickText, setQuickText] = useState("");
    const [listExpanded, setListExpanded] = useState(true);

    // SegmentedTabs config
    const calendarTabs = [
        { id: "weekly", label: "Weekly" },
        { id: "monthly", label: "Monthly" },
    ];

    // tasks grouped by ISO date for fast lookup (for monthly view)
    const tasksByDate = useMemo(() => {
        const map = new Map();
        tasks.forEach((t) => {
            if (!map.has(t.date)) map.set(t.date, []);
            map.get(t.date).push(t);
        });
        return map;
    }, [tasks]);

    const tasksForSelectedDay =
        tasksByDate.get(toISODate(selectedDate)) || [];

    const selectedDayLabel = {
        num: selectedDate.toLocaleDateString("en-US", {
            day: "numeric",
        }),
        weekday: selectedDate.toLocaleDateString("en-US", {
            weekday: "short",
        }),
    };

    // ---------- week navigation (for label in weekly mode if needed later) ----------
    function goWeek(delta) {
        const newStart = new Date(weekStart);
        newStart.setDate(newStart.getDate() + 7 * delta);
        setWeekStart(newStart);
        setSelectedDate(newStart);
    }

    // ---------- quick add ----------
    function handleQuickAdd() {
        const trimmed = quickText.trim();
        if (!trimmed) return;

        const newTask = {
            id: Date.now(),
            date: toISODate(selectedDate),
            time: "20:00",
            title: trimmed,
            category: null,
            color: "#00B3C7",
        };

        setTasks((prev) => [...prev, newTask]);
        setQuickText("");
    }

    function handleSelectDate(d) {
        setSelectedDate(d);
        setListExpanded(true);
    }

    return (
        <div className="min-h-screen bg-white px-5 pb-[110px]">
            {/* Top bar */}
            <div className="flex items-center pt-4 pb-3">
                <button
                    type="button"
                    className="text-2xl text-[#017484]"
                >
                    ☰
                </button>

                <div className="flex-1 flex justify-center">
                    <div className="w-[220px]">
                        <SegmentedTabs
                            tabs={calendarTabs}
                            defaultTabId={mode}
                            onTabChange={(id) => setMode(id)}
                        />
                    </div>
                </div>

                <div className="flex gap-3 text-2xl text-[#017484]">
                    <button type="button">🔁</button>
                    <button type="button">＋</button>
                </div>
            </div>


            {/* calendar section */}
            {mode === "monthly" ? (
                <MonthlyCalendar
                    baseDate={currentMonth}
                    selectedDate={selectedDate}
                    tasksByDate={tasksByDate}
                    onSelectDate={handleSelectDate}
                    onExpandListBySwipe={() => setListExpanded(true)}
                />
            ) : (
                <div className="">
                    {/* WeeklyView handles its own days + agenda list */}
                    <WeeklyView tasks={tasks} />
                </div>
            )}

            {/* Day list: ONLY for monthly mode */}
            {mode === "monthly" && listExpanded && (
                <DayTaskList
                    dayLabel={selectedDayLabel}
                    grouped={groupTasksForDay(tasksForSelectedDay)}
                />
            )}

            {/* quick add */}
            <QuickAddBar
                value={quickText}
                onChange={setQuickText}
                onAdd={handleQuickAdd}
            />
        </div>
    );
}
