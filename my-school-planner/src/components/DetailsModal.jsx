// src/components/DetailsModal.jsx
import { useState } from "react";
import CloseIcon from "../assets/icons/Outlined/close_circled_outline.svg?url";
import ClockIcon from "../assets/icons/Outlined/clock_outline.svg?url";
import CalendarIcon from "../assets/icons/Outlined/calendar_outline.svg?url";

import { deleteTask, createTask, updateTask } from "../services/tasks";
import { deleteEvent, updateEvent } from "../services/events";

export default function DetailsModal({ data, onClose, refresh }) {
    if (!data) return null;

    const [isEditing, setIsEditing] = useState(false);
    const [isDeleted, setIsDeleted] = useState(false);

    const isTask = data.date !== undefined;

    // FORM STATE
    const [title, setTitle] = useState(data.title);
    const [notes, setNotes] = useState(data.notes || "");
    const [location, setLocation] = useState(data.location || "");

    const [startDate, setStartDate] = useState(data.start_date || data.date || "");
    const [endDate, setEndDate] = useState(data.end_date || data.date || "");
    const [startTime, setStartTime] = useState(data.start_time || data.time || "");
    const [endTime, setEndTime] = useState(data.end_time || data.time || "");

    const reminderValue = data.reminder_value;
    const reminderUnit = data.reminder_unit;

    async function handleDelete() {
        if (isTask) await deleteTask(data.id);
        else await deleteEvent(data.id);

        setIsDeleted(true);
        setTimeout(() => {
            refresh();
            onClose();
        }, 300);
    }

    async function handleSave() {
        if (isTask) {
            await updateTask(data.id, {
                title,
                notes,
                date: startDate,
                time: startTime,
                location
            });
        } else {
            await updateEvent(data.id, {
                title,
                notes,
                start_date: startDate,
                end_date: endDate,
                start_time: startTime,
                end_time: endTime,
                location
            });
        }

        setIsEditing(false);
        refresh();
    }

    async function undoDelete() {
        if (isTask) {
            await createTask({
                title: data.title,
                date: data.date,
                time: data.time,
                notes: data.notes,
                category_id: data.category_id
            });
        }

        refresh();
        setIsDeleted(false);
    }

    return (
        <>
            <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[60]" onClick={onClose} />

            <div
                className="fixed inset-0 mx-auto max-w-[430px] bg-white rounded-[26px] shadow-xl z-[700] animate-fadeIn overflow-y-auto"
                style={{ top: "60%", transform: "translateY(-50%)", height: "90vh" }}
            >
                {/* HEADER */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6F6F8]">
                    <input
                        disabled={!isEditing}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className={`text-[22px] font-bold w-full outline-none ${
                            isEditing ? "text-[#018A8C]" : "text-[#035C67]"
                        }`}
                    />
                    <button onClick={onClose}>
                        <img src={CloseIcon} className="w-[26px]" />
                    </button>
                </div>

                {/* CONTENT */}
                <div className="px-6 py-5 space-y-5">

                    <textarea
                        disabled={!isEditing}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full text-[15px] outline-none text-[#4E7E84] resize-none"
                        rows={4}
                        placeholder="No notes added"
                    />

                    <input
                        disabled={!isEditing}
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full text-[15px] outline-none text-[#4E7E84] border-b border-[#E6F6F8] pb-2"
                        placeholder="Add location..."
                    />

                    {/* 🔹 DATE ROW */}
                    <div className={`flex gap-6 items-center transition-all ${isEditing ? "opacity-100" : "opacity-60"}`}>
                        <img src={CalendarIcon} className="w-[20px] opacity-70" />
                        <div className="flex flex-col flex-1">
                            <label className="font-semibold text-[12px] text-[#017484]">Start Date</label>
                            <input
                                disabled={!isEditing}
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="outline-none text-[12px] text-[#017484]"
                            />
                        </div>

                        {!isTask && (
                            <div className="flex flex-col flex-1">
                                <label className="font-semibold text-[12px] text-[#017484]">End Date</label>
                                <input
                                    disabled={!isEditing}
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="outline-none text-[12px] text-[#017484]"
                                />
                            </div>
                        )}
                    </div>

                    {/* 🔹 TIME ROW */}
                    <div className={`flex gap-6 items-center transition-all ${isEditing ? "opacity-100" : "opacity-60"}`}>
                        <img src={ClockIcon} className="h-6 w-6 opacity-70" />
                        <div className="flex flex-col flex-1">
                            <label className="font-semibold text-[12px] text-[#017484]">Start Time</label>
                            <input
                                disabled={!isEditing}
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="outline-none text-[12px] text-[#017484]"
                            />
                        </div>

                        {!isTask && (
                            <div className="flex flex-col flex-1">
                                <label className="font-semibold text-[12px] text-[#017484]">End Time</label>
                                <input
                                    disabled={!isEditing}
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="outline-none text-[12px] text-[#017484]"
                                />
                            </div>
                        )}
                    </div>

                    {/* TAGS */}
                    <div className="flex gap-4 items-center flex-wrap">
                        {data.categories?.name && (
                            <span
                                className="text-[12px] py-1 rounded-full font-semibold"
                                style={{ background: data.categories.color_code + "20", color: data.categories.color_code }}
                            >
                                {data.categories.name}
                            </span>
                        )}

                        {reminderValue && (
                            <span className="text-[12px] text-[#4E7E84] font-semibold">
                                ⏰ {reminderValue} {reminderUnit} before
                            </span>
                        )}
                    </div>
                </div>

                {/* FOOTER */}
                <div className="px-6 pb-7 space-y-3">
                    {!isDeleted ? (
                        <>
                            {!isEditing ? (
                                <button onClick={() => setIsEditing(true)} className="w-full py-3 bg-[#00C5C7] text-white font-bold rounded-[14px] text-[15px]">
                                    Edit
                                </button>
                            ) : (
                                <button onClick={handleSave} className="w-full py-3 bg-[#2ECC71] text-white font-bold rounded-[14px] text-[15px]">
                                    Save Changes
                                </button>
                            )}
                            <button onClick={handleDelete} className="w-full py-3 bg-[#FF6B6B] text-white font-bold rounded-[14px] text-[15px]">
                                Delete {isTask ? "Task" : "Event"}
                            </button>
                        </>
                    ) : (
                        <button onClick={undoDelete} className="w-full py-3 bg-[#4EC6AF] text-white font-bold rounded-[14px] text-[15px]">
                            Undo
                        </button>
                    )}
                </div>
            </div>

            <style>
                {`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(6%); }
                    to { opacity: 1; transform: translateY(-50%); }
                }
                .animate-fadeIn {
                    animation: fadeIn .25s ease forwards;
                }
                `}
            </style>
        </>
    );
}
