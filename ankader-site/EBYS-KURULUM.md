# ANKADER EBYS — Kurulum

Evrak Bilgi Yönetim Sistemi sitenin **ayrı bir bölümüdür**: yönetim
panelinin (`/admin`) içinde değil, kendi adresinde çalışır. `index.php`
sürümünün (çok kullanıcılı, birimli, onay akışlı EBYS) Next.js +
Supabase portudur.

- Giriş sayfası: `https://siteniz.com/ebys`
- QR doğrulama: `https://siteniz.com/ebys/dogrula?kod=...`
- Veriler Supabase Postgres'te, ek dosyalar ve PDF'ler Supabase Storage
  (`ebys-dosyalar` bucket) içinde tutulur.
- Ayrı PHP dosyası veya SQLite veritabanı **gerekmez**.

## GEREKENLER

- Bu sitenin çalışır durumda olması (Next.js + Supabase)
- Supabase projenizde SQL Editor erişimi (tablo kurulumu için, **bir kez**)

## KURULUM (bir kez)

1. Supabase panelinde **SQL Editor**'ü açın.
2. Bu depodaki `supabase/ebys.sql` dosyasının **tamamını** yapıştırıp çalıştırın.
   Bu işlem üç tablo oluşturur:
   - `ebys_kullanicilar` — kullanıcılar (id=1 → BAŞKAN, tam yetkili)
   - `ebys_ayarlar` — anahtar/değer ayarlar (dernek bilgileri, dış kurum
     listesi, kişi ünvanları, logo, yıllık sayaçlar)
   - `ebys_evraklar` — evraklar (tüm detaylar `veri` jsonb sütununda,
     PHP'deki `ev` tablosunun karşılığı)
   Ayrıca özel `ebys-dosyalar` Storage bucket'ını oluşturur (private).
3. Uygulamayı yeniden başlatın.

İlk açılışta sistem otomatik olarak **BAŞKAN / 1234** hesabını oluşturur.
Giriş yaptıktan sonra **Kullanıcı İşlemleri → Şifre Değiştir** ile şifreyi
değiştirin.

> **Eski kurulum:** `supabase/ebys.sql` eski basit EBYS tablolarını
> (`ebys_belgeler`, `ebys_sayac`, eski `ebys_ayarlar`) ve `ebys-ekler`
> bucket'ını **siler** ve yenilerini oluşturur. Eski evrak verileri
> taşınmaz; yeni sistem bağımsızdır.

## KULLANIM

- **Giriş:** `/ebys` adresinden kullanıcı adı + şifre ile girilir.
- **Evrak türleri:** Gelen evrak (taranan belge yüklenir, otomatik
  `G-{yıl}/{0001}` numarası alır), Giden yazı (imzada `KütükNo-{yıl}/{0001}`
  numarası + QR doğrulama kodu üretir), Kurum içi Olur/Onay yazıları.
- **Onay akışı:** Taslak → Paraf (çoklu, sırayla) → İmza (şifre onaylı,
  yalnız başkan) → Onaylı. Hassas işlemler (paraf, imza, iade, teslim,
  sıfırlama) şifre sorar.
- **Menü:** Kişisel Arşiv, İşlem Bekleyenler, İşlem Yaptıklarım, Birim
  Evrakları, Kapatma İşlemleri, Bildirimler.
- **Yazdırma / PDF:** Onaylı evrak A4 olarak yazdırılabilir
  (`window.print`); tarayıcı "PDF olarak kaydet" ile A4 PDF üretilir.
  İmzalı yazılara ayrıca "PDF oluştur" ile sunucuya yüklenen damgalı PDF
  eklenebilir.
- **Doğrulama:** İmzalı evrakın QR kodu `/ebys/dogrula?kod=...` adresine
  gider; sayfa evrakın geçerliliğini gösterir.
- **Ayarlar:** Dernek bilgileri (başkan, unvan, adres, kütük no, logo,
  alt not), dış kurum listesi ve kullanıcılar yalnız başkan tarafından
  yönetilir.

## DOSYA YAPISI

- `app/ebys/page.tsx` — giriş kontrolü + uygulama kabuğu
- `app/ebys/EbysShell.tsx` — script yükleyici (istemci)
- `app/ebys/ebys.css` — arayüz stilleri (koyu/alternatif tema dahil)
- `app/ebys/dogrula/page.tsx` — QR doğrulama sayfası
- `public/ebys-app.js` — istemci uygulaması (index.php `<script>` portu)
- `app/api/ebys/route.ts` — tüm API işlemleri (giriş, evrak, onay, PDF…)
- `app/api/ebys/dosya/route.ts` — ek dosya indirme/görüntüleme
- `app/api/ebys/pdf/route.ts` — üretilmiş PDF servisi
- `lib/ebys.ts` — oturum, kullanıcı, yetki (`gorur`), HTML temizleme
  (`temiz`), ayar/sayaç yardımcıları
- `supabase/ebys.sql` — veritabanı şeması
