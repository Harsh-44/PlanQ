// src/data/deliverables.js
import {
    getOrCreateCategory,
    getOrCreateSubcategory
} from "../services/categories.js";

export const ALL_DELIVERABLES = [
    // ====================== UI ======================
    {
        module: "50.006 UI",
        title: "Google Account Submission",
        date: "2025-09-21",
        time: "23:59",
        type: "Group",
        weight: "",
        category: "UI",
        subcategory: "assignment"
    },
    {
        module: "50.006 UI",
        title: "1D Project Proposal",
        date: "2025-09-21",
        time: "23:59",
        type: "Group",
        weight: "",
        category: "UI",
        subcategory: "assignment"
    },
    {
        module: "50.006 UI",
        title: "Iteration 1: Low-Fidelity Prototype",
        date: "2025-10-16",
        time: "11:30",
        type: "Group",
        weight: "15%",
        category: "UI",
        subcategory: "project"
    },
    {
        module: "50.006 UI",
        title: "Mini Project",
        date: "2025-11-02",
        time: "23:59",
        type: "Individual",
        weight: "10%",
        category: "UI",
        subcategory: "project"
    },
    {
        module: "50.006 UI",
        title: "Iteration 2: High-Fidelity Prototype",
        date: "2025-11-20",
        time: "11:30",
        weight: "20%",
        type: "Group",
        category: "UI",
        subcategory: "project"
    },
    {
        module: "50.006 UI",
        title: "Iteration 3: Final Demo",
        date: "2025-12-11",
        time: "11:30",
        type: "Group",
        weight: "15%",
        category: "UI",
        subcategory: "presentation"
    },
    {
        module: "50.006 UI",
        title: "Final Exam",
        date: "2025-12-17",
        time: "11:30",
        type: "Individual",
        weight: "30%",
        category: "UI",
        subcategory: "exam"
    },

    // ====================== NLP ======================
    {
        module: "50.040 NLP",
        title: "Assignment 1",
        date: "2025-09-29",
        time: "23:59",
        type: "Individual",
        weight: "10%",
        category: "NLP",
        subcategory: "assignment"
    },
    {
        module: "50.040 NLP",
        title: "Quiz 1",
        date: "2025-10-06",
        time: "10:00",
        type: "Individual",
        weight: "15%",
        category: "NLP",
        subcategory: "quiz"
    },
    {
        module: "50.040 NLP",
        title: "Assignment 2",
        date: "2025-10-20",
        time: "23:59",
        type: "Individual",
        weight: "10%",
        category: "NLP",
        subcategory: "assignment"
    },
    {
        module: "50.040 NLP",
        title: "Project Proposal Presentation",
        date: "2025-11-10",
        time: "09:00",
        type: "Group",
        category: "NLP",
        subcategory: "presentation"
    },
    {
        module: "50.040 NLP",
        title: "Quiz 2",
        date: "2025-11-17",
        time: "10:00",
        type: "Individual",
        weight: "15%",
        category: "NLP",
        subcategory: "quiz"
    },
    {
        module: "50.040 NLP",
        title: "Assignment 3",
        date: "2025-11-24",
        time: "23:59",
        type: "Individual",
        weight: "10%",
        category: "NLP",
        subcategory: "assignment"
    },
    {
        module: "50.040 NLP",
        title: "Final Project Deliverable & Presentation",
        date: "2025-12-08",
        time: "09:00",
        type: "Group",
        weight: "30%",
        category: "NLP",
        subcategory: "presentation"
    }
];

/* ===========================================================
   Convert deliverable → Supabase Event Payload
   Handles auto-create categories & subcategories
=========================================================== */

export async function deliverableToEvent(d) {
    const category = await getOrCreateCategory(d.category);
    const subcategory = await getOrCreateSubcategory(category.id, d.subcategory);

    return {
        title: `${d.module}: ${d.title}`,
        is_all_day: false,
        start_date: d.date,
        end_date: d.date,
        start_time: d.time,
        end_time: d.time,

        category_id: category.id,
        subcategory_id: subcategory.id,

        notes: [
            d.type ? d.type : "",
            d.weight ? `Weight: ${d.weight}` : ""
        ].filter(Boolean).join(" • "),

        // so we can delete them later
        is_generated: true,
    };
}

