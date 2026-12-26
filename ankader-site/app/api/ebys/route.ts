import {
  ayarGet,
  ayarSet,
  ebysDurum,
  ebysGetUser,
  ebysSetSession,
  ebysClearSession,
  ebysTohum,
  ebysSayim,
  gorur,
  temiz,
  type EbysBelge,
  type EbysUser,
} from "@/lib/ebys";
import { getSupabaseAdmin } from "@/lib/supabase-server";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const db = () => getSupabaseAdmin();
const MAX_EK = 10 * 1024 * 1024;
const MAX_PDF = 15 * 1024 * 1024;
const EK_UZANTI = ["pdf", "jpg", "jpeg", "png", "doc", "docx", "xls", "xlsx", "pptx"];

async function kayit(id: number): Promise<EbysBelge | null> {
  const { data } = await db()
    .from("ebys_evraklar")
    .select("veri")
    .eq("id", id)
    .maybeSingle();
  return data ? (data.veri as EbysBelge) : null;
}

async function kayitYaz(id: number, x: EbysBelge) {
  x.z = new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
  await db()
    .from("ebys_evraklar")
    .update({ veri: x as never, updated_at: new Date().toISOString() })
    .eq("id", id);
}

async function kayitEkle(x: EbysBelge): Promise<number> {
  const { data, error } = await db()
    .from("ebys_evraklar")
    .insert({
      tur: x.tur ?? "giden",
      durum: x.d ?? "taslak",
      evrak_no: x.no ?? null,
      dogrulama_kodu: x.dk ?? null,
      sahip_id: x.sahip ?? null,
      veri: x as never,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as number;
}

async function tumKayitlar() {
  const { data } = await db()
    .from("ebys_evraklar")
    .select("id,veri")
    .order("id", { ascending: true });
  return (data ?? []).map((r) => ({ id: r.id as number, veri: r.veri as EbysBelge }));
}

async function sayac(k: string, bas = 1): Promise<number> {
  const n = Math.max(((await ayarGet<number>(k, 0)) || 0) + 1, bas);
  await ayarSet(k, n);
  return n;
}

async function dosyaYukle(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const yol = `${randomBytes(16).toString("hex")}.${ext}`;
  const { error } = await db()
    .storage.from("ebys-dosyalar")
    .upload(yol, file, { contentType: file.type || undefined });
  if (error) throw new Error("Dosya kaydedilemedi.");
  return yol;
}

const simdi = () =>
  new Date().toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Istanbul",
  });
const tarih = () =>
  new Date().toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }).replace(/\./g, "/");
const yil = () => new Date().getFullYear();

function hata(m: string): never {
  throw new Error(m);
}

export async function POST(request: Request) {
  try {
    await ebysTohum();
    const form = await request.formData();
    const is = String(form.get("is") ?? "");
    const v = JSON.parse(String(form.get("v") ?? "{}") || "{}") as Record<string, any>;
    const s = (k: string) => String(v[k] ?? "").trim();
    const id = Number(v.id ?? 0);
    let yeni = 0;

    let me = await ebysGetUser();
    const admin = !!me && me.id === 1;
    const ilk = (await ebysSayim()) === 0;

    // ---------------- giriş / çıkış ----------------
    if (is === "giris") {
      if (ilk) {
        if (!s("a") || s("s").length < 8)
          return ebysHata("Kullanıcı adı yazın; şifre en az 8 karakter olmalı.");
        await db()
          .from("ebys_kullanicilar")
          .insert({
            ad: s("a"),
            sifre_hash: await bcrypt.hash(s("s"), 10),
            birim: "Başkanlık",
          });
      }
      const ad = ["başkan", "Başkan", "BAŞKAN"].includes(s("a")) ? "BAŞKAN" : s("a");
      const { data: k } = await db()
        .from("ebys_kullanicilar")
        .select("*")
        .eq("ad", ad)
        .maybeSingle();
      if (!k || !(await bcrypt.compare(s("s"), k.sifre_hash))) {
        await new Promise((r) => setTimeout(r, 2000));
        return ebysHata("Kullanıcı adı veya şifre yanlış.");
      }
      await ebysSetSession(k.id);
      me = { ...k, id: k.id } as EbysUser;
    }
    if (is === "cikis") {
      await ebysClearSession();
      return NextResponse.json({ ben: null });
    }

    // ---------------- durum ----------------
    if (is === "durum") {
      return NextResponse.json(await ebysDurum(me));
    }

    if (!me) return NextResponse.json({ ben: null });
    const ben = me as EbysUser;
    const benAdmin = ben.id === 1;

    // ---------------- işlem yetkisi ----------------
    if (!["giris", "durum"].includes(is)) {
      if (is === "kaydet" || is === "yap" || is === "pdf" || is === "sil" || is === "sifre") {
        // aşağıda tek tek kontrol ediliyor
      } else if (!["kurum"].includes(is)) {
        if (!benAdmin) return ebysHata("Bu işlem yalnızca başkana açıktır.");
      }
    }

    let islenenId = yeni;

    // ---------------- evrak kaydet ----------------
    if (is === "kaydet") {
      const x = id ? await kayit(id) : null;
      if (
        id &&
        (!x ||
          !(benAdmin || x.sahip === ben.id) ||
          x.d !== "taslak")
      )
        return ebysHata("Bu evrak artık düzenlenemez.");
      const g = v.x ?? {};
      const sx = (k: string) => String(g[k] ?? "");
      const yeniX: EbysBelge = x ?? {
        tur: ["gelen", "giden", "ic"].includes(g.tur) ? g.tur : "giden",
        sahip: ben.id,
        kim: ben.ad,
        ek: [],
        dosya: [],
      };
      for (const a of ["gs", "et", "sb", "cv", "kod", "kb", "ks", "iv", "y", "k", "il", "ir", "nt"])
        yeniX[a] = sx(a).slice(0, 3000);
      yeniX.m = temiz(sx("m").slice(0, 100000));
      yeniX.dg = (Array.isArray(g.dg) ? g.dg : []).filter((n: unknown) => typeof n === "string");
      const kisiAdlar = Object.keys(await ayarGet("kisi", {}));
      const { data: aktifler } = await db()
        .from("ebys_kullanicilar")
        .select("ad")
        .neq("sifre_hash", "");
      const aktifSet = new Set([...(aktifler ?? []).map((r) => r.ad as string), ...kisiAdlar]);
      yeniX.pl = [...new Set(
        (Array.isArray(g.pl) ? g.pl : []).filter(
          (n: unknown) => typeof n === "string" && aktifSet.has(n as string)
        )
      )];
      yeniX.p = yeniX.pl[0] ?? "";
      yeniX.paraflar = [];

      // ek dosyalar
      const ekler = form.getAll("ek[]").filter((f): f is File => f instanceof File);
      for (const f of ekler) {
        const uz = f.name.split(".").pop()?.toLowerCase() ?? "";
        if (f.size > MAX_EK || !EK_UZANTI.includes(uz))
          return ebysHata(`${f.name} yüklenemedi (PDF, resim veya Office; en çok 10 MB).`);
        const yol = await dosyaYukle(f);
        yeniX.ek.push(f.name);
        yeniX.dosya.push(yol);
      }

      if (yeniX.tur === "gelen") {
        yeniX.d = "onayli";
        const gs = sx("gs");
        yeniX.no = `G-${yil()}/${String(await sayac(`gelen${yil()}`)).padStart(4, "0")}` +
          (gs ? ` (${gs})` : "");
        yeniX.tarih = tarih();
      } else {
        yeniX.d = v.sun ? (yeniX.pl.length ? "paraf" : "imza") : "taslak";
        yeniX.no = "";
      }
      if (!id) {
        islenenId = await kayitEkle(yeniX);
        yeniX.id = islenenId;
      } else {
        islenenId = id;
      }
      if (v.sun || !yeniX.gecmis)
        yeniX.gecmis = [...(yeniX.gecmis ?? []), `${simdi()} · ${ben.ad} · ${v.sun ? "onaya sundu" : "oluşturdu"}`];
      await kayitYaz(islenenId, yeniX);
      yeni = islenenId;
    }

    // ---------------- evrak işlemleri ----------------
    if (is === "yap") {
      const x = await kayit(id);
      if (!x || !gorur(x, ben, benAdmin)) return ebysHata("Evrak bulunamadı.");
      const a = s("a");
      const d = x.d;
      const sahip = benAdmin || x.sahip === ben.id;
      const par = d === "paraf" && x.p === ben.ad;
      const onayli = d === "onayli";
      const pl = x.pl ?? (x.p ? [x.p] : []);
      const gecmisAd: Record<string, string> = {
        sun: "onaya sundu", paraf: "parafladı", iade: "iade etti",
        imza: "imzaladı", posta: "postaladı", kapat: "klasöre kaldırdı",
        havale: "havale etti", iste: "koordine/kontrole gönderdi",
        bitir: "koordine/kontrol işlemini tamamladı", teslim: "teslim aldı",
        birimiade: "birime iade etti",
      };
      const ekle = (not?: string) => {
        x.gecmis = [...(x.gecmis ?? []), `${simdi()} · ${ben.ad} · ${gecmisAd[a] ?? a}${not ? " · " + not : ""}`];
      };

      if (a === "sun" && d === "taslak" && sahip) {
        x.paraflar = [];
        x.p = pl[0] ?? "";
        x.d = pl.length ? "paraf" : "imza";
      } else if (a === "paraf" && par) {
        if (!(await bcrypt.compare(s("s"), ben.sifre_hash)))
          return ebysHata("Şifre yanlış.");
        x.paraflar = [...(x.paraflar ?? []), ben.ad];
        x.parafci = ben.ad;
        const kalan = pl.filter((n: string) => !x.paraflar.includes(n));
        if (kalan.length) x.p = kalan[0];
        else x.d = "imza";
      } else if (a === "iade" && (par || (d === "imza" && benAdmin))) {
        x.d = "taslak";
        x.paraflar = [];
        x.iadeci = ben.ad;
        if (s("not")) x.nt = "İade: " + s("not");
      } else if (a === "imza" && d === "imza" && benAdmin) {
        if (!(await bcrypt.compare(s("s"), ben.sifre_hash)))
          return ebysHata("Şifre yanlış.");
        const y = yil();
        x.no = `${(await ayarGet<any>("B", {})).kutuk ?? "34-266-061"}-${y}/${String(await sayac(`giden${y}`)).padStart(4, "0")}`;
        x.d = "onayli";
        x.imzaci = ben.ad;
        const k = (await ayarGet<Record<string, { as?: string; un?: string }>>("kisi", {}))[x.kim] ?? {};
        x.yazAd = k.as || x.kim;
        x.yazUn = k.un ?? "";
        x.dk = randomBytes(8).toString("hex");
        const B = await ayarGet<any>("B", {});
        x.imzaAd = `${B.baskan ?? ""}, ${B.unvan ?? ""}`;
        x.tarih = tarih();
      } else if (a === "posta" && onayli && sahip) {
        x.posta = true;
      } else if (a === "kapat" && onayli && sahip) {
        x.kapali = true;
        x.ks = s("ks") || x.ks;
      } else if (a === "havale" && onayli && benAdmin && !x.havale) {
        if (x.teslim) delete x.teslim[s("hv")];
        x.havale = s("hv");
        x.havEden = ben.ad;
      } else if (
        a === "iste" && sahip && ["koordine", "kontrol"].includes(v.tur) &&
        (await db().from("ebys_kullanicilar").select("ad").eq("ad", s("kime")).neq("sifre_hash", "").maybeSingle()).data
      ) {
        x.isler = [...(x.isler ?? []), { kime: s("kime"), tur: v.tur, tarih: "" }];
      } else if (a === "bitir") {
        if (!(await bcrypt.compare(s("s"), ben.sifre_hash)))
          return ebysHata("Şifre yanlış.");
        let varMi = false;
        x.isler = (x.isler ?? []).map((i: any) => {
          if (i.kime === ben.ad && i.tur === v.tur && !i.tarih) {
            i.tarih = simdi();
            varMi = true;
          }
          return i;
        });
        if (!varMi) return ebysHata("Bekleyen işiniz yok.");
      } else if (
        a === "teslim" && onayli &&
        [x.havale ?? "", ...(x.dg ?? []), x.tur === "ic" ? x.y : ""].includes(ben.birim)
      ) {
        x.teslim = { ...(x.teslim ?? {}), [ben.birim]: ben.ad };
      } else if (a === "birimiade" && onayli && (x.havale ?? "") === ben.birim) {
        x.birimIade = ben.birim;
        x.havale = "";
      } else {
        return ebysHata("Bu işlem için yetkiniz yok.");
      }
      ekle();
      await kayitYaz(id, x);
      yeni = id;
    }

    // ---------------- PDF yükleme ----------------
    if (is === "pdf") {
      const x = await kayit(id);
      const f = form.get("pdf");
      if (!x || !gorur(x, ben, benAdmin) || x.d !== "onayli" ||
          !(benAdmin || (x.tur === "gelen" && x.sahip === ben.id)))
        return ebysHata("PDF kaydedilemedi: yetki yok.");
      if (!x.pdf) {
        if (!(f instanceof File) || f.size > MAX_PDF)
          return ebysHata("PDF yüklenemedi (dosya çok büyük olabilir).");
        const bas = new Uint8Array(await f.slice(0, 4).arrayBuffer());
        if (String.fromCharCode(...bas) !== "%PDF")
          return ebysHata("PDF yüklenemedi (dosya çok büyük olabilir).");
        x.pdf = await dosyaYukle(f);
        await kayitYaz(id, x);
      }
      yeni = id;
    }

    // ---------------- şifre ----------------
    if (is === "sifre") {
      if (!(await bcrypt.compare(s("e"), ben.sifre_hash)) || s("y").length < 8)
        return ebysHata("Mevcut şifre yanlış veya yeni şifre 8 karakterden kısa.");
      await db()
        .from("ebys_kullanicilar")
        .update({ sifre_hash: await bcrypt.hash(s("y"), 10), updated_at: new Date().toISOString() })
        .eq("id", ben.id);
    }

    // ---------------- kurum ----------------
    if (is === "kurum") {
      const ad = s("ad");
      if (ad) {
        const KURUM = await ayarGet<string[]>("kurum", []);
        if (!KURUM.includes(ad)) {
          KURUM.push(ad);
          await ayarSet("kurum", KURUM);
        }
      }
    }

    // ---------------- yönetim (yalnız başkan) ----------------
    if (["sifirla", "sil", "kul", "kulsil", "ayar"].includes(is)) {
      if (!benAdmin) return ebysHata("Bu işlem yalnızca başkana açıktır.");
      if (is === "sifirla") {
        if (!(await bcrypt.compare(s("s"), ben.sifre_hash)))
          return ebysHata("Şifre yanlış.");
        for (const r of await tumKayitlar()) {
          r.veri.silindi = 1;
          await kayitYaz(r.id, r.veri);
        }
        // PHP: DELETE FROM ayar WHERE k LIKE 'giden%' OR 'gelen%' —
        // bizde sayaçlar 'giden2026' biçiminde düz anahtar olarak tutuluyor:
        const { data: sayacKeys } = await db()
          .from("ebys_ayarlar")
          .select("k")
          .or("k.like.giden%,k.like.gelen%,k.like.sayac_giden%,k.like.sayac_gelen%");
        for (const r of sayacKeys ?? [])
          await db().from("ebys_ayarlar").delete().eq("k", r.k);
      } else if (is === "sil") {
        const x = await kayit(id);
        if (x) {
          x.silindi = 1;
          await kayitYaz(id, x);
        }
      } else if (is === "kul") {
        const ad = s("a");
        const { data: varOlan } = await db()
          .from("ebys_kullanicilar")
          .select("id,sifre_hash")
          .eq("ad", ad)
          .neq("sifre_hash", "")
          .maybeSingle();
        if (!ad || (!(varOlan && s("s") === "") && s("s").length < 8))
          return ebysHata("Kullanıcı adı yazın; şifre en az 8 karakter olmalı.");
        const kisi = await ayarGet<Record<string, { as?: string; un?: string }>>("kisi", {});
        kisi[ad] = { as: s("as") || kisi[ad]?.as || "", un: s("un") || kisi[ad]?.un || "" };
        await ayarSet("kisi", kisi);
        if (varOlan && s("s") === "") {
          await db().from("ebys_kullanicilar").update({ birim: s("b"), updated_at: new Date().toISOString() }).eq("ad", ad);
        } else {
          const hash = await bcrypt.hash(s("s"), 10);
          const { data: mevcut } = await db()
            .from("ebys_kullanicilar")
            .select("id")
            .eq("ad", ad)
            .maybeSingle();
          if (mevcut)
            await db().from("ebys_kullanicilar").update({ sifre_hash: hash, birim: s("b"), updated_at: new Date().toISOString() }).eq("ad", ad);
          else
            await db().from("ebys_kullanicilar").insert({ ad, sifre_hash: hash, birim: s("b") });
        }
      } else if (is === "kulsil") {
        if (id !== 1)
          await db().from("ebys_kullanicilar")
            .update({ sifre_hash: "", ad: "silinen #" + id, updated_at: new Date().toISOString() })
            .eq("id", id);
      } else if (is === "ayar") {
        if (v.B && typeof v.B === "object") {
          const B = await ayarGet<Record<string, string>>("B", {});
          for (const k of ["baskan", "unvan", "adres", "tel", "kutuk", "mail", "not"])
            B[k] = String(v.B[k] ?? B[k] ?? "");
          await ayarSet("B", B);
        }
        if (typeof v.logo === "string" && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]{1,2800000}$/.test(v.logo))
          await ayarSet("logo", v.logo);
      }
    }

    return NextResponse.json(await ebysDurum(await ebysGetUser(), yeni));
  } catch (e) {
    const mesaj = e instanceof Error ? e.message : "Hata oluştu.";
    if (["Bu evrak artık düzenlenemez.", "Evrak bulunamadı.", "Şifre yanlış.", "Bu işlem için yetkiniz yok.", "Bu işlem yalnızca başkana açıktır.", "Bekleyen işiniz yok.", "Mevcut şifre yanlış veya yeni şifre 8 karakterden kısa.", "Kullanıcı adı veya şifre yanlış.", "Kullanıcı adı yazın; şifre en az 8 karakter olmalı.", "PDF kaydedilemedi: yetki yok."].includes(mesaj))
      return ebysHata(mesaj);
    console.error("ebys:", e);
    return ebysHata(mesaj.includes("yüklenemedi") ? mesaj : "İşlem tamamlanamadı.");
  }
}

function ebysHata(m: string) {
  return NextResponse.json({ hata: m }, { status: 400 });
}
