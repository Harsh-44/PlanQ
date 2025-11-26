/* --- imports stay the same --- */

import { useState, useEffect } from "react";
import { Drawer } from "vaul";
import SegmentedTabs from "./SegmentedTabs";
import CategoryPage from "./CategoryPage";
import MiniDrawer from "./MiniDrawer";

import { createTask } from "../services/tasks";
import { createEvent } from "../services/events";

import RepeatIcon from "../assets/icons/Outlined/repeat_outline.svg";
import LocationIcon from "../assets/icons/Outlined/location_outline.svg";
import ClockIcon from "../assets/icons/Outlined/clock_outline.svg";

/* ---------------- HELPERS ---------------- */
const pad2 = (n) => String(n).padStart(2, "0");
const getToday = () => new Date().toISOString().slice(0, 10);
const formatDatePretty = (iso) => {
    const date = new Date(iso);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
const getStartTime = () => `${pad2((new Date().getHours() + 1) % 24)}:00`;
const getEndTime = () => `${pad2((new Date().getHours() + 2) % 24)}:00`;

/* ---------------- COMPONENT ---------------- */
export default function TaskModal({ onClose, refresh, showToast }) {

    const [open, setOpen] = useState(true);
    const [hasMounted, setHasMounted] = useState(false);
    useEffect(() => setHasMounted(true), []);

    const [openMini, setOpenMini] = useState(null);
    const [showCategoryPage, setShowCategoryPage] = useState(false);

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedSubcategory, setSelectedSubcategory] = useState(null);

    const [mode, setMode] = useState("event");
    const [fade, setFade] = useState(true);
    const [saving, setSaving] = useState(false);

    const [title, setTitle] = useState("");
    const [allDay, setAllDay] = useState(false);
    const [startDate, setStartDate] = useState(getToday());
    const [endDate, setEndDate] = useState(getToday());
    const [startTime, setStartTime] = useState(getStartTime());
    const [endTime, setEndTime] = useState(getEndTime());
    const [notes, setNotes] = useState("");
    const [reminder, setReminder] = useState("0");
    const [repeat, setRepeat] = useState("none");
    const [location, setLocation] = useState("");

    const [subtasks, setSubtasks] = useState([]);
    const [subInput, setSubInput] = useState("");
    const [addingSubtask, setAddingSubtask] = useState(false);

    const addSubtask = () => {
        if (!subInput.trim()) return;
        setSubtasks((prev) => [...prev, { id: crypto.randomUUID(), title: subInput, done: false }]);
        setSubInput("");
        setAddingSubtask(false);
    };

    const toggleSubtask = (id) =>
        setSubtasks((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));

    const removeSubtask = (id) =>
        setSubtasks((prev) => prev.filter((s) => s.id !== id));

    const closeModal = () => {
        setOpen(false);
        setTimeout(onClose, 260);
    };

    const submit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        setSaving(true);

        const shared = {
            title,
            notes,
            subtasks,
            category_id: selectedCategory?.id || null,
            subcategory_id: selectedSubcategory?.id || null,
            reminder_value: reminder !== "0" ? Number(reminder) : null,
            reminder_unit: reminder !== "0" ? "minutes" : null,
            repeat,
            location,
        };

        if (mode === "task") {
            await createTask({ ...shared, date: startDate, time: startTime });
        } else {
            await createEvent({
                ...shared,
                start_date: startDate,
                end_date: endDate,
                start_time: allDay ? null : startTime,
                end_time: allDay ? null : endTime,
            });
        }

        refresh();
        showToast("Successfully created!");

        setTimeout(() => {
            setSaving(false);
            closeModal();
        }, 500);
    };

    return (
        <Drawer.Root
            open={open}
            modal={true}
            shouldScaleBackground
            onOpenChange={(state) => {
                if (!state && hasMounted) closeModal();
            }}
        >
            <div className="fixed inset-0 z-[9990]">
                <Drawer.Overlay className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-200" />

                <Drawer.Content className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[28px] shadow-lg transition-all overflow-hidden max-h-[80vh] overflow-y-auto">

                    <div className="mx-auto mt-3 h-[4px] w-[40px] bg-[#D6EDEE] rounded-full" />

                    <div className="relative px-5 pb-10 pt-3">

                        <SegmentedTabs
                            tabs={[
                                { id: "event", label: "Event" },
                                { id: "task", label: "Task" },
                            ]}
                            defaultTabId="event"
                            onTabChange={(m) => {
                                setFade(false);
                                setTimeout(() => {
                                    setMode(m);
                                    setFade(true);
                                }, 120);
                            }}
                        />

                        <form
                            onSubmit={submit}
                            className={`space-y-2 transition-opacity duration-200 ${
                                fade ? "opacity-100" : "opacity-0"
                            }`}
                        >
                            <input
                                placeholder="Add Title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full mt-4 text-[24px] font-semibold text-[#02646E] outline-none placeholder:text-[#7DAEAF]"
                                autoFocus
                            />

                            <textarea
                                placeholder="Description"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="w-full text-[14px] outline-none text-[#02646E]"
                            />

                            {/* Chips */}
                            <div className="flex flex-wrap gap-2">

                                {/* Date */}
                                <button
                                    type="button"
                                    onClick={() => setOpenMini("date")}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#017484] border border-[#A1DADD] font-medium text-[13px]"
                                >
                                    <img src="/src/assets/icons/Outlined/calendar_outline.svg" className="w-[16px] h-[16px]" />
                                    {formatDatePretty(startDate)}
                                </button>

                                {/* Reminder */}
                                <button
                                    type="button"
                                    onClick={() => setOpenMini("reminder")}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#017484] border border-[#A1DADD] font-medium text-[13px]"
                                >
                                    <img src="/src/assets/icons/Outlined/reminder_outline.svg" className="w-[16px] h-[16px]" />
                                    Reminder
                                </button>

                                {/* Category */}
                                <button
                                    type="button"
                                    onClick={() => setShowCategoryPage(true)}
                                    className="flex items-center font-medium gap-2 px-3 py-2 rounded-lg text-[#017484] border border-[#A1DADD] text-[13px]"
                                >
                                    <img src="/src/assets/icons/Outlined/category_outline.svg" className="w-[16px] h-[16px]" />
                                    {selectedCategory?.name || "Category"}
                                </button>
                            </div>

                            {/* ---------- ONLY SHOW SUBTASKS WHEN MODE = TASK ----------- */}
                            {mode === "task" && (
                                <div className="mt-4 space-y-2">
                                    {subtasks.map((s) => (
                                        <div
                                            key={s.id}
                                            className="flex justify-between items-center border border-[#A1DADD] rounded-lg px-3 py-2 text-[14px] text-[#02646E]"
                                        >
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    checked={s.done}
                                                    onChange={() => toggleSubtask(s.id)}
                                                    className="accent-[#00C5C7] h-[16px] w-[16px]"
                                                />
                                                <span className={s.done ? "line-through opacity-50" : ""}>{s.title}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeSubtask(s.id)}
                                                className="text-[#7BA7AC] text-[12px]"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}

                                    {!addingSubtask ? (
                                        <button
                                            type="button"
                                            onClick={() => setAddingSubtask(true)}
                                            className="text-[#017484] text-[14px] mt-2"
                                        >
                                            + Add subtask
                                        </button>
                                    ) : (
                                        <div className="flex gap-2">
                                            <input
                                                value={subInput}
                                                onChange={(e) => setSubInput(e.target.value)}
                                                placeholder="Subtask name"
                                                className="flex-1 px-3 py-2 border border-[#A1DADD] rounded-lg text-[14px] outline-none text-[#02646E]"
                                            />
                                            <button type="button" onClick={addSubtask} className="text-[#00C5C7] font-semibold">
                                                Add
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex justify-end gap-5 text-[13px] pt-4">
                                <button type="button" onClick={closeModal} className="text-[#7BA7AC]">
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!title.trim() || saving}
                                    className={`px-6 py-3 rounded-xl font-semibold text-white text-[14px] ${
                                        saving || !title.trim() ? "bg-[#00C5C7]/40" : "bg-[#00C5C7]"
                                    }`}
                                >
                                    {saving ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </Drawer.Content>
            </div>

            {/* MINI DRAWER: DATE */}
            {openMini === "date" && (
                <MiniDrawer onClose={() => setOpenMini(null)}>
                    <div className="pb-[4vh] px-5 space-y-8">

                        <h3 className="text-[#02646E] font-semibold text-[17px] pt-3">Schedule</h3>

                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-3 text-[15px] text-[#02646E] font-medium">
                                <img src={ClockIcon} className="w-[20px]" />
                                All-day
                            </span>

                            <button
                                type="button"
                                onClick={() => setAllDay(!allDay)}
                                className={`relative w-[46px] h-[26px] rounded-full transition-all ${
                                    allDay ? "bg-[#00C5C7]" : "bg-[#D7E3E4]"
                                }`}
                            >
                                <div
                                    className={`absolute top-[3px] h-[20px] w-[20px] rounded-full bg-white shadow-md transition-all ${
                                        allDay ? "translate-x-[20px]" : "translate-x-[3px]"
                                    }`}
                                ></div>
                            </button>
                        </div>

                        <div className="border border-[#A1DADD] rounded-xl px-5 py-4">
                            <div className="flex justify-between text-[#02646E] font-medium text-[15px]">
                                <span>{formatDatePretty(startDate)}</span>
                                <span>{formatDatePretty(startDate)}</span>
                            </div>

                            {!allDay && (
                                <div className="flex justify-between items-center mt-2 text-[#02646E]">
                                    <div className="text-[18px] font-semibold">{startTime}</div>
                                    <div className="text-[18px]">→</div>
                                    <div className="text-[18px] font-semibold">{endTime}</div>
                                </div>
                            )}

                            {allDay && (
                                <p className="text-[#02646E] mt-2 text-[15px] font-medium">All-day</p>
                            )}
                        </div>

                        {!allDay && (
                            <div className="flex gap-4">
                                <input
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className="flex-1 px-3 py-3 rounded-xl border border-[#A1DADD] text-[#02646E] outline-none"
                                />
                                <input
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="flex-1 px-3 py-3 rounded-xl border border-[#A1DADD] text-[#02646E] outline-none"
                                />
                            </div>
                        )}

                        <div className="flex items-center gap-3">
                            <img src={RepeatIcon} className="w-[20px]" />
                            <select
                                value={repeat}
                                onChange={(e) => setRepeat(e.target.value)}
                                className="text-[#02646E] border-none bg-transparent outline-none text-[15px] capitalize"
                            >
                                <option value="none">Don't repeat</option>
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-3">
                            <img src={LocationIcon} className="w-[20px]" />
                            <input
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="Add a location"
                                className="text-[#02646E] border-none outline-none bg-transparent text-[15px]"
                            />
                        </div>
                    </div>
                </MiniDrawer>
            )}

            {/* MINI DRAWER: REMINDER */}
            {openMini === "reminder" && (
                <MiniDrawer onClose={() => setOpenMini(null)}>
                    <div className="p-5 space-y-3">
                        <h3 className="text-[#02646E] font-semibold text-[17px] mb-1">
                            Reminder
                        </h3>
                        <button className="chipOption" onClick={() => setReminder("10")}>
                            10 min before
                        </button>
                        <button className="chipOption" onClick={() => setReminder("30")}>
                            30 min before
                        </button>
                        <button className="chipOption" onClick={() => setReminder("60")}>
                            1 hr before
                        </button>
                    </div>
                </MiniDrawer>
            )}

            {/* MINI DRAWER: CATEGORY */}
            {showCategoryPage && (
                <MiniDrawer onClose={() => setShowCategoryPage(false)}>
                    <div className="px-3 py-4">
                        <CategoryPage
                            currentSelection={{ category: selectedCategory, subcategory: selectedSubcategory }}
                            onSelect={({ category, subcategory }) => {
                                setSelectedCategory(category);
                                setSelectedSubcategory(subcategory || null);
                                setShowCategoryPage(false);
                            }}
                            onClose={() => setShowCategoryPage(false)}
                        />
                    </div>
                </MiniDrawer>
            )}

        </Drawer.Root>
    );
}
