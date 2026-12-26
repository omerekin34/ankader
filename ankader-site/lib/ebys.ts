import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getSupabaseAdmin } from "@/lib/supabase-server";

export const EBYS_COOKIE = "ankader_ebys";
export const EBYS_BUCKET = "ebys-dosyalar";
const COOKIE_SURE = 60 * 60 * 24 * 7; // 7 gün

// ---------------------------------------------------------------- oturum

function secret() {
  return process.env.EBYS_SECRET || process.env.ADMIN_SECRET || "ankader-ebys-dev";
}

function imza(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export type EbysUser = {
  id: number;
  ad: string;
  birim: string;
  sifre_hash: string;
  ad_soyad?: string;
  unvan?: string;
};

export async function ebysSetSession(uid: number) {
  const exp = Date.now() + COOKIE_SURE * 1000;
  const payload = `${uid}.${exp}`;
  const value = `${payload}.${imza(payload)}`;
  const jar = await cookies();
  jar.set(EBYS_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_SURE,
  });
}

export async function ebysClearSession() {
  const jar = await cookies();
  jar.delete(EBYS_COOKIE);
}

export async function ebysGetUser(): Promise<EbysUser | null> {
  const jar = await cookies();
  const raw = jar.get(EBYS_COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [uid, exp, sig] = parts;
  const payload = `${uid}.${exp}`;
  const beklenen = imza(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(beklenen);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(exp) < Date.now()) return null;
  const { data } = await db()
    .from("ebys_kullanicilar")
    .select("id,ad,birim,sifre_hash")
    .eq("id", Number(uid))
    .maybeSingle();
  if (!data || !data.sifre_hash) return null;
  const kisi = (await ayarGet<Record<string, { as?: string; un?: string }>>("kisi", {}))[
    data.ad
  ];
  return { ...(data as EbysUser), ad_soyad: kisi?.as, unvan: kisi?.un };
}

// ---------------------------------------------------------------- yardımcı

function db() {
  return getSupabaseAdmin();
}

export function ebysError(status: number, mesaj: string) {
  return Response.json({ hata: mesaj }, { status });
}

export async function ayarGet<T>(k: string, d: T): Promise<T> {
  const { data } = await db()
    .from("ebys_ayarlar")
    .select("v")
    .eq("k", k)
    .maybeSingle();
  return data ? (data.v as T) : d;
}

export async function ayarSet(k: string, v: unknown) {
  await db()
    .from("ebys_ayarlar")
    .upsert({ k, v: v as never }, { onConflict: "k" });
}

export type EbysBelge = Record<string, any> & { id?: number };

async function kayit(id: number): Promise<EbysBelge | null> {
  const { data } = await db()
    .from("ebys_evraklar")
    .select("veri")
    .eq("id", id)
    .maybeSingle();
  return data ? (data.veri as EbysBelge) : null;
}

async function tumKayitlar(): Promise<{ id: number; veri: EbysBelge }[]> {
  const { data } = await db()
    .from("ebys_evraklar")
    .select("id,veri")
    .order("id", { ascending: true });
  return (data ?? []).map((r) => ({ id: r.id as number, veri: r.veri as EbysBelge }));
}

// PHP temiz(): htmlspecialchars(ENT_NOQUOTES) + izinli etiketleri geri açma
const IZINLI =
  /&lt;(\/?)(b|i|u|s|strike|p|div|br|ul|ol|li|strong|em|blockquote|font|table|tbody|tr|td|h2|h3|sub|sup)\b((?:(?!&gt;)[\s\S])*)?&gt;/gi;

export function temiz(m: string): string {
  // ENT_NOQUOTES: & < > kaçırılır, tırnaklar olduğu gibi kalır
  const kacisli = (m ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return kacisli.replace(IZINLI, (_tum, kap: string, et: string, attrs: string) => {
    const a = attrs ?? "";
    const hiz = /text-align:\s*(left|right|center|justify)/i.exec(a);
    const ek = !kap && hiz ? ` style="text-align:${hiz[1]}"` : "";
    const boyut = !kap && et.toLowerCase() === "font" ? /size="([1-7])"/.exec(a) : null;
    const ek2 = boyut ? ` size="${boyut[1]}"` : "";
    const yuz = !kap && et.toLowerCase() === "font" ? /face="([A-Za-z ]{1,30})"/.exec(a) : null;
    const ek3 = yuz ? ` face="${yuz[1]}"` : "";
    return `<${kap}${et}${ek}${ek2}${ek3}>`;
  });
}

// gorur(): PHP'deki görünürlük kuralının aynısı
export function gorur(
  x: EbysBelge,
  me: EbysUser,
  admin: boolean
): boolean {
  if (x.silindi) return false;
  const ad = me.ad;
  const isimler = [
    x.p ?? "",
    x.parafci ?? "",
    ...(x.pl ?? []),
    ...(x.paraflar ?? []),
    ...((x.isler ?? []) as { kime: string }[]).map((i) => i.kime),
  ];
  return (
    admin ||
    x.sahip === me.id ||
    isimler.includes(ad) ||
    (x.d === "onayli" &&
      (x.tur !== "ic" ||
        [x.y, x.havale ?? "", ...(x.dg ?? [])].includes(me.birim)))
  );
}

// ---------------------------------------------------------------- tohum

export async function ebysSayim(): Promise<number> {
  const { count } = await db()
    .from("ebys_kullanicilar")
    .select("id", { count: "exact", head: true });
  return count ?? 0;
}

export async function ebysTohum() {
  // PHP'deki bsk1 bloğunun karşılığı: ilk çalıştırmada BAŞKAN/1234 oluştur.
  // Ayrıca id=1 kaydı yoksa (ör. eski hatalı tohum) BAŞKAN'ı onarır.
  const hash = await bcrypt.hash("1234", 10);
  const { data: admin } = await db()
    .from("ebys_kullanicilar")
    .select("id")
    .eq("id", 1)
    .maybeSingle();
  const ilkKurulum = !(await ayarGet("bsk1", null));
  if (!admin || ilkKurulum) {
    if (admin) {
      await db()
        .from("ebys_kullanicilar")
        .update({
          ad: "BAŞKAN",
          sifre_hash: hash,
          birim: "Başkanlık",
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1);
    } else {
      // id=1 boş: explicit id ile ekle (GENERATED BY DEFAULT gerekir);
      // eski "always identity" şemasında hata verirse idsiz ekle.
      const { error } = await db()
        .from("ebys_kullanicilar")
        .insert({ id: 1, ad: "BAŞKAN", sifre_hash: hash, birim: "Başkanlık" });
      if (error)
        await db()
          .from("ebys_kullanicilar")
          .insert({ ad: "BAŞKAN", sifre_hash: hash, birim: "Başkanlık" });
    }
    if (ilkKurulum) {
      // PHP: 'BAŞKAN' dışındaki aynı adlı hesapları devre dışı bırak
      const { data: mukerrer } = await db()
        .from("ebys_kullanicilar")
        .select("id")
        .eq("ad", "BAŞKAN")
        .neq("id", 1);
      for (const r of mukerrer ?? [])
        await db()
          .from("ebys_kullanicilar")
          .update({ ad: `BAŞKAN #${r.id}`, sifre_hash: "" })
          .eq("id", r.id);
      await ayarSet("bsk1", 1);
    }
  }
}

// ---------------------------------------------------------------- durum

export async function ebysDurum(me: EbysUser | null, yeniId = 0) {
  if (!me) return { ben: null };
  const admin = me.id === 1;
  const kayitlar = await tumKayitlar();
  const K: EbysBelge[] = [];
  for (const r of kayitlar) {
    const x: EbysBelge = { ...(r.veri as EbysBelge), id: r.id };
    if (gorur(x, me, admin)) {
      delete x.dosya;
      x.pdf = !!x.pdf;
      x.taslak = x.d !== "onayli";
      K.push(x);
    }
  }
  const KUL = (
    await db()
      .from("ebys_kullanicilar")
      .select("id,ad,birim")
      .neq("sifre_hash", "")
  ).data ?? [];
  return {
    ben: me.ad,
    admin,
    birim: me.birim,
    id: yeniId,
    K,
    B: await ayarGet("B", {
      baskan: "Emre BOYLU",
      unvan: "Dernek Başkanı",
      adres: "Doğu Mah. Altındal Sk. No:8B Pendik-İstanbul",
      tel: "531 945 0236",
      kutuk: "34-266-061",
      mail: "itoankader@gmail.com",
      not: "Bu belge 1 asıl 1 nüsha olarak düzenlenip ıslak imza ile imzalanmış, dernek giden evrak defterine sayı numarası verilerek işlenmiştir.",
    }),
    KISI: await ayarGet("kisi", {}),
    KURUM: await ayarGet(
      "kurum",
      [
        "Pendik Kaymakamlığı",
        "Pendik Belediye Başkanlığı",
        "Pendik İlçe Millî Eğitim Müdürlüğü",
        "İl Sivil Toplumla İlişkiler Müdürlüğü",
      ]
    ),
    logo: await ayarGet("logo", ""),
    KUL,
  };
}

// ---------------------------------------------------------------- dosya

export async function ebysDosyaYolu(kayitId: number, n: number): Promise<string | null> {
  const x = await kayit(kayitId);
  if (!x) return null;
  const yol = x.dosya?.[n];
  return typeof yol === "string" ? yol : null;
}

export async function ebysPdfYolu(kayitId: number): Promise<string | null> {
  const x = await kayit(kayitId);
  return x?.pdf && typeof x.pdf === "string" ? x.pdf : null;
}

export async function ebysDogryBul(kod: string): Promise<EbysBelge | null> {
  // veri->>dk jsonb sorgusu (veri içinde saklanıyor)
  const { data } = await db()
    .from("ebys_evraklar")
    .select("id,veri")
    .eq("veri->>dk", kod)
    .limit(1);
  const r = data?.[0];
  return r ? { ...(r.veri as EbysBelge), id: r.id as number } : null;
}
