package io.github.kadrajsosyalmedya.kadraj;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.JSObject;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import org.json.JSONArray;
import org.json.JSONObject;

/* 6.8.24: bildirimdeki Yanıtla / Kalp at / Görüldü düğmeleri. Yanıt bildirimin içinde yazılır (RemoteInput), uygulama açılmaz.
   Uygulama öndeyse eylem sayfaya (KadrajGaleri "bildirimEylem") gider. 7.7.1: uygulama kapalı ya da arka plandayken ve oturum saklıysa
   (KadrajGaleri.oturum) eylemi kendisi yapar: yenileme jetonuyla kimlik jetonu alır, Firestore REST ile yazar (yanıt: mesaj + sohbetin son
   mesajı + karşı tarafa köprüden bildirim; kalp: likes/reacts; görüldü: reads). Olmazsa eskisi gibi saklanır, Kadraj açılınca gönderilir. */
public class KadrajYanit extends BroadcastReceiver {
    static final String YAZI = "kadraj_yanit";
    /* iş parçacığı başına son tarih (ms); istek zaman aşımları buna göre kısalır, geçtiyse istek atılmaz */
    static final ThreadLocal<Long> BITIS = new ThreadLocal<>();
    private static int kalan() {
        Long b = BITIS.get();
        if (b == null) return 15000;
        long r = b - System.currentTimeMillis();
        return r < 1000 ? 0 : (int) Math.min(15000, r);
    }

    @Override
    public void onReceive(Context c, Intent it) {
        try {
            String act = it.getStringExtra("act");
            if (act == null) return;
            JSObject d = new JSObject();
            d.put("action", act);
            for (String k : new String[] { "title", "body", "tag", "key", "kind", "mid", "cid", "from", "mat" }) d.put(k, it.getStringExtra(k) == null ? "" : it.getStringExtra(k));
            /* gönderen bilinmiyorsa (DM) anahtardan: u:<uid> */
            if (d.getString("from").isEmpty() && d.getString("key").startsWith("u:")) d.put("from", d.getString("key").substring(2));
            d.put("at", System.currentTimeMillis());
            String text = "";
            Bundle ri = androidx.core.app.RemoteInput.getResultsFromIntent(it);
            if (ri != null) { CharSequence cs = ri.getCharSequence(YAZI); if (cs != null) text = cs.toString().trim(); }
            d.put("text", text);
            if ("reply".equals(act) && text.isEmpty()) return;
            final String tag = d.getString("tag");
            final String son = "reply".equals(act) ? "Sen: " + text : "Kalp attın";
            if ("seen".equals(act)) androidx.core.app.NotificationManagerCompat.from(c).cancel(tag, 1);
            else bitti(c, d, son + " · gönderiliyor");
            boolean canli = KadrajGaleri.ben != null && MainActivity.onde;
            String ot = c.getSharedPreferences("kadraj", 0).getString("oturum", "");
            if (canli || ot == null || ot.isEmpty()) {
                KadrajGaleri.eylem(c, d);
                if (!"seen".equals(act)) bitti(c, d, canli ? son : son + " (Kadraj açılınca gönderilecek)");
                return;
            }
            final PendingResult pr = goAsync();
            final Context ac = c.getApplicationContext();
            new Thread(() -> {
                boolean ok = false;
                /* goAsync süresi sınırlı (arka plan yayınında ~60 sn, sonra sistem öldürür): bütün ağ işleri 40 sn içinde bitsin */
                BITIS.set(System.currentTimeMillis() + 40000);
                try { ok = yap(ac, new JSONObject(ot), d); } catch (Exception e) { }
                try {
                    if (!ok) KadrajGaleri.eylem(ac, d);
                    if (!"seen".equals(act)) bitti(ac, d, ok ? son : son + " (Kadraj açılınca gönderilecek)");
                } catch (Exception e) { }
                pr.finish();
            }).start();
        } catch (Exception e) { }
    }

    private static void bitti(Context c, JSObject d, String body) {
        JSObject o = new JSObject();
        o.put("title", d.getString("title"));
        o.put("tag", d.getString("tag"));
        o.put("key", d.getString("key"));
        o.put("sessiz", true);
        o.put("body", body);
        KadrajGaleri.goster(c, o);
    }

    /* ---- doğrudan yazma ---- */
    private static boolean yap(Context c, JSONObject ot, JSObject d) throws Exception {
        String act = d.getString("action"), key = d.getString("key");
        String cid = d.getString("cid");
        String uid = ot.optString("uid", "");
        if (uid.isEmpty()) return false;
        if (cid == null || cid.isEmpty()) {
            if (key.startsWith("g:")) cid = key.substring(2);
        }
        if (cid == null || cid.isEmpty() || "meydan".equals(cid) || !cid.matches("[\\w:.-]{1,120}")) return false;
        String tok = jeton(c, ot);
        if (tok == null) return false;
        String db = "https://firestore.googleapis.com/v1/projects/" + ot.optString("proj", "kadraj-6f1e0") + "/databases/(default)/documents/";
        long t = System.currentTimeMillis();
        String mid = d.getString("mid");
        if ("seen".equals(act)) {
            /* sayfadaki knSeen gibi: görüldü zamanı mesajdan sonra (telefon saati gerideyse de görüldü sayılsın) */
            long mat = 0;
            try { mat = Long.parseLong(d.getString("mat").trim()); } catch (Exception e) { }
            long ts = Math.max(t, mat + 1);
            JSONObject f = new JSONObject();
            f.put("reads", map(new JSONObject().put(uid, num(ts))));
            f.put("noSeen", map(new JSONObject().put(uid, new JSONObject().put("booleanValue", !ot.optBoolean("rr", true)))));
            return istek("PATCH", db + "chats/" + cid + "?updateMask.fieldPaths=reads." + uid + "&updateMask.fieldPaths=noSeen." + uid, tok, new JSONObject().put("fields", f), null) != null;
        }
        if ("heart".equals(act)) {
            if (mid == null || mid.isEmpty() || !mid.matches("[\\w-]{1,60}")) return false;
            JSONObject f = new JSONObject();
            f.put("likes", map(new JSONObject().put(uid, num(t))));
            f.put("reacts", map(new JSONObject().put(uid, str("heart"))));
            return istek("PATCH", db + "chats/" + cid + "/msgs/" + mid + "?updateMask.fieldPaths=likes." + uid + "&updateMask.fieldPaths=reacts." + uid + "&currentDocument.exists=true", tok, new JSONObject().put("fields", f), null) != null;
        }
        if (!"reply".equals(act)) return false;
        String text = d.getString("text");
        if (text.length() > 2000) text = text.substring(0, 2000);
        String nm = Long.toString(t, 36) + Long.toString((long) (Math.random() * 1679616), 36);
        JSONObject f = new JSONObject();
        f.put("from", str(uid));
        f.put("at", num(t));
        f.put("text", str(text));
        if (mid != null && mid.matches("[\\w-]{1,60}")) {
            String ob = d.getString("body");
            f.put("reply", map(new JSONObject().put("mid", str(mid)).put("from", str(d.getString("from"))).put("text", str(ob.length() > 80 ? ob.substring(0, 80) : ob))));
        }
        if (istek("POST", db + "chats/" + cid + "/msgs?documentId=" + nm, tok, new JSONObject().put("fields", f), null) == null) {
            /* yanıt gelmediyse mesaj yine de yazılmış olabilir: varsa ikinci kez (sayfadan) gönderilmesin */
            JSONObject x = istek("GET", db + "chats/" + cid + "/msgs/" + nm, tok, null, null);
            if (x == null || x.optJSONObject("fields") == null) return false;
        }
        JSONObject l = new JSONObject();
        l.put("last", map(new JSONObject().put("text", str(text.length() > 120 ? text.substring(0, 120) : text)).put("from", str(uid)).put("at", num(t))));
        l.put("updatedAt", num(t));
        istek("PATCH", db + "chats/" + cid + "?updateMask.fieldPaths=last&updateMask.fieldPaths=updatedAt", tok, new JSONObject().put("fields", l), null);
        try { bildir(ot, db, tok, cid, uid, nm, text, t); } catch (Exception e) { }
        return true;
    }

    /* Karşı tarafa (DM) ya da grup üyelerine köprüden bildirim; sayfadaki KP.send ile aynı süzgeç (bildirim kapalı, sessiz mod, nMsg, sohbet sessize alınmış). */
    private static void bildir(JSONObject ot, String db, String tok, String cid, String uid, String mid, String text, long t) throws Exception {
        String kopru = ot.optString("kopru", "");
        if (!kopru.startsWith("https://")) return;
        JSONObject ch = istek("GET", db + "chats/" + cid, tok, null, null);
        if (ch == null) return;
        JSONObject cf = ch.optJSONObject("fields");
        if (cf == null) return;
        JSONArray mem = arr(cf.optJSONObject("members"));
        boolean grup = cf.has("group") || cid.startsWith("gr-");
        String ad = ot.optString("ad", "Kadraj");
        String kisa = text.length() > 90 ? text.substring(0, 88) + "…" : text;
        JSONObject pl = new JSONObject();
        if (grup) {
            String gn = cf.has("name") ? cf.getJSONObject("name").optString("stringValue", "Grup") : "Grup";
            pl.put("title", gn).put("body", ad + ": " + kisa).put("key", "g:" + cid);
        } else pl.put("title", ad).put("body", kisa).put("key", "u:" + uid);
        pl.put("tag", "m-" + cid).put("kind", "msg").put("cid", cid).put("mid", mid).put("at", t);
        JSONArray subs = new JSONArray();
        long lim = t - 60L * 24 * 3600 * 1000;
        for (int i = 0; i < mem.length() && i < 40; i++) {
            String m = mem.optString(i, "");
            if (m.isEmpty() || m.equals(uid) || m.startsWith("bot:")) continue;
            JSONObject pd = istek("GET", db + "push/" + m, tok, null, null);
            if (pd == null) continue;
            JSONObject pf = pd.optJSONObject("fields");
            if (pf == null) continue;
            JSONObject pr = plain(pf.optJSONObject("prefs"));
            if (pr != null) {
                if (pr.optBoolean("notify", true) == false || pr.optLong("qm", 0) > t || pr.optBoolean("nMsg", true) == false) continue;
                JSONObject mu = pr.optJSONObject("mute");
                if (mu != null && mu.optBoolean(cid, false)) continue;
            }
            JSONObject ss = plain(pf.optJSONObject("subs"));
            if (ss == null) continue;
            int n = 0;
            for (java.util.Iterator<String> it = ss.keys(); it.hasNext() && n < 8; ) {
                JSONObject s = ss.optJSONObject(it.next());
                if (s == null || s.optLong("at", 0) <= lim) continue;
                n++;
                if (s.has("fcm")) { JSONObject x = new JSONObject().put("fcm", s.getString("fcm")); if (s.has("nv")) x.put("nv", s.optInt("nv", 0)); subs.put(x); }
                else if (s.has("endpoint") && s.optJSONObject("keys") != null) {
                    JSONObject k = s.getJSONObject("keys");
                    subs.put(new JSONObject().put("endpoint", s.getString("endpoint")).put("keys", new JSONObject().put("p256dh", k.optString("p256dh")).put("auth", k.optString("auth"))));
                }
            }
        }
        if (subs.length() == 0) return;
        /* köprü bir istekte en çok 20 abonelik kabul eder (fazlası 400 too_many); sayfadaki KP.send gibi 20'şer */
        for (int i = 0; i < subs.length(); i += 20) {
            JSONArray part = new JSONArray();
            for (int j = i; j < subs.length() && j < i + 20; j++) part.put(subs.get(j));
            istek("POST", kopru + "/push", tok, new JSONObject().put("subscriptions", part).put("payload", pl), ot.optString("org", "https://northpixel-tr.github.io"));
        }
    }

    /* 7.8.1: bildirimin büyük simgesi için gönderenin profil fotoğrafı (profiles/{uid}.avatar, yalnızca bu alan). Oturum yoksa boş. */
    static String profilFoto(Context c, String uid) {
        try {
            String ot = c.getSharedPreferences("kadraj", 0).getString("oturum", "");
            if (ot == null || ot.isEmpty()) return "";
            JSONObject o = new JSONObject(ot);
            boolean ben = BITIS.get() == null;
            if (ben) BITIS.set(System.currentTimeMillis() + 8000);
            try {
            String tok = jeton(c, o);
            if (tok == null) return "";
            JSONObject j = istek("GET", "https://firestore.googleapis.com/v1/projects/" + o.optString("proj", "kadraj-6f1e0") + "/databases/(default)/documents/profiles/" + uid + "?mask.fieldPaths=avatar", tok, null, null);
            JSONObject f = j == null ? null : j.optJSONObject("fields");
            JSONObject a = f == null ? null : f.optJSONObject("avatar");
            return a == null ? "" : a.optString("stringValue", "");
            } finally { if (ben) BITIS.remove(); }
        } catch (Exception e) { return ""; }
    }

    /* Yenileme jetonuyla kimlik jetonu (55 dk saklanır). */
    private static String jeton(Context c, JSONObject ot) throws Exception {
        android.content.SharedPreferences sp = c.getSharedPreferences("kadraj", 0);
        String id = sp.getString("idtok", ""); long exp = sp.getLong("idexp", 0);
        if (!id.isEmpty() && exp > System.currentTimeMillis() && ot.optString("uid").equals(sp.getString("iduid", ""))) return id;
        URL u = new URL("https://securetoken.googleapis.com/v1/token?key=" + URLEncoder.encode(ot.optString("api", ""), "UTF-8"));
        int km = kalan();
        if (km <= 0) return null;
        HttpURLConnection h = (HttpURLConnection) u.openConnection();
        h.setRequestMethod("POST"); h.setDoOutput(true); h.setConnectTimeout(Math.min(12000, km)); h.setReadTimeout(km);
        h.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
        h.setRequestProperty("Referer", ot.optString("org", "https://northpixel-tr.github.io") + "/");
        try (OutputStream os = h.getOutputStream()) { os.write(("grant_type=refresh_token&refresh_token=" + URLEncoder.encode(ot.optString("rt", ""), "UTF-8")).getBytes("UTF-8")); }
        if (h.getResponseCode() != 200) return null;
        JSONObject j = new JSONObject(oku(h.getInputStream()));
        id = j.optString("id_token", "");
        if (id.isEmpty() || !ot.optString("uid").equals(j.optString("user_id"))) return null;
        sp.edit().putString("idtok", id).putLong("idexp", System.currentTimeMillis() + 55L * 60 * 1000).putString("iduid", ot.optString("uid")).apply();
        return id;
    }

    private static JSONObject istek(String m, String url, String tok, JSONObject body, String origin) {
        try {
            int km = kalan();
            if (km <= 0) return null;
            HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
            if ("PATCH".equals(m)) { h.setRequestMethod("POST"); h.setRequestProperty("X-HTTP-Method-Override", "PATCH"); } else h.setRequestMethod(m);
            h.setConnectTimeout(Math.min(12000, km)); h.setReadTimeout(km);
            h.setRequestProperty("Authorization", "Bearer " + tok);
            if (origin != null) h.setRequestProperty("Origin", origin);
            if (body != null) {
                h.setDoOutput(true);
                h.setRequestProperty("Content-Type", "application/json");
                try (OutputStream os = h.getOutputStream()) { os.write(body.toString().getBytes("UTF-8")); }
            }
            int rc = h.getResponseCode();
            if (rc < 200 || rc >= 300) return null;
            String s = oku(h.getInputStream());
            return s.isEmpty() ? new JSONObject() : new JSONObject(s);
        } catch (Exception e) { return null; }
    }

    private static String oku(InputStream in) throws Exception {
        java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
        byte[] buf = new byte[8192]; int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        in.close();
        return b.toString("UTF-8");
    }

    private static JSONObject str(String s) throws Exception { return new JSONObject().put("stringValue", s == null ? "" : s); }
    private static JSONObject num(long n) throws Exception { return new JSONObject().put("integerValue", Long.toString(n)); }
    private static JSONObject map(JSONObject fields) throws Exception { return new JSONObject().put("mapValue", new JSONObject().put("fields", fields)); }
    private static JSONArray arr(JSONObject v) {
        JSONArray out = new JSONArray();
        if (v == null) return out;
        JSONObject a = v.optJSONObject("arrayValue");
        JSONArray vs = a == null ? null : a.optJSONArray("values");
        if (vs != null) for (int i = 0; i < vs.length(); i++) { JSONObject x = vs.optJSONObject(i); if (x != null && x.has("stringValue")) out.put(x.optString("stringValue")); }
        return out;
    }
    /* Firestore değerini düz JSON'a çevirir (map, sayı, metin, mantıksal) */
    private static JSONObject plain(JSONObject v) {
        try {
            if (v == null) return null;
            JSONObject mv = v.optJSONObject("mapValue");
            if (mv == null) return null;
            JSONObject f = mv.optJSONObject("fields"), out = new JSONObject();
            if (f == null) return out;
            for (java.util.Iterator<String> it = f.keys(); it.hasNext(); ) {
                String k = it.next(); JSONObject x = f.optJSONObject(k);
                if (x == null) continue;
                if (x.has("mapValue")) out.put(k, plain(x));
                else if (x.has("stringValue")) out.put(k, x.optString("stringValue"));
                else if (x.has("integerValue")) out.put(k, Long.parseLong(x.optString("integerValue", "0")));
                else if (x.has("doubleValue")) out.put(k, (long) x.optDouble("doubleValue", 0));
                else if (x.has("booleanValue")) out.put(k, x.optBoolean("booleanValue"));
            }
            return out;
        } catch (Exception e) { return null; }
    }
}
