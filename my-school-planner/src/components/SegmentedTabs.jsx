import { useState } from "react";

/**
 * SegmentedTabs
 * - tabs: [{ id, label, content }]
 * - defaultTabId: optional id to show first
 *
 * Minimum 2 tabs, but supports any number.
 */
export default function SegmentedTabs({ tabs, defaultTabId }) {
    const initialId = defaultTabId || (tabs[0] && tabs[0].id);
    const [activeId, setActiveId] = useState(initialId);

    const activeTab = tabs.find((t) => t.id === activeId) || tabs[0];

    return (
        <div className="space-y-4">
            {/* Segmented button group */}
            <div className="flex rounded-[26px] bg-[#F2FDFF] p-1">
                {tabs.map((tab) => {
                    const isActive = tab.id === activeId;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveId(tab.id)}
                            className={[
                                "flex-1 rounded-[22px] py-2 text-[15px] font-semibold transition-colors",
                                isActive
                                    ? "bg-[#00C5C7] text-white"
                                    : "bg-transparent text-[#017484]",
                            ].join(" ")}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Active tab content */}
            <div>{activeTab?.content}</div>
        </div>
    );
}
