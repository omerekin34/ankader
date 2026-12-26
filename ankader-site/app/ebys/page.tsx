import "./ebys.css";
import { ebysGetUser, ebysSayim, ebysTohum } from "@/lib/ebys";
import EbysLogin from "./EbysLogin";
import EbysShell from "./EbysShell";

export const dynamic = "force-dynamic";

export const metadata = { title: "EBYS — ANKADER" };

export default async function EbysPage() {
  await ebysTohum();
  const me = await ebysGetUser();
  if (!me) return <EbysLogin ilk={(await ebysSayim()) === 0} />;
  return <EbysShell />;
}
