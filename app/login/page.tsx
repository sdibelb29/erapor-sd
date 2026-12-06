
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setPesan("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setPesan("Login gagal: " + error.message);
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, role, class_id")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      setPesan("Profil pengguna tidak ditemukan. Hubungi Admin Sekolah.");
      setLoading(false);
      return;
    }

    if (!["admin", "guru_kelas", "guru_mapel"].includes(profile.role)) {
      await supabase.auth.signOut();
      setPesan("Peran akun tidak dikenali. Hubungi Admin.");
      setLoading(false);
      return;
    }

    router.replace("/");
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      background: "#f1f5f9",
      padding: 20
    }}>
      <form onSubmit={handleLogin} style={{
        background: "white",
        padding: 32,
        borderRadius: 16,
        width: "100%",
        maxWidth: 400,
        boxShadow: "0 4px 20px #0001"
      }}>
        <h1 style={{ textAlign: "center", color: "#166534" }}>
          E-Rapor Sekolah
        </h1>

        <p style={{ textAlign: "center", color: "#64748b" }}>
          Silakan masuk ke akun Anda
        </p>

        <label>Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", padding: 12, margin: "8px 0 18px" }}
        />

        <label>Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", padding: 12, margin: "8px 0 18px" }}
        />

        {pesan && (
          <p style={{ color: "red" }}>{pesan}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 13,
            background: "#15803d",
            color: "white",
            border: 0,
            borderRadius: 8,
            cursor: "pointer"
          }}
        >
          {loading ? "Memeriksa..." : "MASUK"}
        </button>
      </form>
    </main>
  );
}
