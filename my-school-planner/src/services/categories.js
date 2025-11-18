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


export async function createSubcategory(categoryId, name) {
  const { data, error } = await supabase
    .from("subcategories")
    .insert([{ category_id: categoryId, name }])
    .select()
    .single();

  if (error) throw error;
  return data;
}


export async function createSubcategory(categoryId, name) {
  const { data, error } = await supabase
    .from("subcategories")
    .insert([{ category_id: categoryId, name }])
    .select()
    .single();

  if (error) throw error;
  return data;
}


export async function getSubcategories(categoryId) {
  const { data, error } = await supabase
    .from("subcategories")
    .select("*")
    .eq("category_id", categoryId)
    .order("name");

  if (error) throw error;
  return data;
}


export async function updateSubcategory(id, payload) {
  const { data, error } = await supabase
    .from("subcategories")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}


export async function deleteSubcategory(id) {
  const { error } = await supabase
    .from("subcategories")
    .delete()
    .eq("id", id);

  if (error) throw error;
}


export async function getCategoriesWithSubcategories() {
  const { data, error } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      color_code,
      subcategories (
        id,
        name
      )
    `)
    .order("name");

  if (error) throw error;
  return data;
}
