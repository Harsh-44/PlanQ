import { useState, useEffect } from "react";
import { deleteTask } from "../services/tasks";
import SubtaskIcon from "../assets/icons/Outlined/subtasks_outline.svg?url";

export default function TaskCard({ task, onRemove, onUndo, onView }) {
    const [checked, setChecked] = useState(false);
    const [animateBack, setAnimateBack] = useState(false);
    const [timeLabel, setTimeLabel] = useState("");

    /* ---------------- TIME LABEL ---------------- */
    function formatTimeLabel() {
        if (!task.time || !task.date) {
            setTimeLabel("");
            return;
        }

        const now = new Date();
        const [h, m] = task.time.split(":").map(Number);

        const deadline = new Date(task.date);
        deadline.setHours(h, m, 0, 0);

        const diffMs = deadline - now;
        const diffMinutes = Math.round(diffMs / (1000 * 60));
        const diffHours = diffMinutes / 60;

        if (diffMs < 0) {
            setTimeLabel("Started");
            return;
        }

        if (diffMinutes < 1) {
            setTimeLabel("Starting now");
            return;
        }

        if (diffHours < 24) {
            const h = Math.floor(diffMinutes / 60);
            const m = diffMinutes % 60;
            let formatted = "";

            if (h > 0) formatted += `${h}h `;
            if (m > 0) formatted += `${m}m`;

            setTimeLabel(`Start in ${formatted.trim()}`);
            return;
        }

        const options = { weekday: "short", month: "short", day: "numeric" };
        const dateStr = deadline.toLocaleDateString(undefined, options);
        const timeStr = deadline.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
        });

        setTimeLabel(`Starts ${dateStr} • ${timeStr}`);
    }

    useEffect(() => {
        formatTimeLabel();
        const interval = setInterval(formatTimeLabel, 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    /* ---------------- SUBTASK COUNTERS ---------------- */
    const totalSubs = task.subtasks?.length || 0;
    const completedSubs = task.subtasks?.filter((s) => s.done).length || 0;
    const hasSubtasks = totalSubs > 0;

    /* ---------------- CHECKBOX TOGGLE ---------------- */
    async function handleToggle(e) {
        e.stopPropagation();

        if (!checked) {
            setChecked(true);

            setTimeout(async () => {
                await deleteTask(task.id);
                onRemove(task);
            }, 250);
        } else {
            setAnimateBack(true);
            setTimeout(() => {
                setChecked(false);
                setAnimateBack(false);
            }, 250);
        }
    }

    /* ---------------- RENDER ---------------- */
    return (
        <div
            onClick={() => onView && onView(task)}
            style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                background: "white",
                padding: "14px 16px",
                borderRadius: "18px",
                cursor: "pointer",
                position: "relative",
                opacity: checked && !animateBack ? 0.35 : 1,
                transition: "opacity .25s ease, transform .25s ease",
                transform: checked && !animateBack ? "scale(0.98)" : "scale(1)",
                touchAction: "manipulation",
            }}
        >
            {/* Checkbox */}
            <button
                onClick={handleToggle}
                style={{
                    height: "24px",
                    width: "24px",
                    borderRadius: "8px",
                    border: "3px solid #52B7B0",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    background: checked ? "#52B7B0" : "transparent",
                    color: "white",
                    transition: ".25s",
                }}
            >
                {checked ? "✓" : ""}
            </button>

            {/* Text Column */}
            <div
                style={{
                    position: "relative",
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                {/* Title */}
                <span
                    style={{
                        fontSize: "16px",
                        fontWeight: 600,
                        color: "#035C67",
                        transition: "opacity .25s ease",
                        opacity: checked && !animateBack ? 0.4 : 1,
                    }}
                >
                    {task.title}
                </span>

                {/* Subtasks + Time Label Row */}
                {(hasSubtasks || timeLabel) && (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            marginTop: "1px",
                            opacity: checked ? 0.3 : 1,
                            transition: "opacity .25s ease",
                            flexWrap: "wrap"
                        }}
                    >
                        {/* Subtask Counter */}
                        {hasSubtasks && (
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <img
                                    src={SubtaskIcon}
                                    alt=""
                                    style={{ width: "14px", height: "14px", opacity: 0.75 }}
                                />
                                <span
                                    style={{
                                        fontSize: "12px",
                                        color: "#5DA7A1",
                                        fontWeight: 500,
                                    }}
                                >
                    {completedSubs}/{totalSubs} subtasks
                </span>
                            </div>
                        )}

                        {/* Dot Separator (only if both exist) */}
                        {hasSubtasks && timeLabel !== "" && (
                            <span
                                style={{
                                    fontSize: "14px",
                                    color: "#A5C8C9",
                                    userSelect: "none",
                                }}
                            >
                •
            </span>
                        )}

                        {/* Time Label */}
                        {timeLabel !== "" && (
                            <span
                                style={{
                                    fontSize: "12px",
                                    color: "#5DA7A1",
                                    fontWeight: 500,
                                }}
                            >
                {timeLabel}
            </span>
                        )}
                    </div>
                )}


                {/* Strike-through line */}
                <div
                    style={{
                        position: "absolute",
                        left: 0,
                        top: "50%",
                        height: "2px",
                        background: "#52B7B0",
                        width: checked ? "100%" : "0%",
                        transition: "width .25s ease",
                        transform: "translateY(-50%)",
                        opacity: checked ? 1 : 0,
                    }}
                />
            </div>
        </div>
    );
}
