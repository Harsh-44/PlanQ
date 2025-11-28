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
      *,
      categories(name, color_code),
      subcategories(name),
      task_subtasks(id, title, done)
    `)
      .order("date")
      .order("time")

  if (error) throw error

  return data.map(t => ({
    ...t,
    color: t.categories?.color_code || DEFAULT_COLOR,
    subtasks: t.task_subtasks ?? []
  }))
}

/**
 * Update a task by its ID.
 *
 * @param {string} id - Task UUID.
 * @param {Object} payload - Fields to update.
 */
export async function updateTask(id, payload) {
  const { error } = await supabase
      .from("tasks")
      .update(payload)
      .eq("id", id)

  if (error) throw error
}

/**
 * Delete a task (subtasks are deleted automatically via foreign key cascade).
 *
 * @param {string} id - UUID.
 */
export async function deleteTask(id) {
  const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)

  if (error) throw error
}

/* ---------- 🔧 NEW SUBTASK HELPERS ---------- */

/**
 * Toggle a subtask checked/unchecked.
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
 */
export async function deleteSubtask(id) {
  const { error } = await supabase
      .from("task_subtasks")
      .delete()
      .eq("id", id)

  if (error) throw error
}
