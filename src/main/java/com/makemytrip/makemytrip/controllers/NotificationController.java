package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.Notification;
import com.makemytrip.makemytrip.repositories.NotificationRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping("/{userId}")
    public List<Notification> getNotifications(
            @PathVariable String userId) {

        return notificationRepository.findByUserId(userId);
    }

    @DeleteMapping("/user/{userId}")
    public String clearUserNotifications(@PathVariable String userId) {
        notificationRepository.deleteByUserId(userId);
        return "Notifications cleared for user: " + userId;
    }
}
