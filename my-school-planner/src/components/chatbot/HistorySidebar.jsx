import { FiSearch } from "react-icons/fi";

export default function HistorySidebar({ open, onClose }) {
  return (
    <div
      className={`fixed top-0 right-0 h-full w-72 bg-white shadow-xl transform transition-transform duration-300 ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* HEADER */}
      <div className="p-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-teal-700">History</h2>
        <button onClick={onClose}>❌</button>
      </div>

      {/* SEARCH */}
      <div className="px-4">
        <div className="flex items-center border border-teal-300 rounded-full px-3 py-2">
          <FiSearch className="text-teal-700 mr-2" />
          <input
            type="text"
            placeholder="Search"
            className="w-full outline-none"
          />
        </div>
      </div>

      {/* HISTORY LIST */}
      <div className="mt-4 px-4">
        <p className="text-gray-400">No history yet...</p>
      </div>
    </div>
  );
}
