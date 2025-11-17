// ---- Safe UUID generator ----
function uuid() {
    if (crypto?.randomUUID) return crypto.randomUUID();
    return "xxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxx".replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
    });
}

// ---- TEMP DATA ----
let categories = [
    {
        id: uuid(),
        name: "Academic",
        color_code: "#57B7FF",
        subcategories: [
            { id: uuid(), name: "Math" },
            { id: uuid(), name: "Physics" }
        ]
    },
    {
        id: uuid(),
        name: "Personal",
        color_code: "#FF7EB0",
        subcategories: [
            { id: uuid(), name: "Gym" },
            { id: uuid(), name: "Reading" }
        ]
    }
];

// ---- CRUD ----

export function getAll() {
    return JSON.parse(JSON.stringify(categories));
}

export function createCategory(name, color) {
    categories.push({
        id: uuid(),
        name,
        color_code: color,
        subcategories: []
    });
}

export function createSubcategory(categoryId, name) {
    const cat = categories.find(c => c.id === categoryId);
    if (!cat) return;
    cat.subcategories.push({ id: uuid(), name });
}
