package io.github.kadrajsosyalmedya.kadraj;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.ImageDecoder;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Size;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.LinkedHashMap;
import java.util.Map;

/* Telefon galerisi (MediaStore). Sayfadan: Capacitor.Plugins.KadrajGaleri
   izin() → {ok, kismi}, albumler() → {items:[{name,count,thumb}]},
   liste({offset,limit,album,thumb}) → {items:[{id,at,album,thumb}], total}, al({id,max}) → {data:"data:image/jpeg;base64,…", w, h}.
   Küçük resimler base64 JPEG (varsayılan 240 px); al() en fazla max px (varsayılan 2048), yön (EXIF) ImageDecoder ile düzelir. */
@CapacitorPlugin(
    name = "KadrajGaleri",
    permissions = {
        @Permission(alias = "foto", strings = { Manifest.permission.READ_MEDIA_IMAGES }),
        @Permission(alias = "fotoEski", strings = { Manifest.permission.READ_EXTERNAL_STORAGE }),
        @Permission(alias = "bildirim", strings = { "android.permission.POST_NOTIFICATIONS" })
    }
)
public class KadrajGaleri extends Plugin {

    private String alias() {
        return Build.VERSION.SDK_INT >= 33 ? "foto" : "fotoEski";
    }

    /* Android 14: kişi "Bazı fotoğrafları seç" derse yalnızca seçtikleri görünür (kısmi izin). */
    private boolean kismi() {
        return Build.VERSION.SDK_INT >= 34
            && ContextCompat.checkSelfPermission(getContext(), "android.permission.READ_MEDIA_VISUAL_USER_SELECTED") == PackageManager.PERMISSION_GRANTED;
    }

    private JSObject izinDurumu() {
        JSObject r = new JSObject();
        boolean tam = getPermissionState(alias()) == PermissionState.GRANTED;
        boolean k = !tam && kismi();
        r.put("ok", tam || k);
        r.put("kismi", k);
        return r;
    }

    @PluginMethod
    public void izin(PluginCall call) {
        JSObject r = izinDurumu();
        if (r.getBool("ok")) {
            call.resolve(r);
            return;
        }
        requestPermissionForAlias(alias(), call, "izinSonuc");
    }

    @PermissionCallback
    private void izinSonuc(PluginCall call) {
        call.resolve(izinDurumu());
    }

    private static final Uri BASE = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;

    private String jpeg(Bitmap b, int q) {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.JPEG, q, o);
        return "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    }

    private String kucuk(long id, int ts) {
        try {
            ContentResolver cr = getContext().getContentResolver();
            Bitmap b;
            if (Build.VERSION.SDK_INT >= 29) {
                b = cr.loadThumbnail(ContentUris.withAppendedId(BASE, id), new Size(ts, ts), null);
            } else {
                b = MediaStore.Images.Thumbnails.getThumbnail(cr, id, MediaStore.Images.Thumbnails.MINI_KIND, null);
            }
            return b == null ? null : jpeg(b, 72);
        } catch (Exception e) {
            return null;
        }
    }

    @PluginMethod
    public void albumler(PluginCall call) {
        if (!izinDurumu().getBool("ok")) {
            call.reject("izin yok", "IZIN");
            return;
        }
        String[] proj = { MediaStore.Images.Media._ID, MediaStore.Images.Media.BUCKET_DISPLAY_NAME };
        Map<String, long[]> m = new LinkedHashMap<>();
        try (Cursor c = getContext().getContentResolver().query(BASE, proj, null, null, MediaStore.Images.Media.DATE_ADDED + " DESC")) {
            if (c != null) {
                while (c.moveToNext()) {
                    String n = c.getString(1);
                    if (n == null) n = "Diğer";
                    long[] v = m.get(n);
                    if (v == null) m.put(n, new long[] { c.getLong(0), 1 });
                    else v[1]++;
                }
            }
        } catch (Exception e) {
            call.reject("Albümler okunamadı");
            return;
        }
        JSArray a = new JSArray();
        for (Map.Entry<String, long[]> e : m.entrySet()) {
            JSObject o = new JSObject();
            o.put("name", e.getKey());
            o.put("count", e.getValue()[1]);
            o.put("thumb", kucuk(e.getValue()[0], 160));
            a.put(o);
        }
        JSObject r = new JSObject();
        r.put("items", a);
        call.resolve(r);
    }

    @PluginMethod
    public void liste(PluginCall call) {
        if (!izinDurumu().getBool("ok")) {
            call.reject("izin yok", "IZIN");
            return;
        }
        final int off = Math.max(0, call.getInt("offset", 0));
        final int lim = Math.max(1, Math.min(200, call.getInt("limit", 60)));
        final int ts = Math.max(96, Math.min(512, call.getInt("thumb", 240)));
        String album = call.getString("album", null);
        String[] proj = {
            MediaStore.Images.Media._ID, MediaStore.Images.Media.DATE_TAKEN, MediaStore.Images.Media.DATE_ADDED, MediaStore.Images.Media.BUCKET_DISPLAY_NAME
        };
        String sel = album != null ? MediaStore.Images.Media.BUCKET_DISPLAY_NAME + "=?" : null;
        String[] args = album != null ? new String[] { album } : null;
        JSArray arr = new JSArray();
        int total = 0;
        try (Cursor c = getContext().getContentResolver().query(BASE, proj, sel, args, MediaStore.Images.Media.DATE_ADDED + " DESC")) {
            if (c != null) {
                total = c.getCount();
                if (c.moveToPosition(off)) {
                    int n = 0;
                    do {
                        long id = c.getLong(0);
                        long at = c.getLong(1);
                        if (at == 0) at = c.getLong(2) * 1000L;
                        JSObject o = new JSObject();
                        o.put("id", String.valueOf(id));
                        o.put("at", at);
                        o.put("album", c.getString(3));
                        o.put("thumb", kucuk(id, ts));
                        arr.put(o);
                        n++;
                    } while (n < lim && c.moveToNext());
                }
            }
        } catch (Exception e) {
            call.reject("Galeri okunamadı: " + e.getMessage());
            return;
        }
        JSObject r = new JSObject();
        r.put("items", arr);
        r.put("total", total);
        call.resolve(r);
    }

    @PluginMethod
    public void al(PluginCall call) {
        String sid = call.getString("id");
        final int max = Math.max(256, Math.min(4096, call.getInt("max", 2048)));
        if (sid == null) {
            call.reject("id yok");
            return;
        }
        try {
            Uri u = ContentUris.withAppendedId(BASE, Long.parseLong(sid));
            ContentResolver cr = getContext().getContentResolver();
            Bitmap b;
            if (Build.VERSION.SDK_INT >= 28) {
                ImageDecoder.Source s = ImageDecoder.createSource(cr, u);
                b = ImageDecoder.decodeBitmap(s, (dec, info, src) -> {
                    int w = info.getSize().getWidth(), h = info.getSize().getHeight();
                    float k = Math.min(1f, (float) max / Math.max(w, h));
                    if (k < 1f) dec.setTargetSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
                    dec.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
                });
            } else {
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inJustDecodeBounds = true;
                try (InputStream is = cr.openInputStream(u)) {
                    BitmapFactory.decodeStream(is, null, o);
                }
                int smp = 1;
                while (Math.max(o.outWidth, o.outHeight) / (smp * 2) >= max) smp *= 2;
                BitmapFactory.Options o2 = new BitmapFactory.Options();
                o2.inSampleSize = smp;
                try (InputStream is = cr.openInputStream(u)) {
                    b = BitmapFactory.decodeStream(is, null, o2);
                }
                if (b != null && Math.max(b.getWidth(), b.getHeight()) > max) {
                    float k = (float) max / Math.max(b.getWidth(), b.getHeight());
                    b = Bitmap.createScaledBitmap(b, Math.round(b.getWidth() * k), Math.round(b.getHeight() * k), true);
                }
            }
            if (b == null) {
                call.reject("Fotoğraf açılamadı");
                return;
            }
            JSObject r = new JSObject();
            r.put("data", jpeg(b, 88));
            r.put("w", b.getWidth());
            r.put("h", b.getHeight());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Fotoğraf açılamadı: " + e.getMessage());
        }
    }

    /* Durum ve gezinme çubuğu rengi sayfanın theme-color'ına uyar: renk({c:"#0A110F"}). Açık renkte simgeler koyu olur. */
    @PluginMethod
    public void renk(PluginCall call) {
        int col;
        try { col = android.graphics.Color.parseColor(call.getString("c", "#0A110F").trim()); } catch (Exception e) { call.reject("renk"); return; }
        final int fc = col | 0xFF000000;
        getActivity().runOnUiThread(() -> MainActivity.boya(getActivity(), fc));
        call.resolve();
    }

    /* Uygulamanın yerel sürümü: Java tarafı değişince SURUM'u artır, index.html'deki APK_NATIVE da aynı sayı olsun.
       Sayfa küçükse "Güncelleme var" penceresi çıkar. */
    static final int SURUM = 20;

    /* 7.7.1: bildirim düğmeleri uygulama kapalıyken de çalışsın diye oturum bilgisi (yenileme jetonu, API anahtarı, uid, proje, köprü, ad,
       görüldü ayarı) uygulamanın kendi ayarlarında saklanır; KadrajYanit Firestore'a ve köprüye doğrudan yazar. Boş çağrı oturumu siler (çıkış). */
    @PluginMethod
    public void oturum(PluginCall call) {
        try {
            android.content.SharedPreferences sp = getContext().getSharedPreferences("kadraj", 0);
            String rt = call.getString("rt", "");
            if (rt == null || rt.isEmpty()) sp.edit().remove("oturum").apply();
            else sp.edit().putString("oturum", call.getData().toString()).apply();
            call.resolve();
        } catch (Exception e) { call.reject("oturum"); }
    }

    @PluginMethod
    public void surum(PluginCall call) {
        JSObject r = new JSObject();
        r.put("surum", SURUM);
        r.put("fcm", fcmVar());
        r.put("yerel", true);
        r.put("eylem", true);
        r.put("paket", getContext().getPackageName());
        r.put("guncelle", true);
        r.put("oku", true);
        r.put("oturum", true);
        r.put("paylas", true);
        r.put("kaydet", Build.VERSION.SDK_INT >= 29);
        try { r.put("ad", getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0).versionName); } catch (Exception e) { r.put("ad", ""); }
        call.resolve(r);
    }

    /* 6.8.20 bildirimler: google-services.json ile derlendiyse (Firebase Cloud Messaging kullanılabilir) true. Yoksa sayfa bildirim kaydı denemez. */
    private boolean fcmVar() {
        try { return getContext().getResources().getIdentifier("google_app_id", "string", getContext().getPackageName()) != 0; } catch (Exception e) { return false; }
    }

    /* Bildirime dokunarak açılınca gidilecek yer (FCM data "key", ör. u:<uid>, g:<grup>, post:<id>). MainActivity yazar, sayfa bir kez okur. */
    static volatile String bekleyen = null;
    static volatile long bekleyenAt = 0;

    @PluginMethod
    public void acilis(PluginCall call) {
        JSObject r = new JSObject();
        String k = bekleyen;
        if (k != null && System.currentTimeMillis() - bekleyenAt < 10 * 60 * 1000) r.put("key", k);
        bekleyen = null;
        call.resolve(r);
    }

    /* 6.8.22 yerel bildirim: uygulama açıkken ya da arka plandayken sayfa telefon bildirimi gösterir (FCM olmadan da).
       bildirimIzin() → {ok}, bildirim({title, body, tag, key}), bildirimSil({tag}). Dokununca MainActivity "key" ile ilgili yere gider. */
    private boolean bildirimAcik() {
        boolean izin = Build.VERSION.SDK_INT < 33 || getPermissionState("bildirim") == PermissionState.GRANTED;
        return izin && androidx.core.app.NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
    }

    @PluginMethod
    public void bildirimIzin(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33 || getPermissionState("bildirim") == PermissionState.GRANTED) {
            JSObject r = new JSObject();
            r.put("ok", bildirimAcik());
            call.resolve(r);
            return;
        }
        if (call.getBoolean("sor", true)) requestPermissionForAlias("bildirim", call, "bildirimSonuc");
        else { JSObject r = new JSObject(); r.put("ok", false); call.resolve(r); }
    }

    @PermissionCallback
    private void bildirimSonuc(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ok", bildirimAcik());
        call.resolve(r);
    }

    /* 7.8.1: kanal "kadraj_m" sessiz (yalnızca titreşim); ses goster içinde RingtoneManager ile çalınır. Böylece kanalın sesi
       telefonda (ör. Xiaomi'de yeni uygulamalar için varsayılan) kapalı olsa da bildirim sesi gelir; telefon sessizdeyken çalmaz. */
    /* 8.9.2: Instagram gibi: sesi ve titreşimi Android kanalı kendisi çalar (telefonun varsayılan sesi, tek titreşim).
       Eski "kadraj_m" kanalı sessizdi + iki vuruşlu titreşim + elle çalınan ses = "3 kez ötüyor". Eski kanal silinir.
       Kanalın sesi telefonda kapalıysa (ör. Xiaomi) eskisi gibi elle çalınır ama titreşim yine tek. */
    static final String KANAL = "kadraj_m2";
    static void kanal(android.content.Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(android.content.Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        try { if (nm.getNotificationChannel("kadraj_m") != null) nm.deleteNotificationChannel("kadraj_m"); } catch (Exception e) { }
        if (nm.getNotificationChannel(KANAL) != null) return;
        android.app.NotificationChannel ch = new android.app.NotificationChannel(KANAL, "Mesajlar ve bildirimler", android.app.NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Mesajlar, beğeniler, yorumlar ve takipler");
        ch.enableVibration(true);
        ch.setShowBadge(true);
        nm.createNotificationChannel(ch);
    }
    static boolean kanalSesli(android.content.Context c) {
        if (Build.VERSION.SDK_INT < 26) return false;
        try {
            android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(android.content.Context.NOTIFICATION_SERVICE);
            android.app.NotificationChannel ch = nm == null ? null : nm.getNotificationChannel(KANAL);
            return ch != null && ch.getSound() != null && ch.getImportance() >= android.app.NotificationManager.IMPORTANCE_DEFAULT;
        } catch (Exception e) { return false; }
    }

    static final long SAKIN = 8000;
    static boolean sakinMi(android.content.Context c) {
        try { long t = c.getSharedPreferences("kadraj_bld", 0).getLong("son", 0); long n = System.currentTimeMillis(); return n - t >= 0 && n - t < SAKIN; } catch (Exception e) { return false; }
    }
    static void sonUyari(android.content.Context c) {
        try { c.getSharedPreferences("kadraj_bld", 0).edit().putLong("son", System.currentTimeMillis()).apply(); } catch (Exception e) { }
    }
    private static long sonSes = 0;
    static void ses(android.content.Context c) {
        try {
            long t = System.currentTimeMillis();
            if (t - sonSes < 1500) return;
            android.media.AudioManager am = (android.media.AudioManager) c.getSystemService(android.content.Context.AUDIO_SERVICE);
            if (am != null && am.getRingerMode() != android.media.AudioManager.RINGER_MODE_NORMAL) return;
            if (Build.VERSION.SDK_INT >= 23) {
                android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(android.content.Context.NOTIFICATION_SERVICE);
                if (nm != null && nm.getCurrentInterruptionFilter() > android.app.NotificationManager.INTERRUPTION_FILTER_ALL) return;
            }
            Uri u = android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_NOTIFICATION);
            if (u == null) return;
            android.media.Ringtone r = android.media.RingtoneManager.getRingtone(c.getApplicationContext(), u);
            if (r == null) return;
            if (Build.VERSION.SDK_INT >= 21) r.setAudioAttributes(new android.media.AudioAttributes.Builder()
                .setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_COMMUNICATION_INSTANT)
                .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            sonSes = t;
            r.play();
        } catch (Exception e) { }
    }

    /* Sayfadaki bildirim kartı (uygulama açıkken) için telefonun bildirim sesi */
    @PluginMethod
    public void sesCal(PluginCall call) { ses(getContext()); call.resolve(); }

    /* ---- gönderenin profil fotoğrafı (bildirimin büyük simgesi) ---- */
    static Bitmap yuvarla(Bitmap b) {
        if (b == null) return null;
        int n = 192;
        Bitmap out = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888);
        android.graphics.Canvas cv = new android.graphics.Canvas(out);
        android.graphics.Paint p = new android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG | android.graphics.Paint.FILTER_BITMAP_FLAG);
        cv.drawCircle(n / 2f, n / 2f, n / 2f, p);
        p.setXfermode(new android.graphics.PorterDuffXfermode(android.graphics.PorterDuff.Mode.SRC_IN));
        int w = b.getWidth(), h = b.getHeight(), k = Math.min(w, h);
        cv.drawBitmap(b, new android.graphics.Rect((w - k) / 2, (h - k) / 2, (w - k) / 2 + k, (h - k) / 2 + k), new android.graphics.Rect(0, 0, n, n), p);
        return out;
    }
    static Bitmap veriResim(String av) {
        try {
            if (av == null || !av.startsWith("data:image/") || av.startsWith("data:image/svg")) return null;
            int i = av.indexOf(";base64,");
            if (i < 0) return null;
            byte[] by = Base64.decode(av.substring(i + 8), Base64.DEFAULT);
            return BitmapFactory.decodeByteArray(by, 0, by.length);
        } catch (Throwable e) { return null; }
    }
    /* Önbellek: cache/av/<uid>.png (12 saat). ag=true ise yoksa Firestore'dan profilin avatar alanını okur (yalnızca arka plan iş parçacığında). */
    static Bitmap avatar(android.content.Context c, String uid, String av, boolean ag) {
        try {
            if (uid == null || !uid.matches("[A-Za-z0-9_-]{1,64}")) uid = "";
            java.io.File dir = new java.io.File(c.getCacheDir(), "av"); dir.mkdirs();
            java.io.File f = uid.isEmpty() ? null : new java.io.File(dir, uid + ".png");
            Bitmap b = yuvarla(veriResim(av));
            if (b == null && f != null && f.exists() && System.currentTimeMillis() - f.lastModified() < 12L * 3600 * 1000) return BitmapFactory.decodeFile(f.getPath());
            if (b == null && ag && f != null) b = yuvarla(veriResim(KadrajYanit.profilFoto(c, uid)));
            if (b == null && f != null && f.exists()) return BitmapFactory.decodeFile(f.getPath());
            if (b != null && f != null) try (java.io.FileOutputStream os = new java.io.FileOutputStream(f)) { b.compress(Bitmap.CompressFormat.PNG, 100, os); }
            return b;
        } catch (Throwable e) { return null; }
    }

    @PluginMethod
    public void bildirim(PluginCall call) {
        try {
            if (!bildirimAcik()) { call.reject("izin"); return; }
            JSObject o = new JSObject();
            for (String k : new String[] { "title", "body", "tag", "key", "kind", "mid", "cid", "from", "at", "av" }) o.put(k, call.getString(k, ""));
            o.put("sessiz", call.getBoolean("sessiz", false));
            goster(getContext(), o);
            call.resolve();
        } catch (SecurityException e) {
            call.reject("izin");
        } catch (Exception e) {
            call.reject("bildirim: " + e.getMessage());
        }
    }

    /* 6.8.24: bildirimi çizer. Mesaj bildiriminde (kind=msg) Yanıtla (bildirimden yazılır), Kalp at ve Görüldü düğmeleri;
       düğmeler KadrajYanit'e gider, o da sayfaya "bildirimEylem" olayı yollar. sessiz: ses/titreşim yok, düğme yok (sonuç bildirimi). */
    static void goster(android.content.Context c, JSObject o) {
        kanal(c);
        String tag = o.optString("tag", "kadraj"); if (tag.isEmpty()) tag = "kadraj";
        String key = o.optString("key", "");
        String title = o.optString("title", "Kadraj"); if (title.isEmpty()) title = "Kadraj";
        String body = o.optString("body", "");
        boolean sessiz = o.optBoolean("sessiz", false);
        android.content.Intent it = new android.content.Intent(c, MainActivity.class);
        it.addFlags(android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP | android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (!key.isEmpty()) it.putExtra("key", key);
        android.app.PendingIntent pi = android.app.PendingIntent.getActivity(c, tag.hashCode(), it,
            android.app.PendingIntent.FLAG_UPDATE_CURRENT | android.app.PendingIntent.FLAG_IMMUTABLE);
        int ic = c.getResources().getIdentifier("ic_stat_kadraj", "drawable", c.getPackageName());
        if (ic == 0) ic = c.getApplicationInfo().icon;
        androidx.core.app.NotificationCompat.Builder b = new androidx.core.app.NotificationCompat.Builder(c, KANAL)
            .setSmallIcon(ic)
            .setColor(0xFF4F46E5)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new androidx.core.app.NotificationCompat.BigTextStyle().bigText(body))
            .setCategory(androidx.core.app.NotificationCompat.CATEGORY_MESSAGE)
            .setAutoCancel(true)
            .setContentIntent(pi);
        Bitmap kim = null;
        String fr = o.optString("from", "");
        if (fr.isEmpty() && key.startsWith("u:")) fr = key.substring(2);
        if (!sessiz) kim = avatar(c, fr, o.optString("av", ""), o.optBoolean("ag", false));
        else if (!fr.isEmpty()) kim = avatar(c, fr, "", false);
        if (kim == null && sessiz) {
            String k2 = key.startsWith("u:") ? key.substring(2) : "";
            if (!k2.isEmpty()) kim = avatar(c, k2, "", false);
        }
        try {
            if (kim == null) {
                int li = c.getResources().getIdentifier("ic_launcher", "mipmap", c.getPackageName());
                kim = li != 0 ? yuvarla(BitmapFactory.decodeResource(c.getResources(), li)) : null;
            }
            if (!fr.isEmpty()) konusma(c, b, fr, key, title, body, kim);
            else if (kim != null) b.setLargeIcon(kim);
        } catch (Exception e) { }
        /* 8.9.1: Instagram gibi art arda gelen bildirimlerde yalnızca ilki öter; sesten sonraki SAKIN ms içinde gelenler
           sessiz ve titreşimsiz düşer (ses RingtoneManager ile çalındığı için Android'in kendi susturması işlemiyordu). */
        boolean sakin = !sessiz && sakinMi(c);
        if (sakin) b.setOnlyAlertOnce(true).setSilent(true);
        if (sessiz) b.setOnlyAlertOnce(true).setSilent(true).setPriority(androidx.core.app.NotificationCompat.PRIORITY_LOW);
        else b.setPriority(androidx.core.app.NotificationCompat.PRIORITY_HIGH).setDefaults(androidx.core.app.NotificationCompat.DEFAULT_ALL);
        if (!sessiz && "msg".equals(o.optString("kind", "")) && (key.startsWith("u:") || key.startsWith("g:") || key.equals("meydan"))) {
            androidx.core.app.RemoteInput ri = new androidx.core.app.RemoteInput.Builder(KadrajYanit.YAZI).setLabel("Yanıt yaz").build();
            b.addAction(new androidx.core.app.NotificationCompat.Action.Builder(0, "Beğen", eylemPi(c, o, "heart", false)).build());
            b.addAction(new androidx.core.app.NotificationCompat.Action.Builder(0, "Yanıtla", eylemPi(c, o, "reply", true)).addRemoteInput(ri).setAllowGeneratedReplies(false).build());
        }
        androidx.core.app.NotificationManagerCompat.from(c).notify(tag, 1, b.build());
        if (!sessiz && !sakin) { if (!kanalSesli(c)) ses(c); sonUyari(c); }
    }

    /* 7.8.2: WhatsApp gibi konuşma bildirimi: gönderenin fotoğrafı solda (MessagingStyle + kişi + uzun ömürlü kısayol; Android 11+ konuşma bölümünde). */
    static void konusma(android.content.Context c, androidx.core.app.NotificationCompat.Builder b, String fr, String key, String title, String body, Bitmap kim) {
        androidx.core.graphics.drawable.IconCompat ico = kim != null ? androidx.core.graphics.drawable.IconCompat.createWithBitmap(kim) : null;
        androidx.core.app.Person.Builder pb = new androidx.core.app.Person.Builder().setName(title).setKey(fr).setImportant(true);
        if (ico != null) pb.setIcon(ico);
        androidx.core.app.Person p = pb.build();
        String sid = ("k-" + (key.isEmpty() ? fr : key)).replaceAll("[^A-Za-z0-9_:.-]", "");
        try {
            android.content.Intent si = new android.content.Intent(c, MainActivity.class).setAction(android.content.Intent.ACTION_VIEW);
            if (!key.isEmpty()) si.putExtra("key", key);
            androidx.core.content.pm.ShortcutInfoCompat.Builder sb = new androidx.core.content.pm.ShortcutInfoCompat.Builder(c, sid)
                .setShortLabel(title.isEmpty() ? "Kadraj" : title).setIntent(si).setLongLived(true).setPerson(p);
            if (ico != null) sb.setIcon(ico);
            androidx.core.content.pm.ShortcutManagerCompat.pushDynamicShortcut(c, sb.build());
            b.setShortcutId(sid);
        } catch (Exception e) { }
        androidx.core.app.Person ben = new androidx.core.app.Person.Builder().setName("Sen").build();
        androidx.core.app.NotificationCompat.MessagingStyle ms = new androidx.core.app.NotificationCompat.MessagingStyle(ben);
        ms.addMessage(body, System.currentTimeMillis(), p);
        b.setStyle(ms);
    }

    private static android.app.PendingIntent eylemPi(android.content.Context c, JSObject o, String act, boolean yazi) {
        android.content.Intent it = new android.content.Intent(c, KadrajYanit.class);
        it.setAction(c.getPackageName() + ".EYLEM." + act);
        it.putExtra("act", act);
        for (String k : new String[] { "title", "body", "tag", "key", "kind", "mid", "cid", "from" }) it.putExtra(k, o.optString(k, ""));
        it.putExtra("mat", o.optString("at", "")); /* mesajın zamanı: Görüldü saati telefon saati gerideyse de mesajdan sonra olsun */
        /* Yanıtla (RemoteInput) değiştirilebilir PendingIntent ister; Android 11 ve öncesinde FLAG_IMMUTABLE verilirse yazılan yanıt gelmez */
        int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (yazi ? (Build.VERSION.SDK_INT >= 31 ? android.app.PendingIntent.FLAG_MUTABLE : 0) : android.app.PendingIntent.FLAG_IMMUTABLE);
        return android.app.PendingIntent.getBroadcast(c, (o.optString("tag", "") + act).hashCode(), it, fl);
    }

    /* Bildirim düğmesinden gelen eylemi sayfaya iletir; sayfa yoksa (uygulama kapalı) saklar, açılınca gönderilir. */
    static volatile KadrajGaleri ben = null;

    static void eylem(android.content.Context c, JSObject d) {
        KadrajGaleri g = ben;
        if (g != null && g.getBridge() != null) { g.notifyListeners("bildirimEylem", d, true); return; }
        try {
            android.content.SharedPreferences sp = c.getSharedPreferences("kadraj", 0);
            org.json.JSONArray a = new org.json.JSONArray(sp.getString("eylem", "[]"));
            a.put(d);
            sp.edit().putString("eylem", a.toString()).apply();
        } catch (Exception e) { }
    }

    /* Etkinlik kapanınca eski eklenti örneği tutulmasın: yoksa sonraki bildirim eylemi ölü sayfaya iletilip kaybolurdu (saklanmalı). */
    @Override
    protected void handleOnDestroy() {
        if (ben == this) ben = null;
        super.handleOnDestroy();
    }

    @Override
    public void load() {
        ben = this;
        try {
            android.content.SharedPreferences sp = getContext().getSharedPreferences("kadraj", 0);
            org.json.JSONArray a = new org.json.JSONArray(sp.getString("eylem", "[]"));
            sp.edit().remove("eylem").apply();
            for (int i = 0; i < a.length(); i++) notifyListeners("bildirimEylem", JSObject.fromJSONObject(a.getJSONObject(i)), true);
        } catch (Exception e) { }
    }

    /* Telefonun bu uygulamaya ait bildirim ayarlarını açar (izin kalıcı reddedildiyse). */
    @PluginMethod
    public void bildirimAyar(PluginCall call) {
        try {
            android.content.Intent it = new android.content.Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            it.putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(it);
            call.resolve();
        } catch (Exception e) { call.reject("ayar"); }
    }

    @PluginMethod
    public void bildirimSil(PluginCall call) {
        try { androidx.core.app.NotificationManagerCompat.from(getContext()).cancel(call.getString("tag", "kadraj"), 1); } catch (Exception e) { }
        call.resolve();
    }

    /* Bağlantıyı telefonun tarayıcısında açar (yeni APK'yı indirmek için). */
    @PluginMethod
    public void ac(PluginCall call) {
        String u = call.getString("url", "");
        if (!u.startsWith("https://")) { call.reject("adres"); return; }
        try {
            android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(u));
            it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(it);
            call.resolve();
        } catch (Exception e) { call.reject("acilamadi"); }
    }

    /* 6.8.26 uygulama içinden güncelleme: yeni APK'yı uygulamanın kendisi indirir ve Android'in "Güncelle" penceresini açar
       (tarayıcıya, Dosyalar'a gitmek yok). Aynı paket ve aynı imza olduğu için eskisinin üstüne kurulur, veriler kalır.
       İlk seferde Android "bu kaynaktan uygulama yükleme" iznini ister: izin yoksa o ayar açılır, {izin:false} döner.
       İlerleme "guncelle" olayıyla ({p: 0-100}). Yalnızca GitHub'daki Kadraj sürümünden indirir. */
    private static volatile boolean gIniyor = false;

    @PluginMethod
    public void guncelle(PluginCall call) {
        final String u0 = call.getString("url", "");
        if (!u0.startsWith("https://github.com/kadrajsosyalmedya/") && !u0.startsWith("https://kadraj-4cz.pages.dev/") && !u0.startsWith("https://northpixel-tr.github.io/")) { call.reject("adres"); return; }
        final android.content.Context c = getContext();
        if (Build.VERSION.SDK_INT >= 26 && !c.getPackageManager().canRequestPackageInstalls()) {
            try {
                android.content.Intent it = new android.content.Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName()));
                it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(it);
            } catch (Exception e) { }
            JSObject r = new JSObject(); r.put("izin", false); call.resolve(r); return;
        }
        if (gIniyor) { call.reject("suruyor"); return; }
        gIniyor = true;
        new Thread(() -> {
            java.io.File dir = new java.io.File(c.getCacheDir(), "guncelle");
            java.io.File f = new java.io.File(dir, "kadraj.apk");
            try {
                dir.mkdirs();
                java.net.HttpURLConnection h = null; String u = u0;
                for (int i = 0; i < 6; i++) {
                    java.net.URL url = new java.net.URL(u);
                    String host = url.getHost();
                    if (!"https".equals(url.getProtocol()) || !(host.equals("github.com") || host.endsWith(".githubusercontent.com") || host.equals("kadraj-4cz.pages.dev") || host.equals("northpixel-tr.github.io"))) throw new Exception("adres");
                    h = (java.net.HttpURLConnection) url.openConnection();
                    h.setInstanceFollowRedirects(false); h.setConnectTimeout(20000); h.setReadTimeout(30000);
                    int code = h.getResponseCode();
                    if (code >= 300 && code < 400) { u = new java.net.URL(url, h.getHeaderField("Location")).toString(); h.disconnect(); h = null; continue; }
                    if (code != 200) throw new Exception("http " + code);
                    break;
                }
                if (h == null) throw new Exception("yonlendirme");
                long top = h.getContentLengthLong(), al = 0; int son = -1;
                try (InputStream in = h.getInputStream(); java.io.FileOutputStream out = new java.io.FileOutputStream(f)) {
                    byte[] b = new byte[65536]; int n;
                    while ((n = in.read(b)) > 0) {
                        out.write(b, 0, n); al += n;
                        int p = top > 0 ? (int) (al * 100 / top) : -1;
                        if (p != son && (p % 5 == 0)) { son = p; JSObject e = new JSObject(); e.put("p", p); notifyListeners("guncelle", e); }
                    }
                }
                h.disconnect();
                if (al < 100000) throw new Exception("kucuk");
                Uri fu = androidx.core.content.FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", f);
                android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_VIEW);
                it.setDataAndType(fu, "application/vnd.android.package-archive");
                it.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION | android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(it);
                JSObject r = new JSObject(); r.put("ok", true); call.resolve(r);
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            } finally { gIniyor = false; }
        }).start();
    }

    /* 7.1.9: Android WebView'da speechSynthesis yok; İstiklal Marşı'nın sözleri telefonun Türkçe sesiyle buradan okunur.
       oku({text, hiz}) sırayı boşaltıp okur (QUEUE_FLUSH), sus() durdurur. Türkçe ses yoksa telefonun varsayılanıyla okur. */
    private android.speech.tts.TextToSpeech tts; private boolean ttsHazir = false; private String ttsBekleyen = null; private float ttsHiz = 0.85f;
    private void ttsKur() {
        if (tts != null) return;
        tts = new android.speech.tts.TextToSpeech(getContext(), st -> {
            ttsHazir = st == android.speech.tts.TextToSpeech.SUCCESS;
            if (ttsHazir) { try { tts.setLanguage(new java.util.Locale("tr", "TR")); } catch (Exception e) {}
                if (ttsBekleyen != null) { String t = ttsBekleyen; ttsBekleyen = null; ttsSoyle(t); } }
        });
    }
    private void ttsSoyle(String t) { try { tts.setSpeechRate(ttsHiz); tts.speak(t, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "kadraj"); } catch (Exception e) {} }
    @PluginMethod
    public void oku(PluginCall call) {
        String t = call.getString("text", ""); Double h = call.getDouble("hiz", 0.85); ttsHiz = h == null ? 0.85f : h.floatValue();
        if (t == null || t.isEmpty()) { call.resolve(); return; }
        if (t.length() > 400) t = t.substring(0, 400);
        ttsKur(); if (ttsHazir) ttsSoyle(t); else ttsBekleyen = t;
        call.resolve();
    }
    @PluginMethod
    public void sus(PluginCall call) { ttsBekleyen = null; try { if (tts != null) tts.stop(); } catch (Exception e) {} call.resolve(); }

    /* 10.4.23: Paylaş menüsünden gelenler (KadrajPaylas). paylasilan() → {} ya da {id,hazir,yazi,atlanan,dosyalar:[{ad,tur,boy,kucuk}]} */
    @PluginMethod
    public void paylasilan(PluginCall call) { call.resolve(KadrajPaylas.json(KadrajPaylas.son())); }

    @PluginMethod
    public void paylasOku(PluginCall call) {
        try {
            KadrajPaylas.Dosya x = KadrajPaylas.dosya(call.getString("id", ""), call.getInt("i", -1));
            if (x == null) { call.reject("yok"); return; }
            JSObject r = new JSObject();
            r.put("d", KadrajPaylas.oku(x, (long) (double) call.getDouble("bas", 0.0), Math.max(3, Math.min(3145728, call.getInt("boy", 1572864)))));
            call.resolve(r);
        } catch (Exception e) { call.reject("okunamadi"); }
    }

    @PluginMethod
    public void paylasSil(PluginCall call) { KadrajPaylas.bitir(getContext(), call.getString("id", "")); call.resolve(); }

    @PluginMethod
    public void paylasKaydet(PluginCall call) {
        final KadrajPaylas.Dosya x = KadrajPaylas.dosya(call.getString("id", ""), call.getInt("i", -1));
        if (x == null) { call.reject("yok"); return; }
        kaydetIs(call, x.f, x.ad, x.tur, false);
    }

    private void kaydetIs(PluginCall call, java.io.File f, String ad, String tur, boolean sil) {
        final android.content.Context c = getContext();
        new Thread(() -> {
            try {
                JSObject r = new JSObject();
                r.put("yer", KadrajPaylas.kaydet(c, f, ad, tur));
                call.resolve(r);
            } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
            finally { if (sil) f.delete(); }
        }).start();
    }

    /* Sayfanın elindeki dosyayı telefona kaydeder: kayitBasla() → {k}, kayitEkle({k,d: base64}) sırayla, kayitBitir({k,ad,tur}) ya da kayitIptal({k}) */
    private java.io.File kayitDosya(String k) {
        if (k == null || !k.matches("[a-z0-9]{4,20}")) return null;
        return new java.io.File(new java.io.File(getContext().getCacheDir(), "kayit"), k);
    }

    @PluginMethod
    public void kayitBasla(PluginCall call) {
        if (Build.VERSION.SDK_INT < 29) { call.reject("eski"); return; }
        try {
            java.io.File d = new java.io.File(getContext().getCacheDir(), "kayit");
            java.io.File[] l = d.listFiles();
            if (l != null) for (java.io.File x : l) if (System.currentTimeMillis() - x.lastModified() > 3600000L) x.delete();
            d.mkdirs();
            String k = Long.toString(System.nanoTime() & Long.MAX_VALUE, 36);
            if (k.length() < 4) k = "kkkk" + k;
            if (!kayitDosya(k).createNewFile()) { call.reject("yer"); return; }
            JSObject r = new JSObject(); r.put("k", k); call.resolve(r);
        } catch (Exception e) { call.reject("yer"); }
    }

    @PluginMethod
    public void kayitEkle(PluginCall call) {
        java.io.File f = kayitDosya(call.getString("k"));
        if (f == null || !f.exists()) { call.reject("yok"); return; }
        try (java.io.FileOutputStream o = new java.io.FileOutputStream(f, true)) {
            o.write(Base64.decode(call.getString("d", ""), Base64.DEFAULT));
        } catch (Exception e) { f.delete(); call.reject("yer"); return; }
        call.resolve();
    }

    @PluginMethod
    public void kayitBitir(PluginCall call) {
        java.io.File f = kayitDosya(call.getString("k"));
        if (f == null || !f.exists()) { call.reject("yok"); return; }
        kaydetIs(call, f, call.getString("ad", "kadraj"), call.getString("tur", ""), true);
    }

    @PluginMethod
    public void kayitIptal(PluginCall call) {
        java.io.File f = kayitDosya(call.getString("k"));
        if (f != null) f.delete();
        call.resolve();
    }
}
