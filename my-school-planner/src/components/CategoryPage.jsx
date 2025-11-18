// src/components/CategoryPage.jsx
import { useEffect, useState } from "react";
import {
    getCategoriesWithSubcategories,
    createCategory,
    createSubcategory
} from "../services/categories.js";

export default function CategoryPage({ onSelect, onClose, currentSelection }) {

    const [categories, setCategories] = useState([]);
    const [slideIn, setSlideIn] = useState(false);

    const [tempCategory, setTempCategory] = useState(currentSelection?.category || null);
    const [tempSubcategory, setTempSubcategory] = useState(currentSelection?.subcategory || null);

    const [expanded, setExpanded] = useState(currentSelection?.category?.id || null);

    const [newCatName, setNewCatName] = useState("");
    const [newCatColor, setNewCatColor] = useState("#57B7FF");
    const [newSubName, setNewSubName] = useState("");

    // ---------------------------
    // Load categories (fix async)
    // ---------------------------
    useEffect(() => {
        async function load() {
            const data = await getCategoriesWithSubcategories();
            setCategories(data);
        }
        load();
        setTimeout(() => setSlideIn(true), 15);
    }, []);

    // ---------------------------
    // Refresh categories (fix async)
    // ---------------------------
    async function refresh() {
        const data = await getCategoriesWithSubcategories();
        setCategories(data);
    }

    function close() {
        setSlideIn(false);
        setTimeout(onClose, 260);
    }

    function selectCategory(cat) {
        if (cat.subcategories.length > 0) {
            setExpanded(prev => (prev === cat.id ? null : cat.id));
        }
        setTempCategory(cat);
        setTempSubcategory(null);
    }

    function selectSub(cat, sub) {
        setTempCategory(cat);
        setTempSubcategory(sub);
    }

    function confirmSelection() {
        onSelect({ category: tempCategory, subcategory: tempSubcategory });
        close();
    }

    // ---------------------------
    // Add Category (fix async)
    // ---------------------------
    async function addCategory() {
        if (!newCatName.trim()) return;

        await createCategory(newCatName.trim(), newCatColor);

        setNewCatName("");
        await refresh();
    }

    // ---------------------------
    // Add Subcategory (fix async)
    // ---------------------------
    async function addSub(catId) {
        if (!newSubName.trim()) return;

        await createSubcategory(catId, newSubName.trim());

        setNewSubName("");
        await refresh();
    }

    return (
        <div
            className={`fixed inset-0 z-[99999] bg-white transition-transform duration-300
                ${slideIn ? "translate-x-0" : "translate-x-full"}`}
        >
            {/* HEADER */}
            <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-[#E1F1F3]">
                <button className="text-[13px] text-[#017484]" onClick={close}>←</button>

                <div className="text-center">
                    <div className="text-[13px] text-[#7BA7AC]">Category</div>
                    <div className="text-[14px] font-semibold text-[#017484]">
                        {tempCategory
                            ? tempSubcategory
                                ? `${tempCategory.name} · ${tempSubcategory.name}`
                                : tempCategory.name
                            : "Not set"}
                    </div>
                </div>

                <div className="w-10" />
            </div>

            {/* CONTENT */}
            <div
                className={`px-5 pt-4 pb-6 space-y-4 transition-all duration-200
                ${slideIn ? "overflow-y-auto" : "overflow-hidden"}`}
                style={{ maxHeight: "calc(100vh - 140px)" }}
            >
                {categories.map(cat => {
                    const catActive = tempCategory?.id === cat.id && !tempSubcategory;
                    const isExpanded = expanded === cat.id;

                    return (
                        <div
                            key={cat.id}
                            className={`p-4 rounded-[14px] bg-[#F4FEFF] border transition-all duration-300
                            ${catActive ? "border-[#00C5C7] shadow" : "border-transparent"}`}
                        >
                            {/* CATEGORY ROW */}
                            <button
                                onClick={() => selectCategory(cat)}
                                className="flex justify-between w-full items-center"
                            >
                                <span className="text-[#017484] font-medium">{cat.name}</span>
                                <span
                                    style={{ background: cat.color_code }}
                                    className="h-[18px] w-[18px] rounded-full shadow"
                                />
                            </button>

                            {/* SUBCATEGORIES */}
                            <div
                                className={`overflow-hidden transition-all duration-300 ease-out
                                ${isExpanded ? "max-h-[300px] mt-3 opacity-100" : "max-h-0 opacity-0"}`}
                            >
                                <div className="flex flex-wrap gap-2">
                                    {cat.subcategories.map(sub => {
                                        const isActive = tempSubcategory?.id === sub.id;

                                        return (
                                            <button
                                                key={sub.id}
                                                onClick={() => selectSub(cat, sub)}
                                                className={`px-3 py-[4px] rounded-full text-[11px] transition-all duration-200 
                                                    ${
                                                        isActive
                                                            ? "bg-[#00C5C7] text-white shadow-[0_2px_6px_rgba(0,197,199,0.25)]"
                                                            : "bg-[#E9FBFD] text-[#017484]"
                                                    }`}
                                            >
                                                {sub.name}
                                            </button>
                                        );
                                    })}

                                    {/* Add Subcategory */}
                                    <div className="flex w-full gap-2 mt-2">
                                        <input
                                            placeholder="Add subcategory..."
                                            value={newSubName}
                                            onChange={e => setNewSubName(e.target.value)}
                                            className="flex-1 border-b text-[12px] outline-none text-[#017484]"
                                        />
                                        <button
                                            onClick={() => addSub(cat.id)}
                                            className="text-[#00C5C7] font-semibold"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {/* CREATE CATEGORY */}
                <div className="pt-4">
                    <h3 className="text-[13px] text-[#4E7E84] mb-1">Create new category</h3>
                    <div className="flex gap-3">
                        <input
                            type="color"
                            value={newCatColor}
                            onChange={e => setNewCatColor(e.target.value)}
                            className="h-7 w-8 rounded-md"
                        />
                        <input
                            placeholder="Category name"
                            value={newCatName}
                            onChange={e => setNewCatName(e.target.value)}
                            className="flex-1 border-b text-[13px] outline-none text-[#017484]"
                        />
                        <button
                            onClick={addCategory}
                            className="bg-[#00C5C7] text-xs px-3 py-2 rounded-full text-white"
                        >
                            Add
                        </button>
                    </div>
                </div>
            </div>

            {/* CONFIRM BUTTON */}
            <div className="p-5 bg-white">
                <button
                    onClick={confirmSelection}
                    disabled={!tempCategory}
                    className={`w-full py-3 rounded-[16px] text-[14px] font-semibold transition-all
                    ${
                        tempCategory
                            ? "bg-[#00C5C7] text-white shadow"
                            : "bg-[#BFDADD] text-[#6C8C90]"
                    }`}
                >
                    Confirm
                </button>
            </div>
        </div>
    );
}
