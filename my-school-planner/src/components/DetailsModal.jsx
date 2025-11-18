// src/components/DetailsModal.jsx
import { useState } from "react";
import CloseIcon from "../assets/icons/Outlined/close_circled_outline.svg?url";
import ClockIcon from "../assets/icons/Outlined/clock_outline.svg?url";       // ⏱️ added
import CalendarIcon from "../assets/icons/Outlined/calendar_outline.svg?url"; // 📅 added

import { deleteTask, createTask, updateTask } from "../services/tasks";
import { deleteEvent, updateEvent } from "../services/events";

export default function DetailsModal({ data, onClose, refresh }) {
    if (!data) return null;

    const [isEditing, setIsEditing] = useState(false);
    const [isDeleted, setIsDeleted] = useState(false);

    const [title, setTitle] = useState(data.title);
    const [notes, setNotes] = useState(data.notes || "");
    const [location, setLocation] = useState(data.location || "");
    const [time, setTime] = useState(data.time || data.start_time || "");
    const [date, setDate] = useState(data.date || data.start_date || "");

    const isTask = data.time !== undefined && data.date !== undefined;

    async function handleDelete() {
        if (isTask) await deleteTask(data.id);
        else await deleteEvent(data.id);

        setIsDeleted(true);
        setTimeout(() => {
            refresh && refresh();
            onClose();
        }, 300);
    }

    async function handleSave() {
        if (isTask) {
            await updateTask(data.id, {
                title,
                notes,
                time,
                date,
                category_id: data.category_id,
                location
            });
        } else {
            await updateEvent(data.id, {
                title,
                notes,
                start_time: time,
                start_date: date,
                category_id: data.category_id,
                location
            });
        }

        setIsEditing(false);
        refresh && refresh();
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

        refresh && refresh();
        setIsDeleted(false);
    }

    return (
        <>
            <div
                className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[60]"
                onClick={onClose}
            />

            <div
                className="fixed inset-0 mx-auto max-w-[430px] bg-white rounded-[26px] shadow-xl z-[700] animate-fadeIn overflow-y-auto"
                style={{
                    top: "60%",
                    transform: "translateY(-50%)",
                    height: "90vh"
                }}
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

                    {/* NOTES */}
                    <textarea
                        disabled={!isEditing}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full text-[15px] outline-none text-[#4E7E84] resize-none"
                        rows={4}
                        placeholder="No notes added"
                    />

                    {/* LOCATION */}
                    <input
                        disabled={!isEditing}
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full text-[15px] outline-none text-[#4E7E84] border-b border-[#E6F6F8] pb-2"
                        placeholder="Add location..."
                    />

                    {/* TIME (updated to include outlined icon) */}
                    <div className="flex items-center gap-2 text-[15px] font-semibold text-[#017484]">
                        <img src={ClockIcon} className="w-[20px] opacity-70" />
                        <input
                            disabled={!isEditing}
                            type="time"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            className="outline-none text-[#017484]"
                        />
                    </div>

                    {/* DATE (updated to include outlined icon) */}
                    <div className="flex items-center gap-2 text-[15px] font-medium text-[#52A9A2]">
                        <img src={CalendarIcon} className="w-[20px] opacity-70" />
                        <input
                            disabled={!isEditing}
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="outline-none text-[#52A9A2]"
                        />
                    </div>

                    {/* CATEGORY TAG */}
                    {isTask && data.categories?.name && (
                        <div
                            className="inline-block text-[13px] px-3 py-1 rounded-full font-semibold"
                            style={{
                                background: data.categories.color_code + "20",
                                color: data.categories.color_code
                            }}
                        >
                            {data.categories.name}
                        </div>
                    )}
                </div>

                {/* FOOTER */}
                <div className="px-6 pb-7 space-y-3">
                    {!isDeleted ? (
                        <>
                            {!isEditing ? (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="w-full py-3 bg-[#00C5C7] text-white font-bold rounded-[14px] text-[15px]"
                                >
                                    Edit
                                </button>
                            ) : (
                                <button
                                    onClick={handleSave}
                                    className="w-full py-3 bg-[#2ECC71] text-white font-bold rounded-[14px] text-[15px]"
                                >
                                    Save Changes
                                </button>
                            )}
                            <button
                                onClick={handleDelete}
                                className="w-full py-3 bg-[#FF6B6B] text-white font-bold rounded-[14px] text-[15px]"
                            >
                                Delete {isTask ? "Task" : "Event"}
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={undoDelete}
                            className="w-full py-3 bg-[#4EC6AF] text-white font-bold rounded-[14px] text-[15px]"
                        >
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
