import { useState } from "react";
import PlusIcon from "../../assets/icons/Filled/plus_fill.svg";
import { createTask } from "../../services/tasks";
import { toISODate } from "../../pages/Calendar";

export default function QuickAddBar({ value, onChange, refresh, selectedDate }) {

    const [loading, setLoading] = useState(false);

    async function handleQuickAdd() {
        if (!value.trim()) return;

        setLoading(true);

        try {
            const dateToUse = selectedDate
                ? toISODate(selectedDate)
                : toISODate(new Date()); // fallback

            await createTask({
                title: value.trim(),
                date: dateToUse,
                time: null,
                notes: "",
                category_id: null,
                subcategory_id: null,
                sort_order: 9999     // always append to bottom
            });

            onChange("");

            if (refresh) await refresh();
        } catch (err) {
            console.error("Quick add failed:", err);
        }

        setLoading(false);
    }

    return (
        <div className="mt-4 mb-4 flex items-center rounded-full border border-[#00C5C7] pl-5 pr-2 py-2">
            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={`Quickly add a task for this day`}
                className="flex-1 text-[13px] text-[#017484] placeholder:text-[#8FB9BE] outline-none"
            />

            <button
                type="button"
                disabled={loading}
                onClick={handleQuickAdd}
                className={`h-9 w-9 rounded-full flex items-center justify-center transition-all
                    ${loading ? "bg-[#00C5C7]/40" : "bg-[#00C5C7] hover:bg-[#00b2b5]"}`}
            >
                <img
                    src={PlusIcon}
                    alt="add"
                    className={`w-4 h-4 transition-opacity ${loading ? "opacity-50" : "opacity-100"}`}
                />
            </button>
        </div>
    );
}
