// src/components/chatbot/ScenarioUploadCourseHandouts.jsx
import React, { useEffect, useState, useRef } from "react";
import ChatMessageList from "./ChatMessageList.jsx";


let messageIdCounter = 1;

function createTextMessage(role, text) {
    return {
        id: messageIdCounter++,
        role,
        content: text.split("\n").map((line, i) => (
            <p key={i} className={i > 0 ? "mt-1" : ""}>
                {line}
            </p>
        )),
    };
}

/* ---------------------- WEEKLY JSON ---------------------- */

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

/* ---------------------- COURSE JSON ---------------------- */

const COURSE_1 = [
    { "week": "Week 3", "week_duration": "Sep 29 – Oct 05", "module": "50.040 NLP", "deliverable": "Assignment 1 Due", "due_date": "2025-09-29", "time_due": "11:59 PM", "weight": "10%", "type": "Individual", "notes": "Word Vectors 2, RNN 1" },
    { "week": "Week 4", "week_duration": "Oct 06 – Oct 12", "module": "50.040 NLP", "deliverable": "Quiz 1", "due_date": "2025-10-06", "time_due": "", "weight": "15%", "type": "Individual", "notes": "Closed book, 1 A4 cheat sheet" },
    { "week": "Week 6", "week_duration": "Oct 20 – Oct 26", "module": "50.040 NLP", "deliverable": "Assignment 2 Due", "due_date": "2025-10-20", "time_due": "11:59 PM", "weight": "10%", "type": "Individual", "notes": "Seq2Seq + Attention" },
    { "week": "Week 9", "week_duration": "Nov 10 – Nov 16", "module": "50.040 NLP", "deliverable": "Project Proposal Presentation", "due_date": "2025-11-10", "time_due": "", "weight": "", "type": "Group", "notes": "Proposal presentations in class" },
    { "week": "Week 10","week_duration":"Nov 17 – Nov 23","module":"50.040 NLP","deliverable":"Quiz 2","due_date":"2025-11-17","time_due":"","weight":"15%","type":"Individual","notes":"Closed book, 1 A4 cheat sheet" },
    { "week": "Week 11","week_duration":"Nov 24 – Nov 30","module":"50.040 NLP","deliverable":"Assignment 3 Due","due_date":"2025-11-24","time_due":"11:59 PM","weight":"10%","type":"Individual","notes":"LLM fine-tuning, efficiency" },
    { "week": "Week 13","week_duration":"Dec 08 – Dec 14","module":"50.040 NLP","deliverable":"Final Project Deliverable & Presentation","due_date":"2025-12-08","time_due":"","weight":"30%","type":"Group","notes":"Final project presentations" }
];

/* ---------------------- COURSE 2 WRONG + CORRECT ---------------------- */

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
    // ✔ Correct version
    { "week": "Week 1","week_duration":"Sep 15 – Sep 21","module":"50.006 UI","deliverable":"1D Project Proposal","due_date":"2025-09-21","time_due":"11:59 PM","weight":"","type":"Group","notes":"Team-based" },
    { "week": "Week 5","week_duration":"Oct 13 – Oct 19","module":"50.006 UI","deliverable":"Iteration 1: Low-Fidelity Prototype","due_date":"2025-10-16","time_due":"11:30 AM","weight":"15%","type":"Group","notes":"Presentation + Report" },
    { "week": "Week 7","week_duration":"Oct 27 – Nov 02","module":"50.006 UI","deliverable":"Mini Project","due_date":"2025-11-02","time_due":"11:59 PM","weight":"10%","type":"Individual","notes":"LLM-focused mini project" },
    { "week": "Week 10","week_duration":"Nov 17 – Nov 23","module":"50.006 UI","deliverable":"Iteration 2: High-Fidelity Prototype","due_date":"2025-11-20","time_due":"11:30 AM","weight":"20%","type":"Group","notes":"Presentation + Report" },
    { "week": "Week 13","week_duration":"Dec 08 – Dec 14","module":"50.006 UI","deliverable":"Iteration 3: Final Demo","due_date":"2025-12-11","time_due":"11:30 AM","weight":"15%","type":"Group","notes":"Slides, Report, Video" },
    { "week": "Week 14","week_duration":"Dec 15 – Dec 21","module":"50.006 UI","deliverable":"Final Exam","due_date":"2025-12-17","time_due":"11:30 AM","weight":"30%","type":"Individual","notes":"Location TBA" }
];

const OVERALL = [...COURSE_2, ...COURSE_1];

/* ---------------------- FORMATTERS ---------------------- */

function formatTableFromJSON(data) {
    const cols = ["week", "week_duration", "module", "deliverable", "due_date", "time_due", "weight", "type", "notes"];

    const colWidths = cols.map(col =>
        Math.max(col.length, ...data.map(row => (row[col] || "").length))
    );

    const header = cols.map((c, i) => c.padEnd(colWidths[i])).join("   |   ");
    const divider = colWidths.map(w => "-".repeat(w)).join("---|---");

    const makeRow = (rowObj) =>
        cols.map((col, i) => (rowObj[col] || "").padEnd(colWidths[i])).join("   |   ");

    return [header, divider, ...data.map(makeRow)].join("\n");
}

function formatWeeklyJSON(data) {
    const cols = ["week", "start_date", "end_date", "week_duration"];

    const colWidths = cols.map(col =>
        Math.max(col.length, ...data.map(row => (row[col] || "").length))
    );

    const header = cols.map((c, i) => c.padEnd(colWidths[i])).join("   |   ");
    const divider = colWidths.map(w => "-".repeat(w)).join("---|---");

    const makeRow = (rowObj) =>
        cols.map((col, i) => (rowObj[col] || "").padEnd(colWidths[i])).join("   |   ");

    return [header, divider, ...data.map(makeRow)].join("\n");
}

/* ---------------------- TABLE UI ---------------------- */

function StaticWeekTableBubble() {
    return (
        <div className="mt-2 text-xs whitespace-pre font-mono text-gray-700 bg-white border rounded-xl p-3 overflow-x-auto">
            {formatWeeklyJSON(WEEKLY_SCHEDULE)}
        </div>
    );
}

function TableBubble({ title, data }) {
    return (
        <div className="mt-3">
            <p className="text-xs font-semibold text-teal-700 mb-2">{title}</p>
            <div className="text-xs whitespace-pre font-mono text-gray-700 bg-white border rounded-xl p-3 overflow-x-auto">
                {formatTableFromJSON(data)}
            </div>
        </div>
    );
}

/* ---------------------- MAIN FLOW ---------------------- */

export default function ScenarioUploadCourseHandouts({ onEnd }) {

    const [messages, setMessages] = useState([]);
    const [step, setStep] = useState("initial");
    const hasStarted = useRef(false);
    const [isTyping, setIsTyping] = useState(false);

    const addMessage = (msg) => setMessages((prev) => [...prev, msg]);
    const addText = (role, text) => addMessage(createTextMessage(role, text));

    useEffect(() => {
        if (hasStarted.current) return;
        hasStarted.current = true;

        addText("user", "Hi! I’d like to plan my term.");

        setTimeout(() => addText("bot", "Great! Before we begin, could you share the start and end dates of your term?"), 500);
        setTimeout(() => {
            addText("bot", "This helps me generate your weekly breakdown.");
            setStep("awaitTermDates");
        }, 900);
    }, []);

    const handleSendTermDates = () => {
        if (step !== "awaitTermDates") return;

        // User message
        addText("user", "Start date: 15 Sep 2025\nEnd date: 19 Dec 2025");

        // Show typing indicator while generating response
        setIsTyping(true);

        // First bot message
        setTimeout(() => {
            addText("bot", "Thanks! Here’s your weekly breakdown for the term.");
        }, 600);

        // Insert table + stop typing
        setTimeout(() => {
            addMessage({
                id: messageIdCounter++,
                role: "bot",
                content: <StaticWeekTableBubble />,
            });

            setIsTyping(false); // typing animation ends
        }, 1600);

        // Follow-up message after the animation and table have appeared
        setTimeout(() => {
            addText("bot", "Whenever you're ready, please upload your first course handout.");
            setStep("awaitFirstFile");
        }, 2000);
    };


    const handleSendFirstFile = () => {
        if (step !== "awaitFirstFile") return;

        // Show user file message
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

        // Bot is working
        setIsTyping(true);

        // Bot acknowledges file and begins extraction
        setTimeout(() => {
            addText("bot", "Got it! Extracting your deadlines…");
        }, 600);

        // Show table AFTER "processing"
        setTimeout(() => {
            addText("bot", "Done! Here are the extracted deadlines for this module.");
            addMessage({
                id: messageIdCounter++,
                role: "bot",
                content: <TableBubble title="Module 1 Deadlines" data={COURSE_1} />,
            });

            setIsTyping(false); // stop dots after table appears
        }, 1800);

        // Ask next question AFTER animation ends
        setTimeout(() => {
            addText("bot", "Do the dates look correct?");
            setStep("awaitFirstConfirm");
        }, 2200);
    };


    const handleFirstAllCorrect = () => {
        if (step !== "awaitFirstConfirm") return;

        addText("user", "All dates correct!");

        // Quick reply (no typing needed)
        setTimeout(() => {
            addText("bot", "Great! I’ve saved these deadlines.");
        }, 500);

        setTimeout(() => {
            addText("bot", "Would you like to upload another course handout or finish?");
            setStep("awaitContinueOrDoneAfterFirst");
        }, 1200);
    };



    const handleContinueAfterFirst = () => {
        if (step !== "awaitContinueOrDoneAfterFirst") return;
        addText("user", "I’d like to continue uploading course handouts for another module.");
        setTimeout(() => setStep("awaitSecondFile"), 400);
    };

    const handleSendSecondFile = () => {
        if (step !== "awaitSecondFile") return;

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

        setIsTyping(true);

        setTimeout(() => {
            addText("bot", "Processing your file…");
        }, 500);

        setTimeout(() => {
            addText("bot", "Here are the extracted deadlines for this module.");
            addMessage({
                id: messageIdCounter++,
                role: "bot",
                content: <TableBubble title="Module 2 Deadlines" data={COURSE_2_WRONG} />,
            });

            setIsTyping(false);
        }, 1700);

        setTimeout(() => {
            addText("bot", "Do these dates look correct?");
            setStep("awaitSecondConfirmInitial");
        }, 2100);
    };


    const handleFlagIncorrectSecond = () => {
        if (step !== "awaitSecondConfirmInitial") return;

        addText("user", "The deadline for 1D Project Proposal is actually 2025-09-21.");

        setIsTyping(true);

        setTimeout(() => {
            addText("bot", "Fixing the dates...");
        }, 500);

        setTimeout(() => {
            addText("bot", "Updated table:");
            addMessage({
                id: messageIdCounter++,
                role: "bot",
                content: <TableBubble title="Module 2 (Updated)" data={COURSE_2} />,
            });

            setIsTyping(false);
        }, 1600);

        setTimeout(() => {
            addText("bot", "Please confirm this updated table.");
            setStep("awaitSecondConfirmCorrected");
        }, 2000);
    };


    const handleSecondAllCorrect = () => {
        if (step !== "awaitSecondConfirmCorrected") return;

        addText("user", "All dates correct!");

        setTimeout(() => addText("bot", "Perfect — everything’s updated!"), 500);

        setTimeout(() => {
            addText("bot", "Would you like to upload more courses, or are you done?");
            setStep("awaitContinueOrDoneSecond");
        }, 900);
    };

    const handleDoneUploading = () => {
        if (step !== "awaitContinueOrDoneSecond") return;

        addText("user", "I’m done uploading my course handouts!");

        setIsTyping(true);

        setTimeout(() => {
            addText("bot", "Perfect — compiling your full term overview…");
        }, 600);

        setTimeout(() => {
            addText("bot", "Here’s your combined deadline table for the entire term.");
            addMessage({
                id: messageIdCounter++,
                role: "bot",
                content: <TableBubble title="Overall Term Schedule" data={OVERALL} />,
            });

            setIsTyping(false);
        }, 1900);

        setTimeout(() => {
            addText("bot", "Please confirm these deadlines.");
            setStep("awaitOverallConfirm");
        }, 2300);
    };


    const handleConfirmDeadlines = () => {
        if (step !== "awaitOverallConfirm") return;
        addText("user", "I confirm these deadlines.");

        setTimeout(() => addText("bot", "Deadlines confirmed!"), 500);
        setTimeout(() => addText("bot", "Would you like me to add everything to your calendar?"), 900);

        setStep("awaitCalendarChoice");
    };

    const handleAddToCalendar = () => {
        if (step !== "awaitCalendarChoice") return;

        addText("user", "Yes, add the deadlines to my calendar!");

        setIsTyping(true);

        setTimeout(() => {
            addText("bot", "Adding everything to your calendar…");
        }, 500);

        setTimeout(() => {
            addText("bot", "All set! Your deadlines now include reminders.");
            setIsTyping(false);
        }, 1600);

        setTimeout(() => {
            addMessage({
                id: messageIdCounter++,
                role: "bot",
                content: (
                    <div>
                        <p>You can view your updated calendar below:</p>
                        <div
                            className="inline-flex mt-2 px-4 py-2 text-xs font-semibold rounded-full border border-teal-700 text-teal-700 opacity-50 cursor-not-allowed"
                        >
                            Take me to my calendar
                        </div>

                    </div>
                ),
            });
        }, 2100);

        setTimeout(() => {
            addText("bot", "Your chat has been saved. Feel free to revisit anytime!");
            setStep("finished");
        }, 2600);
    };


    const renderControls = () => {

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
                    <div className="border rounded-2xl p-3 text-xs bg-white shadow-sm flex items-center justify-between">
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
                            className="ml-3 px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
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
                    <div className="border rounded-2xl p-3 text-xs bg-white shadow-sm flex items-center justify-between">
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
                            className="ml-3 px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
                        >
                            Send
                        </button>
                    </div>
                </div>
            );
        }

        if (step === "awaitSecondConfirmInitial") {
            return (
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 justify-end">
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
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 justify-end">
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
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 justify-end">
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
                <div className="w-full max-w-[720px] mx-auto px-4 pb-4 flex gap-2 justify-end">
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
