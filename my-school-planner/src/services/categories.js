export async function createCategory(name, color) {
  const { data, error } = await supabase
    .from("categories")
    .insert({ name, color_code: color })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name")

  if (error) throw error
  return data
}


export async function updateCategory(id, payload) {
  const { error } = await supabase
    .from("categories")
    .update(payload)
    .eq("id", id)

  if (error) throw error
}


export async function deleteCategory(id) {
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)

  if (error) throw error
}
