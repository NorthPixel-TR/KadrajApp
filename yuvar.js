/* 10.7.0 Video mesajı (yuvarlak): window.YUVAR.open(key). İlk kullanımda yüklenir (app.js bölge 10700, yvAc).
   Katman "yvr", hâller: ac, hazir (kamera açık), kayit, bak (göndermeden önce izleme), hata. Kamera görüntüsünün ortasındaki kare 480x480 tuvale
   çizilir ve tuval kaydedilir; böylece video gerçekten kare olur ve kayıt sürerken ön/arka kamera değişebilir. Ön kamera yalnızca ekranda aynalıdır,
   giden video düzdür. Gönderme kvSendVideo ile (sohbet videosuyla aynı yol); mesaj sıradan video mesajıdır, yuvarlak olduğunu yv:1 söyler.
   Uygulama arkaya gidince kayıt durur ve bakma hâline geçer; kamera yalnızca pencere açıkken açıktır. */
(() => {
"use strict";
const MAX = 60, P = 480, TUR = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm"];
let A = null;
const kapa = s => { if (s) s.getTracks().forEach(t => t.stop()) };
async function eski(key) { const f = await openRecorder(MAX); if (f) kvSendVideo(key, f, { yv: 1 }) }
function html() {
  return `<div class="yvr" role="dialog" aria-label="Video mesajı"><button type="button" class="ib yvr-x" data-yv="x" aria-label="Kapat">${I("close")}</button>
  <div class="yvr-k"><canvas width="${P}" height="${P}" aria-hidden="true"></canvas><video playsinline hidden></video>${yvHalka()}<button type="button" class="yvr-pp" data-yv="pp" hidden></button></div>
  <div class="yvr-s"><span class="yvr-m" aria-hidden="true"><i></i><i></i><i></i></span><b class="mono" role="timer">0:00</b></div>
  <div class="yvr-a"><button type="button" class="ib" data-yv="sol" aria-label="Yeniden çek">${I("undo")}</button><button type="button" class="yvr-b" data-yv="b"></button><button type="button" class="ib" data-yv="flip" aria-label="Kamerayı çevir">${I("flip")}</button></div>
  <p class="yvr-h" role="status"></p></div>`;
}
async function open(key) {
  if (A || !kvCanSend(key)) return;
  if (REC) return toast("Önce ses kaydını bitir.");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return eski(key);
  if (AUD && PLAYING) { AUD.pause(); PLAYING = null; renderMsgs() }
  $$("#main video").forEach(v => { if (!v.paused) v.pause() });
  const u0 = S.uid, a = A = { key, hal: "ac", yon: "user", vid: null, ses: null, mr: null, ch: [], t0: 0, raf: 0, gen: 0, file: null, url: "", sn: 0, kapak: "", an: null, ac: null, tk: [.18, .18, .18] };
  const l = openLayer("yvr", html(), { noScrim: true, onClose: bit });
  const kok = $(".yvr", l), C = $("canvas", l), g = C.getContext("2d", { alpha: false }), V = $("video", l), ring = $(".yv-r", l), sure = $(".yvr-s b", l), ipucu = $(".yvr-h", l), tk = $$(".yvr-m i", l);
  const pp = $('[data-yv="pp"]', l), sol = $('[data-yv="sol"]', l), B = $('[data-yv="b"]', l), flip = $('[data-yv="flip"]', l);
  const K = document.createElement("video"); K.muted = true; K.playsInline = true; K.setAttribute("playsinline", "");
  let tek = false, cevir = false, son = 0; const buf = new Float32Array(512);
  const sil = () => { g.fillStyle = "#111"; g.fillRect(0, 0, P, P) }, halka = f => ring.style.setProperty("--yv", Math.max(0, Math.min(1, f)) * 100); sil();

  function bit() {
    if (A !== a) return; A = null; a.gen++; cancelAnimationFrame(a.raf); document.removeEventListener("visibilitychange", gizli);
    if (a.mr && a.mr.state !== "inactive") { a.mr.onstop = null; try { a.mr.stop() } catch {} }
    kapa(a.vid); kapa(a.ses); K.srcObject = null; V.pause(); V.removeAttribute("src");
    if (a.ac) a.ac.close().catch(() => {}); if (a.url) URL.revokeObjectURL(a.url);
  }
  function hal(h, t) { if (h) a.hal = h; if (t != null) ipucu.textContent = t; ciz() }
  function ciz() {
    const h = a.hal, bak = h === "bak"; kok.dataset.hal = h; C.hidden = bak; V.hidden = pp.hidden = !bak; C.classList.toggle("ayna", a.yon === "user");
    B.disabled = h === "ac" || h === "hata"; B.setAttribute("aria-label", bak ? "Video mesajını gönder" : h === "kayit" ? "Kaydı bitir" : "Kaydı başlat"); B.innerHTML = bak ? I("send") : "<span></span>";
    sol.style.visibility = bak ? "" : "hidden"; flip.style.visibility = bak || tek ? "hidden" : "";
    if (bak) { pp.innerHTML = V.paused ? I("play") : ""; pp.setAttribute("aria-label", V.paused ? "Oynat" : "Duraklat") }
  }
  async function kamera() {
    const my = ++a.gen, md = navigator.mediaDevices, v = { facingMode: a.yon, width: { ideal: 720 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }; let s = null;
    kapa(a.vid); a.vid = null;
    try {
      if (a.ses || a.sesiz) s = await md.getUserMedia({ video: v });
      else try { s = await md.getUserMedia({ video: v, audio: { echoCancellation: true, noiseSuppression: true } }) } catch { s = await md.getUserMedia({ video: v }); a.sesiz = 1 }
    } catch (e) {
      if (A !== a || my !== a.gen) return false;
      if (a.hal !== "kayit") hal("hata", e && e.name === "NotAllowedError" ? "Kamera izni verilmedi. Tarayıcı ayarlarından bu siteye kamera izni ver." : e && e.name === "NotReadableError" ? "Kamera başka bir uygulamada açık." : "Kamera açılamadı.");
      return false;
    }
    if (A !== a || my !== a.gen) { kapa(s); return false }
    a.vid = new MediaStream(s.getVideoTracks()); const at = s.getAudioTracks();
    if (at.length && !a.ses) {
      a.ses = new MediaStream(at);
      try { a.ac = new (window.AudioContext || window.webkitAudioContext)(); a.an = a.ac.createAnalyser(); a.an.fftSize = 512; a.ac.createMediaStreamSource(a.ses).connect(a.an); if (a.ac.state === "suspended") a.ac.resume().catch(() => {}) } catch { a.an = null }
    }
    K.srcObject = a.vid; K.play().catch(() => {});
    md.enumerateDevices().then(d => { if (A === a) { tek = d.filter(x => x.kind === "videoinput").length < 2; ciz() } }).catch(() => {});
    if (a.hal === "kayit") ciz(); else hal("hazir", a.sesiz ? "Mikrofon açılamadı, video sessiz çekilecek." : "Kaydetmek için dokun, en çok 1 dakika.");
    return true;
  }
  function kare(ts) {
    if (A !== a) return; a.raf = requestAnimationFrame(kare);
    if (a.hal === "bak") { halka(a.sn ? V.currentTime / a.sn : 0); const t = mmss(V.paused && !V.currentTime ? a.sn : V.currentTime); if (sure.textContent !== t) sure.textContent = t; return }
    if (ts - son < 30) return; son = ts;
    const w = K.videoWidth, h = K.videoHeight; if (w && h && K.readyState > 1) { const k = Math.min(w, h); g.drawImage(K, (w - k) / 2, (h - k) / 2, k, k, 0, 0, P, P) }
    if (a.an) { let q = 0; a.an.getFloatTimeDomainData(buf); for (const x of buf) q += x * x; a.tk = [a.tk[1], a.tk[2], Math.max(.18, Math.min(1, Math.sqrt(Math.sqrt(q / buf.length)) * 1.7))]; tk.forEach((e, i) => e.style.transform = `scaleY(${a.tk[i].toFixed(2)})`) }
    if (a.hal === "kayit") { const s = (now() - a.t0) / 1000; halka(s / MAX); const t = mmss(Math.floor(s)); if (sure.textContent !== t) sure.textContent = t; if (!a.kapak && s > .8) kapakAl(); if (s >= MAX) dur() }
  }
  function kapakAl() { const c = document.createElement("canvas"); c.width = c.height = 240; c.getContext("2d").drawImage(C, 0, 0, 240, 240); try { a.kapak = c.toDataURL("image/jpeg", .68) } catch {} }
  function basla() {
    const st = C.captureStream(30); if (a.ses) a.ses.getAudioTracks().forEach(t => st.addTrack(t));
    const mt = TUR.find(t => MediaRecorder.isTypeSupported(t)) || "", br = S.mode === "local" ? 250000 : 900000;
    try { a.mr = new MediaRecorder(st, { ...(mt ? { mimeType: mt } : {}), videoBitsPerSecond: br, audioBitsPerSecond: 48000 }) } catch { try { a.mr = new MediaRecorder(st) } catch { return hal("hata", "Bu cihazda kayıt başlatılamadı.") } }
    const mr = a.mr; a.ch = []; a.kapak = ""; mr.ondataavailable = e => { if (e.data && e.data.size) a.ch.push(e.data) };
    mr.onstop = () => {
      if (A !== a) return; const tip = (mr.mimeType || mt || "video/webm").split(";")[0], blob = new Blob(a.ch, { type: tip }); a.mr = null; a.ch = [];
      if (a.sn < .8 || !blob.size) { halka(0); sure.textContent = "0:00"; return hal("hazir", "Çok kısa oldu, tekrar dene.") }
      if (!a.kapak) kapakAl(); a.file = new File([blob], "mesaj." + (tip.includes("mp4") ? "mp4" : "webm"), { type: tip }); a.file._rec = true; a.url = URL.createObjectURL(blob);
      kapa(a.vid); a.vid = null; a.gen++; V.src = a.url; hal("bak", "Beğendiysen gönder."); V.play().catch(() => {}).then(ciz);
    };
    mr.start(250); a.t0 = now(); vib(25); hal("kayit", "Bitirmek için tekrar dokun.");
  }
  function dur() { if (a.hal !== "kayit" || !a.mr) return; a.sn = Math.min(MAX, (now() - a.t0) / 1000); vib(15); hal("ac"); try { a.mr.stop() } catch {} }
  function yeniden() { V.pause(); V.removeAttribute("src"); V.load(); if (a.url) URL.revokeObjectURL(a.url); a.url = ""; a.file = null; a.sn = 0; halka(0); sure.textContent = "0:00"; sil(); hal("ac", "Kamera açılıyor…"); return kamera() }
  function gonder() {
    const f = a.file; if (!f) return; if (S.uid !== u0) return closeLayer("yvr"); /* hesap değişti */
    const ex = { yv: 1, ar: "1/1", dur: Math.round(a.sn * 10) / 10, ...(a.kapak ? { poster: a.kapak } : {}) };
    if (S.replyTo && S.replyKey === key) { ex.reply = S.replyTo; S.replyTo = null; drawReply() }
    closeLayer("yvr"); kvSendVideo(key, f, ex);
  }
  /* çekilmiş video varken kapatmadan önce sorar */
  function cik() {
    if (a.hal !== "kayit" && a.hal !== "bak") return closeLayer("yvr");
    if (a.hal === "kayit") dur(); else V.pause();
    dialog("Video silinsin mi?", "Çektiğin video gönderilmedi.", [{ label: "Sil", cls: "danger", fn: () => closeLayer("yvr") }, { label: "Vazgeç", cls: "sec" }]);
  }
  l._guard = () => { if (a.hal !== "kayit" && a.hal !== "bak") return false; cik(); return true };
  function gizli() {
    if (A !== a) return;
    if (document.visibilityState === "hidden") { if (a.hal === "kayit") dur(); else if (a.hal === "hazir") { a.gen++; kapa(a.vid); a.vid = null } V.pause() }
    else if (a.hal === "hazir" && !a.vid) kamera();
  }
  document.addEventListener("visibilitychange", gizli);
  for (const ev of ["play", "pause", "ended"]) V.addEventListener(ev, () => { if (ev === "ended") V.currentTime = 0; if (A === a) ciz() });
  l.addEventListener("click", async e => {
    const b = e.target.closest("[data-yv]"); if (!b || b.disabled) return; const k = b.dataset.yv;
    if (k === "x") return cik(); if (k === "sol") return yeniden();
    if (k === "pp") { if (V.paused) V.play().catch(() => {}); else V.pause(); return }
    if (k === "flip") { if (cevir) return; cevir = true; const es = a.yon; a.yon = es === "user" ? "environment" : "user"; if (!await kamera() && A === a) { a.yon = es; await kamera() } cevir = false; return }
    if (a.hal === "hazir") basla(); else if (a.hal === "kayit") dur(); else if (a.hal === "bak") gonder();
  });
  hal("ac", "Kamera açılıyor…"); a.raf = requestAnimationFrame(kare); kamera();
}
window.YUVAR = { open, _a: () => A };
})();
