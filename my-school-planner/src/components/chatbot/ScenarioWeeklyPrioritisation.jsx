// src/components/chatbot/ScenarioWeeklyPrioritisation.jsx
import React, { useEffect, useRef, useState } from "react";
import ChatMessageList from "./ChatMessageList.jsx";

let weekScenarioMessageId = 1;

function createTextMessage(role, text) {
    return {
        id: weekScenarioMessageId++,
        role,
        content: text.split("\n").map((line, i) => (
            <p key={i} className={i > 0 ? "mt-1" : ""}>
                {line}
            </p>
        )),
    };
}

/* ---------------------- HARD-CODED WEEK 3 CONTENT ---------------------- */

// Week 3 — tasks pulled from calendar (UI + NLP only)
const WEEK3_TASKS_EXTRACTED = {
    heading: "Week 3 Tasks (Sep 29 – Oct 05)",
    subheading: "Pulled from your calendar for 50.040 NLP and 50.006 UI.",
    nlp: [
        "Assignment 1: Word Vectors 2, RNN 1 [10%] — Due Sun, Sep 29, 11:59 PM",
        "Quiz 1 preparation [15%] — Quiz on Mon, Oct 06 (Week 4)",
    ],
    ui: [
        "Week 3 reading / content review [0%] — Target Sun, Oct 05, 11:59 PM",
        "Iteration 1: Low-Fidelity Prototype [15%] — Due Thu, Oct 16, 11:30 AM",
    ],
};

// Default prioritisation (Week 3)
const WEEK3_PRIORITY_DEFAULT = {
    heading: "Week 3 Prioritised Tasks (Default)",
    top: [
        "NLP – Assignment 1 [10%] — Sep 29, 11:59 PM",
        "NLP – Quiz 1 [15%] — Oct 06",
    ],
    next: [
        "UI – Iteration 1: Low-Fidelity Prototype [15%] — Oct 16, 11:30 AM",
    ],
    later: [
        "UI – Week 3 reading [0%] — Oct 05, 11:59 PM",
    ],
};

// Prioritisation by weight (Week 3)
const WEEK3_PRIORITY_WEIGHT = {
    heading: "Week 3 Prioritised Tasks (By Weight)",
    top: [
        "NLP – Quiz 1 [15%] — Oct 06",
        "UI – Iteration 1: Low-Fidelity Prototype [15%] — Oct 16, 11:30 AM",
    ],
    later: [
        "NLP – Assignment 1 [10%] — Sep 29, 11:59 PM",
        "UI – Week 3 reading [0%] — Oct 05, 11:59 PM",
    ],
};

// Weekly focus summary we resend at the end
const WEEK3_WEEKLY_FOCUS = [
    "Finish NLP Assignment 1 early in the week.",
    "Complete the Week 3 UI reading by Sunday night.",
    "Start light preparation for NLP Quiz 1.",
    "Outline the structure and key screens for the UI Iteration 1 prototype.",
];

/* ---------------------- DISPLAY BLOCKS ---------------------- */

function WeeklyTasksExtractedBlock() {
    return (
        <div className="mt-2 text-xs bg-white border rounded-xl p-3 text-gray-800">
            <p className="text-[11px] font-semibold text-teal-700 mb-1">
                {WEEK3_TASKS_EXTRACTED.heading}
            </p>
            <p className="text-[11px] text-gray-500 mb-2">
                {WEEK3_TASKS_EXTRACTED.subheading}
            </p>

            <div className="space-y-2 text-[11px]">
                <div>
                    <p className="font-semibold text-gray-900">50.040 NLP</p>
                    <ul className="list-disc list-inside ml-1 mt-1 space-y-1">
                        {WEEK3_TASKS_EXTRACTED.nlp.map((line, idx) => (
                            <li key={idx}>{line}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <p className="font-semibold text-gray-900 mt-2">50.006 UI</p>
                    <ul className="list-disc list-inside ml-1 mt-1 space-y-1">
                        {WEEK3_TASKS_EXTRACTED.ui.map((line, idx) => (
                            <li key={idx}>{line}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

function DefaultPriorityBlock() {
    return (
        <div className="mt-3 text-xs bg-white border rounded-xl p-3 text-gray-800">
            <p className="text-[11px] font-semibold text-teal-700 mb-2">
                {WEEK3_PRIORITY_DEFAULT.heading}
            </p>

            <div className="space-y-2 text-[11px]">
                <div>
                    <p className="font-semibold">Top priorities</p>
                    <ul className="list-disc list-inside ml-1 mt-1 space-y-1">
                        {WEEK3_PRIORITY_DEFAULT.top.map((line, idx) => (
                            <li key={idx}>{line}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <p className="font-semibold mt-2">Next up</p>
                    <ul className="list-disc list-inside ml-1 mt-1 space-y-1">
                        {WEEK3_PRIORITY_DEFAULT.next.map((line, idx) => (
                            <li key={idx}>{line}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <p className="font-semibold mt-2">Later this week</p>
                    <ul className="list-disc list-inside ml-1 mt-1 space-y-1">
                        {WEEK3_PRIORITY_DEFAULT.later.map((line, idx) => (
                            <li key={idx}>{line}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

function WeightPriorityBlock() {
    return (
        <div className="mt-3 text-xs bg-white border rounded-xl p-3 text-gray-800">
            <p className="text-[11px] font-semibold text-teal-700 mb-2">
                {WEEK3_PRIORITY_WEIGHT.heading}
            </p>

            <div className="space-y-2 text-[11px]">
                <div>
                    <p className="font-semibold">Top priorities (by weight)</p>
                    <ul className="list-disc list-inside ml-1 mt-1 space-y-1">
                        {WEEK3_PRIORITY_WEIGHT.top.map((line, idx) => (
                            <li key={idx}>{line}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <p className="font-semibold mt-2">Later this week</p>
                    <ul className="list-disc list-inside ml-1 mt-1 space-y-1">
                        {WEEK3_PRIORITY_WEIGHT.later.map((line, idx) => (
                            <li key={idx}>{line}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

function WeeklyFocusBlock() {
    return (
        <div className="mt-3 text-xs bg-white border rounded-xl p-3 text-gray-800">
            <p className="text-[11px] font-semibold text-teal-700 mb-2">
                Weekly focus for Week 3
            </p>
            <ul className="list-disc list-inside ml-1 mt-1 space-y-1 text-[11px]">
                {WEEK3_WEEKLY_FOCUS.map((line, idx) => (
                    <li key={idx}>{line}</li>
                ))}
            </ul>
        </div>
    );
}

/* ---------------------- MAIN SCENARIO COMPONENT ---------------------- */

export default function ScenarioWeeklyPrioritisation({ onEnd }) {
    const [messages, setMessages] = useState([]);
    const [step, setStep] = useState("initial");
    const hasStarted = useRef(false);
    const [isTyping, setIsTyping] = useState(false);

    const addMessage = (msg) => setMessages((prev) => [...prev, msg]);
    const addText = (role, text) => addMessage(createTextMessage(role, text));

    // Initial scripted flow
    useEffect(() => {
        if (hasStarted.current) return;
        hasStarted.current = true;

        // 1. User starts the scenario
        addText("user", "I want to prioritise my tasks for this week.");

        // bot is "pulling from calendar"
        setIsTyping(true);

        // 2a. System pulls from calendar
        setTimeout(() => {
            addText(
                "bot",
                "Great, let me pull your tasks for this week from your calendar."
            );
        }, 500);

        setTimeout(() => {
            addText(
                "bot",
                "You are currently in Week 3 (Sep 29 – Oct 05). I will focus on your UI and NLP modules and also look at the next closest deadlines."
            );

            // 2b & 2c. Show extracted tasks and confirm
            addMessage({
                id: weekScenarioMessageId++,
                role: "bot",
                content: <WeeklyTasksExtractedBlock />,
            });

            addText(
                "bot",
                "I have finished pulling these tasks from your calendar."
            );
            addText(
                "bot",
                "Please check that these tasks look correct for this week."
            );

            setStep("awaitConfirmTasks");
            setIsTyping(false);
        }, 1500);
    }, []);

    /* ---------------------- HANDLERS ---------------------- */

    function handleTasksCorrect() {
        if (step !== "awaitConfirmTasks") return;

        // 3b. Student confirms tasks
        addText("user", "Yes, these tasks look correct.");

        // bot is applying default prioritisation
        setIsTyping(true);

        // 3c. Apply default prioritisation
        setTimeout(() => {
            addText(
                "bot",
                "All right. I will apply the default prioritisation for this week."
            );
        }, 500);

        setTimeout(() => {
            addMessage({
                id: weekScenarioMessageId++,
                role: "bot",
                content: <DefaultPriorityBlock />,
            });
            setIsTyping(false);
        }, 1200);

        setTimeout(() => {
            addText(
                "bot",
                "Here is the default prioritisation. If you want, you can adjust it by urgency or by weight."
            );
            setStep("awaitReprioritisationChoice");
        }, 1600);
    }

    function handleChooseWeight() {
        if (step !== "awaitReprioritisationChoice") return;

        // 4b. Student chooses by weight
        addText("user", "Can you reprioritise these tasks by weight instead?");

        setIsTyping(true);

        // 4c. System reprioritises by weight
        setTimeout(() => {
            addText(
                "bot",
                "Got it. I will reorder your tasks by their assessment weight while still keeping this week’s deadlines in view."
            );
        }, 500);

        setTimeout(() => {
            addMessage({
                id: weekScenarioMessageId++,
                role: "bot",
                content: <WeightPriorityBlock />,
            });
            setIsTyping(false);
        }, 1200);

        setTimeout(() => {
            addText(
                "bot",
                "This is your prioritisation by weight. You can switch back to the default order or keep this version before we finalise."
            );
            setStep("awaitFinalChoice");
        }, 1600);
    }

    function handleFinalise() {
        if (step !== "awaitFinalChoice") return;

        // 5b. Student is happy with current prioritisation
        addText("user", "I am happy with the current prioritisation.");

        setIsTyping(true);

        // 5c. Weekly focus summary
        setTimeout(() => {
            addText(
                "bot",
                "Great — here’s your weekly focus summary based on your prioritised plan."
            );
            addMessage({
                id: weekScenarioMessageId++,
                role: "bot",
                content: <WeeklyFocusBlock />,
            });
            setIsTyping(false);
        }, 500);

        // Final closing line
        setTimeout(() => {
            addText(
                "bot",
                "You’re all set. When you’re ready, you can end this chat or start scheduling time blocks in your calendar."
            );
            setStep("awaitEnd");
        }, 1200);
    }


    function handleEndChat() {
        if (typeof onEnd === "function") {
            onEnd();
        }
    }

    /* ---------------------- FOOTER CONTROLS ---------------------- */

    const renderControls = () => {
        if (step === "awaitConfirmTasks") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 justify-end flex-wrap">
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border border-gray-300 text-gray-400 text-xs font-semibold"
                    >
                        Tasks are not correct
                    </button>
                    <button
                        onClick={handleTasksCorrect}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold active:scale-95 transition-transform"
                    >
                        Tasks are correct
                    </button>
                </div>
            );
        }

        if (step === "awaitReprioritisationChoice") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 justify-end flex-wrap">
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border border-gray-300 text-gray-400 text-xs font-semibold"
                    >
                        Good prioritisation, no changes
                    </button>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border border-gray-300 text-gray-400 text-xs font-semibold"
                    >
                        By urgency
                    </button>
                    <button
                        onClick={handleChooseWeight}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold active:scale-95 transition-transform"
                    >
                        By weight
                    </button>
                </div>
            );
        }

        if (step === "awaitFinalChoice") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 justify-end flex-wrap">
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border border-gray-300 text-gray-400 text-xs font-semibold"
                    >
                        Return to default
                    </button>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border border-gray-300 text-gray-400 text-xs font-semibold"
                    >
                        By weight
                    </button>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border border-gray-300 text-gray-400 text-xs font-semibold"
                    >
                        By urgency
                    </button>
                    <button
                        onClick={handleFinalise}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold active:scale-95 transition-transform"
                    >
                        Happy with current prioritisation
                    </button>
                </div>
            );
        }

        if (step === "awaitEnd") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex justify-end">
                    <button
                        onClick={handleEndChat}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold active:scale-95 transition-transform"
                    >
                        End chat
                    </button>
                </div>
            );
        }

        return null;
    };


    return (
        <div className="flex flex-col h-full pb-[120px]">
            <ChatMessageList messages={messages} isTyping={isTyping} />
            {renderControls()}
        </div>
    );
}
