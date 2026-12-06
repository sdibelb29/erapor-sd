
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function TestKoneksiPage() {
  const [status, setStatus] = useState("Sedang menguji koneksi...");

  useEffect(() => {
    async function tesKoneksi() {
      const { error } = await supabase
        .from("classes")
        .select("id")
        .limit(1);

      if (error) {
        setStatus("Koneksi atau akses database bermasalah: " + error.message);
      } else {
        setStatus("Berhasil! Aplikasi dapat mengakses database Supabase.");
      }
    }

    tesKoneksi();
  }, []);

  return (
    <main style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>Tes Koneksi E-Rapor</h1>
      <p>{status}</p>
    </main>
  );
}
