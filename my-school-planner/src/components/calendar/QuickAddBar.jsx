// src/components/calendar/QuickAddBar.jsx
export default function QuickAddBar({ value, onChange, onAdd }) {
    return (
        <div className="mt-4 mb-4 flex items-center rounded-full border border-[#00C5C7] px-4 py-2">
            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Quick add"
                className="flex-1 text-[13px] text-[#017484] placeholder:text-[#8FB9BE] outline-none"
            />
            <button
                type="button"
                onClick={onAdd}
                className="ml-2 h-9 w-9 rounded-full bg-[#00C5C7] flex items-center justify-center text-white text-xl"
            >
                +
            </button>
        </div>
    );
}
