// Sesi yazıya çevirme testi: node test/stt-test.mjs (Workers AI taklit edilir).
import { _transcribe, sttClean } from "../src/index.js";
let fail = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const A = "GkXfo59Cho" + "A".repeat(400);
let calls = [];
const mk = (o = {}) => ({ STT_DAILY_LIMIT: "3", AI: { run: async (m, i) => { calls.push({ m, i }); if (o.err) throw new Error("x"); return { text: o.text ?? " Yarın okulda görüşürüz. " }; } }, ...o.env });
let r = await _transcribe(mk(), { audio: "data:audio/webm;base64," + A }, "u1");
ok(r.status === 200 && r.data.text === "Yarın okulda görüşürüz.", "yazıya çevrildi, boşluk temiz");
ok(calls[0].m === "@cf/openai/whisper-large-v3-turbo" && calls[0].i.language === "tr" && !calls[0].i.audio.startsWith("data:"), "Türkçe, data: öneki atıldı");
r = await _transcribe(mk({ text: "Altyazı M.K." }), { audio: A }, "u2");
ok(r.status === 200 && r.data.empty === true && r.data.text === "", "sessizlik uydurması boş sayılır");
r = await _transcribe(mk(), { audio: "kısa" }, "u3");
ok(r.status === 400, "bozuk ses");
r = await _transcribe(mk(), { audio: "A".repeat(4_000_001) }, "u3");
ok(r.status === 413, "çok uzun ses");
r = await _transcribe(mk({ err: true }), { audio: A }, "u4");
ok(r.status === 502, "model hata verirse 502");
const env = mk();let last, n = 0;for (let i = 0; i < 5; i++) { last = await _transcribe(env, { audio: A }, "u5"); if (last.status === 200) n++; }
ok(n === 3 && last.status === 429, "günlük sınır çalışır");
const e2 = mk({ err: true });for (let i = 0; i < 4; i++) await _transcribe(e2, { audio: A }, "u6");e2.AI.run = mk().AI.run;
ok((await _transcribe(e2, { audio: A }, "u6")).status === 200, "başarısız deneme hak yemez");
ok(sttClean("Selam! İzlediğiniz için teşekkürler.") === "Selam!" && sttClean("Altın aldım") === "Altın aldım", "süzgeç gerçek sözü silmez");
console.log(fail ? fail + " FAIL" : "hepsi geçti");process.exit(fail ? 1 : 0);
