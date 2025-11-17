// src/components/TaskModal.jsx
import { useState } from "react";
import { createTask } from "../services/tasks";
import { createEvent } from "../services/events";

// --------- helpers for defaults ----------
function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

function pad2(n) {
    return String(n).padStart(2, "0");
}

function getInitialStartTime() {
    const now = new Date();
    const h = (now.getHours() + 1) % 24;
    return `${pad2(h)}:00`;
}

function getInitialEndTime() {
    const now = new Date();
    const h = (now.getHours() + 2) % 24;
    return `${pad2(h)}:00`;
}

export default function TaskModal({ onClose, refresh }) {
    const [mode, setMode] = useState("event"); // "event" | "task"
    const [title, setTitle] = useState("");
    const [allDay, setAllDay] = useState(false);

    // defaults for EVENT
    const [startDate, setStartDate] = useState(() => getTodayISO());
    const [startTime, setStartTime] = useState(() => getInitialStartTime());
    const [endDate, setEndDate] = useState(() => getTodayISO());
    const [endTime, setEndTime] = useState(() => getInitialEndTime());

    const [location, setLocation] = useState("");
    const [reminderMinutes, setReminderMinutes] = useState("10");
    const [repeat, setRepeat] = useState("none");
    const [notes, setNotes] = useState("");

    const [isSaving, setIsSaving] = useState(false);

    function formatDateDisplay(value) {
        if (!value) return "dd-mm-yyyy";
        const [y, m, d] = value.split("-");
        return `${d}-${m}-${y}`;
    }

    function formatTimeDisplay(value) {
        if (!value) return "--:--";
        return value;
    }

    function handleChangeMode(newMode) {
        setMode(newMode);

        if (newMode === "event") {
            // if user hasn’t set anything, apply smart defaults
            if (!startDate && !endDate && !startTime && !endTime) {
                const today = getTodayISO();
                setStartDate(today);
                setEndDate(today);
                setStartTime(getInitialStartTime());
                setEndTime(getInitialEndTime());
            }
        } else {
            // TASK: no date/time by default
            setAllDay(false);
            setStartDate("");
            setEndDate("");
            setStartTime("");
            setEndTime("");
        }
    }

    function toggleAllDay() {
        setAllDay((prev) => {
            const next = !prev;
            if (next) {
                // all-day: clear times & hide them
                setStartTime("");
                setEndTime("");
            } else if (mode === "event" && !startTime && !endTime) {
                // turning all-day off on event -> give reasonable times back
                setStartTime(getInitialStartTime());
                setEndTime(getInitialEndTime());
            }
            return next;
        });
    }

    async function submit(e) {
        e.preventDefault();
        if (isSaving) return;

        const cleanTitle = title.trim() || (mode === "event" ? "Untitled event" : "Untitled task");

        try {
            setIsSaving(true);

            if (mode === "task") {
                // Tasks table – keep payload to existing columns
                await createTask({
                    title: cleanTitle,
                    date: startDate || null,
                    time: allDay ? null : (startTime || null),
                    category_id: null,
                    notes,
                });
            } else {
                // Events table
                await createEvent({
                    title: cleanTitle,
                    is_all_day: allDay,
                    start_date: startDate || null,
                    end_date: endDate || startDate || null,
                    start_time: allDay ? null : (startTime || null),
                    end_time: allDay ? null : (endTime || null),
                    category_id: null,
                    notes,
                });
            }

            await refresh();
            onClose();
        } catch (err) {
            console.error(err);
            alert("Something went wrong while saving. Please check the console for details.");
        } finally {
            setIsSaving(false);
        }
    }

    const saveDisabled = isSaving || !title.trim();

    return (
        <div className="fixed inset-0 z-[999] flex items-end justify-center bg-black/40">
            <div className="w-full max-w-[430px] rounded-t-[28px] bg-white px-5 pb-6 pt-4 shadow-[0_-4px_16px_rgba(0,0,0,0.15)]">
                {/* grab handle */}
                <div className="mx-auto mb-3 h-[4px] w-[44px] rounded-full bg-[#D6EDEE]" />

                <form onSubmit={submit} className="space-y-4">
                    {/* Event / Task segmented control */}
                    <div className="rounded-full bg-[#F2FDFF] p-[4px]">
                        <div className="flex">
                            <button
                                type="button"
                                onClick={() => handleChangeMode("event")}
                                className={`flex-1 rounded-full py-[7px] text-[13px] font-semibold transition-colors ${
                                    mode === "event"
                                        ? "bg-[#00C5C7] text-white shadow-[0_6px_18px_rgba(0,197,199,0.45)]"
                                        : "text-[#017484]"
                                }`}
                            >
                                Event
                            </button>
                            <button
                                type="button"
                                onClick={() => handleChangeMode("task")}
                                className={`flex-1 rounded-full py-[7px] text-[13px] font-semibold transition-colors ${
                                    mode === "task"
                                        ? "bg-[#00C5C7] text-white shadow-[0_6px_18px_rgba(0,197,199,0.45)]"
                                        : "text-[#017484]"
                                }`}
                            >
                                Task
                            </button>
                        </div>
                    </div>

                    {/* Title + colour dot */}
                    <div className="flex items-center pt-2">
                        <input
                            className="flex-1 border-b border-[#B5D9DB] pb-1 text-[18px] font-semibold text-[#017484] outline-none placeholder:text-[#7BA7AC]"
                            placeholder="Add title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                        <div className="ml-3 h-[18px] w-[18px] rounded-full border-[3px] border-[#FFD7F5] bg-[#F45EC6]" />
                    </div>

                    {/* All day switch row */}
                    <div className="flex items-center justify-between border-b border-[#E1F1F3] pb-2 pt-1">
                        <div className="flex items-center gap-2 text-[13px] text-[#4E7E84]">
                            <span className="text-[16px]">🕒</span>
                            <span>All day</span>
                        </div>
                        <button
                            type="button"
                            onClick={toggleAllDay}
                            className={`flex h-[22px] w-[40px] items-center rounded-full px-[3px] transition-colors ${
                                allDay ? "bg-[#00C5C7]" : "bg-[#E3E3E3]"
                            }`}
                        >
                            <div
                                className={`h-[16px] w-[16px] rounded-full bg-white shadow transition-transform ${
                                    allDay ? "translate-x-[16px]" : "translate-x-0"
                                }`}
                            />
                        </button>
                    </div>

                    {/* Start / End card */}
                    <div className="rounded-[18px] border border-[#D6EDEE] bg-white px-4 py-3">
                        <div className="mb-2 flex items-center justify-between text-[11px] text-[#7BA7AC]">
                            <span>Start</span>
                            <span className="text-[14px] text-[#7BA7AC]">→</span>
                            <span>End</span>
                        </div>

                        <div className="grid grid-cols-2 gap-6 text-[13px] text-[#017484]">
                            {/* START column */}
                            <div className="space-y-2">
                                <div className="relative">
                                    <div className="flex items-center gap-1">
                                        <span className="text-[14px]">📅</span>
                                        <span className="font-semibold">
                      {formatDateDisplay(startDate)}
                    </span>
                                    </div>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="absolute inset-0 cursor-pointer opacity-0"
                                    />
                                </div>

                                {!allDay && (
                                    <div className="relative">
                                        <div className="flex items-center gap-1">
                                            <span className="text-[14px]">🕒</span>
                                            <span className="font-semibold">
                        {formatTimeDisplay(startTime)}
                      </span>
                                        </div>
                                        <input
                                            type="time"
                                            value={startTime}
                                            onChange={(e) => setStartTime(e.target.value)}
                                            className="absolute inset-0 cursor-pointer opacity-0"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* END column */}
                            <div className="space-y-2 text-right">
                                <div className="relative">
                                    <div className="flex items-center justify-end gap-1">
                    <span className="font-semibold">
                      {formatDateDisplay(endDate)}
                    </span>
                                        <span className="text-[14px]">📅</span>
                                    </div>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="absolute inset-0 cursor-pointer opacity-0"
                                    />
                                </div>

                                {!allDay && (
                                    <div className="relative">
                                        <div className="flex items-center justify-end gap-1">
                      <span className="font-semibold">
                        {formatTimeDisplay(endTime)}
                      </span>
                                            <span className="text-[14px]">🕒</span>
                                        </div>
                                        <input
                                            type="time"
                                            value={endTime}
                                            onChange={(e) => setEndTime(e.target.value)}
                                            className="absolute inset-0 cursor-pointer opacity-0"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Other fields */}
                    <div className="space-y-2 pt-1 text-[13px] text-[#4E7E84]">
                        {/* Location */}
                        <div className="flex items-center gap-3 border-b border-[#E1F1F3] pb-[8px] pt-[4px]">
                            <span className="text-[16px]">📍</span>
                            <input
                                className="flex-1 border-none bg-transparent text-[13px] text-[#4E7E84] outline-none placeholder:text-[#A0B9BD]"
                                placeholder="Location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                        </div>

                        {/* Reminder */}
                        <RowSelect
                            icon="⏰"
                            text={
                                reminderMinutes === "5"
                                    ? "5 mins before"
                                    : reminderMinutes === "10"
                                        ? "10 mins before"
                                        : reminderMinutes === "30"
                                            ? "30 mins before"
                                            : "1 hour before"
                            }
                            value={reminderMinutes}
                            onChange={(e) => setReminderMinutes(e.target.value)}
                            options={[
                                { value: "5", label: "5 mins before" },
                                { value: "10", label: "10 mins before" },
                                { value: "30", label: "30 mins before" },
                                { value: "60", label: "1 hour before" },
                            ]}
                        />

                        {/* Repeat */}
                        <RowSelect
                            icon="🔁"
                            text={
                                repeat === "none"
                                    ? "Don't repeat"
                                    : repeat === "daily"
                                        ? "Every day"
                                        : "Every week"
                            }
                            value={repeat}
                            onChange={(e) => setRepeat(e.target.value)}
                            options={[
                                { value: "none", label: "Don't repeat" },
                                { value: "daily", label: "Every day" },
                                { value: "weekly", label: "Every week" },
                            ]}
                        />

                        {/* Notes */}
                        <div className="flex items-start gap-3 pt-[6px]">
                            <span className="mt-[3px] text-[16px]">📝</span>
                            <textarea
                                rows={2}
                                className="flex-1 resize-none border-none bg-transparent text-[13px] text-[#4E7E84] outline-none placeholder:text-[#A0B9BD]"
                                placeholder="Notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Buttons bottom */}
                    <div className="mt-3 flex justify-end gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="border-0 bg-transparent text-[13px] font-medium text-[#7BA7AC]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saveDisabled}
                            className={`rounded-[16px] px-6 py-2 text-[13px] font-semibold text-white transition-all ${
                                saveDisabled
                                    ? "bg-[#00C5C7]/60 cursor-not-allowed"
                                    : "bg-[#00C5C7] shadow-[0_6px_18px_rgba(0,197,199,0.45)] active:scale-[0.97]"
                            }`}
                        >
                            {isSaving ? (
                                <div className="flex items-center justify-center gap-2">
                                    <span className="inline-block h-[14px] w-[14px] animate-spin rounded-full border-[2px] border-white/60 border-t-transparent" />
                                    <span>Saving...</span>
                                </div>
                            ) : (
                                "Save"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/** RowSelect – fake row that opens a native <select> */
function RowSelect({ icon, text, value, onChange, options }) {
    return (
        <div className="relative flex items-center gap-3 border-b border-[#E1F1F3] pb-[8px] pt-[4px]">
            <span className="text-[16px]">{icon}</span>
            <span className="text-[13px] text-[#4E7E84]">{text}</span>

            <select
                value={value}
                onChange={onChange}
                className="absolute inset-0 cursor-pointer opacity-0"
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
}
