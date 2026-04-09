"use server";

import { auth } from "@clerk/nextjs/server";
import { createSupabaseServer } from "@/lib/supabase";

export async function saveFavorite(book: {
  title: string;
  author: string;
  cover_url: string | null;
  ol_key: string;
}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Not authenticated");

  const supabase = createSupabaseServer();
  const { error } = await supabase.from("favorites").insert({
    user_id: userId,
    title: book.title,
    author: book.author,
    cover_url: book.cover_url,
    ol_key: book.ol_key,
  });

  if (error) throw new Error(error.message);
  return { success: true };
}

export async function removeFavorite(ol_key: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Not authenticated");

  const supabase = createSupabaseServer();
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("ol_key", ol_key);

  if (error) throw new Error(error.message);
  return { success: true };
}

export async function getFavorites() {
  const supabase = createSupabaseServer();
  const { data, error } = await supabase
    .from("favorites")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function getMyFavorites() {
  const { userId } = await auth();
  if (!userId) throw new Error("Not authenticated");

  const supabase = createSupabaseServer();
  const { data, error } = await supabase
    .from("favorites")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function getMyFavoriteKeys() {
  const { userId } = await auth();
  if (!userId) return [];

  const supabase = createSupabaseServer();
  const { data, error } = await supabase
    .from("favorites")
    .select("ol_key")
    .eq("user_id", userId);

  if (error) return [];
  return data.map((row: { ol_key: string }) => row.ol_key);
}
