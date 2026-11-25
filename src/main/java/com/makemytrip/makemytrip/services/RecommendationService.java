package com.makemytrip.makemytrip.services;

import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.Hotel;
import com.makemytrip.makemytrip.models.RecommendationFeedback;
import com.makemytrip.makemytrip.models.RecommendationItem;
import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.HotelRepository;
import com.makemytrip.makemytrip.repositories.RecommendationFeedbackRepository;
import com.makemytrip.makemytrip.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private RecommendationFeedbackRepository feedbackRepository;

    public List<RecommendationItem> getUserRecommendations(String userId) {
        List<RecommendationItem> recommendations = new ArrayList<>();

        Optional<Users> userOptional = userRepository.findById(userId);
        if (userOptional.isEmpty()) {
            return getFallbackRecommendations();
        }

        Users user = userOptional.get();
        List<Users.Booking> bookings = user.getBookings();
        List<RecommendationFeedback> userFeedback = feedbackRepository.findByUserId(userId);

        Set<String> excludedItemIds = userFeedback.stream()
                .filter(f -> "DISLIKE".equalsIgnoreCase(f.getFeedbackType())
                        || "DISMISS".equalsIgnoreCase(f.getFeedbackType())
                        || "IRRELEVANT".equalsIgnoreCase(f.getFeedbackType()))
                .map(RecommendationFeedback::getItemId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Set<String> likedItemIds = userFeedback.stream()
                .filter(f -> "LIKE".equalsIgnoreCase(f.getFeedbackType())
                        || "HELPFUL".equalsIgnoreCase(f.getFeedbackType()))
                .map(RecommendationFeedback::getItemId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        if (bookings == null || bookings.isEmpty()) {
            return filterExcludedItems(getFallbackRecommendations(), excludedItemIds);
        }
        Map<String, Integer> tagFrequency = extractUserTagPreferences(bookings, likedItemIds);
        Set<String> visitedDestinations = extractVisitedDestinations(bookings);

        Set<String> bookedHotelIds = bookings.stream()
                .map(Users.Booking::getHotelId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Set<String> bookedFlightIds = bookings.stream()
                .map(Users.Booking::getFlightId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Map<String, Integer> collaborativeScores = computeCollaborativeFilteringScores(
                userId, bookedHotelIds, bookedFlightIds
        );

        List<Hotel> allHotels = hotelRepository.findAll();
        for (Hotel hotel : allHotels) {
            if (hotel.getId() != null && (bookedHotelIds.contains(hotel.getId()) || excludedItemIds.contains(hotel.getId()))) {
                continue;
            }

            String matchedTag = findBestMatchingTag(hotel.getTags(), tagFrequency);
            double tagScore = calculateMatchScore(hotel.getTags(), tagFrequency);
            int collabCount = collaborativeScores.getOrDefault(hotel.getId(), 0);
            double feedbackBoost = likedItemIds.contains(hotel.getId()) ? 2.0 : 0.0;

            String name = (hotel.getHotelName() != null && !hotel.getHotelName().isEmpty())
                    ? hotel.getHotelName()
                    : hotel.getName();
            String hotelDestination = (hotel.getLocation() != null && !hotel.getLocation().trim().isEmpty())
                    ? hotel.getLocation().trim()
                    : name;

            boolean matchesDestination = visitedDestinations.stream()
                    .anyMatch(d -> hotelDestination.toLowerCase().contains(d.toLowerCase()));

            double totalScore = 1.0 + tagScore + (collabCount * 2.0) + feedbackBoost + (matchesDestination ? 1.5 : 0.0);

            String reason = buildSmartExplanation(
                    matchedTag,
                    hotelDestination,
                    "HOTEL",
                    collabCount,
                    matchesDestination,
                    likedItemIds.contains(hotel.getId())
            );

            recommendations.add(new RecommendationItem(
                    hotel.getId(),
                    "HOTEL",
                    name,
                    hotel.getLocation(),
                    hotel.getPricePerNight(),
                    hotel.getTags(),
                    reason,
                    totalScore
            ));
        }

        List<Flight> allFlights = flightRepository.findAll();
        for (Flight flight : allFlights) {
            if (flight.getId() != null && (bookedFlightIds.contains(flight.getId()) || excludedItemIds.contains(flight.getId()))) {
                continue;
            }

            String matchedTag = findBestMatchingTag(flight.getTags(), tagFrequency);
            double tagScore = calculateMatchScore(flight.getTags(), tagFrequency);
            int collabCount = collaborativeScores.getOrDefault(flight.getId(), 0);
            double feedbackBoost = likedItemIds.contains(flight.getId()) ? 2.0 : 0.0;

            String destination = (flight.getDestination() != null && !flight.getDestination().trim().isEmpty())
                    ? flight.getDestination().trim()
                    : (flight.getTo() != null ? flight.getTo().trim() : "Getaway");

            String origin = (flight.getOrigin() != null && !flight.getOrigin().trim().isEmpty())
                    ? flight.getOrigin().trim()
                    : (flight.getFrom() != null ? flight.getFrom().trim() : "Origin");

            boolean matchesDestination = visitedDestinations.stream()
                    .anyMatch(d -> destination.toLowerCase().contains(d.toLowerCase())
                            || origin.toLowerCase().contains(d.toLowerCase()));

            double totalScore = 1.0 + tagScore + (collabCount * 2.0) + feedbackBoost + (matchesDestination ? 1.5 : 0.0);

            String title = origin + " -> " + destination;
            String reason = buildSmartExplanation(
                    matchedTag,
                    destination,
                    "FLIGHT",
                    collabCount,
                    matchesDestination,
                    likedItemIds.contains(flight.getId())
            );

            recommendations.add(new RecommendationItem(
                    flight.getId(),
                    "FLIGHT",
                    title,
                    destination,
                    flight.getPrice(),
                    flight.getTags(),
                    reason,
                    totalScore
            ));
        }

        recommendations.sort((a, b) -> Double.compare(b.getMatchScore(), a.getMatchScore()));
        return recommendations.stream().limit(6).collect(Collectors.toList());
    }

    public boolean recordFeedback(String userId, String itemId, String itemType, String feedbackType) {
        List<RecommendationFeedback> existing = feedbackRepository.findByUserId(userId).stream()
                .filter(f -> itemId.equals(f.getItemId()))
                .collect(Collectors.toList());

        if ("LIKE".equalsIgnoreCase(feedbackType) || "HELPFUL".equalsIgnoreCase(feedbackType)) {
            boolean alreadyLiked = existing.stream()
                    .anyMatch(f -> "LIKE".equalsIgnoreCase(f.getFeedbackType())
                            || "HELPFUL".equalsIgnoreCase(f.getFeedbackType()));

            if (alreadyLiked) {
                feedbackRepository.deleteAll(existing);
                return false;
            }
        }

        if (!existing.isEmpty()) {
            feedbackRepository.deleteAll(existing);
        }

        RecommendationFeedback feedback = new RecommendationFeedback(
                userId, itemId, itemType, feedbackType.toUpperCase()
        );
        feedbackRepository.save(feedback);
        return true;
    }

    private Map<String, Integer> computeCollaborativeFilteringScores(
            String currentUserId,
            Set<String> myHotelIds,
            Set<String> myFlightIds
    ) {
        Map<String, Integer> itemCoOccurrence = new HashMap<>();
        List<Users> allUsers = userRepository.findAll();

        for (Users other : allUsers) {
            if (other.getId() == null || other.getId().equals(currentUserId) || other.getBookings() == null) {
                continue;
            }

            Set<String> otherHotels = other.getBookings().stream()
                    .map(Users.Booking::getHotelId)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toSet());

            Set<String> otherFlights = other.getBookings().stream()
                    .map(Users.Booking::getFlightId)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toSet());

            int overlap = 0;
            for (String h : myHotelIds) {
                if (otherHotels.contains(h)) {
                    overlap++;
                }
            }
            for (String f : myFlightIds) {
                if (otherFlights.contains(f)) {
                    overlap++;
                }
            }

            if (overlap > 0) {
                for (String h : otherHotels) {
                    if (!myHotelIds.contains(h)) {
                        itemCoOccurrence.put(h, itemCoOccurrence.getOrDefault(h, 0) + overlap);
                    }
                }
                for (String f : otherFlights) {
                    if (!myFlightIds.contains(f)) {
                        itemCoOccurrence.put(f, itemCoOccurrence.getOrDefault(f, 0) + overlap);
                    }
                }
            }
        }
        return itemCoOccurrence;
    }

    private Map<String, Integer> extractUserTagPreferences(List<Users.Booking> bookings, Set<String> likedItemIds) {
        Map<String, Integer> frequencyMap = new HashMap<>();

        for (Users.Booking b : bookings) {
            if (b == null) {
                continue;
            }
            addTagsFromItem(b.getHotelId(), b.getFlightId(), 1, frequencyMap);
        }
        for (String likedId : likedItemIds) {
            addTagsFromItem(likedId, likedId, 2, frequencyMap);
        }

        return frequencyMap;
    }

    private void addTagsFromItem(String hotelId, String flightId, int weight, Map<String, Integer> frequencyMap) {
        if (hotelId != null) {
            hotelRepository.findById(hotelId).ifPresent(hotel -> {
                if (hotel.getTags() != null) {
                    for (String tag : hotel.getTags()) {
                        if (tag != null) {
                            String clean = tag.replaceAll("[\"']", "").toLowerCase().trim();
                            if (!clean.isEmpty()) {
                                frequencyMap.put(clean, frequencyMap.getOrDefault(clean, 0) + weight);
                            }
                        }
                    }
                }
            });
        }
        if (flightId != null) {
            flightRepository.findById(flightId).ifPresent(flight -> {
                if (flight.getTags() != null) {
                    for (String tag : flight.getTags()) {
                        if (tag != null) {
                            String clean = tag.replaceAll("[\"']", "").toLowerCase().trim();
                            if (!clean.isEmpty()) {
                                frequencyMap.put(clean, frequencyMap.getOrDefault(clean, 0) + weight);
                            }
                        }
                    }
                }
            });
        }
    }

    private Set<String> extractVisitedDestinations(List<Users.Booking> bookings) {
        Set<String> destinations = new HashSet<>();
        for (Users.Booking b : bookings) {
            if (b == null) {
                continue;
            }
            if (b.getHotelId() != null) {
                hotelRepository.findById(b.getHotelId()).ifPresent(h -> {
                    if (h.getLocation() != null && !h.getLocation().isBlank()) {
                        destinations.add(h.getLocation().trim());
                    }
                });
            }
            if (b.getFlightId() != null) {
                flightRepository.findById(b.getFlightId()).ifPresent(f -> {
                    String dest = f.getDestination() != null ? f.getDestination() : f.getTo();
                    if (dest != null && !dest.isBlank()) {
                        destinations.add(dest.trim());
                    }
                });
            }
        }
        return destinations;
    }

    private String findBestMatchingTag(List<String> itemTags, Map<String, Integer> userTagPreferences) {
        if (itemTags == null || userTagPreferences == null || userTagPreferences.isEmpty()) {
            return null;
        }
        String bestTag = null;
        int bestFreq = 0;

        for (String tag : itemTags) {
            if (tag == null) {
                continue;
            }
            String clean = tag.replaceAll("[\"']", "").toLowerCase().trim();
            int freq = userTagPreferences.getOrDefault(clean, 0);
            if (freq > bestFreq) {
                bestFreq = freq;
                bestTag = clean;
            }
        }
        return bestTag;
    }

    private double calculateMatchScore(List<String> itemTags, Map<String, Integer> userTagPreferences) {
        if (itemTags == null || itemTags.isEmpty() || userTagPreferences == null || userTagPreferences.isEmpty()) {
            return 0.0;
        }
        double score = 0.0;
        for (String tag : itemTags) {
            if (tag == null) {
                continue;
            }
            String lower = tag.replaceAll("[\"']", "").toLowerCase().trim();
            if (userTagPreferences.containsKey(lower)) {
                score += userTagPreferences.get(lower) * 1.5;
            }
        }
        return score;
    }

    private String buildSmartExplanation(
            String matchedTag,
            String destinationName,
            String itemType,
            int collabCount,
            boolean matchesDestination,
            boolean wasLiked
    ) {
        String destination = (destinationName != null && !destinationName.trim().isEmpty())
                ? destinationName.trim()
                : "this destination";

        if (matchedTag != null && !matchedTag.isEmpty()) {
            String tagPlural = matchedTag.endsWith("s") ? matchedTag : matchedTag + "s";
            return "You liked " + tagPlural + "! Try " + destination + ".";
        }
        if (collabCount > 0) {
            return "Travellers with similar trips also booked " + destination + ".";
        }

        if (wasLiked) {
            return "Boosted because you marked similar suggestions helpful.";
        }

        if (matchesDestination) {
            return "Matches your interest in trips around " + destination + ".";
        }

        if ("HOTEL".equalsIgnoreCase(itemType)) {
            return "Top-rated stay in " + destination + " tailored to your travel style.";
        }
        return "Popular flight route to " + destination + " selected for your next trip.";
    }

    private List<RecommendationItem> filterExcludedItems(List<RecommendationItem> items, Set<String> excludedIds) {
        return items.stream()
                .filter(i -> !excludedIds.contains(i.getId()))
                .collect(Collectors.toList());
    }

    private List<RecommendationItem> getFallbackRecommendations() {
        List<RecommendationItem> fallbacks = new ArrayList<>();

        List<Hotel> hotels = hotelRepository.findAll();
        for (int i = 0; i < Math.min(3, hotels.size()); i++) {
            Hotel h = hotels.get(i);
            String name = (h.getHotelName() != null && !h.getHotelName().isEmpty()) ? h.getHotelName() : h.getName();
            String loc = (h.getLocation() != null && !h.getLocation().isBlank()) ? h.getLocation() : "popular destinations";
            fallbacks.add(new RecommendationItem(
                    h.getId(), "HOTEL", name, h.getLocation(), h.getPricePerNight(),
                    h.getTags(), "Trending top-rated stay in " + loc + " for your next getaway.", 1.0
            ));
        }

        List<Flight> flights = flightRepository.findAll();
        for (int i = 0; i < Math.min(3, flights.size()); i++) {
            Flight f = flights.get(i);
            String destination = (f.getDestination() != null && !f.getDestination().trim().isEmpty())
                    ? f.getDestination()
                    : (f.getTo() != null ? f.getTo() : "Destination");

            String origin = (f.getOrigin() != null && !f.getOrigin().trim().isEmpty())
                    ? f.getOrigin()
                    : (f.getFrom() != null ? f.getFrom() : "Origin");

            String title = origin + " -> " + destination;
            fallbacks.add(new RecommendationItem(
                    f.getId(), "FLIGHT", title, destination, f.getPrice(),
                    f.getTags(), "High-demand flight route to " + destination + " picked for you.", 1.0
            ));
        }

        return fallbacks;
    }

}
