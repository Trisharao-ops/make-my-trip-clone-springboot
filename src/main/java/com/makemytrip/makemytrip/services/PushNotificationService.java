package com.makemytrip.makemytrip.services;

import java.security.Security;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import jakarta.annotation.PostConstruct;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.makemytrip.makemytrip.models.PushSubscription;
import nl.martijndwars.webpush.Notification;
import nl.martijndwars.webpush.PushService;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PushNotificationService {

    private final String PUBLIC_KEY = "BMgZuruV_N2AR8lQLRnP2879ulwoTqL8AjbGCw1i4EmyEq9kfOZsQG0ZioCEoNQTCGWy_Y0Bjpr0MAoauhKurhw";
    private final String PRIVATE_KEY = "eZkS29rLOrzi9iWR-wxVRV_3eXe4gzyOqaXK-v9_SZg";
    private final String SUBJECT = "mailto:admin@makemytrip.com";

    // Tracks recently sent notifications to prevent duplicates
    private final Map<String, Long> recentPushes = new ConcurrentHashMap<>();

    public void sendNotification(PushSubscription subscription, String title, String body) {
        try {
            String dedupKey = subscription.getEndpoint() + "|" + title + "|" + body;
            long now = System.currentTimeMillis();
            Long lastSent = recentPushes.get(dedupKey);

            // Skip if the exact same push was already sent in the last 5 seconds
            if (lastSent != null && (now - lastSent) < 5000) {
                return;
            }
            recentPushes.put(dedupKey, now);

            PushService pushService = new PushService();
            pushService.setPublicKey(PUBLIC_KEY);
            pushService.setPrivateKey(PRIVATE_KEY);
            pushService.setSubject(SUBJECT);

            Map<String, String> payload = new HashMap<>();
            payload.put("title", title);
            payload.put("body", body);

            String jsonPayload = new ObjectMapper().writeValueAsString(payload);

            Notification notification = new Notification(
                    subscription.getEndpoint(),
                    subscription.getP256dh(),
                    subscription.getAuth(),
                    jsonPayload.getBytes()
            );

            pushService.send(notification);
            System.out.println("PUSH SENT SUCCESSFULLY TO USER!");

        } catch (Exception e) {
            System.err.println("Error sending push: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @PostConstruct
    public void init() {
        if (Security.getProvider("BC") == null) {
            Security.addProvider(new BouncyCastleProvider());
        }
    }
}
