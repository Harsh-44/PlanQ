// src/components/HistorySidebar.jsx
export default function ChatbotSidebar({ isOpen, onClose }) {
  return (
      <div
          className={`
        fixed top-0 h-full bg-white shadow-xl border-r z-50 transition-all duration-300 
        ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}

        /* MOBILE */
        left-0 w-[70%] 
        ${isOpen ? "translate-x-0" : "-translate-x-full"}

        /* DESKTOP */
        md:w-[70%] md:max-w-[430px]
        md:left-1/2 
        ${isOpen ? "md:-translate-x-1/2" : "md:-translate-x-[200%]"}
        md:shadow-2xl
      `}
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
