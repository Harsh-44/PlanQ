// src/components/Chatbot.jsx
import { useState } from "react";

export default function Chatbot({ onOpenHistory }) {
  const [message, setMessage] = useState("");

  return (
    <div className="min-h-screen flex flex-col bg-white pb-24">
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
      <div className="flex-1 flex flex-col justify-start items-center text-center px-8 mt-24">
        <h1 className="text-4xl font-bold text-teal-700">PlanQ AI</h1>

        <p className="text-gray-600 mt-2 text-sm">
          Choose from one of the suggested prompts below or enter your own.
        </p>

        <div className="mt-8 flex flex-col gap-3 w-full max-w-xs">
          <button className="border border-teal-700 text-teal-700 py-2 rounded-full">
            📄 Upload handouts
          </button>
          <button className="border border-teal-700 text-teal-700 py-2 rounded-full">
            🔔 Set reminder
          </button>
          <button className="border border-teal-700 text-teal-700 py-2 rounded-full">
            📅 Plan my week
          </button>
        </div>
      </div>

      {/* CHAT INPUT – normal flow, not fixed */}
      <div className="px-4 pb-4 flex items-center gap-3">
        <button className="p-3 rounded-full border border-teal-700 text-xl flex items-center justify-center">
          📎
        </button>

        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Make other requests..."
          className="flex-1 border rounded-full px-4 py-3 border-teal-300"
        />

        <button className="bg-teal-700 text-white p-3 rounded-full text-xl flex items-center justify-center">
          ➤
        </button>
      </div>
    </div>
  );
}

