// src/pages/ChatbotPage.jsx
import { useState } from "react";
import Chatbot from "../components/Chatbot";
import HistorySidebar from "../components/HistorySidebar";
import BottomNav from "../components/BottomNav";

export default function ChatbotPage() {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-white flex flex-col items-center">
      {/* central phone-width column */}
      <div className="w-full max-w-sm relative">
        <Chatbot onOpenHistory={() => setIsHistoryOpen(true)} />
        <HistorySidebar
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
        />
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-sm">
          <BottomNav />
        </div>
      </div>
    </div>
  );
}
