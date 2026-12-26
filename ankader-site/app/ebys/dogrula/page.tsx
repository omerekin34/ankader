import { ebysDogryBul } from "@/lib/ebys";

export const dynamic = "force-dynamic";

export const metadata = { title: "Evrak Doğrulama — ANKADER EBYS" };

// PHP'deki ?dogrula=kod sayfasının karşılığı: QR kodun işaret ettiği adres.
export default async function DogrulaPage({
  searchParams,
}: {
  searchParams: Promise<{ kod?: string }>;
}) {
  const { kod } = await searchParams;
  const x = kod ? await ebysDogryBul(String(kod)) : null;
  const gecerli = !!x && x.dk === kod && x.d === "onayli" && !x.silindi;

  return (
    <div className="grid min-h-screen place-items-center bg-[#eef0f6] p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#d9dbe6] bg-white p-8 text-center shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="ANKADER" className="mx-auto h-16 object-contain" />
        <h1 className="mt-4 text-xl font-extrabold text-[#4f4a9e]">
          PENDİK İTO ŞEHİT AHMET ASLANHAN İMAM HATİP LİSESİ MEZUNLARI VE MENSUPLARI
          DERNEĞİ
        </h1>
        <p className="mt-1 text-sm text-[#6b6f80]">
          Elektronik Belge Yönetim Sistemi — Evrak Doğrulama
        </p>
        <div
          className={`mt-6 rounded-xl border-2 p-5 ${
            gecerli
              ? "border-[#4a7c4f] bg-[#e3f2e6]"
              : "border-[#b3261e] bg-[#fdecea]"
          }`}
        >
          {gecerli ? (
            <>
              <div className="text-3xl font-black text-[#4a7c4f]">✓ GEÇERLİ</div>
              <p className="mt-2 text-sm text-[#22242c]">
                Bu evrak ANKADER EBYS üzerinde kayıtlı ve imzalanmıştır.
              </p>
              <dl className="mt-4 grid gap-1 text-left text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6b6f80]">Sayı</dt>
                  <dd className="font-semibold">{String(x!.no ?? "—")}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6b6f80]">Konu</dt>
                  <dd className="font-semibold">{String(x!.k ?? "—")}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6b6f80]">Muhatap</dt>
                  <dd className="font-semibold">{String(x!.y ?? "—")}</dd>
                </div>
                {x!.tarih ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#6b6f80]">Tarih</dt>
                    <dd className="font-semibold">{String(x!.tarih)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6b6f80]">Doğrulama kodu</dt>
                  <dd className="font-mono text-xs">{String(kod)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <>
              <div className="text-3xl font-black text-[#b3261e]">
                ✗ DOĞRULANAMADI
              </div>
              <p className="mt-2 text-sm text-[#22242c]">
                Bu kodla eşleşen imzalı bir evrak bulunamadı. Belge sahtesi
                olabilir veya sistemden kaldırılmış olabilir.
              </p>
            </>
          )}
        </div>
        <p className="mt-4 text-xs text-[#6b6f80]">
          Bu sayfa yalnızca doğrulama amaçlıdır; evrak içeriği gösterilmez.
        </p>
      </div>
    </div>
  );
}
