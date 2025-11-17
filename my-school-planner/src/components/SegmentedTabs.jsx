import { useState, useEffect, useRef } from "react";

export default function SegmentedTabs({
                                          tabs,
                                          defaultTabId,
                                          onTabChange
                                      }) {
    const initialId = defaultTabId || tabs[0]?.id;
    const [activeId, setActiveId] = useState(initialId);

    const containerRef = useRef(null);
    const indicatorRef = useRef(null);

    const [animateContent, setAnimateContent] = useState(true);

    const hasInlineContent = tabs.some(t => t.content !== undefined);
    const activeTab = tabs.find(t => t.id === activeId);

    // ---- Update indicator position ----
    function updateIndicator() {
        if (!containerRef.current || !indicatorRef.current) return;

        const index = tabs.findIndex(t => t.id === activeId);
        if (index === -1) return;

        const tabWidth = containerRef.current.offsetWidth / tabs.length;
        indicatorRef.current.style.width = `${tabWidth - 4}px`; // slight padding
        indicatorRef.current.style.transform = `translateX(${index * tabWidth}px)`;
    }

    useEffect(() => {
        updateIndicator();
        window.addEventListener("resize", updateIndicator);
        return () => window.removeEventListener("resize", updateIndicator);
    }, [activeId]);

    // ---- Switch tab ----
    const switchTab = (id) => {
        if (id === activeId) return;
        setAnimateContent(false);

        setTimeout(() => {
            setActiveId(id);
            setAnimateContent(true);

            if (!hasInlineContent && onTabChange) {
                onTabChange(id);
            }
        }, 150);
    };

    useEffect(() => {
        if (!hasInlineContent && onTabChange) onTabChange(activeId);
    }, []);

    return (
        <div className="space-y-4 select-none">

            {/* --- Segmented control --- */}
            <div
                ref={containerRef}
                className="relative flex rounded-[26px] bg-[#F2FDFF] p-[4px] overflow-hidden"
            >
                {/* Sliding pill indicator */}
                <div
                    ref={indicatorRef}
                    className="absolute h-[calc(100%-8px)] rounded-[22px] bg-[#00C5C7] transition-all duration-300 ease-out"
                    style={{ top: "4px", left: "2px" }}
                />

                {/* Buttons */}
                {tabs.map((tab) => {
                    const isActive = tab.id === activeId;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => switchTab(tab.id)}
                            className={`flex-1 z-10 py-2 text-sm font-medium transition-colors duration-200 ${
                                isActive ? "text-white" : "text-[#017484]"
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* --- Content fade + slide animation --- */}
            {hasInlineContent && (
                <div
                    className={`transition-all duration-300 
                        ${animateContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}
                    `}
                >
                    {activeTab?.content}
                </div>
            )}
        </div>
    );
}
