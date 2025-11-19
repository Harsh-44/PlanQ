 export default function HistorySidebar({ open, onClose }) {
  return (
    <div
      className={`absolute top-0 right-0 h-full w-64 bg-white shadow-xl p-4 transition-transform duration-300 ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* CLOSE BUTTON */}
      <div className="flex justify-end">
        <button onClick={onClose} className="text-2xl">
          ✖
        </button>
      </div>

      {/* SEARCH BAR */}
      <input
        type="text"
        placeholder="Search"
        className="w-full border rounded-full px-4 py-2 mt-3 border-teal-300"
      />

      {/* HISTORY LIST (currently empty) */}
      <p className="text-gray-500 mt-6 text-sm">No history yet.</p>
    </div>
  );
}
