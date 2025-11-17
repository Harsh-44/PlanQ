// src/components/DateHeader.jsx
import { useState } from "react";

const formatDateLabel = (date) => {
    return date
        .toLocaleDateString("en-US", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        .toUpperCase();
};

export default function DateHeader({ selectedDate, onChange }) {
    const [animDirection, setAnimDirection] = useState(null); // "left" | "right" | null

    const isToday =
        selectedDate.toDateString() === new Date().toDateString();

    const animationClass =
        animDirection === "left"
            ? "animate-slide-left"
            : animDirection === "right"
                ? "animate-slide-right"
                : "";

    function changeDay(offset) {
        // offset = -1 for previous, +1 for next
        const direction = offset > 0 ? "left" : "right";
        setAnimDirection(direction);

        // reset animation class after it finishes
        setTimeout(() => setAnimDirection(null), 200);

        const next = new Date(selectedDate);
        next.setDate(next.getDate() + offset);
        onChange(next);
    }

    return (
        <div className="py-4">
            <div className="flex items-center justify-between gap-3">
                {/* Prev button */}
                <button
                    type="button"
                    onClick={() => changeDay(-1)}
                    className="h-7 w-7 rounded-full border border-[#D6EDEE] flex items-center justify-center text-[14px] text-[#7BA7AC] active:scale-95"
                >
                    ‹
                </button>

                {/* Center date label (animated) */}
                <div
                    className={`flex-1 flex items-center justify-between ${animationClass}`}
                >
          <span className="text-[14px] font-semibold text-[#7BA7AC]">
            {isToday
                ? "Today"
                : selectedDate.toLocaleDateString("en-US", {
                    weekday: "long",
                })}
          </span>

                    <span className="text-[16px] font-bold text-[#017484] tracking-wide">
            {formatDateLabel(selectedDate)}
          </span>
                </div>

                {/* Next button */}
                <button
                    type="button"
                    onClick={() => changeDay(1)}
                    className="h-7 w-7 rounded-full border border-[#D6EDEE] flex items-center justify-center text-[14px] text-[#7BA7AC] active:scale-95"
                >
                    ›
                </button>
            </div>
        </div>
    );
}
