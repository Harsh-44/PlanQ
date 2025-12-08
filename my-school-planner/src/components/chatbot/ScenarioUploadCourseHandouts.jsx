// src/components/chatbot/ScenarioUploadCourseHandouts.jsx
import React, { useEffect, useState, useRef } from "react";
import ChatMessageList from "./ChatMessageList.jsx";

import { ALL_DELIVERABLES, deliverableToEvent } from "../../data/deliverables.js";
import { createEvent } from "../../services/events.js";

let messageIdCounter = 1;

/* ============================================================================
   GPT-STYLE CHARACTER STREAMING FOR BOT TEXT (IDENTICAL TO WEEKLY)
============================================================================ */

async function streamTextMessage(role, fullText, addMessage, setIsTyping, setMessages) {
    setIsTyping(true);

    const id = messageIdCounter++;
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
   STREAM CAPTION INTO AN EXISTING BUBBLE (IDENTICAL TO WEEKLY)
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
   APPEND CARD BELOW CAPTION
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
   BLUR-REVEAL CARD (IDENTICAL TO WEEKLY)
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
   WEEK TABLE + COURSE TABLE LOGIC
============================================================================ */

const WEEKLY_SCHEDULE = [
    { "week": "Week 1","start_date":"2025-09-15","end_date":"2025-09-21","week_duration":"Sep 15 – Sep 21" },
    { "week": "Week 2","start_date":"2025-09-22","end_date":"2025-09-28","week_duration":"Sep 22 – Sep 28" },
    { "week": "Week 3","start_date":"2025-09-29","end_date":"2025-10-05","week_duration":"Sep 29 – Oct 05" },
    { "week": "Week 4","start_date":"2025-10-06","end_date":"2025-10-12","week_duration":"Oct 06 – Oct 12" },
    { "week": "Week 5","start_date":"2025-10-13","end_date":"2025-10-19","week_duration":"Oct 13 – Oct 19" },
    { "week": "Week 6","start_date":"2025-10-20","end_date":"2025-10-26","week_duration":"Oct 20 – Oct 26" },
    { "week": "Week 7","start_date":"2025-10-27","end_date":"2025-11-02","week_duration":"Oct 27 – Nov 02" },
    { "week": "Week 8","start_date":"2025-11-03","end_date":"2025-11-09","week_duration":"Nov 03 – Nov 09" },
    { "week": "Week 9","start_date":"2025-11-10","end_date":"2025-11-16","week_duration":"Nov 10 – Nov 16" },
    { "week": "Week 10","start_date":"2025-11-17","end_date":"2025-11-23","week_duration":"Nov 17 – Nov 23" },
    { "week": "Week 11","start_date":"2025-11-24","end_date":"2025-11-30","week_duration":"Nov 24 – Nov 30" },
    { "week": "Week 12","start_date":"2025-12-01","end_date":"2025-12-07","week_duration":"Dec 01 – Dec 07" },
    { "week": "Week 13","start_date":"2025-12-08","end_date":"2025-12-14","week_duration":"Dec 08 – Dec 14" },
    { "week": "Week 14","start_date":"2025-12-15","end_date":"2025-12-21","week_duration":"Dec 15 – Dec 21" }
];

const COURSE_1 = [
    { "week": "Week 3","week_duration":"Sep 29 – Oct 05","module":"50.040 NLP","deliverable":"Assignment 1 Due","due_date":"2025-09-29","time_due":"11:59 PM","weight":"10%","type":"Individual","notes":"Word Vectors 2, RNN 1" },
    { "week": "Week 4","week_duration":"Oct 06 – Oct 12","module":"50.040 NLP","deliverable":"Quiz 1","due_date":"2025-10-06","time_due":"","weight":"15%","type":"Individual","notes":"Closed book, 1 A4 cheat sheet" },
    { "week": "Week 6","week_duration":"Oct 20 – Oct 26","module":"50.040 NLP","deliverable":"Assignment 2 Due","due_date":"2025-10-20","time_due":"11:59 PM","weight":"10%","type":"Individual","notes":"Seq2Seq + Attention" },
    { "week": "Week 9","week_duration":"Nov 10 – Nov 16","module":"50.040 NLP","deliverable":"Project Proposal Presentation","due_date":"2025-11-10","time_due":"","weight":"","type":"Group","notes":"Proposal presentations in class" },
    { "week": "Week 10","week_duration":"Nov 17 – Nov 23","module":"50.040 NLP","deliverable":"Quiz 2","due_date":"2025-11-17","time_due":"","weight":"15%","type":"Individual","notes":"Closed book, 1 A4 cheat sheet" },
    { "week": "Week 11","week_duration":"Nov 24 – Nov 30","module":"50.040 NLP","deliverable":"Assignment 3 Due","due_date":"2025-11-24","time_due":"11:59 PM","weight":"10%","type":"Individual","notes":"LLM fine-tuning, efficiency" },
    { "week": "Week 13","week_duration":"Dec 08 – Dec 14","module":"50.040 NLP","deliverable":"Final Project Deliverable & Presentation","due_date":"2025-12-08","time_due":"","weight":"30%","type":"Group","notes":"Final project presentations" }
];

const COURSE_2_WRONG = [
    { "week": "Week 1","week_duration":"Sep 15 – Sep 21","module":"50.006 UI","deliverable":"Google Account Submission","due_date":"2025-09-21","time_due":"11:59 PM","weight":"","type":"Group","notes":"For 1D project admin" },
    { "week": "Week 1","week_duration":"Sep 15 – Sep 21","module":"50.006 UI","deliverable":"1D Project Proposal","due_date":"2025-09-23","time_due":"11:59 PM","weight":"","type":"Group","notes":"Team-based" },
    { "week": "Week 5","week_duration":"Oct 13 – Oct 19","module":"50.006 UI","deliverable":"Iteration 1: Low-Fidelity Prototype","due_date":"2025-10-16","time_due":"11:30 AM","weight":"15%","type":"Group","notes":"Presentation + Report" },
    { "week": "Week 7","week_duration":"Oct 27 – Nov 02","module":"50.006 UI","deliverable":"Mini Project","due_date":"2025-11-02","time_due":"11:59 PM","weight":"10%","type":"Individual","notes":"LLM-focused mini project" },
    { "week": "Week 10","week_duration":"Nov 17 – Nov 23","module":"50.006 UI","deliverable":"Iteration 2: High-Fidelity Prototype","due_date":"2025-11-20","time_due":"11:30 AM","weight":"20%","type":"Group","notes":"Presentation + Report" },
    { "week": "Week 13","week_duration":"Dec 08 – Dec 14","module":"50.006 UI","deliverable":"Iteration 3: Final Demo","due_date":"2025-12-11","time_due":"11:30 AM","weight":"15%","type":"Group","notes":"Slides, Report, Video" },
    { "week": "Week 14","week_duration":"Dec 15 – Dec 21","module":"50.006 UI","deliverable":"Final Exam","due_date":"2025-12-17","time_due":"11:30 AM","weight":"30%","type":"Individual","notes":"Location TBA" }
];

const COURSE_2 = [
    { "week": "Week 1","week_duration":"Sep 15 – Sep 21","module":"50.006 UI","deliverable":"Google Account Submission","due_date":"2025-09-21","time_due":"11:59 PM","weight":"","type":"Group","notes":"For 1D project admin" },
    { "week": "Week 1","week_duration":"Sep 15 – Sep 21","module":"50.006 UI","deliverable":"1D Project Proposal","due_date":"2025-09-21","time_due":"11:59 PM","weight":"","type":"Group","notes":"Team-based" },
    { "week": "Week 5","week_duration":"Oct 13 – Oct 19","module":"50.006 UI","deliverable":"Iteration 1: Low-Fidelity Prototype","due_date":"2025-10-16","time_due":"11:30 AM","weight":"15%","type":"Group","notes":"Presentation + Report" },
    { "week": "Week 7","week_duration":"Oct 27 – Nov 02","module":"50.006 UI","deliverable":"Mini Project","due_date":"2025-11-02","time_due":"11:59 PM","weight":"10%","type":"Individual","notes":"LLM-focused mini project" },
    { "week": "Week 10","week_duration":"Nov 17 – Nov 23","module":"50.006 UI","deliverable":"Iteration 2: High-Fidelity Prototype","due_date":"2025-11-20","time_due":"11:30 AM","weight":"20%","type":"Group","notes":"Presentation + Report" },
    { "week": "Week 13","week_duration":"Dec 08 – Dec 14","module":"50.006 UI","deliverable":"Iteration 3: Final Demo","due_date":"2025-12-11","time_due":"11:30 AM","weight":"15%","type":"Group","notes":"Slides, Report, Video" },
    { "week": "Week 14","week_duration":"Dec 15 – Dec 21","module":"50.006 UI","deliverable":"Final Exam","due_date":"2025-12-17","time_due":"11:30 AM","weight":"30%","type":"Individual","notes":"Location TBA" }
];

const OVERALL = [...COURSE_2, ...COURSE_1];

function formatTableFromJSON(data) {
    const cols = ["week", "week_duration", "module", "deliverable", "due_date", "time_due", "weight", "type", "notes"];
    const colWidths = cols.map(col => Math.max(col.length, ...data.map(row => (row[col] || "").length)));

    const header = cols.map((c, i) => c.padEnd(colWidths[i])).join("   |   ");
    const divider = colWidths.map(w => "-".repeat(w)).join("---|---");

    return [
        header,
        divider,
        ...data.map(row =>
            cols.map((col, i) => (row[col] || "").padEnd(colWidths[i])).join("   |   ")
        ),
    ].join("\n");
}

function formatWeeklyJSON(data) {
    const cols = ["week", "start_date", "end_date", "week_duration"];
    const colWidths = cols.map(col => Math.max(col.length, ...data.map(row => (row[col] || "").length)));

    const header = cols.map((c, i) => c.padEnd(colWidths[i])).join("   |   ");
    const divider = colWidths.map(w => "-".repeat(w)).join("---|---");

    return [
        header,
        divider,
        ...data.map(row =>
            cols.map((col, i) => (row[col] || "").padEnd(colWidths[i])).join("   |   ")
        ),
    ].join("\n");
}

/* ============================================================================
   TABLE CARDS (BLUR + REVEAL)
============================================================================ */

function StaticWeekTableCard() {
    return (
        <BlurRevealCard className="mt-2 text-xs whitespace-pre font-mono text-gray-700 bg-white border rounded-xl p-3 overflow-x-auto">
            {formatWeeklyJSON(WEEKLY_SCHEDULE)}
        </BlurRevealCard>
    );
}

function TableCard({ title, data }) {
    return (
        <BlurRevealCard className="mt-3 text-xs whitespace-pre font-mono text-gray-700 bg-white border rounded-xl p-3 overflow-x-auto">
            <p className="text-[11px] font-semibold text-teal-700 mb-2">{title}</p>
            {formatTableFromJSON(data)}
        </BlurRevealCard>
    );
}

/* ============================================================================
   MAIN SCENARIO LOGIC (IDENTICAL UX TO WEEKLY PRIORITISATION)
============================================================================ */

export default function ScenarioUploadCourseHandouts({ onEnd }) {

    const [messages, setMessages] = useState([]);
    const [step, setStep] = useState("initial");
    const [isTyping, setIsTyping] = useState(false);
    const [hideControls, setHideControls] = useState(false);
    const hasStarted = useRef(false);

    const addMessage = (msg) => setMessages(prev => [...prev, msg]);
    const addText = (role, text) =>
        addMessage({
            id: messageIdCounter++,
            role,
            content: text
        });

    /* ------------------------------------------------------------------------
       START FLOW
    ------------------------------------------------------------------------ */

    useEffect(() => {
        if (hasStarted.current) return;
        hasStarted.current = true;

        // user message stays immediate
        addText("user", "Hi! I’d like to plan my term.");

        (async () => {
            // short pause before bot responds
            await new Promise(res => setTimeout(res, 500));

            // FIRST BOT MESSAGE — streamed fully
            await streamTextMessage(
                "bot",
                "Great! Before we begin, could you share the start and end dates of your term?",
                addMessage,
                setIsTyping,
                setMessages
            );

            // small natural pause
            await new Promise(res => setTimeout(res, 350));

            // SECOND BOT MESSAGE — waits until the first finishes
            await streamTextMessage(
                "bot",
                "This helps me generate your weekly breakdown.",
                addMessage,
                setIsTyping,
                setMessages
            );

            setStep("awaitTermDates");
        })();
    }, []);



    /* ------------------------------------------------------------------------
       HANDLERS
    ------------------------------------------------------------------------ */

    const handleSendTermDates = async () => {
        if (step !== "awaitTermDates") return;

        setHideControls(true);

        addText("user", "Start date: 15 Sep 2025\nEnd date: 19 Dec 2025");
        setIsTyping(true);

        await streamTextMessage(
            "bot",
            "Thanks! Here’s your weekly breakdown for the term.",
            addMessage,
            setIsTyping,
            setMessages
        );

        const msgId = messageIdCounter++;
        addMessage({ id: msgId, role: "bot", content: "" });

        await streamCaptionIntoMessage(msgId, "Weekly breakdown generated:", setMessages);
        appendCardToMessage(msgId, <StaticWeekTableCard />, setMessages);

        setStep("awaitFirstFile");
        setHideControls(false);
    };

    const handleSendFirstFile = async () => {
        if (step !== "awaitFirstFile") return;

        setHideControls(true);

        addMessage({
            id: messageIdCounter++,
            role: "user",
            content: (
                <div>
                    <div className="mb-2 text-xs font-semibold">
                        File: <span className="underline">first_module_handout.pdf</span>
                    </div>
                    <p>Here’s the file for my first module!</p>
                </div>
            ),
        });

        await streamTextMessage(
            "bot",
            "Got it! Extracting your deadlines…",
            addMessage,
            setIsTyping,
            setMessages
        );

        const msgId = messageIdCounter++;
        addMessage({ id: msgId, role: "bot", content: "" });

        await streamCaptionIntoMessage(msgId, "Extracted deadlines detected.", setMessages);

        appendCardToMessage(msgId,
            <TableCard title="Module 1 Deadlines" data={COURSE_1} />,
            setMessages
        );

        setStep("awaitFirstConfirm");
        setHideControls(false);
    };

    const handleFirstAllCorrect = async () => {
        if (step !== "awaitFirstConfirm") return;

        setHideControls(true);
        addText("user", "All dates correct!");

        await streamTextMessage(
            "bot",
            "Great! I've saved these deadlines. Would you like to upload another course handout or finish?",
            addMessage,
            setIsTyping,
            setMessages
        );

        setStep("awaitContinueOrDoneAfterFirst");
        setHideControls(false);
    };

    const handleContinueAfterFirst = () => {
        if (step !== "awaitContinueOrDoneAfterFirst") return;

        addText("user", "I’d like to continue uploading course handouts for another module.");
        setStep("awaitSecondFile");
    };

    const handleSendSecondFile = async () => {
        if (step !== "awaitSecondFile") return;

        setHideControls(true);

        addMessage({
            id: messageIdCounter++,
            role: "user",
            content: (
                <>
                    <div className="mb-2 text-xs font-semibold">
                        File: <span className="underline">second_module_handout.pdf</span>
                    </div>
                    <p>Here’s my second course handout!</p>
                </>
            ),
        });

        await streamTextMessage("bot", "Processing your file…", addMessage, setIsTyping, setMessages);

        const msgId = messageIdCounter++;
        addMessage({ id: msgId, role: "bot", content: "" });

        await streamCaptionIntoMessage(msgId, "Extracted deadlines detected.", setMessages);

        appendCardToMessage(
            msgId,
            <TableCard title="Module 2 Deadlines" data={COURSE_2_WRONG} />,
            setMessages
        );

        setStep("awaitSecondConfirmInitial");
        setHideControls(false);
    };

    const handleFlagIncorrectSecond = async () => {
        if (step !== "awaitSecondConfirmInitial") return;

        setHideControls(true);

        addText("user", "The deadline for 1D Project Proposal is actually 2025-09-21.");

        await streamTextMessage(
            "bot",
            "Fixing the dates...",
            addMessage, setIsTyping, setMessages
        );

        const msgId = messageIdCounter++;
        addMessage({ id: msgId, role: "bot", content: "" });

        await streamCaptionIntoMessage(msgId, "Here is the corrected version:", setMessages);

        appendCardToMessage(
            msgId,
            <TableCard title="Module 2 (Updated)" data={COURSE_2} />,
            setMessages
        );

        setStep("awaitSecondConfirmCorrected");
        setHideControls(false);
    };

    const handleSecondAllCorrect = async () => {
        if (step !== "awaitSecondConfirmCorrected") return;

        setHideControls(true);
        addText("user", "All dates correct!");

        await streamTextMessage(
            "bot",
            "Perfect — everything’s updated! Would you like to upload more courses, or are you done?",
            addMessage,
            setIsTyping,
            setMessages
        );

        setStep("awaitContinueOrDoneSecond");
        setHideControls(false);
    };

    const handleDoneUploading = async () => {
        if (step !== "awaitContinueOrDoneSecond") return;

        setHideControls(true);
        addText("user", "I’m done uploading my course handouts!");

        await streamTextMessage(
            "bot",
            "Perfect — compiling your full term overview…",
            addMessage, setIsTyping, setMessages
        );

        const msgId = messageIdCounter++;
        addMessage({ id: msgId, role: "bot", content: "" });

        await streamCaptionIntoMessage(msgId, "Here’s your combined deadline table:", setMessages);

        appendCardToMessage(
            msgId,
            <TableCard title="Overall Term Schedule" data={OVERALL} />,
            setMessages
        );

        setStep("awaitOverallConfirm");
        setHideControls(false);
    };

    const handleConfirmDeadlines = async () => {
        if (step !== "awaitOverallConfirm") return;

        setHideControls(true);
        addText("user", "I confirm these deadlines.");

        await streamTextMessage(
            "bot",
            "Deadlines confirmed! Would you like me to add everything to your calendar?",
            addMessage, setIsTyping, setMessages
        );

        setStep("awaitCalendarChoice");
        setHideControls(false);
    };



    const handleAddToCalendar = async () => {
        if (step !== "awaitCalendarChoice") return;

        setHideControls(true);
        addText("user", "Yes, add the deadlines to my calendar!");

        await streamTextMessage(
            "bot",
            "Adding all deadlines to your calendar…",
            addMessage, setIsTyping, setMessages
        );

        // 🔥 Add loader bubble
        const loadingId = messageIdCounter++;
        addMessage({
            id: loadingId,
            role: "bot",
            content: (
                <div className="flex items-center gap-2 text-[13px] text-gray-600">
                    <span className="w-2 h-2 rounded-full bg-teal-600 animate-ping"></span>
                    Creating calendar events…
                </div>
            )
        });

        try {
            for (const d of ALL_DELIVERABLES) {
                const payload = await deliverableToEvent(d);
                await createEvent(payload);
            }

            // 🔥 Replace loader with success text
            setMessages(prev =>
                prev.map(m =>
                    m.id === loadingId
                        ? { ...m, content: "Done!" }
                        : m
                )
            );

        } catch (err) {
            console.error(err);

            setMessages(prev =>
                prev.map(m =>
                    m.id === loadingId
                        ? { ...m, content: "Error while creating events." }
                        : m
                )
            );

            await streamTextMessage(
                "bot",
                "Something went wrong while creating events. Please try again.",
                addMessage, setIsTyping, setMessages
            );

            setHideControls(false);
            return;
        }

        await streamTextMessage(
            "bot",
            "All set! Every assignment, quiz, project and exam has been added to your calendar — fully categorized by subject and type.",
            addMessage, setIsTyping, setMessages
        );

        addMessage({
            id: messageIdCounter++,
            role: "bot",
            content: (
                <div>
                    <p className="mb-2">You can now view your updated calendar:</p>
                    <button
                        onClick={() => window.location.href = "/calendar"}
                        className="inline-flex mt-2 px-4 py-2 text-xs font-semibold rounded-full border border-teal-700 text-teal-700"
                    >
                        Take me to my calendar
                    </button>
                </div>
            )
        });

        setStep("finished");
        setHideControls(false);
    };



    /* ============================================================================
       CONTROLS (WRAP, HIDE DURING BOT REPLY, EXACT UX AS WEEKLY)
    ============================================================================ */

    const renderControls = () => {
        if (isTyping || hideControls) return null;

        if (step === "awaitTermDates") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4">
                    <div className="border rounded-2xl p-3 text-xs bg-white shadow-sm flex items-center justify-between">
                        <div className="text-left text-gray-800">
                            <p className="font-semibold mb-1">Term dates</p>
                            <p>Start date: 15 Sep 2025</p>
                            <p>End date: 19 Dec 2025</p>
                        </div>
                        <button
                            onClick={handleSendTermDates}
                            className="ml-3 px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                        >
                            Send
                        </button>
                    </div>
                </div>
            );
        }

        if (step === "awaitFirstFile") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4">
                    <div className="border rounded-2xl p-3 text-xs bg-white shadow-sm flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center text-[10px] font-bold text-teal-700">
                                PDF
                            </div>
                            <div className="text-left text-gray-800">
                                <p className="font-semibold mb-1">Upload first course handout</p>
                                <p className="text-[11px] text-gray-500">File: first_module_handout.pdf</p>
                            </div>
                        </div>
                        <button
                            onClick={handleSendFirstFile}
                            className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                        >
                            Send
                        </button>
                    </div>
                </div>
            );
        }

        if (step === "awaitFirstConfirm") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 flex-wrap justify-end">
                    <button disabled className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold">
                        Flag incorrect dates
                    </button>
                    <button
                        onClick={handleFirstAllCorrect}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                    >
                        All dates correct!
                    </button>
                </div>
            );
        }

        if (step === "awaitContinueOrDoneAfterFirst") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 flex-wrap justify-end">
                    <button disabled className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold">
                        I’m done uploading!
                    </button>
                    <button
                        onClick={handleContinueAfterFirst}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                    >
                        Continue uploading
                    </button>
                </div>
            );
        }

        if (step === "awaitSecondFile") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4">
                    <div className="border rounded-2xl p-3 text-xs bg-white shadow-sm flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center text-[10px] font-bold text-teal-700">
                                PDF
                            </div>
                            <div className="text-left text-gray-800">
                                <p className="font-semibold mb-1">Upload second course handout</p>
                                <p className="text-[11px] text-gray-500">File: second_module_handout.pdf</p>
                            </div>
                        </div>
                        <button
                            onClick={handleSendSecondFile}
                            className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                        >
                            Send
                        </button>
                    </div>
                </div>
            );
        }

        if (step === "awaitSecondConfirmInitial") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 flex-wrap justify-end">
                    <button disabled className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold">
                        All dates correct!
                    </button>
                    <button
                        onClick={handleFlagIncorrectSecond}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                    >
                        Flag incorrect dates
                    </button>
                </div>
            );
        }

        if (step === "awaitSecondConfirmCorrected") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 flex-wrap justify-end">
                    <button disabled className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold">
                        Flag incorrect dates
                    </button>
                    <button
                        onClick={handleSecondAllCorrect}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                    >
                        All dates correct!
                    </button>
                </div>
            );
        }

        if (step === "awaitContinueOrDoneSecond") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 flex-wrap justify-end">
                    <button disabled className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold">
                        Continue uploading
                    </button>
                    <button
                        onClick={handleDoneUploading}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                    >
                        I’m done uploading!
                    </button>
                </div>
            );
        }

        if (step === "awaitOverallConfirm") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex justify-end">
                    <button
                        onClick={handleConfirmDeadlines}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                    >
                        Confirm deadlines
                    </button>
                </div>
            );
        }

        if (step === "awaitCalendarChoice") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 flex-wrap justify-end">
                    <button disabled className="px-4 py-2 rounded-full border text-gray-400 border-gray-300 text-xs font-semibold">
                        No, send my calendar as a PDF
                    </button>
                    <button
                        onClick={handleAddToCalendar}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                    >
                        Yes, add it to my calendar
                    </button>
                </div>
            );
        }

        if (step === "finished") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex justify-end">
                    <button
                        onClick={() => typeof onEnd === "function" && onEnd()}
                        className="px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                    >
                        End chat
                    </button>
                </div>
            );
        }

        return null;
    };

    /* ============================================================================
       RENDER
    ============================================================================ */

    return (
        <div className="flex flex-col h-full pb-[120px]">
            <ChatMessageList messages={messages} isTyping={isTyping} />
            {renderControls()}
        </div>
    );
}
