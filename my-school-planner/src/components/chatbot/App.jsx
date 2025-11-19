import { useState } from "react";
import Chatbot from "./components/Chatbot";
import HistorySidebar from "./components/HistorySidebar";
import BottomNav from "./components/BottomNav";

export default function App() {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-white overflow-hidden">

      {/* MAIN PAGE */}
      <Chatbot onOpenHistory={() => setIsHistoryOpen(true)} />

      {/* SIDEBAR */}
      <HistorySidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      {/* BOTTOM NAV */}
      <div className="fixed bottom-0 left-0 w-full z-40">
        <BottomNav />
      </div>

    </div>
  );
}

