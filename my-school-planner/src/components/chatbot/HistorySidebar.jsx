// src/components/HistorySidebar.jsx
export default function HistorySidebar({ isOpen, onClose }) {
  return (
    <div
      className={`fixed top-0 right-0 h-full w-[70%] bg-white shadow-xl border-l z-50 transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="p-4 flex justify-end">
        <button
          className="text-teal-700 text-2xl"
          onClick={onClose}
        >
          ✖
        </button>
      </div>

      <div className="p-4 text-gray-400">
        <p>No history yet.</p>
      </div>
    </div>
  );
}

