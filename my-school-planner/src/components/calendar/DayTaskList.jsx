import { useState } from "react";
import { formatTime12h } from "../../pages/Calendar";

function CategorySection({ category, color, items, onSelect }) {
    const [open, setOpen] = useState(true);

    return (
        <div className="mb-3 rounded-[10px] overflow-hidden">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex justify-between items-center px-4 py-2"
                style={{ backgroundColor: color }}
            >
                <span className="text-white font-semibold text-[13px]">{category}</span>
                <span className="text-white text-[18px]">{open ? "▾" : "▸"}</span>
            </button>

            {open && (
                <div className="bg-white py-2">
                    {items.map(item => (
                        <div
                            key={item.id}
                            className="px-4 py-[6px] flex items-center cursor-pointer active:scale-[0.97] transition"
                            onClick={() => onSelect(item)}
                        >
                            {/* LEFT CONTENT */}
                            <div className="flex items-center gap-3">
                                <div className="w-[3px] h-[22px] rounded-full" style={{ backgroundColor: color }} />
                                <span className="font-medium text-[13px] text-[#017484]">
                                    {item.time ? formatTime12h(item.time) : ""}
                                </span>
                                <span className="text-[13px] text-[#333] font-semibold">{item.title}</span>
                            </div>

                            {/* RIGHT PILL */}
                            {item.subcategory && (
                                <span
                                    className="ml-auto px-2 py-[3px] text-[11px] rounded-full font-semibold whitespace-nowrap"
                                    style={{
                                        backgroundColor: `${color}15`,
                                        border: `1px solid ${color}`,
                                        color
                                    }}
                                >
                                    {item.subcategory}
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function DayTaskList({ dayLabel, grouped, onSelect }) {
    const { categorySections, leftover } = grouped;

    return (
        <div>
            <div className="flex items-baseline gap-2 mb-3">
                <span className="text-[22px] font-semibold text-[#017484]">{dayLabel.num}</span>
                <span className="text-[15px] text-[#017484]">{dayLabel.weekday}</span>
            </div>

            {/* Category Sections */}
            {categorySections.map(section => (
                <CategorySection key={section.category} {...section} onSelect={onSelect} />
            ))}

            {/* Leftover Items */}
            {leftover.map(item => (
                <div
                    key={item.id}
                    className="px-1 py-[6px] flex items-center cursor-pointer active:scale-[0.97] transition"
                    onClick={() => onSelect(item)}
                >
                    <div className="flex items-center gap-3">
                        <div className="w-[3px] h-[22px] rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="font-medium text-[13px] text-[#017484]">
                            {item.time ? formatTime12h(item.time) : ""}
                        </span>
                        <span className="text-[13px] text-[#333] font-semibold">{item.title}</span>
                    </div>

                    {item.subcategory && (
                        <span
                            className="ml-auto px-2 py-[3px] text-[11px] rounded-full font-semibold whitespace-nowrap"
                            style={{
                                backgroundColor: `${item.color}15`,
                                border: `1px solid ${item.color}`,
                                color: item.color
                            }}
                        >
                            {item.subcategory}
                        </span>
                    )}
                </div>
            ))}

            {!categorySections.length && !leftover.length && (
                <p className="text-[13px] text-[#7BA7AC]">No tasks or events scheduled.</p>
            )}
        </div>
    );
}
