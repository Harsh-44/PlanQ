const DEFAULT_COLOR = "#02646EB3";

export function groupDayItems(tasks = [], events = []) {

    const items = [
        ...tasks.map(t => ({
            ...t,
            color: t.color || DEFAULT_COLOR,
            type: "task"
        })),
        ...events.map(e => ({
            ...e,
            color: e.color || DEFAULT_COLOR,
            type: "event"
        }))
    ];

    items.sort((a, b) => (a.time || "").localeCompare(b.time || ""));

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
