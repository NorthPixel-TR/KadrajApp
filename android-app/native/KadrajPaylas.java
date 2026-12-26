package io.github.kadrajsosyalmedya.kadraj;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.webkit.MimeTypeMap;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.List;

/* 10.4.23 (SURUM 20): telefonun Paylaş menüsünden Kadraj'a gelenler ve telefona kaydetme.
   al(): MainActivity SEND / SEND_MULTIPLE ile açılınca dosyaları uygulamanın önbelleğine (cache/paylas/<no>) kopyalar, bitince haber verir.
   Sayfa (app.js bölge 10423) KadrajGaleri.paylasilan() ile listeyi, paylasOku() ile içeriği parça parça alır, paylasSil() ile siler.
   kaydet(): dosyayı galeriye (resim Pictures/Kadraj, video Movies/Kadraj) ya da İndirilenler/Kadraj klasörüne koyar (Android 10+, izin gerekmez). */
final class KadrajPaylas {
    static final int EN_COK = 10;
    static final long SINIR = 340L * 1048576L;

    static final class Dosya { File f; String ad = ""; String tur = ""; String kucuk = ""; }
    static final class Is {
        final String id; final long at = System.currentTimeMillis();
        String yazi = ""; volatile boolean hazir = false; int atlanan = 0;
        final List<Dosya> dosyalar = new ArrayList<>();
        Is(String id) { this.id = id; }
    }

    private static volatile Is son = null;
    private KadrajPaylas() { }

    static Is son() {
        Is i = son;
        if (i != null && System.currentTimeMillis() - i.at > 30 * 60000L) { son = null; return null; }
        return i;
    }

    private static File kok(Context c) { return new File(c.getCacheDir(), "paylas"); }

    static void sil(File f) {
        if (f == null || !f.exists()) return;
        File[] l = f.listFiles();
        if (l != null) for (File x : l) sil(x);
        f.delete();
    }

    static void bitir(Context c, String id) {
        Is i = son;
        if (i == null || !i.id.equals(id)) return;
        son = null;
        new Thread(() -> sil(new File(kok(c), id))).start();
    }

    /* true: bu niyet bir paylaşım */
    static boolean al(Context c0, Intent it, Runnable bitince) {
        if (it == null) return false;
        final String a = it.getAction();
        final boolean cok = Intent.ACTION_SEND_MULTIPLE.equals(a);
        if (!cok && !Intent.ACTION_SEND.equals(a)) return false;
        /* son uygulamalardan geri açılınca aynı paylaşım yeniden gelmesin */
        if ((it.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return false;
        final Context c = c0.getApplicationContext();
        final List<Uri> l = new ArrayList<>();
        String y = "";
        try {
            if (cok) {
                ArrayList<Uri> x = it.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
                if (x != null) l.addAll(x);
            } else {
                Uri u = it.getParcelableExtra(Intent.EXTRA_STREAM);
                if (u != null) l.add(u);
            }
            CharSequence t = it.getCharSequenceExtra(Intent.EXTRA_TEXT);
            CharSequence s = it.getCharSequenceExtra(Intent.EXTRA_SUBJECT);
            if (t != null) y = t.toString().trim();
            if (y.isEmpty() && s != null && l.isEmpty()) y = s.toString().trim();
        } catch (Exception e) { return false; }
        if (l.isEmpty() && y.isEmpty()) return false;
        final Is is = new Is(Long.toString(System.currentTimeMillis(), 36));
        is.yazi = y.length() > 4000 ? y.substring(0, 4000) : y;
        final String tur0 = it.getType();
        son = is;
        new Thread(() -> {
            try {
                File k = kok(c), d = new File(k, is.id);
                File[] eski = k.listFiles();
                if (eski != null) for (File x : eski) if (!x.getName().equals(is.id)) sil(x);
                d.mkdirs();
                for (Uri u : l) {
                    if (is.dosyalar.size() >= EN_COK) { is.atlanan++; continue; }
                    Dosya x = null;
                    try { x = kopya(c, u, d, is.dosyalar.size(), tur0); } catch (Throwable e) { }
                    if (x == null) is.atlanan++; else is.dosyalar.add(x);
                }
            } catch (Throwable e) { }
            is.hazir = true;
            if (bitince != null) bitince.run();
        }).start();
        return true;
    }

    private static Dosya kopya(Context c, Uri u, File d, int i, String tur0) throws Exception {
        /* yalnızca başka uygulamanın içerik adresi; file:// ile Kadraj'ın kendi dosyaları okutulamasın */
        if (!"content".equals(u.getScheme()) || (c.getPackageName() + ".fileprovider").equals(u.getAuthority())) return null;
        ContentResolver cr = c.getContentResolver();
        Dosya x = new Dosya();
        try (Cursor q = cr.query(u, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (q != null && q.moveToFirst() && !q.isNull(0)) x.ad = q.getString(0);
        } catch (Exception e) { }
        String t = cr.getType(u);
        if (t == null || t.isEmpty() || t.indexOf('*') >= 0 || "application/octet-stream".equals(t)) {
            String uz = uzanti(x.ad.isEmpty() ? String.valueOf(u.getLastPathSegment()) : x.ad);
            String m = uz.isEmpty() ? null : MimeTypeMap.getSingleton().getMimeTypeFromExtension(uz);
            t = m != null ? m : t != null && t.indexOf('*') < 0 ? t : tur0 != null && tur0.indexOf('*') < 0 ? tur0 : "application/octet-stream";
        }
        x.tur = t;
        x.f = new File(d, String.valueOf(i));
        long n = 0;
        try (InputStream in = cr.openInputStream(u); OutputStream out = new FileOutputStream(x.f)) {
            if (in == null) return null;
            byte[] b = new byte[131072]; int r;
            while ((r = in.read(b)) > 0) {
                n += r;
                if (n > SINIR) { out.close(); x.f.delete(); return null; }
                out.write(b, 0, r);
            }
        }
        if (n == 0) { x.f.delete(); return null; }
        if (x.ad.isEmpty()) {
            String e = MimeTypeMap.getSingleton().getExtensionFromMimeType(t);
            x.ad = "paylasilan-" + (i + 1) + (e == null ? "" : "." + e);
        }
        if (t.startsWith("image/") && Build.VERSION.SDK_INT >= 28) {
            try {
                /* sayfanın açamadığı resimler (HEIC gibi) JPEG'e çevrilir */
                if (!t.matches("image/(jpe?g|png|webp|gif)")) {
                    Bitmap b = coz(x.f, 2560);
                    File y = new File(d, i + "j");
                    try (OutputStream out = new FileOutputStream(y)) { b.compress(Bitmap.CompressFormat.JPEG, 92, out); }
                    x.f.delete(); x.f = y; x.tur = "image/jpeg"; x.ad = x.ad.replaceAll("\\.[^.]{1,6}$", "") + ".jpg";
                }
                x.kucuk = jpeg(coz(x.f, 240));
            } catch (Throwable e) { }
        } else if (t.startsWith("video/")) {
            MediaMetadataRetriever m = new MediaMetadataRetriever();
            try {
                m.setDataSource(x.f.getAbsolutePath());
                Bitmap b = m.getFrameAtTime(500000);
                if (b != null) {
                    float k = 240f / Math.max(b.getWidth(), b.getHeight());
                    x.kucuk = jpeg(k < 1 ? Bitmap.createScaledBitmap(b, Math.max(1, Math.round(b.getWidth() * k)), Math.max(1, Math.round(b.getHeight() * k)), true) : b);
                }
            } catch (Throwable e) { } finally { try { m.release(); } catch (Throwable e) { } }
        }
        return x;
    }

    private static Bitmap coz(File f, int max) throws Exception {
        return ImageDecoder.decodeBitmap(ImageDecoder.createSource(f), (dec, info, src) -> {
            int w = info.getSize().getWidth(), h = info.getSize().getHeight();
            float k = Math.min(1f, (float) max / Math.max(w, h));
            if (k < 1f) dec.setTargetSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
            dec.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
        });
    }

    private static String jpeg(Bitmap b) {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.JPEG, 78, o);
        return "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    }

    private static String uzanti(String n) {
        int i = n == null ? -1 : n.lastIndexOf('.');
        return i < 0 || n.length() - i > 9 ? "" : n.substring(i + 1).toLowerCase(java.util.Locale.ROOT);
    }

    static JSObject json(Is i) {
        JSObject r = new JSObject();
        if (i == null) return r;
        r.put("id", i.id);
        r.put("hazir", i.hazir);
        if (!i.hazir) return r;
        r.put("yazi", i.yazi);
        r.put("atlanan", i.atlanan);
        JSArray a = new JSArray();
        for (Dosya x : i.dosyalar) {
            JSObject o = new JSObject();
            o.put("ad", x.ad); o.put("tur", x.tur); o.put("boy", x.f.length()); o.put("kucuk", x.kucuk);
            a.put(o);
        }
        r.put("dosyalar", a);
        return r;
    }

    static Dosya dosya(String id, int n) {
        Is i = son;
        return i == null || !i.id.equals(id) || !i.hazir || n < 0 || n >= i.dosyalar.size() ? null : i.dosyalar.get(n);
    }

    static String oku(Dosya x, long bas, int boy) throws Exception {
        try (RandomAccessFile r = new RandomAccessFile(x.f, "r")) {
            long k = r.length() - bas;
            if (bas < 0 || k <= 0) return "";
            byte[] b = new byte[(int) Math.min(k, boy)];
            r.seek(bas); r.readFully(b);
            return Base64.encodeToString(b, Base64.NO_WRAP);
        }
    }

    /* telefona kaydetme (Android 10+): dönen değer nereye konduğu ("galeri" | "indirilenler") */
    static String kaydet(Context c, File f, String ad, String tur) throws Exception {
        if (Build.VERSION.SDK_INT < 29) throw new Exception("eski");
        ad = String.valueOf(ad).replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "-").trim();
        if (ad.isEmpty() || ad.startsWith(".")) ad = "kadraj" + ad;
        if (tur == null || tur.isEmpty()) tur = "application/octet-stream";
        boolean res = tur.startsWith("image/"), vid = tur.startsWith("video/");
        Uri kol = res ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : vid ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI;
        String kl = (res ? Environment.DIRECTORY_PICTURES : vid ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_DOWNLOADS) + "/Kadraj";
        ContentResolver cr = c.getContentResolver();
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, ad);
        v.put(MediaStore.MediaColumns.MIME_TYPE, tur);
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, kl);
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri u = cr.insert(kol, v);
        if (u == null) throw new Exception("yer");
        try {
            try (InputStream in = new FileInputStream(f); OutputStream out = cr.openOutputStream(u)) {
                byte[] b = new byte[131072]; int r;
                while ((r = in.read(b)) > 0) out.write(b, 0, r);
            }
            ContentValues w = new ContentValues();
            w.put(MediaStore.MediaColumns.IS_PENDING, 0);
            cr.update(u, w, null, null);
        } catch (Exception e) {
            try { cr.delete(u, null, null); } catch (Exception e2) { }
            throw e;
        }
        return res || vid ? "galeri" : "indirilenler";
    }
}
