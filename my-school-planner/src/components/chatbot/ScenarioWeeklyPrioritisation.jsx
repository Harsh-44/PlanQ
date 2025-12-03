/* FULL FINAL FILE WITH USER BUBBLE ANIMATION */

import React, { useEffect, useRef, useState } from "react";
import ChatMessageList from "./ChatMessageList.jsx";

let weekScenarioMessageId = 1;

/* ============================================================================
   GPT-STYLE STREAMING FOR NORMAL TEXT
============================================================================ */

async function streamTextMessage(role, fullText, addMessage, setIsTyping, setMessages) {
    setIsTyping(true);

    const id = weekScenarioMessageId++;
    addMessage({ id, role, content: "" });

    let displayed = "";

    const baseDelay = 18;
    const punctuationDelay = 160;
    const sentenceDelay = 260;
    const commaDelay = 120;
    const longWordExtraDelay = 40;

    for (let i = 0; i < fullText.length; i++) {
        const char = fullText[i];
        displayed += char;

        setMessages(prev =>
            prev.map(msg =>
                msg.id === id ? { ...msg, content: displayed } : msg
            )
        );

        let delay = baseDelay + Math.random() * 25;

        if (i > 0 && /[a-zA-Z]{7,}/.test(fullText.slice(Math.max(0, i - 7), i))) {
            delay += longWordExtraDelay;
        }
        if (char === ",") delay += commaDelay;
        if (";:".includes(char)) delay += punctuationDelay * 0.6;
        if (".!?".includes(char)) delay += sentenceDelay;

        await new Promise(res => setTimeout(res, delay));
    }

    setIsTyping(false);
}

/* ============================================================================
   STREAM CAPTION INTO EXISTING MESSAGE BUBBLE
============================================================================ */

async function streamCaptionIntoMessage(id, text, setMessages) {
    let displayed = "";

    for (let i = 0; i < text.length; i++) {
        displayed += text[i];

        setMessages(prev =>
            prev.map(msg =>
                msg.id === id
                    ? {
                        ...msg,
                        content: (
                            <p className="text-[13px] text-gray-700 mb-2">
                                {displayed}
                            </p>
                        ),
                    }
                    : msg
            )
        );

        await new Promise(res => setTimeout(res, 18 + Math.random() * 25));
    }
}

/* ============================================================================
   APPEND CARD BELOW CAPTION INSIDE SAME BUBBLE
============================================================================ */

function appendCardToMessage(id, card, setMessages) {
    setMessages(prev =>
        prev.map(msg =>
            msg.id === id
                ? {
                    ...msg,
                    content: (
                        <div>
                            {msg.content}
                            {card}
                        </div>
                    ),
                }
                : msg
        )
    );
}

/* ============================================================================
   HARD-CODED CONTENT
============================================================================ */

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

const WEEK3_PRIORITY_DEFAULT = {
    heading: "Week 3 Prioritised Tasks (Default)",
    top: [
        "NLP – Assignment 1 [10%] — Sep 29, 11:59 PM",
        "NLP – Quiz 1 [15%] — Oct 06",
    ],
    next: ["UI – Iteration 1: Low-Fidelity Prototype [15%] — Oct 16, 11:30 AM"],
    later: ["UI – Week 3 reading [0%] — Oct 05, 11:59 PM"],
};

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

const WEEK3_WEEKLY_FOCUS = [
    "Finish NLP Assignment 1 early in the week.",
    "Complete the Week 3 UI reading by Sunday night.",
    "Start light preparation for NLP Quiz 1.",
    "Outline the structure and key screens for the UI Iteration 1 prototype.",
];

/* ============================================================================
   BLUR-REVEAL CARD
============================================================================ */

function BlurRevealCard({ children, className = "" }) {
    return (
        <div
            className={className}
            style={{
                filter: "blur(6px)",
                opacity: 0.8,
                animation: "unblurReveal 1s ease-out forwards",
            }}
        >
            {children}

            <style>
                {`
                @keyframes unblurReveal {
                    0% { filter: blur(6px); opacity: 0.6; }
                    100% { filter: blur(0); opacity: 1; }
                }
            `}
            </style>
        </div>
    );
}

/* ============================================================================
   PURE CARD COMPONENTS
============================================================================ */

function WeeklyTasksExtractedCard() {
    return (
        <BlurRevealCard className="mt-1 text-xs bg-white border rounded-xl p-3 text-gray-800">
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
        </BlurRevealCard>
    );
}

function DefaultPriorityCard() {
    return (
        <BlurRevealCard className="mt-1 text-xs bg-white border rounded-xl p-3 text-gray-800">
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
        </BlurRevealCard>
    );
}

function WeightPriorityCard() {
    return (
        <BlurRevealCard className="mt-1 text-xs bg-white border rounded-xl p-3 text-gray-800">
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
        </BlurRevealCard>
    );
}

function WeeklyFocusCard() {
    return (
        <BlurRevealCard className="mt-1 text-xs bg-white border rounded-xl p-3 text-gray-800">
            <p className="text-[11px] font-semibold text-teal-700 mb-2">
                Weekly focus for Week 3
            </p>

            <ul className="list-disc list-inside ml-1 mt-1 space-y-1 text-[11px]">
                {WEEK3_WEEKLY_FOCUS.map((line, idx) => (
                    <li key={idx}>{line}</li>
                ))}
            </ul>
        </BlurRevealCard>
    );
}

/* ============================================================================
   USER BUBBLE ANIMATION (NEW)
============================================================================ */

const userMessageClass =
    "animate-userMessage transform transition-all";

const userMessageAnimation = (
    <style>
        {`
        @keyframes userMessageFadeSlide {
            0% {
                opacity: 0;
                transform: translateY(4px);
            }
            100% {
                opacity: 1;
                transform: translateY(0px);
            }
        }

        .animate-userMessage {
            animation: userMessageFadeSlide 0.25s ease-out;
        }
        `}
    </style>
);

/* ============================================================================
   MAIN COMPONENT LOGIC
============================================================================ */

export default function ScenarioWeeklyPrioritisation({ onEnd }) {
    const [messages, setMessages] = useState([]);
    const [step, setStep] = useState("initial");
    const [hideControls, setHideControls] = useState(false);
    const hasStarted = useRef(false);
    const [isTyping, setIsTyping] = useState(false);

    const addMessage = msg => {
        if (msg.role === "user") {
            msg.className = userMessageClass;
        }
        setMessages(prev => [...prev, msg]);
    };

    /* ------------------------------------------------------------------------
       INITIAL FLOW
    ------------------------------------------------------------------------ */

    useEffect(() => {
        if (hasStarted.current) return;
        hasStarted.current = true;

        addMessage({
            id: weekScenarioMessageId++,
            role: "user",
            content: "I want to prioritise my tasks for this week."
        });

        (async () => {
            await new Promise(r => setTimeout(r, 500));

            await streamTextMessage(
                "bot",
                "Great, let me pull your tasks for this week from your calendar.",
                addMessage,
                setIsTyping,
                setMessages
            );

            await new Promise(r => setTimeout(r, 600));

            await streamTextMessage(
                "bot",
                "You are currently in Week 3 (Sep 29 – Oct 05). I will focus on your UI and NLP modules and also look at the next closest deadlines.",
                addMessage,
                setIsTyping,
                setMessages
            );

            const msgId = weekScenarioMessageId++;
            addMessage({ id: msgId, role: "bot", content: "" });

            await streamCaptionIntoMessage(
                msgId,
                "I have finished pulling these tasks from your calendar. Please check that these tasks look correct for this week.",
                setMessages
            );

            appendCardToMessage(msgId, <WeeklyTasksExtractedCard />, setMessages);

            setStep("awaitConfirmTasks");
            setHideControls(false);
        })();
    }, []);

    /* ------------------------------------------------------------------------
       USER ACTION HANDLERS
    ------------------------------------------------------------------------ */

    function handleTasksCorrect() {
        if (step !== "awaitConfirmTasks") return;

        setHideControls(true);

        addMessage({
            id: weekScenarioMessageId++,
            role: "user",
            content: "Yes, these tasks look correct."
        });

        (async () => {
            await new Promise(r => setTimeout(r, 500));

            await streamTextMessage(
                "bot",
                "All right. I will apply the default prioritisation for this week.",
                addMessage,
                setIsTyping,
                setMessages
            );

            const msgId = weekScenarioMessageId++;
            addMessage({ id: msgId, role: "bot", content: "" });

            await streamCaptionIntoMessage(
                msgId,
                "Here is the default prioritisation. You can adjust it later by urgency or by weight.",
                setMessages
            );

            appendCardToMessage(msgId, <DefaultPriorityCard />, setMessages);

            setStep("awaitReprioritisationChoice");
            setHideControls(false);
        })();
    }

    function handleChooseWeight() {
        if (step !== "awaitReprioritisationChoice") return;

        setHideControls(true);

        addMessage({
            id: weekScenarioMessageId++,
            role: "user",
            content: "Can you reprioritise these tasks by weight instead?"
        });

        (async () => {
            await new Promise(r => setTimeout(r, 500));

            await streamTextMessage(
                "bot",
                "Got it. I will reorder your tasks by their assessment weight while still keeping this week’s deadlines in view.",
                addMessage,
                setIsTyping,
                setMessages
            );

            const msgId = weekScenarioMessageId++;
            addMessage({ id: msgId, role: "bot", content: "" });

            await streamCaptionIntoMessage(
                msgId,
                "This is your prioritisation by weight. You can switch back to the default order or keep this version before we finalise.",
                setMessages
            );

            appendCardToMessage(msgId, <WeightPriorityCard />, setMessages);

            setStep("awaitFinalChoice");
            setHideControls(false);
        })();
    }

    function handleFinalise() {
        if (step !== "awaitFinalChoice") return;

        setHideControls(true);

        addMessage({
            id: weekScenarioMessageId++,
            role: "user",
            content: "I am happy with the current prioritisation."
        });

        (async () => {
            await new Promise(r => setTimeout(r, 500));

            await streamTextMessage(
                "bot",
                "Great — here’s your weekly focus summary based on your prioritised plan.",
                addMessage,
                setIsTyping,
                setMessages
            );

            const msgId = weekScenarioMessageId++;
            addMessage({ id: msgId, role: "bot", content: "" });

            await streamCaptionIntoMessage(
                msgId,
                "You’re all set. Here is your weekly focus summary based on your prioritised plan.",
                setMessages
            );

            appendCardToMessage(msgId, <WeeklyFocusCard />, setMessages);

            setStep("awaitEnd");
            setHideControls(false);
        })();
    }

    function handleEndChat() {
        if (typeof onEnd === "function") onEnd();
    }

    /* ------------------------------------------------------------------------
       CONTROL BUTTONS (WITH WRAPPING)
    ------------------------------------------------------------------------ */

    const wrapRow =
        "w-full max-w-[720px] mx-auto px-4 pb-4 flex flex-wrap gap-2 justify-end";

    const renderControls = () => {
        if (isTyping) return null;
        if (hideControls) return null;

        if (step === "awaitConfirmTasks") {
            return (
                <div className={wrapRow}>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold"
                    >
                        Tasks are not correct
                    </button>
                    <button
                        onClick={handleTasksCorrect}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold active:scale-95"
                    >
                        Tasks are correct
                    </button>
                </div>
            );
        }

        if (step === "awaitReprioritisationChoice") {
            return (
                <div className={wrapRow}>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold"
                    >
                        Good prioritisation, no changes
                    </button>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold"
                    >
                        By urgency
                    </button>
                    <button
                        onClick={handleChooseWeight}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold active:scale-95"
                    >
                        By weight
                    </button>
                </div>
            );
        }

        if (step === "awaitFinalChoice") {
            return (
                <div className={wrapRow}>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold"
                    >
                        Return to default
                    </button>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold"
                    >
                        By weight
                    </button>
                    <button
                        disabled
                        className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold"
                    >
                        By urgency
                    </button>
                    <button
                        onClick={handleFinalise}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold active:scale-95"
                    >
                        Happy with current prioritisation
                    </button>
                </div>
            );
        }

        if (step === "awaitEnd") {
            return (
                <div className={wrapRow}>
                    <button
                        onClick={handleEndChat}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold active:scale-95"
                    >
                        End chat
                    </button>
                </div>
            );
        }

        return null;
    };

    /* ------------------------------------------------------------------------
       RENDER
    ------------------------------------------------------------------------ */

    return (
        <div className="flex flex-col h-full pb-[120px]">
            {userMessageAnimation}
            <ChatMessageList messages={messages} isTyping={isTyping} />
            {renderControls()}
        </div>
    );
}
