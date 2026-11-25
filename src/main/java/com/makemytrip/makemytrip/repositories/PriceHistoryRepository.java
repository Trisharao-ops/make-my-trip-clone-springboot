package com.makemytrip.makemytrip.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

import com.makemytrip.makemytrip.models.PriceHistory;

public interface PriceHistoryRepository extends MongoRepository<PriceHistory, String> {

    List<PriceHistory> findByTargetTypeAndTargetIdOrderByTimestampAsc(String targetType, String targetId);
}
