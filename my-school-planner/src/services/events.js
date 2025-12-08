import { supabase } from '../library/supabase'

const DEFAULT_COLOR = "#02646EB3";

/**
 * Create a new event in the database.
 *
 * Payload example:
 * {
 *   title: "Physics Lecture",
 *   is_all_day: false,
 *   start_date: "2025-11-20",
 *   end_date: "2025-11-20",
 *   start_time: "10:00",
 *   end_time: "12:00",
 *   category_id: "uuid-here",
 *   notes: "Lecture 4: Optics"
 * }
 *
 * Usage example:
 * await createEvent({
 *   title: "Math Exam",
 *   is_all_day: false,
 *   start_date: "2025-12-01",
 *   start_time: "09:00",
 *   end_time: "11:00",
 *   category_id: selectedCategoryId,
 *   notes: "Bring calculator"
 * });
 *
 * NOTE: We NO LONGER store `color_code` inside the events table.
 * Color now comes from the `categories` relation.
 *
 * @param {Object} payload - Event data.
 * @throws Will throw an error if Supabase insert fails.
 */
export async function createEvent(payload) {

  const { error } = await supabase
      .from("events")
      .insert(payload)

  if (error) throw error
}

/**
 * Fetch all events with their linked categories.
 *
 * Returns an example:
 * [
 *   {
 *     id: "...",
 *     title: "Physics Lab",
 *     start_date: "2025-11-18",
 *     start_time: "14:00",
 *     category_id: "...",
 *     categories: {
 *       name: "Science",
 *       color_code: "#34C759"
 *     },
 *     subcategories: {
 *       name: "Lab"
 *     }
 *   }
 * ]
 *
 * Usage example:
 * const events = await getEvents();
 * console.log(events);
 *
 * @returns {Promise<Array>} List of events with category data.
 * @throws Will throw an error if Supabase select fails.
 */
export async function getEvents() {
  const { data, error } = await supabase
      .from("events")
      .select(`
      *,
      categories(name, color_code),
      subcategories(name)
    `)
      .order("start_date")
      .order("start_time")

  if (error) throw error

  return data.map(e => ({
    ...e,
    color: e.categories?.color_code || DEFAULT_COLOR
  }))
}

/**
 * Update an event with new values.
 *
 * @param {string} id - UUID of the event.
 * @param {Object} payload - Fields to update.
 * @throws Will throw an error if Supabase update fails.
 */
export async function updateEvent(id, payload) {
  const { error } = await supabase
      .from("events")
      .update(payload)
      .eq("id", id)

  if (error) throw error
}

/**
 * Delete an event from the database.
 *
 * @param {string} id - UUID of the event to delete.
 * @throws Will throw an error if Supabase delete fails.
 */
export async function deleteEvent(id) {
  const { data, error } = await supabase
      .from("events")
      .delete()
      .eq("id", id)
      .select();   // ← REQUIRED

  if (error) throw error;

  return data;
}

export async function deleteGeneratedDeliverables() {
  const { error } = await supabase
      .from("events")
      .delete()
      .eq("is_generated", true);

  if (error) throw error;
}

