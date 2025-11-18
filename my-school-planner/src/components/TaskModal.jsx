import { useState, useEffect, useRef } from "react";
import SegmentedTabs from "./SegmentedTabs";
import CategoryPage from "./CategoryPage";
import { createTask } from "../services/tasks";
import { createEvent } from "../services/events";

// Helpers
const pad2 = (n) => String(n).padStart(2, "0");
const getToday = () => new Date().toISOString().slice(0, 10);
const getStartTime = () => `${pad2((new Date().getHours() + 1) % 24)}:00`;
const getEndTime = () => `${pad2((new Date().getHours() + 2) % 24)}:00`;

export default function TaskModal({ onClose, refresh }) {

    const [visible, setVisible] = useState(false);

    // --- Drag state ---
    const [dragOffset, setDragOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const dragStartYRef = useRef(0);

    // Category selection
    const [showCategoryPage, setShowCategoryPage] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedSubcategory, setSelectedSubcategory] = useState(null);
    const defaultDot = "#C9D7D8";

    // Form data
    const [mode, setMode] = useState("event");
    const [fade, setFade] = useState(true); // fade animation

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

    // Show slide animation
    useEffect(() => {
        setTimeout(() => setVisible(true), 10);
    }, []);

    // Fade animation on tab switch
    const switchMode = (newMode) => {
        if (newMode === mode) return;
        setFade(false);
        setTimeout(() => {
            setMode(newMode);
            setFade(true);
        }, 150);
    };

    // ---- Closing ----
    function smoothClose() {
        setVisible(false);
        setIsDragging(false);
        setDragOffset(0);
        setTimeout(onClose, 250);
    }

    // ---- Drag Handlers ----
    function startDrag(clientY) {
        dragStartYRef.current = clientY;
        setIsDragging(true);
    }

    function moveDrag(clientY, e) {
        if (!isDragging) return;
        const delta = clientY - dragStartYRef.current;
        if (delta > 0) {
            setDragOffset(delta);
            if (e?.cancelable) e.preventDefault();
        }
    }

    function endDrag() {
        if (!isDragging) return;
        setIsDragging(false);

        if (dragOffset > 120) {
            smoothClose();
        } else {
            setDragOffset(0);
        }
    }

    async function submit(e) {
        e.preventDefault();
        if (!title.trim()) return;

        const shared = {
            title,
            notes,
            category_id: selectedCategory?.id || null,
            subcategory_id: selectedSubcategory?.id || null
        };

        if (mode === "task") {
            await createTask({
                ...shared,
                date: startDate,
                time: null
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
        smoothClose();
    }

    const Row = ({ children }) => (
        <div className="border-b border-[#E1F1F3] pb-2 pt-1">{children}</div>
    );

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/40 transition-opacity duration-300 ${
                    visible ? "opacity-100" : "opacity-0"
                }`}
                onClick={() => !showCategoryPage && smoothClose()}
            />

            {/* Bottom Sheet */}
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
                {/* Drag handle */}
                <div
                    className="mx-auto mb-4 h-[5px] w-[46px] bg-[#D6EDEE] rounded-full cursor-grab"
                    onMouseDown={(e) => startDrag(e.clientY)}
                    onTouchStart={(e) => startDrag(e.touches[0].clientY)}
                    onTouchMove={(e) => moveDrag(e.touches[0].clientY, e)}
                    onTouchEnd={endDrag}
                />

                {/* TAB SWITCH */}
                <SegmentedTabs
                    tabs={[
                        { id: "event", label: "Event" },
                        { id: "task", label: "Task" }
                    ]}
                    defaultTabId="event"
                    onTabChange={switchMode}
                />

                {/* FORM CONTENT WITH FADE */}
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
                            className="w-full pb-1 text-[18px] font-semibold text-[#017484] outline-none placeholder:text-[#7BA7AC]"
                        />
                    </Row>

                    {/* EVENT-ONLY BLOCK */}
                    {mode === "event" && (
                        <>
                            {/* All-day toggle */}
                            <Row>
                                <div className="flex items-center justify-between text-[13px] text-[#4E7E84]">
                                    <span>🕒 All day</span>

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

                            {/* Date + Time */}
                            <div className="rounded-[22px] border border-[#B5D9DB] bg-[#F8FEFF] px-6 py-4 flex justify-center gap-10">

                                {/* Start */}
                                <div className="flex flex-col text-center font-semibold text-[#017484] text-[14px] gap-3">
                                    <div className="relative">{startDate}
                                        <input type="date" className="absolute inset-0 opacity-0 cursor-pointer"
                                               value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                                    </div>

                                    {!allDay && (
                                        <div className="relative">{startTime}
                                            <input type="time" className="absolute inset-0 opacity-0 cursor-pointer"
                                                   value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                                        </div>
                                    )}
                                </div>

                                <span className="text-[#9AB4B7] flex items-center">→</span>

                                {/* End */}
                                <div className="flex flex-col text-center font-semibold text-[#017484] text-[14px] gap-3">
                                    <div className="relative">{endDate}
                                        <input type="date" className="absolute inset-0 opacity-0 cursor-pointer"
                                               value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                                    </div>

                                    {!allDay && (
                                        <div className="relative">{endTime}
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
                            className="flex items-center justify-between cursor-pointer text-[13px] text-[#4E7E84]"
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
                            className="w-full text-[13px] outline-none text-[#4E7E84]"
                        />
                    </Row>

                    {/* Reminder */}
                    <Row>
                        <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="w-full text-[13px] outline-none">
                            <option value="0">Don't set</option>
                            <option value="5">5 mins before</option>
                            <option value="10">10 mins before</option>
                            <option value="30">30 mins before</option>
                            <option value="60">1 hour before</option>
                        </select>
                    </Row>

                    {/* Repeat */}
                    <Row>
                        <select value={repeat} onChange={(e) => setRepeat(e.target.value)} className="w-full text-[13px] outline-none">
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
                            className="w-full text-[13px] resize-none outline-none text-[#4E7E84]"
                        />
                    </Row>

                    {/* Action buttons */}
                    <div className="flex justify-end gap-5 text-[13px]">
                        <button type="button" onClick={smoothClose} className="text-[#7BA7AC]">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!title.trim()}
                            className="px-6 py-2 rounded-[14px] text-white bg-[#00C5C7] font-semibold shadow-md disabled:opacity-40"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>

            {/* CATEGORY SUBPAGE */}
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
