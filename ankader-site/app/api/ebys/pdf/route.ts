import {
  EBYS_BUCKET,
  ebysGetUser,
  ebysPdfYolu,
  gorur,
} from "@/lib/ebys";
import { getSupabaseAdmin } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const me = await ebysGetUser();
  if (!me) return new Response("Yetkisiz.", { status: 401 });
  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id") ?? 0);
  const indir = url.searchParams.has("indir");

  const { data: row } = await getSupabaseAdmin()
    .from("ebys_evraklar")
    .select("veri")
    .eq("id", id)
    .maybeSingle();
  const x = row?.veri as Record<string, any> | undefined;
  if (!x || !x.pdf || !gorur(x, me, me.id === 1))
    return new Response("PDF yok.", { status: 404 });

  const yol = await ebysPdfYolu(id);
  if (!yol) return new Response("PDF yok.", { status: 404 });

  const { data, error } = await getSupabaseAdmin()
    .storage.from(EBYS_BUCKET)
    .createSignedUrl(yol, 120, indir ? { download: `evrak-${id}.pdf` } : {});
  if (error || !data) return new Response("PDF yok.", { status: 404 });
  return Response.redirect(data.signedUrl);
}
