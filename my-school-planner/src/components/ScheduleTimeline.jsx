// src/components/ScheduleTimeline.jsx

// If you want sample data for design, you can keep this and pass nothing.
// In real usage we pass items from Home.
const DEFAULT_ITEMS = [
    {
        id: 1,
        start: "9:00 AM",
        end: "11:30 AM",
        title: "50.123 Course Title",
        professor: "Professor Name",
        pillar: "Pillar",
    },
    {
        id: 2,
        start: "12:30 PM",
        end: "2:00 PM",
        title: "50.123 Course Title",
        professor: "Professor Name",
        pillar: "Pillar",
    },
    {
        id: 3,
        start: "4:00 PM",
        end: "6:00 PM",
        title: "50.123 Course Title",
        professor: "Professor Name",
        pillar: "Pillar",
    },
];

export default function ScheduleTimeline({ items = [], onView }) {
    const data = items.length ? items : [];

    if (!data.length) {
        return (
            <div className="rounded-[22px] bg-[#F2FDFF] px-4 py-5 text-[14px] text-[#4E7E84]">
                No events on this day. Get events extracted from handouts or create one from
                the + button to update your schedule.
            </div>
        );
    }

    return (
        <div className="px-3 py-4 flex">
            {/* LEFT: time + timeline */}
            <div className="flex flex-col gap-6 pt-1">
                {data.map((item, index) => {
                    const isLast = index === data.length - 1;
                    return (
                        <div key={item.id} className="flex">
                            {/* Times */}
                            <div className="mr-3 flex flex-col items-end">
                                <span className="text-[11px] font-bold text-[#017484]">
                                    {item.start}
                                </span>
                                {item.end && (
                                    <span className="mt-1 text-[10px] font-medium text-[#7BA7AC]">
                                        {item.end}
                                    </span>
                                )}
                            </div>

                            {/* Dot + vertical line */}
                            <div className="flex flex-col items-center">
                                <div className="h-[11px] w-[11px] rounded-full border-[2px] border-[#00C5C7] bg-white" />
                                {!isLast && (
                                    <div className="mt-1 h-10 w-[2px] bg-[#D6EDEE]" />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* RIGHT: course/event cards */}
            <div className="ml-4 flex-1 flex flex-col gap-4">
                {data.map((item) => (
                    <div
                        key={item.id}
                        className="rounded-[22px] bg-[#F5FCFF] px-4 py-3 cursor-pointer"
                        onClick={() => {
                            if (onView && item.raw) onView(item.raw);
                        }}
                    >
                        <div className="text-[13px] font-extrabold text-[#017484]">
                            {item.title}
                        </div>
                        {item.professor && (
                            <div className="mt-1 text-[11px] text-[#7BA7AC]">
                                {item.professor}
                            </div>
                        )}
                        {item.pillar && (
                            <div className="text-[11px] text-[#7BA7AC]">
                                {item.pillar}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
