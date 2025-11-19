import { useState } from "react";
import Chatbot from "./Chatbot";
import HistorySidebar from "./HistorySidebar";

export default function App() {
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <Chatbot onOpenHistory={() => setHistoryOpen(true)} />
      <HistorySidebar open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </div>
  );
}
