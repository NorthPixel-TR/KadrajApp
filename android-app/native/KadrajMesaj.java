package io.github.kadrajsosyalmedya.kadraj;

import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.getcapacitor.JSObject;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

/* 7.7.1: FCM iletisi. Köprü yeni uygulamaya (nv >= 12) "notification" bloğu olmadan yalnızca veri yollar; Android o zaman bildirimi kendisi
   göstermez, bu servis gösterir: mesaj bildiriminde Yanıtla (bildirimin içinde yazılır), Kalp at, Görüldü düğmeleri ve dokununca o sohbete gider
   (KadrajGaleri.goster). Uygulama önündeyse bildirim çıkmaz, sayfa kendi kartını gösterir. Eklentinin servisi (Capacitor) yerine bu kayıtlı
   (yama.sh, manifest'te eskisi tools:node="remove"); super sayfaya iletmeyi ve jeton yenilemeyi sürdürür. */
public class KadrajMesaj extends MessagingService {
    @Override
    public void onMessageReceived(RemoteMessage rm) {
        try { super.onMessageReceived(rm); } catch (Exception e) { }
        try {
            if (rm.getNotification() != null) return; /* eski biçim: Android zaten gösterdi */
            Map<String, String> d = rm.getData();
            if (d == null || !"kadraj".equals(d.get("t"))) return;
            if (MainActivity.onde) return;
            JSObject o = new JSObject();
            for (Map.Entry<String, String> e : d.entrySet()) o.put(e.getKey(), e.getValue());
            if (!o.has("from") && d.get("sender") != null) o.put("from", d.get("sender"));
            o.put("ag", true); /* gönderenin profil fotoğrafını gerekirse Firestore'dan oku (bu servis arka plan iş parçacığında) */
            KadrajGaleri.goster(getApplicationContext(), o);
        } catch (Exception e) { }
    }
}
