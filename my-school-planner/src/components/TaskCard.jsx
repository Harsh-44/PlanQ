import { useState } from "react";
import { deleteTask } from "../services/tasks";

export default function TaskCard({ task, onRemove, onUndo, onView }) {
    const [checked, setChecked] = useState(false);

    async function handleToggle(e) {
        e.stopPropagation();
        setChecked(true);

        setTimeout(async () => {
            await deleteTask(task.id);
            onRemove(task);
        }, 180);
    }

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
                opacity: checked ? 0 : 1,
                transition: ".25s",
            }}
        >
            {/* CHECKBOX */}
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

            <span style={{ fontSize: "16px", fontWeight: 600, color: "#035C67" }}>
                {task.title}
            </span>
        </div>
    );
}
