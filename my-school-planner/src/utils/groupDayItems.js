export function groupDayItems(tasks = [], events = []) {

    // Combine tasks + events into unified structure
    const items = [
        ...tasks.map(t => ({
            id: t.id,
            title: t.title,
            time: t.time,
            date: t.date,
            category: t.category || null,
            color: t.color || "#00B3C7",
            type: "task",
            subcategory: t.subcategory || null
        })),
        ...events.map(e => ({
            id: e.id,
            title: e.title,
            time: e.time,
            date: e.date,
            category: e.category || null,
            color: e.color || "#F55D5D",
            type: "event",
            subcategory: e.subcategory || null
        }))
    ];

    // Sort by time ascending
    items.sort((a, b) => (a.time || "").localeCompare(b.time || ""));

    // Group into category map
    const map = new Map();
    items.forEach(item => {
        const key = item.category || "Uncategorized";
        if (!map.has(key)) map.set(key, { color: item.color, items: [] });
        map.get(key).items.push(item);
    });

    const categorySections = [];
    const leftover = [];

    map.forEach((group, category) => {
        if (category !== "Uncategorized" && group.items.length >= 3) {
            categorySections.push({
                category,
                color: group.color,
                items: group.items
            });
        } else {
            leftover.push(...group.items);
        }
    });

    return { categorySections, leftover };
}
