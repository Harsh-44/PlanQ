import { useState } from "react";
import { createTask, getTasks } from "../services/tasks";

export default function TaskModal({ onClose, refresh }) {
    const [title, setTitle] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");

    async function submit(e) {
        e.preventDefault();
        await createTask({ title, date, time });
        await refresh();
        onClose();
    }

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40">
            <div className="flex w-[350px] max-w-[90vw] flex-col gap-3 rounded-[20px] bg-white p-5">
                <h3 className="m-0 text-[18px] font-semibold text-[#035C67]">
                    New Task
                </h3>

                <form onSubmit={submit} className="flex flex-col gap-3">
                    <input
                        placeholder="Task name"
                        className="w-full rounded-[10px] border border-[#A7DADD] px-3 py-3 text-[14px] outline-none focus:ring-2 focus:ring-[#1CC7C9]"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />

                    <input
                        type="date"
                        className="w-full rounded-[10px] border border-[#A7DADD] px-3 py-3 text-[14px] outline-none focus:ring-2 focus:ring-[#1CC7C9]"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />

                    <input
                        type="time"
                        className="w-full rounded-[10px] border border-[#A7DADD] px-3 py-3 text-[14px] outline-none focus:ring-2 focus:ring-[#1CC7C9]"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                    />

                    <button
                        type="submit"
                        className="mt-1 w-full rounded-[12px] border-0 bg-[#1CC7C9] py-3 text-[14px] font-semibold text-white"
                    >
                        Create
                    </button>
                </form>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-1 self-center border-0 bg-transparent text-[14px] text-[#999]"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}
