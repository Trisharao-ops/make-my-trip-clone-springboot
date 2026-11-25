package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.ReviewReply;
import java.util.List;

import com.makemytrip.makemytrip.models.Review;
import com.makemytrip.makemytrip.repositories.ReviewRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.makemytrip.makemytrip.models.RatingResponse;
import java.util.List;
import java.util.ArrayList;

@RestController
@RequestMapping("/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @GetMapping("/test")
    public String test() {
        return "Review Controller Working";
    }

    @PostMapping

    public Review addReview(@RequestBody Review review) {
        return reviewRepository.save(review);
    }

    @GetMapping("/flight/{flightId}")
    public List<Review> getFlightReviews(
            @PathVariable String flightId) {

        return reviewRepository
                .findByTargetIdAndTargetType(
                        flightId,
                        "FLIGHT");
    }

    @GetMapping("/hotel/{hotelId}")
    public List<Review> getHotelReviews(
            @PathVariable String hotelId) {

        return reviewRepository
                .findByTargetIdAndTargetType(
                        hotelId,
                        "HOTEL");
    }

    @GetMapping("/rating/{targetId}")
    public RatingResponse getAverageRating(
            @PathVariable String targetId) {

        List<Review> reviews
                = reviewRepository.findByTargetId(targetId);

        if (reviews.isEmpty()) {
            return new RatingResponse(0, 0);
        }

        double total = 0;

        for (Review review : reviews) {
            total += review.getRating();
        }

        double average = total / reviews.size();

        return new RatingResponse(
                average,
                reviews.size()
        );
    }

    @PutMapping("/{reviewId}/flag")
    public Review flagReview(@PathVariable String reviewId) {

        Review review = reviewRepository
                .findById(reviewId)
                .orElseThrow();

        review.setFlagged(true);

        return reviewRepository.save(review);
    }

    @GetMapping("/flagged")
    public List<Review> getFlaggedReviews() {

        return reviewRepository.findByFlagged(true);
    }

    @DeleteMapping("/{reviewId}")
    public String deleteReview(
            @PathVariable String reviewId) {

        reviewRepository.deleteById(reviewId);

        return "Review Deleted Successfully";
    }

    @PostMapping("/{reviewId}/reply")
    public Review addReply(
            @PathVariable String reviewId,
            @RequestBody ReviewReply reply) {

        Review review = reviewRepository
                .findById(reviewId)
                .orElseThrow();

        review.getReplies().add(reply);

        return reviewRepository.save(review);
    }

    @GetMapping("/highest-rated")
    public List<Review> getHighestRatedReviews() {
        return reviewRepository.findAllByOrderByRatingDesc();
    }

    @GetMapping("/newest")
    public List<Review> getNewestReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc();
    }

    @PutMapping("/{reviewId}/helpful")
    public Review markHelpful(@PathVariable String reviewId) {

        Review review = reviewRepository
                .findById(reviewId)
                .orElseThrow();

        review.setHelpfulCount(
                review.getHelpfulCount() + 1
        );

        return reviewRepository.save(review);
    }

    @GetMapping("/most-helpful")
    public List<Review> getMostHelpfulReviews() {
        return reviewRepository.findAllByOrderByHelpfulCountDesc();
    }
}
