package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.RecommendationItem;
import com.makemytrip.makemytrip.services.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
@CrossOrigin(origins = "*")
public class RecommendationController {

    @Autowired
    private RecommendationService recommendationService;

    @GetMapping("/{userId}")
    public ResponseEntity<List<RecommendationItem>> getRecommendations(@PathVariable String userId) {
        List<RecommendationItem> items = recommendationService.getUserRecommendations(userId);
        return ResponseEntity.ok(items);
    }

    @PostMapping("/feedback")
    public ResponseEntity<?> submitFeedback(@RequestBody Map<String, String> payload) {
        String userId = payload.get("userId");
        String itemId = payload.get("itemId");
        String itemType = payload.get("itemType");
        String feedbackType = payload.get("feedbackType");

        if (userId == null || itemId == null || feedbackType == null) {
            return ResponseEntity.badRequest().body("Missing required feedback fields");
        }

        boolean isLiked = recommendationService.recordFeedback(userId, itemId, itemType, feedbackType);
        return ResponseEntity.ok(Map.of(
                "message", isLiked ? "Feedback recorded" : "Like removed",
                "liked", isLiked
        ));
    }
}
