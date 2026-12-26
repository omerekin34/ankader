import {
  EBYS_BUCKET,
  ebysDosyaYolu,
  ebysGetUser,
  gorur,
} from "@/lib/ebys";
import { getSupabaseAdmin } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const me = await ebysGetUser();
  if (!me) return new Response("Yetkisiz.", { status: 401 });
  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id") ?? 0);
  const n = Number(url.searchParams.get("n") ?? 0);
  const goster = url.searchParams.has("goster");

  // yetki: evrakı görebiliyor mu?
  const { data: row } = await getSupabaseAdmin()
    .from("ebys_evraklar")
    .select("veri")
    .eq("id", id)
    .maybeSingle();
  const x = row?.veri as Record<string, any> | undefined;
  if (!x || !gorur(x, me, me.id === 1))
    return new Response("Dosya yok.", { status: 404 });

  const yol = await ebysDosyaYolu(id, n);
  if (!yol) return new Response("Dosya yok.", { status: 404 });

  const ad = String(x.ek?.[n] ?? "dosya");
  const { data, error } = await getSupabaseAdmin()
    .storage.from(EBYS_BUCKET)
    .createSignedUrl(yol, 120, goster ? {} : { download: ad });
  if (error || !data) return new Response("Dosya yok.", { status: 404 });
  return Response.redirect(data.signedUrl);
}
