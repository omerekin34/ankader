// ANKADER EBYS istemci uygulaması — index.php <script> bloğunun Next.js portu.
// /ebys sayfası bu dosyayı klasik script olarak yükler; tüm fonksiyonlar global
// olur, HTML içindeki onclick öznitelikleri çalışır.
// Uyarlamalar: API ucu '/api/ebys', dosya/PDF servisleri /api/ebys/dosya|pdf,
// doğrulama sayfası /ebys/dogrula?kod=..., logo yolları public/ altından.
const ACILIS = Date.now();
const ROOT = document.getElementById('ebys-root');
const ILK = ROOT?.dataset.ilk === '1';
const CSRF = '', ADMIN_BASLANGIC = false;
let ADMIN = false, BIRIMIM = '';
const $ = i => document.getElementById(i), e = x => String(x ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AD = { kutu: 'Gelen kutum', gelen: 'Gelen', giden: 'Giden', ic: 'Kurum içi', taslak: 'Taslaklar' };
const KONU = ['01 Yönetim Kurulu İşleri', '02 Genel Kurul', '03 Üyelik İşleri', '04 Mali İşler ve Bağış', '05 Etkinlik ve Organizasyon', '06 Burs ve Öğrenci Destek', '07 Resmî Yazışmalar', '99 Diğer'];
const BIRIM = ['Başkanlık', 'Yönetim Kurulu', 'Genel Sekreterlik', 'Saymanlık', 'Denetim Kurulu'];
let KURUM = ['Pendik Kaymakamlığı', 'Pendik Belediye Başkanlığı', 'Pendik İlçe Millî Eğitim Müdürlüğü', 'İl Sivil Toplumla İlişkiler Müdürlüğü'];
let tab = 'gelen';
const K = [];
const opt = l => l.map(x => `<option>${e(x)}</option>`).join('');
const DERNEK = 'PENDİK İTO ŞEHİT AHMET ASLANHAN İMAM HATİP LİSESİ MEZUNLARI VE MENSUPLARI DERNEĞİ';
const L2 = '/logo.png', ALT = '/logo.png';
let SIRA = 8, BEN = 'baskan', KUL = [], logo = '/logo.png', KISI = {};
const B = { baskan: 'Emre BOYLU', unvan: 'Dernek Başkanı', adres: 'Doğu Mah. Altındal Sk. No:8B Pendik-İstanbul', tel: '531 945 0236', kutuk: '34-266-061', mail: 'itoankader@gmail.com', not: 'Bu belge 1 asıl 1 nüsha olarak düzenlenip ıslak imza ile imzalanmış, dernek giden evrak defterine sayı numarası verilerek işlenmiştir.' };
const logoKutu = () => `<button class="logo" title="Ana sayfa" onclick="ana()">${logo ? `<img src="${logo}" alt="Ana sayfa">` : 'ANKADER'}</button>`;
function logoSec(i) { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { logo = r.result; liste(tab) }; r.readAsDataURL(f) }
function kurumlar() { bar(); $('m').innerHTML = `<div class="kart"><h3>Dış kurumlar</h3><label>Yeni kurum adı<input id="yk"></label><button onclick="kurumEkle()">Kurum ekle</button><ul>${KURUM.map(x => '<li>' + e(x) + '</li>').join('')}</ul></div>` }
function kurumEkle() { const a = $('yk').value.trim(); if (a && !KURUM.includes(a)) KURUM.push(a); kurumlar() }
function sifreEkrani() { bar(); $('m').innerHTML = `<div class="kart"><h3>Şifre değiştir</h3><label>Mevcut şifre<input type="password" id="s1"></label><label>Yeni şifre<input type="password" id="s2"></label><label>Yeni şifre (tekrar)<input type="password" id="s3"></label><p id="h" role="alert"></p><button onclick="sifreDegis()">Şifreyi değiştir</button></div>` }
function sifreDegis() { const y = $('s2').value; if ($('s1').value !== PAROLA) $('h').textContent = 'Mevcut şifre yanlış.'; else if (y.length < 8 || y !== $('s3').value) $('h').textContent = 'Yeni şifre en az 8 karakter olmalı ve iki alan aynı olmalı.'; else { PAROLA = y; $('h').textContent = 'Şifreniz değiştirildi.' } }
function giris(h) { $('u').innerHTML = ''; $('n').innerHTML = ''; $('m').innerHTML = `<div class="kart giris"><img class="amblem" src="${logo}" alt=""><img src="${L2}" alt="ANKADER"><h3>${DERNEK}</h3><p>Elektronik Belge Yönetim Sistemi</p><label>Kullanıcı adı<input id="ka"></label><label>Şifre<input id="sf" type="password" onkeydown="if(event.key==='Enter')dene()"></label><p role="alert">${h || ''}</p><button onclick="dene()">Giriş yap</button><p><small>${ILK ? 'İlk kurulum: yazdığınız ad ve şifre (en az 8 karakter) başkan hesabı olur.' : ''}</small></p></div>` }
function dene() { const a = $('ka').value.trim(), p = $('sf').value; if ((a === 'baskan' && p === PAROLA) || KUL.some(k => k.a === a && k.s === p)) { BEN = a; ana() } else giris('Kullanıcı adı veya şifre yanlış.') }
function kullanicilar() { bar(); $('m').innerHTML = `<div class="kart"><h3>Kullanıcılar</h3><label>Kullanıcı adı<input id="ua"></label><label>Şifre<input id="us" type="password"></label><label>Birim<select id="ub">${opt(BIRIM)}</select></label><button onclick="kulEkle()">Kullanıcı oluştur</button><table>${KUL.map((k, i) => `<tr><td>${e(k.a)}</td><td>${k.b}</td><td><button onclick="sil(this,KUL,${i},kullanicilar)">Sil</button></td></tr>`).join('')}</table></div>` }
function kulEkle() { const a = $('ua').value.trim(), p = $('us').value; if (a && a !== 'baskan' && p) { KUL.push({ a, s: p, b: $('ub').value }); kullanicilar() } }
function dernek() { bar(); $('m').innerHTML = `<div class="kart"><h3>Dernek bilgileri</h3>${Object.entries({ baskan: 'Yönetim Kurulu Başkanı', unvan: 'Unvan', adres: 'Adres', tel: 'Telefon', kutuk: 'Kütük No', mail: 'E-posta', not: 'Alttaki kırmızı not' }).map(([k, l]) => `<label>${l}<input value="${e(B[k])}" oninput="B['${k}']=this.value"></label>`).join('')}<label>Logo (PNG/JPG)<input type="file" accept="image/png,image/jpeg" onchange="logoSec(this)"></label><p>Yazdıklarınız yazılara hemen yansır.</p></div>` }
function sil(b, l, i, sonra) { if (b.textContent !== 'Silmek için tekrar basın') { b.textContent = 'Silmek için tekrar basın'; return } l.splice(i, 1); sonra() }
function bar() { const bas = BEN === 'baskan', say = f => K.filter(f).length, b = (f, l) => `<button onclick="${f}">${l}</button>`;
$('u').innerHTML = `<header>${logoKutu()}<b style="flex:1 1 220px">ANKADER Elektronik Belge Yönetim Sistemi<br><small>${DERNEK}</small></b><span>${e(BEN)}</span></header><div class="arac">${b('ana()', 'Ana sayfa')}${b("yeniYazi('giden')", '+ Gelen evrak')}${b("yeniYazi('giden')", '+ Giden yazı')}${b("yeniYazi('ic')", '+ Kurum içi yazı')}${b("liste('giden')", 'Evrak arama')}</div>`;
$('n').innerHTML = `<h4>İşlem Bekleyen Evraklar</h4>${b("liste('kutu')", 'Gelen kutum (' + say(x => !x.taslak && x.tur === 'ic' && x.y === 'Başkanlık') + ')')}${b("liste('taslak')", 'Onay bekleyen / taslak (' + say(x => x.taslak) + ')')}<h4>Birim Evrakları</h4>${['gelen', 'giden', 'ic'].map(t => b(`liste('${t}')`, AD[t] + ' (' + say(x => x.tur === t && !x.taslak) + ')')).join('')}<h4>Tanımlar</h4>${b('kurumlar()', 'Dış kurumlar')}${bas ? b('kullanicilar()', 'Kullanıcı işlemleri') + b('dernek()', 'Dernek bilgileri') : ''}<h4>Kişisel İşlemlerim</h4>${b('sifreEkrani()', 'Şifre değiştir')}${b('giris()', 'Çıkış')}` }
function ana() { bar(); const p = (r, t, i) => `<section class="panel"><h3 style="background:${r}">${t}</h3><div>${i}</div></section>`;
$('m').innerHTML = '<div class="pano">' + p('#4f4a9e', 'Duyurular', 'Listelenecek duyuru yok.') + p('#a85566', 'Sık Kullanılanlar', `<button onclick="yeniYazi('giden')">Evrak oluştur</button> <button onclick="liste('giden')">Evrak arama</button>`) + p('#b58500', 'Bildirimler', K.map(x => `<p>${e(x.k)}<br><small>${e(x.no || 'Onay bekliyor')} · ${e(x.y)}</small></p>`).reverse().join('')) + p('#4a7c4f', 'Profil', 'Kullanıcı adı: ' + e(BEN)) + '</div>' }
function liste(t) { tab = t; bar(); const r = K.map((x, i) => [x, i]).filter(([x]) => t === 'taslak' ? x.taslak : !x.taslak && (t === 'kutu' ? (x.tur === 'ic' && x.y === 'Başkanlık') || x.dg?.includes('Başkanlık') : x.tur === t));
$('m').innerHTML = `<p><button onclick="yeniYazi('gelen')">+ Gelen evrak</button> <button onclick="yeniYazi('giden')">+ Dış kuruma yazı</button> <button onclick="yeniYazi('ic')">+ Kurum içi yazı</button></p><div class="kart"><h3>${AD[t]}</h3><div class="tablo"><table><tr><th>Sayı</th><th>Muhatap</th><th>Konu</th><th></th></tr>${r.map(([x, i]) => `<tr><td>${e(x.no || 'Taslak')}</td><td>${e(x.y)}</td><td>${e(x.k)}</td><td><button class="ince" onclick="ac(${i})">Aç</button></td></tr>`).join('') || '<tr><td colspan="4">Kayıt yok.</td></tr>'}</table></div></div>` }
function yeniYazi(t) { bar(); $('m').innerHTML = `<div class="kart"><h3>${t === 'gelen' ? 'Gelen evrak' : t === 'ic' ? 'Kurum içi yazı' : 'Dış kuruma yazı'}</h3><label>Konu başlığı<select id="kb">${opt(KONU)}</select></label>
<label>${t === 'ic' ? 'Gönderilecek birim<select id="y">' + opt(BIRIM) + '</select>' : (t === 'gelen' ? 'Geldiği' : 'Gideceği') + ' kurum<input id="y" list="kl"><datalist id="kl">' + opt(KURUM) + '</datalist>'}</label>
${t === 'gelen' ? '<label>Evrakın sayısı<input id="no"></label>' : ''}<label>Konu<input id="k"></label>${t === 'gelen' ? '' : 'Yazı metni' + arac() + '<div id="ed" contenteditable></div>'}<fieldset><legend>İç dağıtım</legend>${BIRIM.map(b => `<label><input type="checkbox" class="dg" value="${b}"> ${b}</label>`).join('')}</fieldset><label>Görevli / irtibat<textarea id="ir" rows="2"></textarea></label><label>Ek dosyalar<input type="file" id="ek" multiple></label><p id="h" role="alert"></p><button onclick="kaydet('${t}')">Kaydet</button></div>` }
function kaydet(t) { const v = i => $(i)?.value.trim() || ''; if (!v('y') || !v('k')) { $('h').textContent = 'Kurum/birim ve konu alanlarını doldurun.'; return }
K.push({ tur: t, taslak: t !== 'gelen', no: v('no'), kod: v('kb').split(' ')[0], y: v('y'), k: v('k'), m: $('ed')?.innerHTML || '', ir: v('ir'), ek: [...$('ek').files].map(f => f.name), dg: [...document.querySelectorAll('.dg:checked')].map(c => c.value) }); ac(K.length - 1) }
function arac() { return '<p class="gizle">' + [['bold', 'Kalın'], ['italic', 'İtalik'], ['underline', 'Altı çizili'], ['justifyLeft', 'Sola'], ['justifyCenter', 'Ortala'], ['justifyFull', 'İki yana'], ['insertUnorderedList', 'Liste'], ['undo', 'Geri al']].map(([c, l]) => `<button type="button" class="ince" onmousedown="event.preventDefault();document.execCommand('${c}')">${l}</button>`).join(' ') + '</p>' }
function onay(i) { const x = K[i]; x.taslak = false; x.dk ??= Math.random().toString(16).slice(2, 14); x.no = `${B.kutuk}-${new Date().getFullYear()}/${SIRA++}`; ac(i) }
const D = x => x.d || (x.taslak ? 'taslak' : 'onayli'), bas = () => ADMIN, on = x => D(x) === 'onayli';
const V = {
  kutu: ['Gelen Evraklar', x => on(x) && (x.havale || x.tur === 'ic')], imza: ['İmza Bekleyenler', x => D(x) === 'imza' && bas()], paraf: ['Paraf Bekleyenler', x => D(x) === 'paraf' && x.p === BEN], taslak: ['Taslak Evraklar', x => D(x) === 'taslak'],
  imzaladim: ['İmzaladıklarım', x => x.imzaci === BEN], parafladim: ['Parafladıklarım', x => x.paraflar?.includes(BEN) || x.parafci === BEN], surec: ['Onay Süreci Tamamlanmayanlar', x => ['paraf', 'imza'].includes(D(x))], iade: ['İade Ettiklerim', x => x.iadeci === BEN], havale: ['Havale Ettiklerim', x => x.havEden === BEN], klasor: ['Klasöre Kaldırdıklarım', x => x.kapali], hazir: ['Hazırladıklarım', x => x.kim === BEN],
  gelen: ['Kaydedilen Gelen Evraklar', x => x.tur === 'gelen'], postalanacak: ['Postalanacak Evraklar', x => x.tur === 'giden' && on(x) && !x.posta], postalanan: ['Postalananlar', x => x.posta], giden: ['Giden Evraklar', x => x.tur === 'giden' && on(x)], ic: ['Kurum İçi Yazılar', x => x.tur === 'ic' && on(x)], ara: ['Evrak Arama', x => true]
};
const G = { 'İşlem Bekleyen Evraklar': ['kutu', 'imza', 'paraf', 'taslak'], 'İşlem Yaptıklarım': ['imzaladim', 'parafladim', 'surec', 'iade', 'havale', 'klasor', 'hazir'], 'Birim Evrakları': ['gelen', 'postalanacak', 'postalanan', 'giden', 'ic'] };
const bt = (f, l) => `<button onclick="${f}">${l}</button>`, ac_ = (l, i) => `<details class="ac"><summary>${l}</summary><div>${i}</div></details>`;
function bar2() { $('u').innerHTML = `<header>${logoKutu()}<b style="flex:1 1 220px">ANKADER Elektronik Belge Yönetim Sistemi<br><small>${DERNEK}</small></b><span>${e(BEN)}</span></header><div class="arac">${bt('ana()', 'Ana sayfa')}${ac_('Evrak İşlemleri', bt("yeniYazi('giden')", 'Evrak Oluştur') + bt("yeniYazi('giden')", 'Giden Evrak Kayıt') + bt("yeniYazi('gelen')", 'Gelen Evrak Kayıt') + bt("yeniYazi('ic')", 'Olur / Kurum İçi Yazı') + bt("liste('ara')", 'Evrak Arama'))}${ac_('Teşkilat / Kişi Tanımları', bt('kurumlar()', 'Dış Kurumlar'))}${bas() ? ac_('Kullanıcı İşlemleri', bt('kullanicilar()', 'Kullanıcılar') + bt('dernek()', 'Dernek Bilgileri')) : ''}${ac_('Kişisel İşlemlerim', bt('sifreEkrani()', 'Şifre Değiştir') + bt('cikis()', 'Çıkış'))}</div>`;
$('n').innerHTML = Object.entries(G).map(([g, l]) => `<h4>${g}</h4>` + l.map(t => bt(`liste('${t}')`, `${V[t][0]} (${K.filter(V[t][1]).length})`)).join('')).join('') }
function liste2(t) { tab = V[t] ? t : 'ara'; bar2(); const r = K.map((x, i) => [x, i]).filter(([x]) => V[tab][1](x));
$('m').innerHTML = `<div class="kart"><h3>${V[tab][0]}</h3>${tab === 'ara' ? '<input placeholder="Konu, kurum veya sayı ara" oninput="for(const s of document.querySelectorAll(\'tbody tr\'))s.hidden=!s.textContent.toLocaleLowerCase(\'tr\').includes(this.value.toLocaleLowerCase(\'tr\'))">' : ''}<div class="tablo"><table><tbody>${r.map(([x, i]) => `<tr><td>${e(x.no || D(x).toUpperCase())}</td><td>${e(x.y)}</td><td>${e(x.k)}</td><td>${bt(`ac(${i})`, tab === 'imza' ? '✍ İmzala' : 'Aç')}</td></tr>`).join('') || '<tr><td>Kayıt yok.</td></tr>'}</tbody></table></div></div>` }
const SEKME = ['Bilgileri', 'Editör', 'Ekleri', 'İlgileri', 'Evrak Notları', 'Şablon'];
function sek(n) { document.querySelectorAll('.sayfa').forEach((s, i) => s.hidden = i !== n); document.querySelectorAll('.sekme button').forEach((s, i) => s.className = i === n ? 'sec' : '') }
const al = (l, h) => `<label class="al"><span>${l}</span>${h}</label>`, sc = (id, l) => `<select id="${id}">${opt(l)}</select>`;
function sablon(m) { $('ed').innerText = m; sek(1) }
function yeniYazi2(t) { bar(); const g = t === 'gelen'; $('m').innerHTML = `<div class="kart"><h3>${g ? 'Gelen Evrak Kayıt' : 'Evrak Oluştur'}</h3><div class="sekme">${SEKME.map((s, i) => bt(`sek(${i})`, s)).join('')}<i></i>${g ? '' : bt(`kaydet('${t}',0)`, 'PDF Önizleme')}${bt(`kaydet('${t}',0)`, 'Kaydet')}${g ? '' : bt(`kaydet('${t}',1)`, 'Kaydet ve Onaya Sun')}</div><p id="h" role="alert"></p>
<div class="sayfa">${al('Konu Kodu *', sc('kb', KONU))}${al('Konu *', '<input id="k" class="z">')}${al('Klasör *', sc('ks', KONU))}${al('Evrak Türü', sc('tr', ['Resmî Yazışma', 'Dilekçe', 'Davet', 'Olur']))}${al('Kayıt Tarihi', `<input disabled value="${new Date().toLocaleDateString('tr-TR')}">`)}${al('Gizlilik Derecesi', sc('gz', ['Yok', 'Hizmete Özel', 'Gizli']))}${al('İvedilik', sc('iv', ['Normal', 'İvedi', 'Günlüdür']))}${al('Miat', '<input id="mi" type="date">')}
${al((g ? 'Geldiği Yer' : 'Gereği') + ' *', t === 'ic' ? sc('y', BIRIM) : `<input id="y" class="z" list="kl"><datalist id="kl">${opt(KURUM)}</datalist>`)}${g ? al('Evrak Sayısı', '<input id="no">') : `<fieldset><legend>Bilgi (birimler)</legend>${BIRIM.map(b => `<label><input type="checkbox" class="dg" value="${b}"> ${b}</label>`).join('')}</fieldset>${al('Onay Akışı: Paraf', sc('pr', ['Paraf yok', ...KUL.map(k => k.a)]))}${al('İmza', `<input disabled value="${e(B.baskan)}">`)}`}</div>
<div class="sayfa" hidden>${arac()}<div id="ed" contenteditable></div></div>
<div class="sayfa" hidden>${al('Ek dosyalar', '<input type="file" id="ek" multiple>')}</div>
<div class="sayfa" hidden>${al('İlgi', '<textarea id="il" rows="3"></textarea>')}${al('Görevli / irtibat', '<textarea id="ir" rows="2"></textarea>')}</div>
<div class="sayfa" hidden>${al('Not (yazıda görünmez)', '<textarea id="nt" rows="3"></textarea>')}</div>
<div class="sayfa" hidden>${bt("sablon('... tarihinde yapılacak programımıza teşriflerinizi arz ederiz.')", 'Davet')} ${bt("sablon('... hususunda gereğini arz ederiz.')", 'Talep')} ${bt("sablon('Verdiğiniz destek için teşekkür ederiz.')", 'Teşekkür')}</div></div>`; sek(0) }
function kaydet2(t, sun) { const v = i => $(i)?.value.trim() || ''; if (!v('y') || !v('k')) { $('h').textContent = 'Konu ve Gereği / Geldiği Yer alanlarını doldurun.'; return }
const g = t === 'gelen', p = v('pr') && v('pr') !== 'Paraf yok' ? v('pr') : '';
K.push({ tur: t, kim: BEN, p, taslak: !g, d: g ? 'onayli' : sun ? (p ? 'paraf' : 'imza') : 'taslak', no: v('no'), kod: v('kb').split(' ')[0], y: v('y'), k: v('k'), il: v('il'), ir: v('ir'), nt: v('nt'), m: $('ed').innerHTML, ek: [...$('ek').files].map(f => f.name), dg: [...document.querySelectorAll('.dg:checked')].map(c => c.value) }); ac(K.length - 1) }
function islemler(i) { const x = K[i], d = D(x), y = (a, l) => bt(`yap(${i},'${a}')`, l); let h = x.nt ? `<p class="gizle">Not: ${e(x.nt)}</p>` : '';
if (d === 'taslak') h += y('sun', 'Onaya Sun'); if (d === 'paraf' && x.p === BEN) h += y('paraf', 'Parafla') + y('iade', 'İade Et'); if (d === 'imza' && bas()) h += y('imza', 'İmzala ve Sayı Ver') + y('iade', 'İade Et');
if (d === 'onayli') { if (x.tur === 'giden' && !x.posta) h += y('posta', 'Postala'); if (bas()) h += `<select id="hv">${opt(BIRIM)}</select>` + y('havale', 'Havale Et'); if (!x.kapali) h += y('kapat', 'Klasöre Kaldır') }
if (bas()) h += bt(`sil(this,K,${i},()=>liste(tab))`, 'Sil'); return h }
function yap(i, a) { const x = K[i]; if (a === 'sun') x.d = x.p ? 'paraf' : 'imza'; if (a === 'paraf') { x.d = 'imza'; x.parafci = BEN } if (a === 'iade') { x.d = 'taslak'; x.iadeci = BEN } if (a === 'posta') x.posta = true; if (a === 'kapat') x.kapali = true; if (a === 'havale') { x.havale = $('hv').value; x.havEden = BEN } if (a === 'imza') { x.d = 'onayli'; x.imzaci = BEN; onay(i); return } ac(i) }
let acik = null;
const br = s => e(s).replace(/\n/g, '<br>');
const yazanBlok = x => { const a = x.kim || BEN, k = KISI[a] || {}; return `${e(x.yazAd || k.as || a)}<br>${e(x.yazUn ?? k.un ?? '')}` };
const imzaBlok = x => (x.sb === 'Olur' || x.sb === 'Onay' ? `<b>${x.sb === 'Olur' ? 'OLUR' : 'ONAY'}</b><br>${x.tarih || '…/…/……'}<br><br>` : '') + `${e(B.baskan)}<br>${e(B.unvan)}`;
const son = x => ((x.sb === 'Olur' || x.sb === 'Onay') && x.paraflar?.length ? `<p class="paraf">Paraf: ${x.paraflar.map(e).join(', ')}</p>` : '') + (x.ir ? `<p>Görevli / İrtibat:<br>${br(x.ir)}</p>` : '') + (x.ek?.length ? '<p>Ek:<br>' + x.ek.map((a, n) => `${n + 1}- <a href="/api/ebys/dosya?id=${x.id}&n=${n}">${e(a)}</a>`).join('<br>') + '</p>' : '') + (x.dg?.length ? '<p>Dağıtım:<br>' + x.dg.map(e).join('<br>') + '</p>' : '');
function sayfa(x, ed) { return `<div class="a4"><div class="bas"><img src="${logo}" alt="Logo"><b>${DERNEK}</b><img src="${L2}" alt="ANKADER"></div>
<div class="orta-a4"><div class="ust"><div><b>Sayı : ${e(x.no)}</b><br>Konu : <span id="sk">${e(x.k)}</span></div><span>${x.tarih || new Date().toLocaleDateString('tr-TR').replace(/\./g, '/')}</span></div>
<p class="muh"><b id="sm">${e(x.y)}</b></p><p id="si">${x.il ? 'İlgi: ' + e(x.il) : ''}</p><div class="mt" ${ed ? 'id="ed" contenteditable' : ''}>${x.m || ''}</div>
${x.tur === 'gelen' ? '' : `<div class="imza" id="yzn" ${x.sb === 'Olur' ? '' : 'hidden'}>${yazanBlok(x)}</div><div class="imza" id="sim">${imzaBlok(x)}</div>`}<div id="se">${son(x)}</div></div>
<div class="alt-a4"><div><p>${e(B.not)}</p>Adres: ${e(B.adres)}<br>Tel: ${e(B.tel)}<br>Kütük No: ${e(B.kutuk)}<br>Mail Adresi: ${e(B.mail)}</div>${qrKutu(x)}<img src="${ALT}" alt="Okul binası"></div></div>${ed ? '' : ekSayfa(x)}<p class="gizle" id="tas" role="alert"></p>` }
function fit() { const p = document.querySelector('.a4'); if (!p || !p.offsetParent) return; const o = p.querySelector('.orta-a4'); let f = 12; o.style.fontSize = f + 'pt'; while (o.scrollHeight > o.clientHeight + 1 && f > 8) { f -= .5; o.style.fontSize = f + 'pt' }
$('tas').textContent = o.scrollHeight > o.clientHeight + 1 ? 'Metin tek A4 sayfasına sığmıyor, lütfen kısaltın.' : ''; p.style.zoom = 1; p.style.zoom = Math.min(1, ($('m').clientWidth - 60) / p.offsetWidth) }
function topla(t) { const v = i => $(i)?.value.trim() || '', eski = K[acik?.i] || K.find(k => k.id && k.id === acik?.id), p = v('pr') && v('pr') !== 'Paraf yok' ? v('pr') : '', f = secili.map(a => a.name);
return { tur: t, kim: BEN, p, no: v('no'), kod: v('kb').split(' ')[0], kb: v('kb'), ks: v('ks'), iv: v('iv'), y: v('y'), k: v('k'), il: v('il'), ir: v('ir'), nt: v('nt'), sb: v('sb'), cv: v('cv'), pl: [...document.querySelectorAll('.pr:checked')].map(c => c.value), m: $('ed')?.innerHTML || '', ek: [...new Set([...(eski?.ek || []), ...f])], dg: [...document.querySelectorAll('.dg:checked')].map(c => c.value) } }
function koy(t, d) { const x = { ...topla(t), d, taslak: d !== 'onayli' }; if (acik.i == null) acik.i = K.push(x) - 1; else K[acik.i] = x; return acik.i }
function sakla() { try { localStorage.setItem('ebys', JSON.stringify({ K, S: SIRA })) } catch (_) { } }
function oto() { if (!acik || acik.t === 'gelen' || !$('ed') || !($('k').value.trim() || $('y').value.trim() || $('ed').innerText.trim())) return; koy(acik.t, 'taslak'); sakla(); $('oto').textContent = 'Taslaklara kaydedildi: ' + new Date().toLocaleTimeString('tr-TR') }
setInterval(oto, 30000);
const bar0 = bar; bar = () => { oto(); acik = null; bar0(); sakla() };
const giris0 = giris; giris = h => { oto(); acik = null; giris0(h) };
const sek0 = sek; sek = n => { sek0(n); if (n === 1 && $('ed')) { const x = topla(acik?.t || 'giden'); $('sk').textContent = x.k; $('sm').textContent = x.y; $('si').textContent = x.il ? 'İlgi: ' + x.il : ''; $('se').innerHTML = son(x); fit() } };
// Sekmeli (yeniYazi2) formu ve kaydet2 asıl uygulama olur; PHP'deki
// "yeniYazi = yeniYazi2" bağlantısının karşılığı.
yeniYazi = yeniYazi2; kaydet = kaydet2;
const yeni0 = yeniYazi; yeniYazi = (t, i) => { yeni0(t); const x = i == null ? { tur: t } : K[i];
document.querySelectorAll('.sayfa')[1].innerHTML = arac() + '<p id="oto" class="gizle">Yazı 30 saniyede bir taslaklara kaydedilir.</p>' + sayfa(x, 1); $('ed').oninput = fit;
if (i != null) { for (const a of ['kb', 'ks', 'iv', 'y', 'k', 'il', 'ir', 'nt', 'no']) if ($(a) && x[a]) $(a).value = x[a]; if ($('pr') && x.p) $('pr').value = x.p; document.querySelectorAll('.dg').forEach(c => c.checked = x.dg?.includes(c.value)) }
acik = { t, i } };
kaydet = (t, sun) => { if (!$('y').value.trim() || !$('k').value.trim()) { $('h').textContent = 'Konu ve Gereği / Geldiği Yer alanlarını doldurun.'; return }
const i = koy(t, t === 'gelen' ? 'onayli' : sun ? ($('pr')?.value !== 'Paraf yok' ? 'paraf' : 'imza') : 'taslak'); acik = null; ac(i) };
function ac(i) { const x = K[i]; bar(); $('m').innerHTML = `<div class="gizle"><button class="ince" onclick="liste(tab)">Listeye dön</button> <button onclick="window.print()">🖨 Yazdır (A4)</button> ${D(x) === 'taslak' && x.tur !== 'gelen' ? bt(`yeniYazi('${x.tur}',${i})`, 'Düzenle') : ''} ${islemler(i)}</div>${sayfa(x)}`; fit() }
function imzaSayfasi(i) { const x = K[i]; bar(); $('m').innerHTML = `<div class="kart gizle"><h3>İmza Ekranı</h3><p>${e(x.k)} · ${e(x.y)}</p><p>İmzalayan: <b>${e(B.baskan)}</b>, ${e(B.unvan)}</p><label>İade notu (iade edecekseniz)<input id="imnot"></label><p id="h" role="alert"></p><button onclick="imzala(${i})">✍ İmzala ve Sayı Ver</button> <button class="ince" onclick="iadeEt(${i})">İade Et</button> <button onclick="window.print()">📄 PDF olarak gör / kaydet</button> <button class="ince" onclick="liste('imza')">Listeye dön</button></div>${sayfa(x)}`; fit() }
function imzala(i) { if ($('imsifre').value !== PAROLA) { $('h').textContent = 'Şifre yanlış.'; return } const x = K[i]; x.d = 'onayli'; x.imzaci = BEN; onay(i) }
function iadeEt(i) { const x = K[i]; x.d = 'taslak'; x.iadeci = BEN; x.nt = 'İade: ' + $('imnot').value; ac(i) }
const ac0 = ac; ac = i => D(K[i]) === 'imza' && bas() ? imzaSayfasi(i) : ac0(i);
const yap0 = yap; yap = (i, a) => { yap0(i, a); if (a === 'sun' && D(K[i]) === 'imza' && bas()) liste('imza') };
kaydet = (t, sun) => { if (!$('y').value.trim() || !$('k').value.trim()) { $('h').textContent = 'Konu ve Gereği / Geldiği Yer alanlarını doldurun.'; return }
const p = !!$('pr') && $('pr').value !== 'Paraf yok', i = koy(t, t === 'gelen' ? 'onayli' : sun ? (p ? 'paraf' : 'imza') : 'taslak'); acik = null; sun && !p && bas() ? liste('imza') : ac(i) };
const yok = () => false;
for (const [k, a, f] of [['koordine', 'Koordine Bekleyenler'], ['kontrol', 'Kontrol Bekleyenler'], ['takip', 'Takibimdeki Evraklar', x => x.kim === BEN], ['onaylar', 'Onaylar'], ['cevap', 'Cevapladıklarım'], ['kontrolEt', 'Kontrol Ettiklerim'], ['koordinePar', 'Koordine Parafladıklarım'], ['teslimBek', 'Teslim Alınmayı Bekleyenler'], ['teslim', 'Teslim Alınanlar'], ['birimHavale', 'Birim Havale Edilenler', x => x.havale], ['birimIade', 'Birime İade Edilenler', x => x.iadeci]]) V[k] = [a, f || yok];
const MENU = [['📋', 'İşlem Bekleyen Evraklar', ['kutu', 'imza', 'paraf', 'koordine', 'kontrol', 'takip', 'taslak', 'onaylar']], ['✅', 'İşlem Yaptıklarım', ['imzaladim', 'parafladim', 'surec', 'cevap', 'iade', 'havale', 'klasor', 'kontrolEt', 'koordinePar', 'hazir']], ['🗂️', 'Birim Evrakları', ['gelen', 'postalanacak', 'postalanan', 'teslimBek', 'teslim', 'birimHavale', 'birimIade', 'giden', 'ic']]];
const DURUM = { taslak: 'Taslak kaydedildi', paraf: 'Parafa sunuldu', imza: 'İmza bekliyor', onayli: 'Evrak imzalandı / kaydedildi' };
const damga = () => K.forEach(x => { x._s = D(x) + !!x.posta + (x.havale || ''); x.gor = GOR[x.id] });
const bildiri = () => K.map((x, i) => [x, i]).filter(([x]) => x.gor !== x._s).reverse();
function ciz() { const n = bildiri().length;
$('u').innerHTML = `<header><div class="marka"><span>${logoKutu()}</span><div><b>ANKADER</b><small>ELEKTRONİK BELGE YÖNETİM SİSTEMİ</small></div></div><div class="hdr-ara">${bt("liste('ara')", '🔍 Evrak Ara...')}${bt('ana()', `🔔${n ? ' (' + n + ')' : ''}`)}<div class="kul"><span class="avatar">${e(String(BEN).slice(0, 1).toUpperCase())}</span><span><b>${e(BEN)}</b><br><small>Uygulama Sayfası</small></span></div>${bt('boy(.1)', 'A+')}${bt('boy(-.1)', 'A−')}</div></header><div class="arac">${ac_('📄 Evrak İşlemleri', bt("yeniYazi('giden')", 'Evrak Oluştur') + bt("yeniYazi('giden')", 'Giden Evrak Kayıt') + bt("yeniYazi('gelen')", 'Gelen Evrak Kayıt') + bt("yeniYazi('ic')", 'Olur Yazısı Oluştur') + bt("liste('ara')", 'Evrak Arama'))}${ac_('🏛️ Teşkilat/Kişi Tanımları', bt('kurumlar()', 'Dış Kurumlar'))}${ac_('📁 Klasör İşlemleri', bt("liste('klasor')", 'Klasöre Kaldırılanlar'))}${bas() ? ac_('👤 Kullanıcı İşlemleri', bt('kullanicilar()', 'Kullanıcılar') + bt('dernek()', 'Dernek Bilgileri')) : ''}${ac_('⚙️ Kişisel İşlemlerim', bt('sifreEkrani()', 'Şifre Değiştir') + bt('cikis()', 'Çıkış'))}${ac_('📊 Raporlar', bt('rapor()', 'Evrak Sayıları'))}${bas() ? ac_('👥 Amir İşlemleri', bt("liste('imza')", 'İmza Bekleyenler')) : ''}</div>`;
$('n').innerHTML = `<div class="mb">Menü</div><p class="kurum">${DERNEK}</p><h4>▸ Kişisel Arşiv</h4>` + MENU.map(([s, g, l]) => `<h4>${s} ${g}</h4>` + l.map(t => bt(`liste('${t}')`, `${V[t][0]} (${K.filter(V[t][1]).length})`)).join('')).join('') + `<h4>📕 ${bt("liste('klasor')", 'Kapatma İşlemleri')}</h4><h4>${bt('ana()', `<span class="bld">❗ Bildirimler (${n})</span>`)}</h4>` }
bar = () => { oto(); acik = null; damga(); ciz(); sakla() };
function sil_b(i) { K[i].gor = K[i]._s; ana() }
function ana2() { bar(); const p = (s, t, i) => `<section class="panel ${s}"><h3>${t}</h3><div>${i}</div></section>`;
const adSoyad = bas() ? e(B.baskan) : e(BEN), bugun = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const bekleyen = K.filter(x => ['paraf', 'imza'].includes(D(x))).length, onayli = K.filter(x => D(x) === 'onayli').length, imzali = K.filter(x => D(x) === 'onayli' && x.tur !== 'gelen').length;
const parImza = bas() ? 'imza' : 'paraf';
const duyuru = p('p-mor', '📢 Duyurular', 'Listelenecek Veri Bulunamamıştır.');
const bildirimHtml = bildiri().map(([x, i]) => `<div class="bil"><div><b>${DURUM[D(x)]} <span>(${e(x.z)})</span></b><br>${e(x.no)} ${e(x.k)} konulu evrak · ${e(x.y)} ${bt('ac(' + i + ')', 'Aç')}</div><button class="x" aria-label="Bildirimi kaldır" onclick="sil_b(${i})">✕</button></div>`).join('') || 'Bildirim yok.';
const sik = `<div class="hizli">${bt("yeniYazi('giden')", '<i>📄</i>Evrak<br>Oluştur')}${bt("liste('ara')", '<i>🔎</i>Evrak<br>Arama')}${bt("yeniYazi('gelen')", '<i>📥</i>Gelen Evrak<br>Kayıt')}${bt("liste('" + parImza + "')", '<i>🖊</i>Paraf /<br>İmza')}</div>`;
const profilHtml = `<div class="sik">Kullanıcı Adı: <b>${e(BEN)}</b> &nbsp; Ad Soyad: <b>${adSoyad}</b> &nbsp; Birim: <b>${e(BIRIMIM || '—')}</b></div>` + (bas() ? `<p class="sik">Unvan: <b>${e(B.unvan)}</b></p>` : '') + `<p class="sik">Varsayılan Tema</p><div class="sik">${['Varsayılan', 'Alternatif', 'Açık'].map((t, i) => bt('tema(' + i + ')', t)).join('')}</div>`;
const yardimHtml = '<p><a href="https://ankader.org" target="_blank" rel="noopener">ankader.org</a></p><p>Yardım: İmza için Amir İşlemleri, taslak için Taslak Evraklar. Paraf bekleyen evraklar sol menüde listelenir.</p>';
$('m').innerHTML = `<div class="hosgeldin"><b>Hoş Geldiniz, Sayın ${adSoyad}</b><span>ANKADER EBYS Yönetim Paneli · ${bugun}</span></div>` +
`<div class="grid3">${duyuru}${p('p-amber', '🔔 Bildirimler', bildirimHtml)}${p('p-rose', '⭐ Sık Kullanılan Üst Menüler', sik)}</div>` +
`<div class="grid2" style="margin-top:16px">${p('p-green', '👤 Profil', profilHtml)}${p('p-blue', '📎 Yardımcı Bağlantılar & Kılavuz', yardimHtml)}</div>` +
`<div class="durum-cubugu"><div><b>${K.length}</b><span>Toplam Evrak</span></div><div><b>${bekleyen}</b><span>Bekleyen</span></div><div><b>${imzali}</b><span>İmzalanan</span></div><div><b>${onayli}</b><span>Onaylanan</span></div></div>` }
function rapor() { bar(); $('m').innerHTML = `<div class="kart"><h3>Evrak Sayıları</h3><p>Gelen: ${K.filter(V.gelen[1]).length}<br>Giden: ${K.filter(V.giden[1]).length}<br>Kurum içi: ${K.filter(V.ic[1]).length}<br>Taslak: ${K.filter(V.taslak[1]).length}</p></div>` }
let zm = 1; function boy(d) { zm = Math.min(1.3, Math.max(.8, zm + d)); document.body.style.zoom = zm }
function tema(n) { const d = document.documentElement; d.classList.toggle('alt', n === 1); d.dataset.theme = n === 2 ? 'light' : ''; try { localStorage.setItem('tema', n) } catch (_) { } }
let t0 = 0; try { t0 = +localStorage.getItem('tema') || 0 } catch (_) { } tema(t0);
let KAP = {}; try { KAP = JSON.parse(localStorage.getItem('menu')) || {} } catch (_) { }
function ackapa(id) { KAP[id] = !KAP[id]; try { localStorage.setItem('menu', JSON.stringify(KAP)) } catch (_) { } menuCiz() }
function menuCiz() { const n = $('n'); n.classList.toggle('dar', !!KAP.tum);
if (KAP.tum) { n.innerHTML = `<button title="Menüyü aç" onclick="ackapa('tum')">▶</button>`; return }
const say = t => K.filter(V[t][1]).length;
const grup = (id, ikon, ad, l, top) => `<button class="grup" aria-expanded="${!KAP[id]}" onclick="ackapa('${id}')"><span>${ikon}</span><b>${ad}${top ? ` (${l.reduce((a, t) => a + say(t), 0)})` : ''}</b><span>${KAP[id] ? '▸' : '▾'}</span></button><div class="icm" ${KAP[id] ? 'hidden' : ''}>${l.map(t => `<button class="${t === tab ? 'on' : ''}" onclick="liste('${t}')">${V[t][0]} (${say(t)})</button>`).join('')}</div>`;
n.innerHTML = `<div class="mb"><span>Menü</span><button title="Menüyü kapat" onclick="ackapa('tum')">◀</button></div><p class="kurum">${DERNEK}</p>` + grup('arsiv', '▸', 'Kişisel Arşiv', ['taslak', 'hazir']) + MENU.map(([ikon, ad, l], i) => grup('g' + i, ikon, ad, l, i === 0)).join('') + grup('kapat', '📕', 'Kapatma İşlemleri', ['klasor'], true) + `<button class="grup" onclick="ana()"><span>❗</span><b class="bld">Bildirimler (${bildiri().length})</b></button>` }
const ciz0 = ciz; ciz = () => { ciz0(); menuCiz() };
document.addEventListener('click', ev => document.querySelectorAll('details.ac[open]').forEach(d => d.contains(ev.target) || (d.open = false)));
let kuyruk = Promise.resolve(), GOR = {}; try { GOR = JSON.parse(localStorage.getItem('gor')) || {} } catch (_) { }
const idx = id => K.findIndex(x => x.id === id);
async function api(is, v = {}, f = [], pdf) { const d = new FormData(); d.append('t', CSRF); d.append('is', is); d.append('v', JSON.stringify(v)); f.forEach(a => d.append('ek[]', a)); if (pdf) d.append('pdf', pdf, 'evrak.pdf');
try { const r = await (await fetch('/api/ebys', { method: 'POST', body: d })).json(); if (r.hata) { alert(r.hata); return null }
if (r.ben) { BEN = r.ben; ADMIN = r.admin; BIRIMIM = r.birim; K.splice(0, K.length, ...r.K); KURUM.splice(0, KURUM.length, ...r.KURUM); KUL.splice(0, KUL.length, ...r.KUL); Object.assign(B, r.B); Object.assign(KISI, r.KISI); if (r.logo) logo = r.logo } return r } catch (_) { alert('Sunucuya ulaşılamadı.'); return null } }
sakla = () => { };
V.kutu[1] = x => on(x) && (x.havale === BIRIMIM || (x.tur === 'ic' && (x.y === BIRIMIM || x.dg?.includes(BIRIMIM))));
function gonder(a, sun) { const x = topla(a.t), f = secili.splice(0);
return kuyruk = kuyruk.then(async () => { a.id ??= K[a.i]?.id || 0; const r = await api('kaydet', { id: a.id, x, sun }, f); if (r) a.id = r.id; else secili.unshift(...f); return r }) }
oto = () => { if (!acik || acik.t === 'gelen' || !$('ed') || !($('k').value.trim() || $('y').value.trim() || $('ed').innerText.trim())) return; gonder(acik, false).then(r => { if (r && $('oto')) $('oto').textContent = 'Taslaklara kaydedildi: ' + new Date().toLocaleTimeString('tr-TR') }) };
kaydet = async (t, sun) => { if (!$('y').value.trim() || !$('k').value.trim()) { $('h').textContent = 'Konu ve Gereği / Geldiği Yer alanlarını doldurun.'; return }
const a = acik || { t }; acik = null; const r = await gonder(a, !!sun); if (!r) { acik = a; return } const i = idx(r.id); sun && D(K[i]) === 'imza' && bas() ? liste('imza') : ac(i) };
const islem = async (i, v) => { const id = K[i].id; if (await api('yap', { id, ...v })) idx(id) < 0 ? ana() : v.a === 'sun' && D(K[idx(id)]) === 'imza' && bas() ? liste('imza') : ac(idx(id)) };
yap = (i, a) => islem(i, { a, hv: $('hv')?.value });
imzala = i => islem(i, { a: 'imza', s: $('imsifre').value });
iadeEt = i => islem(i, { a: 'iade', not: $('imnot').value });
sil = async (b, l, i, sonra) => { if (b.textContent !== 'Silmek için tekrar basın') { b.textContent = 'Silmek için tekrar basın'; return } if (await api(l === K ? 'sil' : 'kulsil', { id: l[i].id })) sonra() };
sil_b = i => { GOR[K[i].id] = K[i]._s; try { localStorage.setItem('gor', JSON.stringify(GOR)) } catch (_) { } ana() };
dene = async () => { if (await api('giris', { a: $('ka').value.trim(), s: $('sf').value })) ana() };
async function cikis() { oto(); await kuyruk; await api('cikis'); location.reload() }
kurumEkle = async () => { const a = $('yk').value.trim(); if (a && await api('kurum', { ad: a })) kurumlar() };
kullanicilar = () => { bar(); $('m').innerHTML = `<div class="kart"><h3>Kullanıcılar</h3><label>Kullanıcı adı<input id="ua"></label><label>Şifre (en az 8)<input id="us" type="password" autocomplete="new-password"></label><label>Birim<select id="ub">${opt(BIRIM)}</select></label><label>Ad Soyad<input id="uas"></label><label>Ünvan<input id="uun" placeholder="Örn. Genel Sekreter"></label><p><small>Mevcut kullanıcının bilgisini güncellerken şifreyi boş bırakabilirsiniz.</small></p><button onclick="kulEkle()">Oluştur / güncelle</button><table>${KUL.map((k, i) => `<tr><td>${e(k.a)}</td><td>${e(KISI[k.a]?.as || '')}<br><small>${e(KISI[k.a]?.un || '')}</small></td><td>${e(k.b)}</td><td>${k.id > 1 ? bt(`sil(this,KUL,${i},kullanicilar)`, 'Sil') : 'Başkan'}</td></tr>`).join('')}</table></div>` };
kulEkle = async () => { if (await api('kul', { a: $('ua').value.trim(), s: $('us').value, b: $('ub').value, as: $('uas').value.trim(), un: $('uun').value.trim() })) kullanicilar() };
sifreDegis = async () => { if ($('s2').value !== $('s3').value) { $('h').textContent = 'Yeni şifreler aynı değil.'; return } if (await api('sifre', { e: $('s1').value, y: $('s2').value })) $('h').textContent = 'Şifreniz değiştirildi.' };
const AL = { baskan: 'Yönetim Kurulu Başkanı', unvan: 'Unvan', adres: 'Adres', tel: 'Telefon', kutuk: 'Kütük No', mail: 'E-posta', not: 'Alttaki kırmızı not' };
dernek = () => { bar(); $('m').innerHTML = `<div class="kart"><h3>Dernek bilgileri</h3>${Object.entries(AL).map(([k, l]) => `<label>${l}<input id="b_${k}" value="${e(B[k])}"></label>`).join('')}<label>Logo (PNG/JPG)<input type="file" accept="image/png,image/jpeg" onchange="logoSec(this)"></label><button onclick="ayarKaydet()">Kaydet</button></div>` };
async function ayarKaydet() { if (await api('ayar', { B: Object.fromEntries(Object.keys(AL).map(k => [k, $('b_' + k).value])) })) ana() }
logoSec = i => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { if (await api('ayar', { logo: r.result })) ana() }; r.readAsDataURL(f) };
let secili = [];
const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return `<img src="${q.createDataURL(4, 0)}" alt="QR kod">` };
const qrKutu = x => x.dk ? `<div class="qr">${qr(`${location.origin}/ebys/dogrula?kod=${x.dk}`)}<small>Doğrulama kodu<br>${e(x.dk)}</small></div>` : '<div class="qr"><small>QR kod imzadan sonra oluşur</small></div>';
function ekSayfa(x) { if (!x.id) return ''; return (x.ek || []).map((a, n) => { const u = `/api/ebys/dosya?id=${x.id}&n=${n}`, t = a.split('.').pop().toLowerCase(), b = `<b>EK-${n + 1}: ${e(a)}</b>`;
if (['jpg', 'jpeg', 'png'].includes(t)) return `<div class="a4 ek">${b}<img src="${u}&goster=1" alt="${e(a)}"></div>`;
return `<div class="gizle kart">${b} · <a href="${u}${t === 'pdf' ? '&goster=1' : ''}" target="_blank">Aç / yazdır</a>${t === 'pdf' ? `<iframe src="${u}&goster=1" title="${e(a)}" style="width:100%;height:600px;border:0"></iframe>` : ''}</div>` }).join('') }
function sayfala(p) { const o = p.querySelector('.orta-a4'), mt = o.querySelector('.mt');
for (const h of mt.innerHTML.split(/<br\s*\/?>|(?=<(?:div|p|ul|ol)\b)/)) { const d = document.createElement('div'); d.className = 'mt'; d.innerHTML = h || '<br>';
const parca = d.textContent.length > 700 ? d.textContent.match(/[^.!?]+[.!?]*\s*/g).reduce((l, c) => { l.length && l.at(-1).length < 400 ? l[l.length - 1] += c : l.push(c); return l }, []) : null;
if (parca) for (const m of parca) { const k = document.createElement('div'); k.className = 'mt'; k.textContent = m; mt.before(k) } else mt.before(d) }
mt.remove(); const l = [...o.children]; o.innerHTML = ''; let s = p, c = o;
for (const el of l) { c.append(el); if (c.scrollHeight > c.clientHeight + 1 && c.children.length > 1) { const n = s.cloneNode(true); n.querySelector('.bas')?.remove(); c = n.querySelector('.orta-a4'); c.innerHTML = ''; s.after(n); s = n; c.append(el) } } }
fit = () => { const p = document.querySelector('.a4'); if (!p || !p.offsetParent) return; if (!p.querySelector('#ed') && !p.dataset.s) { p.dataset.s = 1; sayfala(p) }
document.querySelectorAll('.a4').forEach(a => { a.style.zoom = 1; a.style.zoom = Math.min(1, ($('m').clientWidth - 60) / a.offsetWidth) }) };
const yeni1 = yeniYazi; yeniYazi = (t, i) => { secili = []; yeni1(t, i); const g = $('ek'), p = document.createElement('p'); g.after(p);
const yaz = () => p.textContent = 'Ekler: ' + ([...(K[i]?.ek || []), ...secili.map(f => f.name)].join(', ') || 'yok'); yaz(); g.onchange = () => { secili.push(...g.files); g.value = ''; yaz() } };
/* ---- Ek görüntüleyici ---- */
let ekList = [];
const uzanti = a => a.split('.').pop().toLowerCase(), gorunur = a => ['pdf', 'jpg', 'jpeg', 'png'].includes(uzanti(a));
const kayitliEkler = x => x?.id ? (x.ek || []).map((ad, n) => ({ ad, url: `/api/ebys/dosya?id=${x.id}&n=${n}` })) : [];
function ekPanel(kutu, l) { ekList = l;
kutu.innerHTML = `<b>📎 Ekler (${l.length})</b>` + (l.map((a, n) => `<div class="satir"><span>EK-${n + 1}: ${e(a.ad)}${a.file ? ' <small>(henüz kaydedilmedi)</small>' : ''}</span>${gorunur(a.ad) ? `<button type="button" onclick="ekGoster(this,${n})">👁 Görüntüle</button>` : ''}<a href="${a.url}" download="${e(a.ad)}">İndir</a>${a.file ? `<button type="button" class="ince" onclick="ekKaldir(${n})">Kaldır</button>` : ''}</div>`).join('') || '<p>Henüz ek yok.</p>') + '<div class="onizle"></div>' }
function ekGoster(b, n) { const a = ekList[n], o = b.closest('.ekler').querySelector('.onizle'), u = a.file ? a.url : a.url + '&goster=1';
o.innerHTML = uzanti(a.ad) === 'pdf' ? `<iframe src="${u}" title="${e(a.ad)}"></iframe>` : `<img src="${u}" alt="${e(a.ad)}">`; o.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }
function ekKaldir(n) { const a = ekList[n], i = secili.indexOf(a.file);
if (i < 0) { alert('Bu ek kaydedilmiş veya kaydediliyor.'); return }
secili.splice(i, 1); URL.revokeObjectURL(a.url); ekList.splice(n, 1); ekPanel($('ekp'), ekList) }
const yeni2 = yeniYazi; yeniYazi = (t, i) => { yeni2(t, i); const g = $('ek'); if (!g) return;
const sayfaEk = g.closest('.sayfa'), eski = g.parentElement.nextElementSibling; if (eski && eski.tagName === 'P') eski.remove();
sayfaEk.querySelectorAll('p').forEach(p => p.textContent.startsWith('Ekler:') && p.remove());
const k = document.createElement('div'); k.id = 'ekp'; k.className = 'ekler'; sayfaEk.append(k); ekPanel(k, kayitliEkler(K[i]));
g.onchange = () => { for (const f of g.files) {
if (!['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx', 'pptx'].includes(uzanti(f.name)) || f.size > 10485760) { alert(f.name + ' eklenemedi (PDF, resim veya Office; en çok 10 MB).'); continue }
secili.push(f); ekList.push({ ad: f.name, file: f, url: URL.createObjectURL(f) }) }
g.value = ''; ekPanel(k, ekList) } };
/* ---- İmzalı yazının PDF'i ---- */
async function pdfYap(i) { const x = K[i], id = x.id, durum = $('pdfd');
if (!window.html2canvas || !window.jspdf) { alert('PDF kütüphanesi yüklenemedi. İnternet bağlantısını kontrol edin.'); return }
if (durum) durum.textContent = 'PDF hazırlanıyor…';
try { const sayfalar = [...$('m').querySelectorAll('.a4')];
await Promise.all(sayfalar.flatMap(s => [...s.querySelectorAll('img')]).map(r => r.decode().catch(() => { })));
const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
for (let n = 0; n < sayfalar.length; n++) { const c = await html2canvas(sayfalar[n], { scale: 2, backgroundColor: '#fff', onclone: (d, el) => { el.style.zoom = 1; el.style.margin = 0; el.style.boxShadow = 'none'; d.getElementById('m').style.animation = 'none'; d.body.style.zoom = 1; d.querySelectorAll('.a4').forEach(a => a.style.zoom = 1) } });
let w = 210, h = c.height * w / c.width; if (h > 297) { w = w * 297 / h; h = 297 }
if (n) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', (210 - w) / 2, 0, w, h) }
if (await api('pdf', { id }, [], pdf.output('blob'))) { const j = idx(id); if (j >= 0) ac(j) } else if (durum) durum.textContent = 'PDF kaydedilemedi.' }
catch (h) { console.error(h); if (durum) durum.textContent = 'PDF oluşturulamadı.' } }
const ac2 = ac; ac = i => { ac2(i); const x = K[i], bas_ = $('m').querySelector('.a4'); if (!bas_) return;
if (x.ek?.length) { const k = document.createElement('div'); k.id = 'ekp'; k.className = 'ekler kart gizle'; bas_.before(k); ekPanel(k, kayitliEkler(x)) }
if (D(x) === 'onayli' && (x.tur !== 'gelen' || x.ek?.length)) { const p = document.createElement('p'); p.className = 'gizle';
p.innerHTML = x.pdf ? `<b>${x.tur === 'gelen' ? 'Kaşeli' : 'İmzalı'} PDF hazır:</b> <a href="/api/ebys/pdf?id=${x.id}" target="_blank">Aç</a> · <a href="/api/ebys/pdf?id=${x.id}&indir=1">İndir</a>` : (bas() || (x.tur === 'gelen' && x.kim === BEN) ? `<button onclick="pdfYap(${i})">📄 PDF oluştur</button> ` : 'PDF henüz oluşturulmadı. ') + '<span id="pdfd" role="status"></span>';
bas_.before(p) } };
imzala = async i => { const id = K[i].id, s = await eminMisin(i, 'imza'); if (s === null) return; await islem(i, { a: 'imza', s }); const j = idx(id); if (j >= 0 && D(K[j]) === 'onayli') { await imzaKutla(K[j]); await pdfYap(j) } };
/* ---- Çoklu paraf, dağıtım kutusu, şablonlar ---- */
const secKutu = (baslik, sinif, l) => `<details class="sec"><summary>${baslik}</summary><div><label><input type="checkbox" onchange="tumu(this)"> <b>Tümünü seç</b></label>${l.map(a => `<label><input type="checkbox" class="${sinif}" value="${e(a)}" onchange="say(this)"> ${e(a)}</label>`).join('') || 'Kayıt yok.'}</div></details>`;
function say(c) { const d = c.closest('details'), n = d.querySelectorAll('.dg:checked,.pr:checked').length, s = d.querySelector('summary'); s.textContent = s.textContent.replace(/ \(\d+ seçili\)$/, '') + (n ? ` (${n} seçili)` : '') }
function tumu(c) { c.closest('details').querySelectorAll('.dg,.pr').forEach(k => k.checked = c.checked); say(c) }
const satir = (ad, h) => `<div class="al"><span>${ad}</span>${h}</div>`;
function olurSablon(tur, metin) { $('sb').value = tur; sablon(metin) }
const yeni3 = yeniYazi; yeniYazi = (t, i) => { yeni3(t, i); const x = i == null ? {} : K[i], s = document.querySelectorAll('.sayfa');
if (t !== 'gelen') { s[0].querySelector('fieldset')?.remove(); $('pr')?.closest('.al').remove();
s[0].insertAdjacentHTML('beforeend', satir('Dağıtım', secKutu('Dağıtım seçin', 'dg', [...BIRIM, ...KURUM])) + satir('Paraflayacaklar (sırayla)', secKutu('Kişi seçin', 'pr', KUL.map(k => k.a))) + satir('İmza Bloğu', sc('sb', ['Normal', 'Onay', 'Olur'])));
const pl = x.pl || (x.p ? [x.p] : []); document.querySelectorAll('.dg').forEach(c => c.checked = !!x.dg?.includes(c.value)); document.querySelectorAll('.pr').forEach(c => c.checked = pl.includes(c.value));
document.querySelectorAll('details.sec').forEach(d => say(d.querySelector('input'))); $('sb').value = x.sb || 'Normal';
s[5].insertAdjacentHTML('beforeend', ` <button onclick="olurSablon('Onay','... işleminin yapılması uygun görülmekte olup onaylarınıza arz ederim.')">Onay</button> <button onclick="olurSablon('Olur','... hususunu olurlarınıza arz ederim.')">Olur</button>`) } };
const sek1 = sek; sek = n => { sek1(n); if (n === 1 && $('sim')) { $('sim').innerHTML = imzaBlok({ sb: $('sb')?.value }); $('yzn').hidden = $('sb')?.value !== 'Olur'; $('yzn').innerHTML = yazanBlok(K[acik?.i] || {}); fit() } };
/* ---- Seri numaralı filigran ve işlem geçmişi ---- */
const seriNo = x => x.d === 'onayli' ? x.no : 'TASLAK';
const ac3 = ac; ac = i => { ac3(i); const x = K[i], y = seriNo(x);
$('m').querySelectorAll('.a4').forEach(a => a.insertAdjacentHTML('beforeend', `<div class="filigran" aria-hidden="true">${`<span>${e(y)}</span>`.repeat(4)}</div>`));
if (x.gecmis?.length) $('m').insertAdjacentHTML('beforeend', `<div class="kart gizle"><b>İşlem geçmişi</b><br>${x.gecmis.map(e).join('<br>')}</div>`) };
/* ---- Sayfa geçiş animasyonu ---- */
const GECIS = [[{ transform: 'translateX(60px)' }], [{ transform: 'translateY(50px)' }], [{ transform: 'scale(.85)' }], [{ transform: 'perspective(900px) rotateY(-25deg)' }], [{ transform: 'translateX(-60px)' }], [{ transform: 'perspective(900px) rotateX(20deg)' }], [{ transform: 'scale(1.1)', filter: 'blur(8px)' }], [{ transform: 'rotate(-3deg) scale(.92)' }]]; let gecisNo = 0;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) new MutationObserver(() => { $('m').getAnimations().forEach(a => a.cancel()); const g = GECIS[gecisNo++ % GECIS.length][0]; $('m').animate([{ opacity: 0, ...g }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 380, easing: 'ease-out' }) }).observe($('m'), { childList: true });
/* ---- Paraf ve imzada şifreli "Emin misiniz?" penceresi ---- */
function eminMisin(i, tur) { const x = K[i], ad = tur === 'imza' ? 'imzalamak' : 'paraflamak'; return new Promise(bitir => {
const d = document.createElement('dialog'); d.className = 'emin';
d.innerHTML = `<form method="dialog"><div class="ikon">${tur === 'imza' ? '✍️' : '🖊️'}</div><h3>Emin misiniz?</h3><p><b>${e(x.k)}</b> konulu evrakı ${ad} üzeresiniz.</p><input type="password" placeholder="Şifreniz" autocomplete="current-password" aria-label="Şifreniz"><p role="alert"></p><button value="evet">Evet, ${tur === 'imza' ? 'imzala' : 'parafla'}</button> <button type="button" class="ince">Vazgeç</button></form>`;
document.body.append(d); const g = d.querySelector('input'); let sifre = null;
d.querySelector('form').onsubmit = o => { if (!g.value.trim()) { o.preventDefault(); d.querySelector('[role=alert]').textContent = 'Şifrenizi yazın.'; d.classList.remove('hayir'); void d.offsetWidth; d.classList.add('hayir'); return } sifre = g.value.trim() };
d.querySelector('.ince').onclick = () => d.close(); d.onclose = () => { d.remove(); bitir(sifre) }; d.showModal(); g.focus() }) }
const yap1 = yap; yap = async (i, a) => { if (a === 'imza') return imzala(i); if (a !== 'paraf') return yap1(i, a); const s = await eminMisin(i, 'paraf'); if (s !== null) await islem(i, { a, s }) };
/* ---- Menülerin tamamı: koordine, kontrol, teslim, sevk, klasör, cevap ---- */
const hedef = x => [...new Set([x.havale, ...(x.dg || []), x.tur === 'ic' ? x.y : ''].filter(b => BIRIM.includes(b)))];
const isi = (x, t, bitti) => (x.isler || []).some(i => i.kime === BEN && i.tur === t && !!i.tarih === bitti);
for (const [k, f] of [['koordine', x => isi(x, 'koordine', false)], ['koordinePar', x => isi(x, 'koordine', true)], ['kontrol', x => isi(x, 'kontrol', false)], ['kontrolEt', x => isi(x, 'kontrol', true)],
['teslimBek', x => on(x) && hedef(x).includes(BIRIMIM) && !x.teslim?.[BIRIMIM]], ['teslim', x => !!x.teslim?.[BIRIMIM]], ['cevap', x => x.cv && x.kim === BEN], ['onaylar', x => on(x) && (x.sb === 'Onay' || x.sb === 'Olur')], ['birimIade', x => !!(x.birimIade || x.iadeci)]]) V[k][1] = f;
V.birimHavale[0] = 'Birime Sevk Edilenler';
const isl1 = islemler; islemler = i => { const x = K[i], y = (a, l) => bt(`yap(${i},'${a}')`, l);
let h = isl1(i).replace(y('kapat', 'Klasöre Kaldır'), `<select id="ks2" aria-label="Klasör">${KONU.map(k => `<option ${k === x.ks ? 'selected' : ''}>${e(k)}</option>`).join('')}</select>` + y('kapat', 'Klasöre Kaldır'));
for (const [t, l] of [['koordine', 'Koordine Parafla'], ['kontrol', 'Kontrol Ettim']]) if (isi(x, t, false)) h += y('bitir-' + t, l);
if (bas() || x.kim === BEN) h += `<span><select id="kime" aria-label="Kişi">${opt(KUL.map(k => k.a))}</select>${y('iste-koordine', 'Koordineye Gönder')}${y('iste-kontrol', 'Kontrole Gönder')}</span>`;
if (V.teslimBek[1](x)) h += y('teslim', '📥 Teslim Al');
if (on(x) && x.havale === BIRIMIM && !bas()) h += y('birimiade', 'Birime İade Et');
if (on(x)) h += bt(`cevapla(${i})`, '↩ Cevap Yaz'); return h };
const yap2 = yap; yap = async (i, a) => { const [tip, tur] = a.split('-');
if (tip === 'iste') return islem(i, { a: 'iste', tur, kime: $('kime').value });
if (tip === 'bitir') { const s = await eminMisin(i, 'paraf'); if (s !== null) await islem(i, { a: 'bitir', tur, s }); return }
if (a === 'kapat') return islem(i, { a, ks: $('ks2').value });
if (a === 'teslim' || a === 'birimiade') return islem(i, { a }); return yap2(i, a) };
function cevapla(i) { const x = K[i]; yeniYazi('giden'); $('k').value = x.k; $('y').value = x.tur === 'giden' ? '' : x.y; $('il').value = x.tur === 'gelen' && x.gs ? `${trTarih(x.et) || x.tarih} tarihli ve ${x.gs} sayılı yazınız.` : `${x.tarih || ''} tarihli ve ${x.no} sayılı yazı.`; $('cv').value = '1'; sek(0) }
function klasorler() { bar(); $('m').innerHTML = `<div class="kart"><h3>📁 Dosya Klasörleri</h3>${KONU.map(k => { const l = K.map((x, i) => [x, i]).filter(([x]) => x.ks === k); return `<details class="klasor"><summary>📁 ${e(k)} (${l.length})</summary>${l.map(([x, i]) => `<p>${e(x.no || 'Taslak')} · ${e(x.k)} ${x.kapali ? '<small>(kaldırıldı)</small>' : ''} ${bt(`ac(${i})`, 'Aç')}</p>`).join('') || '<p>Klasör boş.</p>'}</details>` }).join('')}</div>` }
const ciz2 = ciz; ciz = () => { ciz2(); const a = document.querySelector('.arac'); if (!a) return;
a.querySelectorAll('details.ac').forEach(d => { if (d.querySelector('summary').textContent.includes('Klasör')) d.querySelector('div').innerHTML = bt('klasorler()', 'Dosya Klasörleri') + bt("liste('klasor')", 'Klasöre Kaldırılanlar') });
a.insertAdjacentHTML('beforeend', ac_('🔀 Sevk ve Teslim', bt("liste('teslimBek')", 'Teslim Alınmayı Bekleyenler') + bt("liste('teslim')", 'Teslim Alınanlar') + bt("liste('birimHavale')", 'Birime Sevk Edilenler') + bt("liste('birimIade')", 'Birime İade Edilenler'))) };
/* ---- Word benzeri editör ---- */
let secim = null;
document.addEventListener('selectionchange', () => { const s = getSelection(); if (s.rangeCount && $('ed')?.contains(s.anchorNode)) secim = s.getRangeAt(0).cloneRange() });
function komut(c, v) { const ed = $('ed'); if (!ed) return; ed.focus(); if (secim && ed.contains(secim.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(secim) }
document.execCommand('styleWithCSS', false, false); document.execCommand(c, false, v); fit() }
function tablo() { komut('insertHTML', '<table><tbody>' + '<tr><td><br></td><td><br></td><td><br></td></tr>'.repeat(3) + '</tbody></table><p><br></p>') }
arac = () => { const d = (c, l, t, v) => `<button type="button" title="${t}" aria-label="${t}" onmousedown="event.preventDefault();komut('${c}'${v ? `,'${v}'` : ''})">${l}</button>`,
s = (c, t, l) => `<select aria-label="${t}" onchange="komut('${c}',this.value);this.selectedIndex=0"><option disabled selected>${t}</option>${l.map(([v, a]) => `<option value="${v}">${a}</option>`).join('')}</select>`;
return `<div class="serit gizle">${d('undo', '↶', 'Geri al')}${d('redo', '↷', 'Yinele')}<i></i>${s('formatBlock', 'Stil', [['p', 'Normal'], ['h2', 'Başlık 1'], ['h3', 'Başlık 2']])}${s('fontName', 'Yazı tipi', [['Times New Roman', 'Times New Roman'], ['Arial', 'Arial'], ['Calibri', 'Calibri'], ['Georgia', 'Georgia']])}${s('fontSize', 'Boyut', [[2, '10'], [3, '12'], [4, '14'], [5, '18'], [6, '24']])}<i></i>${d('bold', '<b>K</b>', 'Kalın')}${d('italic', '<em>T</em>', 'İtalik')}${d('underline', '<u>A</u>', 'Altı çizili')}${d('strikeThrough', '<s>ab</s>', 'Üstü çizili')}${d('superscript', 'x²', 'Üst simge')}${d('subscript', 'x₂', 'Alt simge')}<i></i>${d('justifyLeft', '⇤ Sol', 'Sola hizala')}${d('justifyCenter', '↔ Orta', 'Ortala')}${d('justifyRight', 'Sağ ⇥', 'Sağa hizala')}${d('justifyFull', '☰ Yasla', 'İki yana yasla')}<i></i>${d('insertUnorderedList', '• Liste', 'Madde işaretleri')}${d('insertOrderedList', '1. Liste', 'Numaralı liste')}${d('outdent', '⇠', 'Girintiyi azalt')}${d('indent', '⇢', 'Girintiyi artır')}<i></i><button type="button" onmousedown="event.preventDefault();tablo()">▦ Tablo</button>${d('removeFormat', '🧹', 'Biçimi temizle')}</div>` };
document.addEventListener('keydown', o => { if (o.key === 'Tab' && !o.shiftKey && o.target.id === 'ed') { o.preventDefault(); document.execCommand('insertText', false, '   ') } });
const yeni4 = yeniYazi; yeniYazi = (t, i) => { yeni4(t, i); $('h').insertAdjacentHTML('afterend', `<input type="hidden" id="cv" value="${i == null ? '' : e(K[i].cv || '')}">`) };
/* ---- Açılış perdesi ve "İmzalandı" animasyonu ---- */
function perde(metin) { $('perde')?.remove(); const d = document.createElement('div'); d.id = 'perde'; d.className = 'gizle'; d.setAttribute('role', 'status');
d.innerHTML = `<div class="halka"><img src="${logo}" alt=""></div><div>${metin}</div><div class="cubuk"><i></i></div>`; document.body.append(d);
setTimeout(() => d.classList.add('bitti'), 900); setTimeout(() => d.remove(), 1250) }
const yeni5 = yeniYazi; yeniYazi = (t, i) => { yeni5(t, i); perde(t === 'gelen' ? 'Kayıt ekranı açılıyor…' : 'Editör açılıyor…') };
const sek2 = sek; let sonSek = 0; sek = n => { sek2(n); if (n === 1 && sonSek !== 1 && !$('perde')) perde('Editör açılıyor…'); sonSek = n };
document.addEventListener('click', o => { if (o.target.closest('button')?.getAttribute('onclick')?.startsWith('ac(')) perde('Evrak açılıyor…') }, true);
function imzaKutla(x) { return new Promise(bitir => { const d = document.createElement('div'); d.id = 'kutlama'; d.className = 'gizle'; d.setAttribute('role', 'alert');
const renk = ['#1f6fa8', '#35b6d6', '#e0a100', '#2e9e5b', '#d9534f'];
d.innerHTML = Array.from({ length: 40 }, (_, n) => `<b style="left:${(n * 37) % 100}%;background:${renk[n % 5]};animation-delay:${.9 + (n % 10) * .07}s"></b>`).join('') +
`<div class="kutu"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><path d="M36 62l16 16 33-35"/></svg><div class="damga">İMZALANDI</div><p><strong>${e(x.no)}</strong><br>${e(x.k)}</p><p class="kim">✍️ ${e(B.baskan)} · ${e(B.unvan)}</p></div>`;
let bitti = false; const kapat = () => { if (bitti) return; bitti = true; d.classList.add('bitti'); setTimeout(() => { d.remove(); bitir() }, 350) };
d.onclick = kapat; document.body.append(d); setTimeout(kapat, 3200) }) }
/* Telefonda menü seçilince içerik ekrana gelsin */
document.addEventListener('click', o => { const t = o.target.closest('#n button,.arac button'); if (!t || !/^(liste|ana|yeniYazi|klasorler|kurumlar|kullanicilar|dernek|sifreEkrani|rapor)\(/.test(t.getAttribute('onclick') || '')) return;
t.closest('details')?.removeAttribute('open'); if (innerWidth <= 800) setTimeout(() => $('m').scrollIntoView({ behavior: 'smooth' }), 60) }, true);
/* ---- Numaraları sıfırlama (yalnızca başkan) ---- */
const dernek2 = dernek; dernek = () => { dernek2(); if (!bas()) return;
$('m').insertAdjacentHTML('beforeend', `<div class="kart"><h3>🔢 Numaraları sıfırla</h3><p>Tüm evraklar listelerden kaldırılır ve sayılar yeniden <b>0001</b>'den başlar. Kullanıcılar ve dernek bilgileri kalır. Deneme bittikten sonra, gerçek kullanıma geçmeden yapın.</p><label>Şifreniz<input type="password" id="sfr"></label><button onclick="sifirla()">Sıfırla</button></div>`) };
async function sifirla() { const s = $('sfr').value; if (!s) { alert('Şifrenizi yazın.'); return }
if (!confirm('Tüm evraklar kaldırılacak ve numaralar 0001’den başlayacak. Emin misiniz?')) return;
if (await api('sifirla', { s })) { alert('Sıfırlandı. İlk evrak 0001 numarasını alacak.'); ana() } }
/* ---- "Yapıldı" bildirimleri, durum etiketleri, tarihli liste ---- */
const BITTI = { sun: 'Onaya sunuldu', paraf: 'Paraflandı', iade: 'İade edildi', imza: 'İmzalandı, sayı verildi', posta: 'Postalandı', kapat: 'Klasöre kaldırıldı', havale: 'Havale edildi', iste: 'Gönderildi', bitir: 'İşlem tamamlandı', teslim: 'Teslim alındı', birimiade: 'Birime iade edildi' };
function bildir(m) { $('bildir')?.remove(); const d = document.createElement('div'); d.id = 'bildir'; d.className = 'gizle'; d.setAttribute('role', 'status'); d.textContent = '✔ ' + m; document.body.append(d); setTimeout(() => d.remove(), 3500) }
const api1 = api; api = async (is, v = {}, f, pdf) => { const r = await api1(is, v, f, pdf); if (r && r.ben) { const m = is === 'yap' ? BITTI[v.a] : is === 'kaydet' ? (v.sun ? (v.x?.tur === 'gelen' ? 'Gelen evrak kaydedildi' : 'Onaya sunuldu') : 'Taslak kaydedildi') : { sil: 'Silindi', kurum: 'Kurum eklendi', kul: 'Kullanıcı kaydedildi', kulsil: 'Kullanıcı silindi', sifre: 'Şifre değiştirildi', ayar: 'Ayarlar kaydedildi', pdf: 'PDF oluşturuldu' }[is]; if (m) bildir(m) } return r };
const durumlar = x => { const d = D(x), l = [], ok = m => l.push(['ok', '✔ ' + m]), bk = m => l.push(['bk', '⏳ ' + m]);
if (d === 'taslak') l.push(['', '📝 Taslak']); if (d === 'paraf') bk('Paraf bekliyor: ' + x.p); if (x.paraflar?.length) ok('Paraflandı: ' + x.paraflar.join(', '));
if (d === 'imza') bk('İmza bekliyor'); if (d === 'onayli') ok(x.tur === 'gelen' ? 'Kaydedildi' : 'İmzalandı');
for (const i of x.isler || []) (i.tarih ? ok : bk)(`${i.tur === 'koordine' ? 'Koordine' : 'Kontrol'} ${i.tarih ? 'yapıldı' : 'bekliyor'}: ${i.kime}`);
if (x.posta) ok('Postalandı'); if (x.havale) ok('Havale edildi: ' + x.havale); else if (x.birimIade) l.push(['', '↩ Birime iade edildi: ' + x.birimIade]);
for (const b of Object.keys(x.teslim || {})) ok('Teslim alındı: ' + b); if (x.kapali) ok('Klasöre kaldırıldı'); return l };
const cipler = l => l.map(([s, m]) => `<span class="cip ${s}">${e(m)}</span>`).join('');
const isl2 = islemler; islemler = i => { const x = K[i]; let h = isl2(i);
if (x.havale) h = h.replace(/<select id="hv">[\s\S]*?<\/select>/, '').replace(`<button onclick="yap(${i},'havale')">Havale Et</button>`, ''); return h };
const ac4 = ac; ac = i => { ac4(i); $('m').insertAdjacentHTML('afterbegin', `<div class="durumlar gizle">${cipler(durumlar(K[i]))}</div>`) };
const tarihi = x => String(x.tarih || x.z || '').slice(0, 10).replace(/\//g, '.');
const gunAdi = t => { const [g, a, y] = t.split('.').map(Number); if (!y) return ''; const b = new Date(); b.setHours(0, 0, 0, 0); const n = Math.round((b - new Date(y, a - 1, g)) / 864e5); return n === 0 ? 'Bugün' : n === 1 ? 'Dün' : new Date(y, a - 1, g).toLocaleDateString('tr-TR', { weekday: 'long' }) };
function suz(g) { const a = g.value.toLocaleLowerCase('tr'); let n = 0; for (const s of document.querySelectorAll('.evrak tbody tr[data-s]')) { s.hidden = !s.textContent.toLocaleLowerCase('tr').includes(a); if (!s.hidden) n++ } $('sayac').textContent = n + ' evrak' }
liste = t => { tab = V[t] ? t : 'ara'; bar(); const r = K.map((x, i) => [x, i]).filter(([x]) => V[tab][1](x)).sort((a, b) => b[0].id - a[0].id);
$('m').innerHTML = `<div class="kart"><h3>${V[tab][0]}</h3><input type="search" aria-label="Listede ara" placeholder="🔍 Tarih, sayı, kurum veya konu ara" oninput="suz(this)"><p><small id="sayac">${r.length} evrak</small></p><table class="evrak"><thead><tr><th>Tarih</th><th>Sayı</th><th>Muhatap</th><th>Konu</th><th>Durum</th><th></th></tr></thead><tbody>${r.map(([x, i]) => `<tr data-s><td><b>${e(tarihi(x))}</b><br><small>${e(gunAdi(tarihi(x)))}</small></td><td>${e(x.no || '—')}${x.gs ? `<br><small>Gelen sayı: ${e(x.gs)}</small>` : ''}</td><td>${e(x.y)}</td><td>${e(x.k)}</td><td>${cipler(durumlar(x))}</td><td>${bt(`ac(${i})`, tab === 'imza' ? '✍ İmzala' : 'Aç')}</td></tr>`).join('') || '<tr><td colspan="6">📭 Bu listede henüz evrak yok.</td></tr>'}</tbody></table></div>` };
/* ---- Gelen evrak: taranan belgeyi yükleme sayfası ---- */
const taramaUrl = a => a.url + '&goster=1';
let taranan = [];
const trTarih = t => t ? t.split('-').reverse().join('.') : '';
async function kucult(f) { if (!f.type.startsWith('image/') || (/image\/(jpeg|png)/.test(f.type) && f.size < 1572864)) return f;
try { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), o = Math.min(1, 2200 / Math.max(b.width, b.height)), c = document.createElement('canvas');
c.width = Math.round(b.width * o); c.height = Math.round(b.height * o); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
const j = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); return j ? new File([j], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f } catch (_) { return f } }
async function taramaEkle(l) { for (const h of [...l]) { const f = await kucult(h);
if (!['pdf', 'jpg', 'jpeg', 'png'].includes(uzanti(f.name)) || f.size > 10485760) { alert(h.name + ' eklenemedi. PDF, JPG veya PNG olmalı, en çok 10 MB.'); continue }
if (taranan.length >= 20) { alert('En çok 20 dosya eklenebilir.'); break } taranan.push({ file: f, url: URL.createObjectURL(f) }) } taramaGoster() }
function taramaSil(n) { URL.revokeObjectURL(taranan[n].url); taranan.splice(n, 1); taramaGoster() }
function taramaGoster() { const k = $('onizleme'); if (!k) return; $('g_hata').textContent = ''; k.innerHTML = taranan.map((a, n) => `<figure>${uzanti(a.file.name) === 'pdf' ? `<iframe src="${a.url}" title="${e(a.file.name)}"></iframe>` : `<img src="${a.url}" alt="${e(a.file.name)}">`}<figcaption>${n + 1}. ${e(a.file.name)}<br><a href="${a.url}" target="_blank">Büyüt</a> <button type="button" class="ince" onclick="taramaSil(${n})">Kaldır</button></figcaption></figure>`).join('') }
function gelenSayfasi() { bar(); taranan.forEach(a => URL.revokeObjectURL(a.url)); taranan = []; perde('Gelen evrak sayfası açılıyor…');
$('m').innerHTML = `<div class="kart gelen"><h3>📥 Gelen Evrak Kayıt</h3>
<div class="gelen-iki"><section><h4>1. Taranan evrakı yükleyin</h4>
<div id="birak"><div style="font-size:42px">📄</div><p>Dosyayı buraya sürükleyin veya seçin<br><small>PDF, JPG, PNG · dosya başına en çok 10 MB</small></p>
<label class="sec-dugme">📁 Dosya seç<input type="file" id="tara" multiple accept=".pdf,.jpg,.jpeg,.png,image/*,application/pdf" hidden></label> <label class="sec-dugme">📷 Fotoğraf çek<input type="file" id="cek" accept="image/*" capture="environment" hidden></label></div>
<div id="onizleme"></div></section>
<section><h4>2. Bilgileri girin</h4>
<label>Gönderen kurum / kişi *<input id="g_y" list="g_liste"></label><datalist id="g_liste">${KURUM.map(k => `<option value="${e(k)}">`).join('')}</datalist>
<label>Konu *<input id="g_k"></label>
<label>Gelen yazının sayısı<input id="g_gs"></label>
<label>Gelen yazının tarihi<input type="date" id="g_et"></label>
<label>Dosya klasörü<select id="g_ks">${opt(KONU)}</select></label>
${bas() ? `<label>Havale edilecek birim<select id="g_hv"><option value="">Sonra karar vereceğim</option>${opt(BIRIM)}</select></label>` : ''}
<p id="g_hata" role="alert"></p><button type="button" id="g_kaydet" onclick="gelenKaydet()">✔ Kaydet ve sayı ver</button></section></div></div>`;
for (const id of ['tara', 'cek']) $(id).onchange = o => { taramaEkle(o.target.files).then(() => o.target.value = '') };
const b = $('birak'); b.ondragover = o => { o.preventDefault(); b.classList.add('ustunde') }; b.ondragleave = () => b.classList.remove('ustunde'); b.ondrop = o => { o.preventDefault(); b.classList.remove('ustunde'); taramaEkle(o.dataTransfer.files) } }
async function gelenKaydet() { const v = a => $(a)?.value.trim() || '', h = $('g_hata'), d = $('g_kaydet');
if (!taranan.length) { h.textContent = 'Önce taranan evrakı yükleyin.'; return } if (!v('g_y') || !v('g_k')) { h.textContent = 'Gönderen ve konu alanlarını doldurun.'; return }
h.textContent = ''; d.disabled = true; d.textContent = 'Kaydediliyor…'; const hv = v('g_hv');
const r = await api('kaydet', { sun: true, x: { tur: 'gelen', y: v('g_y'), k: v('g_k'), gs: v('g_gs'), et: v('g_et'), ks: v('g_ks'), m: '', dg: [], pl: [] } }, taranan.map(a => a.file));
if (!r) { if ($('g_kaydet')) { d.disabled = false; d.textContent = '✔ Kaydet ve sayı ver' } return }
if (hv) await api('yap', { id: r.id, a: 'havale', hv }); const i = idx(r.id); if (i >= 0) { ac(i); await pdfYap(i) } }
const yeni6 = yeniYazi; yeniYazi = (t, i) => t === 'gelen' && i == null ? gelenSayfasi() : yeni6(t, i);
const sayfa1 = sayfa; sayfa = (x, ed) => { if (x.tur !== 'gelen' || !x.id || !x.ek?.length) return sayfa1(x, ed);
const kase = `<div class="kase"><b>ANKADER · GELEN EVRAK</b><span>Kayıt No: <b>${e(x.no)}</b></span><span>Kayıt Tarihi: ${e(x.tarih)}</span>${x.gs ? `<span>Gelen Sayı: ${e(x.gs)}</span>` : ''}${x.et ? `<span>Evrak Tarihi: ${e(trTarih(x.et))}</span>` : ''}</div>`;
return `<div class="kart gizle"><b>Gönderen:</b> ${e(x.y)}<br><b>Konu:</b> ${e(x.k)}${x.ks ? `<br><b>Klasör:</b> ${e(x.ks)}` : ''}</div>` + kayitliEkler(x).map((a, n) => { const u = taramaUrl(a); return uzanti(a.ad) === 'pdf' ? `<div class="a4 tarama" data-s="1" data-pdf="${u}" data-url="${u}">${n ? '' : kase}<p class="gizle" style="margin:auto">📄 PDF açılıyor…</p></div>` : `<div class="a4 tarama" data-s="1">${n ? '' : kase}<img src="${u}" alt="${e(a.ad)}"></div>` }).join('') };
const ac5 = ac; ac = i => { ac5(i); $('m').querySelectorAll('.tarama .filigran').forEach(f => f.remove()) };
/* ---- Taranan PDF sayfa olarak açılır, kaşe belgenin üstüne basılır ---- */
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/'; let pdfjsSoz = null, taramaHazir = Promise.resolve();
const pdfjs = () => pdfjsSoz ??= import(PDFJS + 'pdf.min.mjs').then(l => { l.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs'; return l }).catch(h => { pdfjsSoz = null; throw h });
async function pdfResimleri(url, enCok = 30) { const lib = await pdfjs(), veri = await (await fetch(url)).arrayBuffer(), gorev = lib.getDocument({ data: new Uint8Array(veri), isEvalSupported: false }), d = await gorev.promise, l = [];
for (let n = 1; n <= Math.min(d.numPages, enCok); n++) { const s = await d.getPage(n), o = 1600 / s.getViewport({ scale: 1 }).width, vp = s.getViewport({ scale: o }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
await s.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp }).promise; l.push(c.toDataURL('image/jpeg', .9)) }
const toplam = d.numPages; await gorev.destroy(); return { l, toplam } }
async function pdfAc() { for (const y of [...$('m').querySelectorAll('.tarama[data-pdf]')]) { try { const { l, toplam } = await pdfResimleri(y.dataset.pdf); if (!y.isConnected) return;
const kase = y.querySelector('.kase'), yeni = l.map(src => { const d = document.createElement('div'); d.className = 'a4 tarama'; d.dataset.s = 1; const g = new Image(); g.src = src; g.alt = 'Taranan evrak sayfası'; d.append(g); return d });
if (kase) yeni[0].append(kase); if (toplam > l.length) yeni.at(-1).insertAdjacentHTML('afterend', ''); y.replaceWith(...yeni);
if (toplam > l.length) yeni.at(-1).after(Object.assign(document.createElement('p'), { className: 'gizle', textContent: `İlk ${l.length} sayfa gösteriliyor. Tamamı için "İndir" bağlantısını kullanın.` })); fit() }
catch (h) { console.error(h); if (!y.isConnected) return; delete y.dataset.pdf; const u = y.dataset.url; y.querySelector('p').remove(); y.insertAdjacentHTML('beforeend', `<a class="gizle" href="${u}" target="_blank">📄 PDF’yi tam ekran aç</a><iframe src="${u}" title="Taranan PDF"></iframe>`) } } }
const ac6 = ac; ac = i => { ac6(i); taramaHazir = pdfAc() };
const pdfYap1 = pdfYap; pdfYap = async i => { const id = K[i].id; await taramaHazir; if ($('m').querySelector('.tarama[data-pdf],.tarama iframe')) { alert('PDF sayfaları açılamadığı için kaşeli kopya oluşturulamadı. İnternet bağlantısını kontrol edin.'); return } const j = idx(id); if (j >= 0) await pdfYap1(j) };
/* Yükleme sayfasında PDF'nin ilk sayfasını göster (telefonda da görünsün) */
const goster1 = taramaGoster; taramaGoster = () => { goster1(); document.querySelectorAll('#onizleme iframe').forEach(f => pdfResimleri(f.getAttribute('src'), 1).then(r => { if (f.isConnected) { const g = new Image(); g.src = r.l[0]; g.alt = f.title; f.replaceWith(g) } }).catch(() => { })) };
/* ---- önyüz adlarının son bağlanması ---- */
const _ana = ana; ana = ana2;
/* boot */
api('durum').then(r => r && r.ben ? ana() : giris()).finally(() => setTimeout(() => { const y = $('yukle'); if (y) { y.classList.add('bitti'); setTimeout(() => y.remove(), 450) } }, Math.max(0, 1500 - (Date.now() - (ACILIS)))));
