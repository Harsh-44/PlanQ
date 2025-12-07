import { supabase } from '../library/supabase'

const DEFAULT_COLOR = "#02646EB3";

/**
 * Create a new task in the database.
 *
 * Payload example:
 * {
 *   title: "Finish Math Homework",
 *   date: "2025-11-20",
 *   time: "18:00",
 *   category_id: "uuid-here",
 *   notes: "Chapter 3 + Tutorial Q5",
 *   subtasks: [{ title: "Review", done: false }]
 * }
 *
 * NOTE: Subtasks are stored in a separate table: `task_subtasks`
 *
 * @param {Object} payload - Task fields to insert.
 * @throws Will throw an error if Supabase insert fails.
 */
export async function createTask(payload) {

  const { subtasks = [], ...taskData } = payload

  // 1️⃣ Insert parent task
  const { data: createdTask, error: taskError } = await supabase
      .from("tasks")
      .insert(taskData)
      .select("*")
      .single()

  if (taskError) throw taskError

  // 2️⃣ Insert subtasks if any
  if (subtasks.length > 0) {
    const subtaskRows = subtasks.map(s => ({
      task_id: createdTask.id,
      title: s.title,
      done: s.done ?? false
    }))

    const { error: subError } = await supabase
        .from("task_subtasks")
        .insert(subtaskRows)

    if (subError) throw subError
  }

  return createdTask
}

/**
 * Fetch all tasks with category, subcategory & subtasks.
 *
 * Example return:
 * [
 *   {
 *     id: "...",
 *     title: "Chemistry Homework",
 *     subtasks: [
 *        { id:"...", title:"Review notes", done:false }
 *     ]
 *   }
 * ]
 *
 * @returns {Promise<Array>} Full enriched tasks list.
 * @throws Will throw an error if Supabase select fails.
 */
export async function getTasks() {
  const { data, error } = await supabase
      .from("tasks")
      .select(`
      id,
      title,
      date,
      time,
      notes,
      category_id,
      subcategory_id,
      location,
      reminder_value,
      reminder_unit,
      repeat_every,
      sort_order,
      categories(name, color_code),
      subcategories(name),
      task_subtasks(id, title, done)
    `)
      .order("sort_order", { ascending: true });

  if (error) throw error;

  return data.map(t => ({
    ...t,
    color: t.categories?.color_code || DEFAULT_COLOR,
    subtasks: t.task_subtasks ?? []
  }));
}


/**
 * Update a task by its ID.
 *
 * ⭐ UPDATED — NOW SYNC SUBTASKS LIKE TASKMODAL ⭐
 *
 * @param {string} id - Task UUID.
 * @param {Object} payload - Fields to update.
 */
export async function updateTask(id, payload) {
  const { subtasks, ...taskFields } = payload;

  // 1️⃣ Update core task fields
  const { error: updateErr } = await supabase
      .from("tasks")
      .update(taskFields)
      .eq("id", id);

  if (updateErr) throw updateErr;

  // If no subtasks in payload → do NOT modify subtasks
  if (!subtasks) return;

  // 2️⃣ Remove old subtasks
  const { error: delErr } = await supabase
      .from("task_subtasks")
      .delete()
      .eq("task_id", id);

  if (delErr) throw delErr;

  // 3️⃣ Insert new subtasks
  if (subtasks.length > 0) {
    const rows = subtasks.map(s => ({
      task_id: id,
      title: s.title,
      done: s.done ?? false
    }));

    const { error: insertErr } = await supabase
        .from("task_subtasks")
        .insert(rows);

    if (insertErr) throw insertErr;
  }
}

/**
 * Delete a task (subtasks are deleted automatically via foreign key cascade).
 *
 * @param {string} id - UUID.
 */
export async function deleteTask(id) {
  const { data, error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)
      .select();   // ← REQUIRED: return deleted rows so RLS issues appear

  if (error) throw error;

  return data;
}


/* ---------- 🔧 NEW SUBTASK HELPERS ---------- */

/**
 * Toggle a subtask checked/unchecked.
 *
 * (This is still here for backwards compatibility,
 *  but DetailsModal no longer uses it.)
 */
export async function toggleSubtask(id, done) {
  const { error } = await supabase
      .from("task_subtasks")
      .update({ done })
      .eq("id", id)

  if (error) throw error
}

/**
 * Delete a single subtask.
 *
 * (Still supported for older components)
 */
export async function deleteSubtask(id) {
  const { error } = await supabase
      .from("task_subtasks")
      .delete()
      .eq("id", id)

  if (error) throw error
}

/* -------------------------------------------------------
   ⭐⭐⭐ NEW: REORDER TASKS (PERSIST SORT ORDER IN SUPABASE) ⭐⭐⭐
   ------------------------------------------------------- */

/**
 * Persist the order of tasks after drag & drop.
 *
 * @param {Array<string>} orderedIds - Array of task IDs in new order.
 */
export async function reorderTasks(orderedIds) {
  for (let index = 0; index < orderedIds.length; index++) {
    const id = orderedIds[index];

    const { error } = await supabase
        .from("tasks")
        .update({ sort_order: index })
        .eq("id", id);

    if (error) throw error;
  }
}

