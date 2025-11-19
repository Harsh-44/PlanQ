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
 *   notes: "Chapter 3 + Tutorial Q5"
 * }
 *
 * Usage example:
 * await createTask({
 *   title: "Submit CS Assignment",
 *   date: "2025-11-22",
 *   time: "23:59",
 *   category_id: selectedCategoryId,
 *   notes: "Remember to push to GitHub"
 * });
 *
 * NOTE: We NO LONGER store `color_code` inside the tasks table.
 * Color is retrieved from the *categories* table.
 *
 * @param {Object} payload - Task fields to insert.
 * @throws Will throw an error if Supabase insert fails.
 */
export async function createTask(payload) {

  const { error } = await supabase
      .from("tasks")
      .insert(payload)

  if (error) throw error
}

/**
 * Fetch all tasks with their joined category information.
 *
 * Returns an example:
 * [
 *   {
 *     id: "...",
 *     title: "Chemistry Homework",
 *     date: "2025-11-18",
 *     time: "20:00",
 *     category_id: "...",
 *     categories: {
 *       name: "Science",
 *       color_code: "#34C759"
 *     },
 *     subcategories: {
 *       name: "Lecture"
 *     }
 *   }
 * ]
 *
 * Usage example:
 * const tasks = await getTasks();
 * console.log(tasks);
 *
 * @returns {Promise<Array>} List of tasks with their category metadata.
 * @throws Will throw an error if Supabase select fails.
 */
export async function getTasks() {
  const { data, error } = await supabase
      .from("tasks")
      .select(`
      *,
      categories(name, color_code),
      subcategories(name)
    `)
      .order("date")
      .order("time")

  if (error) throw error

  return data.map(t => ({
    ...t,
    color: t.categories?.color_code || DEFAULT_COLOR
  }))
}

/**
 * Update a task by its ID.
 *
 * Usage example:
 * await updateTask("task-uuid", {
 *   title: "Updated Task Title",
 *   time: "19:00"
 * });
 *
 * @param {string} id - UUID of the task.
 * @param {Object} payload - Fields to update.
 * @throws Will throw an error if Supabase update fails.
 */
export async function updateTask(id, payload) {
  const { error } = await supabase
      .from("tasks")
      .update(payload)
      .eq("id", id)

  if (error) throw error
}

/**
 * Delete a task from the database.
 *
 * Usage example:
 * await deleteTask("task-uuid");
 *
 * @param {string} id - UUID of the task to delete.
 * @throws Will throw an error if Supabase delete fails.
 */
export async function deleteTask(id) {
  const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)

  if (error) throw error
}
