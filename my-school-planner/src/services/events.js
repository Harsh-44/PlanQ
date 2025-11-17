import { supabase } from '../library/supabase'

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
 *   end_date: "2025-12-01",
 *   start_time: "09:00",
 *   end_time: "11:00",
 *   category_id: selectedCategoryId,
 *   notes: "Bring calculator"
 * });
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
    .select("*, categories(name, color_code)")
    .order("start_date")
    .order("start_time")

  if (error) throw error
  return data
}

/**
 * Update an event with new values.
 *
 * Usage example:
 * await updateEvent("event-uuid", {
 *   title: "Updated Title",
 *   start_time: "13:00",
 *   end_time: "15:00"
 * });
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
 * Usage example:
 * await deleteEvent("event-uuid");
 *
 * @param {string} id - UUID of the event to delete.
 * @throws Will throw an error if Supabase delete fails.
 */
export async function deleteEvent(id) {
  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", id)

  if (error) throw error
}
