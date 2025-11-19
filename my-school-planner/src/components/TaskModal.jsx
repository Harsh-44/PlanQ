import { useState, useEffect, useRef } from "react";
import SegmentedTabs from "./SegmentedTabs";
import CategoryPage from "./CategoryPage";
import { createTask } from "../services/tasks";
import { createEvent } from "../services/events";

// ✅ Imported Icons
import ClockIcon from "../assets/icons/Outlined/clock_outline.svg";
import ArrowIcon from "../assets/icons/Outlined/arrow_outline_secondary.svg";

// Helpers
const pad2 = (n) => String(n).padStart(2, "0");
const getToday = () => new Date().toISOString().slice(0, 10);
const getStartTime = () => `${pad2((new Date().getHours() + 1) % 24)}:00`;
const getEndTime = () => `${pad2((new Date().getHours() + 2) % 24)}:00`;

export default function TaskModal({ onClose, refresh, showToast }) {
    const [visible, setVisible] = useState(false);

    // Drag
    const [dragOffset, setDragOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const dragStartYRef = useRef(0);

    // Category
    const [showCategoryPage, setShowCategoryPage] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedSubcategory, setSelectedSubcategory] = useState(null);
    const defaultDot = "#02646EB3";

    // Form
    const [mode, setMode] = useState("event");
    const [fade, setFade] = useState(true);
    const [saving, setSaving] = useState(false);

    const [title, setTitle] = useState("");
    const [allDay, setAllDay] = useState(false);
    const [startDate, setStartDate] = useState(getToday());
    const [endDate, setEndDate] = useState(getToday());
    const [startTime, setStartTime] = useState(getStartTime());
    const [endTime, setEndTime] = useState(getEndTime());

    const [location, setLocation] = useState("");
    const [reminder, setReminder] = useState("0");
    const [repeat, setRepeat] = useState("none");
    const [notes, setNotes] = useState("");

    useEffect(() => {
        setTimeout(() => setVisible(true), 10);
    }, []);

    function smoothClose() {
        setVisible(false);
        setIsDragging(false);
        setDragOffset(0);
        setTimeout(onClose, 250);
    }

    function startDrag(clientY) {
        dragStartYRef.current = clientY;
        setIsDragging(true);
    }

    function moveDrag(clientY, e) {
        if (!isDragging) return;
        const dy = clientY - dragStartYRef.current;
        if (dy > 0) {
            setDragOffset(dy);
            if (e?.cancelable) e.preventDefault();
        }
    }

    function endDrag() {
        if (!isDragging) return;
        setIsDragging(false);
        dragOffset > 120 ? smoothClose() : setDragOffset(0);
    }

    const switchMode = (next) => {
        if (next === mode) return;
        setFade(false);
        setTimeout(() => {
            setMode(next);
            setFade(true);
        }, 150);
    };

    async function submit(e) {
        e.preventDefault();
        if (!title.trim()) return;

        setSaving(true);

        const shared = {
            title,
            notes,
            category_id: selectedCategory?.id || null,
            subcategory_id: selectedSubcategory?.id || null,
            reminder_value: reminder !== "0" ? Number(reminder) : null,
            reminder_unit: reminder !== "0" ? "minutes" : null
        };

        if (mode === "task") {
            await createTask({
                ...shared,
                date: startDate,
                time: startTime
            });
        } else {
            await createEvent({
                ...shared,
                start_date: startDate,
                end_date: endDate,
                start_time: allDay ? null : startTime,
                end_time: allDay ? null : endTime
            });
        }

        refresh();
        showToast("Successfully created!");

        setTimeout(() => {
            setSaving(false);
            smoothClose();
        }, 500);
    }

    const Row = ({ children }) => (
        <div className="border-b border-[#E1F1F3] pb-2 pt-1">{children}</div>
    );

    return (
        <>
            <style>
                {`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                `}
            </style>

            {/* Background dim */}
            <div
                className={`fixed inset-0 bg-black/40 transition-opacity duration-300 ${
                    visible ? "opacity-100" : "opacity-0"
                }`}
                onClick={() => !showCategoryPage && smoothClose()}
            />

            {/* Modal */}
            <div
                className={`fixed bottom-0 left-1/2 z-[9999] w-full max-w-[430px] -translate-x-1/2 
                bg-white rounded-t-[28px] px-5 pt-4 pb-6 shadow-[0_-5px_18px_rgba(0,0,0,0.15)]
                transition-transform duration-300`}
                style={{
                    transform: visible
                        ? `translateY(${dragOffset}px)`
                        : "translateY(100vh)"
                }}
                onMouseMove={(e) => moveDrag(e.clientY, e)}
                onMouseUp={endDrag}
                onMouseLeave={endDrag}
            >
                {/* Drag Bar */}
                <div
                    className="mx-auto mb-4 h-[5px] w-[46px] bg-[#D6EDEE] rounded-full cursor-grab"
                    onMouseDown={(e) => startDrag(e.clientY)}
                    onTouchStart={(e) => startDrag(e.touches[0].clientY)}
                    onTouchMove={(e) => moveDrag(e.touches[0].clientY, e)}
                    onTouchEnd={endDrag}
                />

                {/* Tabs */}
                <SegmentedTabs
                    tabs={[
                        { id: "event", label: "Event" },
                        { id: "task", label: "Task" }
                    ]}
                    defaultTabId="event"
                    onTabChange={switchMode}
                />

                {/* Form */}
                <form
                    onSubmit={submit}
                    className={`space-y-5 transition-opacity duration-300 ${
                        fade ? "opacity-100" : "opacity-0"
                    }`}
                >
                    {/* Title */}
                    <Row>
                        <input
                            placeholder="Add title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full mt-3 pb-1 text-[18px] font-semibold text-[#017484] outline-none placeholder:text-[#7BA7AC]"
                        />
                    </Row>

                    {/* Task Mode */}
                    {mode === "task" && (
                        <>
                            <Row>
                                <div className="flex justify-between items-center w-full">
                                    <span className="text-[13px] text-[#02646E]">Start Date</span>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="text-[13px] text-[#02646E] font-semibold outline-none bg-transparent text-right"
                                    />
                                </div>
                            </Row>

                            <Row>
                                <div className="flex justify-between items-center w-full">
                                    <span className="text-[13px] text-[#4E7E84]">Start Time</span>
                                    <input
                                        type="time"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="text-[13px] text-[#017484] font-semibold outline-none bg-transparent text-right"
                                    />
                                </div>
                            </Row>
                        </>
                    )}

                    {/* Event Mode */}
                    {mode === "event" && (
                        <>
                            <Row>
                                <div className="flex items-center justify-between text-[13px] text-[#4E7E84]">
                                    <div className="flex mt-2 items-center gap-2">
                                        <img
                                            src={ClockIcon}
                                            alt="clock icon"
                                            style={{ width: "16px", height: "16px", opacity: 0.9 }}
                                        />
                                        <span>All day</span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setAllDay(!allDay)}
                                        className={`relative w-[42px] h-[24px] rounded-full transition-all duration-200
                                            ${allDay ? "bg-[#00C5C7]" : "bg-[#D7E3E4]"}`}
                                    >
                                        <div
                                            className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-md transition-all duration-200
                                                ${allDay ? "translate-x-[20px]" : "translate-x-[2px]"}`}
                                        />
                                    </button>
                                </div>
                            </Row>

                            <div className="rounded-[22px] border border-[#B5D9DB] bg-[#F8FEFF] px-6 py-4 flex justify-center gap-10">
                                <div className="flex flex-col text-center font-semibold text-[#017484] text-[14px] gap-3">
                                    <div className="relative">
                                        {startDate}
                                        <input type="date" className="absolute inset-0 opacity-0 cursor-pointer"
                                               value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                                    </div>

                                    {!allDay && (
                                        <div className="relative">
                                            {startTime}
                                            <input type="time" className="absolute inset-0 opacity-0 cursor-pointer"
                                                   value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                                        </div>
                                    )}
                                </div>

                                {/* 🔹 New Arrow Icon */}
                                <img
                                    src={ArrowIcon}
                                    alt="arrow"
                                    className="w-4 h-4 rotate-90 opacity-60 self-center"
                                />

                                <div className="flex flex-col text-center font-semibold text-[#017484] text-[14px] gap-3">
                                    <div className="relative">
                                        {endDate}
                                        <input type="date" className="absolute inset-0 opacity-0 cursor-pointer"
                                               value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                                    </div>

                                    {!allDay && (
                                        <div className="relative">
                                            {endTime}
                                            <input type="time" className="absolute inset-0 opacity-0 cursor-pointer"
                                                   value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    {/* Category */}
                    <Row>
                        <div
                            className="flex items-center justify-between cursor-pointer text-[13px] text-[#02646E]/50"
                            onClick={() => setShowCategoryPage(true)}
                        >
                            <span>Category</span>

                            <div className="flex items-center gap-2">
                                {selectedSubcategory && (
                                    <span className="text-[12px] text-[#017484]">{selectedSubcategory.name}</span>
                                )}
                                {selectedCategory && (
                                    <span className="text-[12px] text-[#017484]">{selectedCategory.name}</span>
                                )}
                                <span
                                    className="h-[18px] w-[18px] rounded-full border-[2px]"
                                    style={{ background: selectedCategory?.color_code || defaultDot }}
                                />
                            </div>
                        </div>
                    </Row>

                    {/* Location */}
                    <Row>
                        <input
                            placeholder="Location"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full text-[13px] outline-none text-[#02646E]"
                        />
                    </Row>

                    {/* Reminder */}
                    <Row>
                        <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="w-full text-[13px] outline-none text-[#02646E]/50">
                            <option value="0">Don't set</option>
                            <option value="5">5 mins before</option>
                            <option value="10">10 mins before</option>
                            <option value="30">30 mins before</option>
                            <option value="60">1 hour before</option>
                        </select>
                    </Row>

                    {/* Repeat */}
                    <Row>
                        <select value={repeat} onChange={(e) => setRepeat(e.target.value)} className="w-full text-[13px] outline-none text-[#02646E]/50">
                            <option value="none">Don't repeat</option>
                            <option value="daily">Every day</option>
                            <option value="weekly">Every week</option>
                        </select>
                    </Row>

                    {/* Notes */}
                    <Row>
                        <textarea
                            placeholder="Notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full text-[13px] resize-none outline-none text-[#02646E]"
                        />
                    </Row>

                    {/* Buttons */}
                    <div className="flex justify-end gap-5 text-[13px]">
                        <button type="button" onClick={smoothClose} className="text-[#7BA7AC]">
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={!title.trim() || saving}
                            style={{
                                padding: "10px 22px",
                                borderRadius: "14px",
                                background: "#00C5C7",
                                color: "white",
                                fontWeight: 600,
                                fontSize: "14px",
                                boxShadow: "0px 4px 18px rgba(0,197,199,0.25)",
                                opacity: (!title.trim() || saving) ? 0.6 : 1,
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                justifyContent: "center",
                                cursor: (!title.trim() || saving) ? "not-allowed" : "pointer",
                                transition: "0.25s"
                            }}
                        >
                            {saving ? (
                                <>
                                    <div style={{
                                        width: "10px",
                                        height: "10px",
                                        borderRadius: "50%",
                                        border: "2px solid white",
                                        borderTopColor: "rgba(255,255,255,0.3)",
                                        animation: "spin .6s linear infinite"
                                    }}></div>
                                    Saving…
                                </>
                            ) : "Save"}
                        </button>
                    </div>
                </form>
            </div>

            {showCategoryPage && (
                <CategoryPage
                    currentSelection={{
                        category: selectedCategory,
                        subcategory: selectedSubcategory
                    }}
                    onSelect={({ category, subcategory }) => {
                        setSelectedCategory(category);
                        setSelectedSubcategory(subcategory || null);
                        setShowCategoryPage(false);
                    }}
                    onClose={() => setShowCategoryPage(false)}
                />
            )}
        </>
    );
}
