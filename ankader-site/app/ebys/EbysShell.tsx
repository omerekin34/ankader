"use client";

import { useEffect } from "react";

// index.php'deki üst kısım: CDN kütüphaneleri + ebys-app.js sırayla yüklenir.
// Klasik script olarak çalıştığı için tüm fonksiyonlar global olur ve HTML
// içindeki onclick öznitelikleri çalışır.
const KUTUPHANELER = [
  "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js",
  "/ebys-app.js",
];

export default function EbysShell() {
  useEffect(() => {
    let iptal = false;
    let i = 0;
    const yukle = () => {
      if (iptal || i >= KUTUPHANELER.length) return;
      const s = document.createElement("script");
      s.src = KUTUPHANELER[i++];
      s.onload = yukle;
      s.onerror = yukle; // kütüphane yüklenemezse uygulama yine açılır
      document.body.appendChild(s);
    };
    yukle();
    return () => {
      iptal = true;
    };
  }, []);

  return (
    <div id="ebys-root">
      <div id="yukle">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="ANKADER" />
        <div className="cubuk">
          <i />
        </div>
        <div>Yükleniyor…</div>
      </div>
      <div id="u" />
      <div className="govde">
        <nav id="n" />
        <main id="m" />
      </div>
    </div>
  );
}
