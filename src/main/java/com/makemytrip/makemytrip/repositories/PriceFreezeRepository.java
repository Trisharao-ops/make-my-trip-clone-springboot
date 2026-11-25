package com.makemytrip.makemytrip.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

import com.makemytrip.makemytrip.models.PriceFreeze;

public interface PriceFreezeRepository extends MongoRepository<PriceFreeze, String> {

    List<PriceFreeze> findByUserIdAndUsedFalse(String userId);

    Optional<PriceFreeze> findByUserIdAndTargetTypeAndTargetIdAndUsedFalse(String userId, String targetType, String targetId);
}
