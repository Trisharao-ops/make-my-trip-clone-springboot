package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.PushSubscription;
import com.makemytrip.makemytrip.repositories.PushSubscriptionRepository;
import com.makemytrip.makemytrip.services.PushNotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/push")
@CrossOrigin(origins = "*")
public class PushController {

    @Autowired
    private PushSubscriptionRepository pushSubscriptionRepository;

    @Autowired
    private PushNotificationService pushNotificationService;

    // 1. Save subscription to MongoDB (Prevent duplicates)
    @PostMapping("/subscribe")
    public PushSubscription subscribe(@RequestBody PushSubscription subscription) {
        System.out.println("USER ID RECEIVED = " + subscription.getUserId());
        Optional<PushSubscription> existingSub
                = pushSubscriptionRepository.findByEndpoint(subscription.getEndpoint());

        if (existingSub.isPresent()) {
            System.out.println("SUBSCRIPTION ALREADY EXISTS - SKIPPED SAVING");
            return existingSub.get();
        }

        System.out.println("NEW UNIQUE SUBSCRIPTION SAVED");
        return pushSubscriptionRepository.save(subscription);
    }

    // 2. Trigger push notification for a specific user
    @PostMapping("/send/{userId}")
    public String sendPushToUser(
            @PathVariable String userId,
            @RequestParam String title,
            @RequestParam String body) {

        List<PushSubscription> subscriptions = pushSubscriptionRepository.findByUserId(userId);

        if (subscriptions.isEmpty()) {
            return "No subscription found for userId: " + userId;
        }

        for (PushSubscription sub : subscriptions) {
            pushNotificationService.sendNotification(sub, title, body);
        }

        return "Notification sent successfully to user: " + userId;
    }
}
