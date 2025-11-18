import { useState } from "react";
import { deleteTask, createTask } from "../services/tasks";

export default function TaskCard({ task, onRemove, onUndo }) {
    const [checked, setChecked] = useState(false);

    async function handleToggle() {
        setChecked(true);

        setTimeout(async () => {
            await deleteTask(task.id);
            onRemove(task);
        }, 180);
    }

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                background: "white",
                padding: "14px 16px",
                borderRadius: "18px",
                transition: "opacity .25s ease, transform .25s ease",
                opacity: checked ? 0 : 1,
                transform: checked ? "translateY(6px)" : "translateY(0)",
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
                    fontWeight: "bold",
                    transition: ".25s",
                }}
            >
                {checked ? "✓" : ""}
            </button>

            {/* TEXT */}
            <span
                style={{
                    fontSize: "16px",
                    fontWeight: 600,
                    color: "#035C67",
                    textDecoration: checked ? "line-through" : "none",
                }}
            >
                {task.title}
            </span>
        </div>
    );
}
