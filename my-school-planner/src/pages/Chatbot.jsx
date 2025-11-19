export default function Chatbot({ onOpenHistory }) {
  return (
    <div className="h-full flex flex-col bg-white relative">

      {/* HEADER */}
      <div className="p-4 flex items-center justify-between">
        <button
          onClick={onOpenHistory}
          className="p-2 border rounded-full border-teal-700 text-xl"
        >
          ☰
        </button>

        <div className="text-xs text-gray-500 pr-3">9:41</div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col justify-start items-center text-center px-8 mt-10">
        <h1 className="text-4xl font-bold text-teal-700">PlanQ AI</h1>

        <p className="text-gray-600 mt-2">
          Choose from one of the suggested prompts below or enter your own.
        </p>

        {/* SUGGESTED PROMPTS */}
        <div className="mt-6 flex flex-col gap-3 w-full max-w-xs">
          <button className="border border-teal-700 text-teal-700 py-2 rounded-full flex justify-center gap-2">
            📄 Upload handouts
          </button>

          <button className="border border-teal-700 text-teal-700 py-2 rounded-full flex justify-center gap-2">
            🔔 Set reminder
          </button>

          <button className="border border-teal-700 text-teal-700 py-2 rounded-full flex justify-center gap-2">
            📅 Plan my week
          </button>
        </div>
      </div>

      {/* CHAT INPUT — FIXED AT BOTTOM */}
      <div className="px-4 pb-24 flex items-center gap-3 absolute bottom-16 left-0 right-0">
        <button className="p-3 rounded-full border border-teal-700 text-xl flex items-center justify-center">
          📎
        </button>

        <input
          type="text"
          placeholder="Make other requests..."
          className="flex-1 border rounded-full px-4 py-3 border-teal-300"
        />

        <button className="bg-teal-700 text-white p-3 rounded-full text-xl flex items-center justify-center">
          ➤
        </button>
      </div>

      {/* BOTTOM NAV */}
      <div className="absolute bottom-0 left-0 right-0 bg-teal-100 py-3 flex justify-around rounded-t-3xl shadow-md text-2xl">
        <span>🏠</span>
        <span>🔄</span>
        <span>📆</span>
        <span>📁</span>
        <span>⚙️</span>
      </div>
    </div>
  );
}
