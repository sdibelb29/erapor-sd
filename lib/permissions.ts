
import { supabase } from "./supabase";

export type UserRole = "admin" | "guru_kelas" | "guru_mapel";

export async function getUserProfile() {
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, fullname, role, class_id")
    .eq("id", authData.user.id)
    .single();

  if (error) {
    console.error("Gagal mengambil profil:", error.message);
    return null;
  }

  return data;
}

export async function hasRole(allowedRoles: UserRole[]) {
  const profile = await getUserProfile();

  if (!profile) return false;

  return allowedRoles.includes(profile.role as UserRole);
}

export async function isAdmin() {
  return hasRole(["admin"]);
}
