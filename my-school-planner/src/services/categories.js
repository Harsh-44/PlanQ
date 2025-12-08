// src/services/categories.js
import { supabase } from "../library/supabase.js";

/* ============================================
   CATEGORY CRUD
============================================ */

export async function createCategory(name, color) {
  const { data, error } = await supabase
      .from("categories")
      .insert({ name, color_code: color })
      .select()
      .single();

  if (error) throw error;
  return data;
}

export async function getCategories() {
  const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name");

  if (error) throw error;
  return data;
}

export async function updateCategory(id, payload) {
  const { error } = await supabase
      .from("categories")
      .update(payload)
      .eq("id", id);

  if (error) throw error;
}

export async function deleteCategory(id) {
  const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", id);

  if (error) throw error;
}

/* ============================================
   SUBCATEGORY CRUD
============================================ */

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

/* ============================================
   FETCH CATEGORIES WITH SUBCATEGORIES
============================================ */

export async function getCategoriesWithSubcategories() {
  const { data, error } = await supabase
      .from("categories")
      .select(`
      id,
      name,
      color_code,
      subcategories ( id, name )
    `)
      .order("name");

  if (error) throw error;
  return data;
}

/* ============================================
   AUTO-CREATE UTILITIES (IMPORTANT)
============================================ */

export async function getOrCreateCategory(name, color = "#02646E") {
  const categories = await getCategories();
  const existing = categories.find(c => c.name === name);

  if (existing) return existing;         // full row {id,name,color}
  const created = await createCategory(name, color);
  return created;
}

export async function getOrCreateSubcategory(categoryId, name) {
  const subs = await getSubcategories(categoryId);
  const existing = subs.find(s => s.name === name);

  if (existing) return existing;         // full row
  const created = await createSubcategory(categoryId, name);
  return created;
}
