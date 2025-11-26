// src/components/CategoryPage.jsx
import { useEffect, useState } from "react";
import {
    getCategoriesWithSubcategories,
    createCategory,
    createSubcategory
} from "../services/categories.js";

import ArrowIcon from "../assets/icons/Outlined/arrow_outline_secondary.svg";

const DEFAULT_PICKER_COLOR = "#02646E";

export default function CategoryPage({ onSelect, onClose, currentSelection }) {

    const [categories, setCategories] = useState([]);
    const [slideIn, setSlideIn] = useState(false);

    const [tempCategory, setTempCategory] = useState(currentSelection?.category || null);
    const [tempSubcategory, setTempSubcategory] = useState(currentSelection?.subcategory || null);
    const [expanded, setExpanded] = useState(currentSelection?.category?.id || null);

    const [newCatName, setNewCatName] = useState("");
    const [newCatColor, setNewCatColor] = useState(DEFAULT_PICKER_COLOR);
    const [newSubName, setNewSubName] = useState("");

    /* Load categories on mount + slide anim */
    useEffect(() => {
        async function load() {
            const data = await getCategoriesWithSubcategories();
            setCategories(data);
        }
        load();

        setTimeout(() => setSlideIn(true), 10);
    }, []);

    /* Close MiniDrawer AFTER slide animation */
    useEffect(() => {
        if (!slideIn) {
            const timer = setTimeout(() => {
                onClose?.();
            }, 180);
            return () => clearTimeout(timer);
        }
    }, [slideIn]);

    async function refresh() {
        const data = await getCategoriesWithSubcategories();
        setCategories(data);
    }

    function close() {
        setSlideIn(false);
    }

    function selectCategory(cat) {
        setExpanded(expanded === cat.id ? null : cat.id);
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

    async function addCategory() {
        if (!newCatName.trim()) return;
        await createCategory(newCatName.trim(), newCatColor + "B3");
        setNewCatName("");
        setNewCatColor(DEFAULT_PICKER_COLOR);
        await refresh();
    }

    async function addSub(catId) {
        if (!newSubName.trim()) return;
        await createSubcategory(catId, newSubName.trim());
        setNewSubName("");
        await refresh();
    }

    return (
        <div
            className={`w-full px-3 pb-4 transition-all duration-300
            ${slideIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[20px]"}`}
        >

            {/* HEADER */}
            <div className="flex items-center justify-between py-3 border-b border-[#E1F1F3]">
                <button onClick={close} className="p-1">
                    <img src={ArrowIcon} alt="back" className="w-5 h-5 opacity-70 rotate-180" />
                </button>

                <div className="text-center">
                    <div className="text-[12px] text-[#7BA7AC]">Category</div>
                    <div className="text-[14px] font-semibold text-[#017484]">
                        {tempCategory
                            ? tempSubcategory
                                ? `${tempCategory.name} · ${tempSubcategory.name}`
                                : tempCategory.name
                            : "Not set"}
                    </div>
                </div>

                <div className="w-6" />
            </div>

            {/* SCROLLABLE LIST */}
            <div className="pt-3 pb-3 overflow-y-auto max-h-[42vh] space-y-3">
                {categories.map(cat => {
                    const isSelected = tempCategory?.id === cat.id && !tempSubcategory;
                    const isOpen = expanded === cat.id;

                    return (
                        <div
                            key={cat.id}
                            className={`p-3 rounded-xl bg-[#F4FEFF] border transition-all duration-200
                            ${isSelected ? "border-[#00C5C7] shadow" : "border-transparent"}`}
                        >
                            <button
                                onClick={() => selectCategory(cat)}
                                className="flex justify-between w-full items-center"
                            >
                                <span className="text-[#017484] text-[14px]">{cat.name}</span>
                                <span
                                    style={{ background: cat.color_code }}
                                    className="h-[16px] w-[16px] rounded-full"
                                />
                            </button>

                            {isOpen && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {cat.subcategories.map(sub => {
                                        const active = tempSubcategory?.id === sub.id;
                                        return (
                                            <button
                                                key={sub.id}
                                                onClick={() => selectSub(cat, sub)}
                                                className={`px-3 py-[4px] rounded-full text-[11px] ${
                                                    active
                                                        ? "bg-[#00C5C7] text-white"
                                                        : "bg-[#E9FBFD] text-[#017484]"
                                                }`}
                                            >
                                                {sub.name}
                                            </button>
                                        );
                                    })}

                                    {/* Add subcategory */}
                                    <div className="flex w-full gap-2 mt-2">
                                        <input
                                            placeholder="Add subcategory..."
                                            value={newSubName}
                                            onChange={e => setNewSubName(e.target.value)}
                                            className="flex-1 border-b border-[#02646E4D] text-[#02646E] text-[12px] outline-none"
                                        />
                                        <button
                                            onClick={() => addSub(cat.id)}
                                            className="text-[#00C5C7] font-semibold"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* CREATE CATEGORY */}
            <div className="pt-3 border-t border-[#E1F1F3]">
                <h3 className="text-[12px] text-[#4E7E84] mb-1">Create new category</h3>
                <div className="flex gap-2 items-center">
                    <input
                        type="color"
                        value={newCatColor}
                        onChange={e => setNewCatColor(e.target.value)}
                        className="h-7 w-7 rounded-md"
                    />
                    <input
                        placeholder="Category name"
                        value={newCatName}
                        onChange={e => setNewCatName(e.target.value)}
                        className="flex-1 border-b border-[#02646E4D] text-[#02646E] text-[13px] outline-none"
                    />
                    <button
                        onClick={addCategory}
                        className="bg-[#00C5C7] text-xs px-3 py-[6px] rounded-full text-white"
                    >
                        Add
                    </button>
                </div>
            </div>

            {/* CONFIRM BUTTON */}
            <div className="pt-4">
                <button
                    onClick={confirmSelection}
                    disabled={!tempCategory}
                    className={`w-full py-3 rounded-[14px] text-[14px] font-semibold 
                    ${tempCategory ? "bg-[#00C5C7] text-white" : "bg-[#00C5C7]/40 text-white"}`}
                >
                    Confirm
                </button>
            </div>
        </div>
    );
}
