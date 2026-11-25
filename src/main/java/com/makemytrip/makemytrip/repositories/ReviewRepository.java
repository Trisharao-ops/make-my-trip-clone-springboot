package com.makemytrip.makemytrip.repositories;

import com.makemytrip.makemytrip.models.Review;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ReviewRepository extends MongoRepository<Review, String> {

    List<Review> findByTargetId(String targetId);

    List<Review> findByTargetIdAndTargetType(
            String targetId,
            String targetType
    );

    List<Review> findByFlagged(boolean flagged);

    List<Review> findAllByOrderByRatingDesc();

    List<Review> findAllByOrderByCreatedAtDesc();

    List<Review> findAllByOrderByHelpfulCountDesc();
}
