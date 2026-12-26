"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// index.php'deki ilk giriş kartının karşılığı: oturum yoksa gösterilir.
// İlk kurulum (kullanıcı tablosu boş) durumunda ilk ad+şifre başkan hesabı olur;
// normalde BAŞKAN / 1234 ile girilir.
export default function EbysLogin({ ilk = false }: { ilk?: boolean }) {
  const router = useRouter();
  const [ad, setAd] = useState("");
  const [sifre, setSifre] = useState("");
  const [hata, setHata] = useState("");
  const [bekliyor, setBekliyor] = useState(false);

  async function dene() {
    if (bekliyor) return;
    setBekliyor(true);
    setHata("");
    try {
      const d = new FormData();
      d.append("is", "giris");
      d.append("v", JSON.stringify({ a: ad.trim(), s: sifre }));
      const r = await (await fetch("/api/ebys", { method: "POST", body: d })).json();
      if (r.hata) {
        setHata(r.hata);
        setBekliyor(false);
        return;
      }
      router.refresh();
    } catch {
      setHata("Sunucuya ulaşılamadı.");
      setBekliyor(false);
    }
  }

  return (
    <div className="ebys-giris grid min-h-screen place-items-center bg-[#0f172a] p-4">
      <div className="kart giris w-full max-w-md !p-8 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="ANKADER" className="amblem mx-auto" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="ANKADER" className="mx-auto h-14 object-contain" />
        <h3 className="mt-2 !mb-1 text-xl font-bold text-[#f8fafc]">
          PENDİK İTO ŞEHİT AHMET ASLANHAN İMAM HATİP LİSESİ MEZUNLARI VE MENSUPLARI
          DERNEĞİ
        </h3>
        <p className="text-sm text-[#94a3b8]">Elektronik Belge Yönetim Sistemi</p>
        <label className="mt-4 text-left text-sm font-semibold text-[#cbd5e1]">
          Kullanıcı adı
          <input
            value={ad}
            onChange={(e) => setAd(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && dene()}
            autoComplete="username"
          />
        </label>
        <label className="text-left text-sm font-semibold text-[#cbd5e1]">
          Şifre
          <input
            type="password"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && dene()}
            autoComplete="current-password"
          />
        </label>
        <p role="alert" className="min-h-5 text-sm text-[#f87171]">
          {hata}
        </p>
        <button
          onClick={dene}
          disabled={bekliyor}
          className="w-full rounded-lg bg-[#6366f1] px-4 py-2.5 font-semibold text-white hover:bg-[#4f46e5] disabled:opacity-60"
        >
          {bekliyor ? "Giriş yapılıyor…" : "Giriş yap"}
        </button>
        {ilk && (
          <p>
            <small className="text-[#94a3b8]">
              İlk kurulum: yazdığınız ad ve şifre (en az 8 karakter) başkan hesabı
              olur.
            </small>
          </p>
        )}
      </div>
    </div>
  );
}
