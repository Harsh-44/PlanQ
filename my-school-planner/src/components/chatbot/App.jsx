import { useState } from "react";
import Chatbot from "./Chatbot";
import HistorySidebar from "./HistorySidebar";

export default function App() {
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-white">

      {/* Right-side history panel */}
      <HistorySidebar open={historyOpen} onClose={() => setHistoryOpen(false)} />

      {/* Chatbot main screen */}
      <Chatbot onOpenHistory={() => setHistoryOpen(true)} />
    </div>
  );
}
