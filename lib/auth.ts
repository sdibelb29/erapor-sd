
import { supabase } from "./supabase";

export async function login(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return null;
  }

  return data.user;
}
export async function createTeacherAccount(data: {
  username: string;
  password: string;
  full_name: string;
  role: "guru_kelas" | "guru_mapel";
  class_id?: string | null;
}) {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("Silakan login sebagai Admin.");
  }

  const { data: result, error } =
    await supabase.functions.invoke("hello-world", {
      body: data,
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

  if (error) {
    throw new Error(error.message);
  }

  if (result?.error) {
    throw new Error(result.error);
  }

  return result;
}