export default function HistorySidebar({ isOpen, onClose }) {
  return (
    <div
      className={`fixed top-0 right-0 h-full w-[70%] bg-white shadow-xl border-l transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* HEADER */}
      <div className="p-4 flex justify-end">
        <button
          className="text-teal-700 text-2xl"
          onClick={onClose}
        >
          ✖
        </button>
      </div>

      {/* EMPTY CONTENT FOR NOW */}
      <div className="p-4 text-gray-400">
        <p>No history yet.</p>
      </div>
    </div>
  );
}
