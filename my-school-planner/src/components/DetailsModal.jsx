// src/components/DetailsModal.jsx
import { useState, useEffect } from "react";
import { Drawer } from "vaul";

import CloseIcon from "../assets/icons/Outlined/close_circled_outline.svg?url";
import EditIcon from "../assets/icons/Outlined/edit_outline.svg?url";
import DeleteIcon from "../assets/icons/Outlined/delete_outline.svg?url";

import { deleteTask, updateTask } from "../services/tasks";
import { deleteEvent, updateEvent } from "../services/events";

import SubtaskCard from "./SubtaskCard";
import MiniDrawer from "./MiniDrawer";
import CategoryPage from "./CategoryPage";

/* ---------------- SAFE UUID ---------------- */
const generateUUID = () =>
    (window.crypto && window.crypto.randomUUID)
        ? window.crypto.randomUUID()
        : "xxxx-4xxx-yxxx".replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
        });

/* ---------------- TIME HELPERS ---------------- */
const parseTime = (t) => (!t ? null : t.slice(0, 5));
const showTime = (t) => (t ? t : "None");

export default function DetailsModal({ data, onClose, refresh }) {
    if (!data) return null;

    /* ---------- The modal uses TaskModal architecture ---------- */
    const [hasMounted, setHasMounted] = useState(false);
    const [open, setOpen] = useState(true);
    useEffect(() => setHasMounted(true), []);

    const closeModal = () => {
        setOpen(false);
        setTimeout(onClose, 260);
    };

    const isTask = data.date !== undefined;

    /* ---------------- FORM STATE ---------------- */
    const [isEditing, setIsEditing] = useState(false);

    const [title, setTitle] = useState(data.title);
    const [notes, setNotes] = useState(data.notes || "");

    const [location, setLocation] = useState(data.location || "");

    const [startDate, setStartDate] = useState(data.start_date || data.date || "");
    const [endDate, setEndDate] = useState(data.end_date || data.date || "");

    const [startTime, setStartTime] = useState(parseTime(data.start_time || data.time));
    const [endTime, setEndTime] = useState(parseTime(data.end_time || data.time));

    const categoryColor = data.categories?.color_code || "#02646E";
    const categoryLabel = data.categories?.name || "Uncategorized";

    const reminderValue = data.reminder_value;
    const reminderUnit = data.reminder_unit;
    const reminderLabel = reminderValue
        ? `${reminderValue} ${reminderUnit}`
        : "No reminder set";

    /* ---------------- SUBTASKS ---------------- */
    const [subtasksState, setSubtasksState] = useState(data.subtasks || []);
    const [collapsed, setCollapsed] = useState(false);
    const [newSub, setNewSub] = useState("");

    const [repeatType, setRepeatType] = useState(data.repeat_type || "none");
    const [repeatEvery] = useState(data.repeat_every || 1); // keep for DB compatibility


    /* ---------------- SUBTASK OPERATIONS (LIVE SYNC WITH DB) ---------------- */
    const saveSubtasksToDB = async (newList) => {
        setSubtasksState(newList);
        await updateTask(data.id, { subtasks: newList });
        refresh(); // refresh Home page immediately
    };

    /* Add */
    const addSubtaskLocal = async () => {
        if (!newSub.trim()) return;

        const newList = [
            ...subtasksState,
            { id: generateUUID(), title: newSub.trim(), done: false }
        ];

        setNewSub("");
        await saveSubtasksToDB(newList);
    };

    /* Toggle done/undone */
    const toggleLocal = async (s) => {
        const newList = subtasksState.map(x =>
            x.id === s.id ? { ...x, done: !x.done } : x
        );

        await saveSubtasksToDB(newList);
    };

    /* Delete */
    const deleteLocal = async (s) => {
        const newList = subtasksState.filter(x => x.id !== s.id);
        await saveSubtasksToDB(newList);
    };


    const completed = subtasksState.filter((s) => s.done).length;
    const total = subtasksState.length;

    /* ---------------- MINI DRAWER CONTROL ---------------- */
    const [openMini, setOpenMini] = useState(null);

    /* ---------------- DELETE ---------------- */
    async function handleDelete() {
        if (isTask) await deleteTask(data.id);
        else await deleteEvent(data.id);

        refresh();
        closeModal();
    }

    /* ---------------- SAVE ---------------- */
    async function handleSave() {
        if (isTask) {
            await updateTask(data.id, {
                title,
                notes,
                date: startDate,
                time: startTime || null,
                location,
                subtasks: subtasksState,
                repeat_type: repeatType !== "none" ? repeatType : null,
                repeat_every: repeatType !== "none" ? 1 : null,
            });
        } else {
            await updateEvent(data.id, {
                title,
                notes,
                start_date: startDate,
                end_date: endDate,
                start_time: startTime || null,
                end_time: endTime || null,
                location,
                repeat_type: repeatType !== "none" ? repeatType : null,
                repeat_every: repeatType !== "none" ? 1 : null,
            });
        }

        refresh();
        setIsEditing(false);
    }

    /* ---------------- CHIP COMPONENT ---------------- */
    const Chip = ({ children, onClick }) => (
        <button
            onClick={isEditing ? onClick : undefined}
            className={`chip ${isEditing ? "active-chip" : ""}`}
        >
            {children}
        </button>
    );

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

                {/* ---------------- MAIN CONTENT ---------------- */}
                <Drawer.Content className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[28px] shadow-lg transition-all max-h-[88vh] overflow-y-auto">

                    <div className="mx-auto mt-3 h-[4px] w-[40px] bg-[#D6EDEE] rounded-full" />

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

                        <div className="flex items-center gap-4 ml-3">
                            {!isEditing ? (
                                <>
                                    <button onClick={() => setIsEditing(true)}>
                                        <img src={EditIcon} className="w-8" />
                                    </button>

                                    <button onClick={handleDelete}>
                                        <img src={DeleteIcon} className="w-8" />
                                    </button>
                                </>
                            ) : (
                                <button onClick={handleSave}>
                                    <img
                                        src={EditIcon}
                                        className="w-8 rotate-90 opacity-90"
                                    />
                                </button>
                            )}

                            <button onClick={closeModal}>
                                <img src={CloseIcon} className="w-8" />
                            </button>
                        </div>
                    </div>

                    {/* BODY */}
                    <div className="px-6 py-6 space-y-7">

                        {/* NOTES */}
                        <div>
                            <h3 className="label">Notes</h3>
                            <textarea
                                disabled={!isEditing}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="None set"
                                className="textarea"
                                rows={3}
                            />
                        </div>

                        {/* CHIP ROW */}
                        <div className="flex flex-wrap gap-3 pb-1">

                            {/* DATE */}
                            <Chip onClick={() => setOpenMini("date")}>
                                {startDate}
                            </Chip>

                            {!isTask && (
                                <Chip onClick={() => setOpenMini("date")}>
                                    End {endDate}
                                </Chip>
                            )}

                            {/* TIME */}
                            <Chip onClick={() => setOpenMini("date")}>
                                {showTime(startTime)}
                            </Chip>

                            {!isTask && (
                                <Chip onClick={() => setOpenMini("date")}>
                                    End {showTime(endTime)}
                                </Chip>
                            )}

                            {/* CATEGORY */}
                            <Chip onClick={() => setOpenMini("category")}>
                                <span
                                    className="w-[10px] h-[10px] rounded-full inline-block"
                                    style={{ backgroundColor: categoryColor }}
                                />
                                {categoryLabel}
                            </Chip>

                            {/* REMINDER */}
                            <Chip onClick={() => setOpenMini("reminder")}>
                                {reminderLabel}
                            </Chip>

                            {/* REPEAT */}
                            <Chip onClick={() => setOpenMini("repeat")}>
                                {repeatType === "none"
                                    ? "No repeat"
                                    : repeatType.charAt(0).toUpperCase() + repeatType.slice(1)}
                            </Chip>


                            {/* LOCATION */}
                            {isEditing ? (
                                <div className="chip active-chip w-full max-w-[200px]">
                                    <input
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        placeholder="Location..."
                                        className="w-full bg-transparent outline-none text-[13px] text-[#017484]"
                                    />
                                </div>
                            ) : (
                                <div className="chip">{location || "No location"}</div>
                            )}
                        </div>

                        {/* SUBTASKS */}
                        {isTask && (
                            <div>
                                <div
                                    className="flex justify-between items-center mb-3 cursor-pointer"
                                    onClick={() => setCollapsed(!collapsed)}
                                >
                                    <h3 className="text-[15px] font-semibold text-[#017484]">
                                        Sub-tasks {completed}/{total}
                                    </h3>
                                    <span className="text-[20px] text-[#7BA7AC]">
                                        {collapsed ? "▼" : "▲"}
                                    </span>
                                </div>

                                {!collapsed && (
                                    <>
                                        <div className="flex items-center gap-2 mb-3">
                                            <button
                                                type="button"
                                                onClick={addSubtaskLocal}
                                                className="text-[#017484] text-[22px]"
                                            >
                                                +
                                            </button>

                                            <input
                                                value={newSub}
                                                onChange={(e) =>
                                                    setNewSub(e.target.value)
                                                }
                                                onKeyDown={(e) =>
                                                    e.key === "Enter" &&
                                                    addSubtaskLocal()
                                                }
                                                placeholder="Add sub-task"
                                                className="subtask-input"
                                            />
                                        </div>

                                        {subtasksState.length > 0 ? (
                                            <div className="space-y-2">
                                                {subtasksState.map((s) => (
                                                    <SubtaskCard
                                                        key={s.id}
                                                        s={s}
                                                        isEditing={true}
                                                        onToggle={() =>
                                                            toggleLocal(s)
                                                        }
                                                        onDelete={() =>
                                                            deleteLocal(s)
                                                        }
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="empty">None set</p>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </Drawer.Content>
            </div>

            {/* ---------------- MINI DRAWERS ---------------- */}

            {/* DATE/TIME */}
            {openMini === "date" && (
                <MiniDrawer onClose={() => setOpenMini(null)}>
                    <div className="p-5 space-y-3">
                        <h3 className="mini-title">Edit Date & Time</h3>

                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="mini-input"
                        />

                        {!isTask && (
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="mini-input"
                            />
                        )}

                        <input
                            type="time"
                            value={startTime || ""}
                            onChange={(e) => setStartTime(e.target.value)}
                            className="mini-input"
                        />

                        {!isTask && (
                            <input
                                type="time"
                                value={endTime || ""}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="mini-input"
                            />
                        )}
                    </div>
                </MiniDrawer>
            )}

            {openMini === "repeat" && (
                <MiniDrawer onClose={() => setOpenMini(null)}>
                    <div className="p-5 space-y-4">
                        <h3 className="mini-title">Repeat</h3>

                        <div className="flex flex-wrap gap-2">

                            {/* No repeat */}
                            <button
                                className="mini-chip"
                                onClick={async () => {
                                    setRepeatType("none");   // update UI
                                    await updateTask(data.id, {
                                        repeat_type: null,
                                        repeat_every: null
                                    });
                                    setOpenMini(null); // close ONLY the drawer
                                }}
                            >
                                Don’t repeat
                            </button>

                            {/* Daily */}
                            <button
                                className="mini-chip"
                                onClick={async () => {
                                    setRepeatType("daily");
                                    await updateTask(data.id, {
                                        repeat_type: "daily",
                                        repeat_every: 1
                                    });
                                    setOpenMini(null);
                                }}
                            >
                                Daily
                            </button>

                            {/* Weekly */}
                            <button
                                className="mini-chip"
                                onClick={async () => {
                                    setRepeatType("weekly");
                                    await updateTask(data.id, {
                                        repeat_type: "weekly",
                                        repeat_every: 1
                                    });
                                    setOpenMini(null);
                                }}
                            >
                                Weekly
                            </button>

                        </div>
                    </div>
                </MiniDrawer>
            )}



            {/* REMINDER */}
            {openMini === "reminder" && (
                <MiniDrawer onClose={() => setOpenMini(null)}>
                    <div className="p-5 space-y-4">
                        <h3 className="mini-title">Reminder</h3>

                        <div className="flex gap-2 flex-wrap">
                            <button
                                className="mini-chip"
                                onClick={() => {
                                    updateTask(data.id, {
                                        reminder_value: 10,
                                        reminder_unit: "minutes",
                                    });
                                    setOpenMini(null);
                                    refresh();
                                }}
                            >
                                10 min before
                            </button>

                            <button
                                className="mini-chip"
                                onClick={() => {
                                    updateTask(data.id, {
                                        reminder_value: 30,
                                        reminder_unit: "minutes",
                                    });
                                    setOpenMini(null);
                                    refresh();
                                }}
                            >
                                30 min before
                            </button>

                            <button
                                className="mini-chip"
                                onClick={() => {
                                    updateTask(data.id, {
                                        reminder_value: 60,
                                        reminder_unit: "minutes",
                                    });
                                    setOpenMini(null);
                                    refresh();
                                }}
                            >
                                1 hr before
                            </button>

                            <button
                                className="mini-chip danger"
                                onClick={() => {
                                    updateTask(data.id, {
                                        reminder_value: null,
                                        reminder_unit: null,
                                    });
                                    setOpenMini(null);
                                    refresh();
                                }}
                            >
                                Clear reminder
                            </button>
                        </div>
                    </div>
                </MiniDrawer>
            )}

            {/* CATEGORY */}
            {openMini === "category" && (
                <MiniDrawer modal={false} onClose={() => setOpenMini(null)}>
                    <div className="px-3 py-4">
                        <CategoryPage
                            currentSelection={{ category: data.categories, subcategory: data.subcategories }}
                            onSelect={({ category }) => {
                                updateTask(data.id, { category_id: category?.id || null });
                                refresh();
                                setOpenMini(null);
                            }}
                            onClose={() => setOpenMini(null)}
                        />
                    </div>
                </MiniDrawer>
            )}

            {/* CSS */}
            <style>
                {`
                .label { font-size: 13px; color: #017484; font-weight: 600; margin-bottom: 4px; }
                .textarea { width: 100%; font-size: 15px; color: #4E7E84; outline: none; resize: none; }

                .chip {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 12px;
                    border-radius: 10px;
                    border: 1px solid #A1DADD;
                    background: white;
                    font-size: 13px;
                    color: #017484;
                    font-weight: 500;
                }
                .active-chip {
                    border-color: #00C5C7;
                    background: #E9FBFD;
                }

                .subtask-input {
                    flex: 1;
                    border-bottom: 1px solid #E6F6F8;
                    outline: none;
                    font-size: 14px;
                }

                .empty { color: #4E7E84; font-size: 13px; }

                .mini-title { font-size: 17px; color: #02646E; font-weight: 600; }

                .mini-input {
                    width: 100%;
                    padding: 10px;
                    border: 1px solid #A1DADD;
                    border-radius: 10px;
                    font-size: 14px;
                    outline: none;
                }

                .mini-chip {
                    padding: 8px 14px;
                    background: #E9FBFD;
                    border-radius: 10px;
                    font-size: 13px;
                    color: #017484;
                }
                .mini-chip.danger {
                    background: #FFE4E4;
                    color: #C00;
                }
            `}
            </style>
        </Drawer.Root>
    );
}
