import axios from "axios";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export const login = async (email, password) => {
  try {
    const url = `${BACKEND_URL}/user/login?email=${email}&password=${password}`;
    const res = await axios.post(url);
    const data = res.data;
    return data;
  } catch (error) {
    throw error;
  }
};

export const signup = async (
  firstName,
  lastName,
  email,
  phoneNumber,
  password
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/user/signup`, {
      firstName,
      lastName,
      email,
      phoneNumber,
      password,
    });
    const data = res.data;
    return data;
  } catch (error) {
    throw error;
  }
};

export const getuserbyemail = async (email) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/user/email?email=${email}`);
    const data = res.data;
    return data;
  } catch (error) {
    throw error;
  }
};

export const editprofile = async (
  id,
  firstName,
  lastName,
  email,
  phoneNumber
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/user/edit?id=${id}`, {
      firstName,
      lastName,
      email,
      phoneNumber,
    });
    const data = res.data;
    return data;
  } catch (error) {
    console.error(error);
  }
};

export const getflight = async (travelDate) => {
  try {
    let url = `${BACKEND_URL}/flights`;

    if (travelDate && typeof travelDate === "string" && travelDate.trim() !== "") {
      url += `?date=${encodeURIComponent(travelDate)}`;
    }

    const res = await axios.get(url);
    return res.data;
  } catch (error) {
    console.error("Error fetching flights:", error);
    throw error;
  }
};

export const addflight = async (
  flightName,
  from,
  to,
  departureTime,
  arrivalTime,
  price,
  availableSeats,
  status,
  delayReason,
  revisedDepartureTime,
  estimatedArrivalTime
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/admin/flight`, {
      flightName,
      from,
      to,
      departureTime,
      arrivalTime,
      price,
      availableSeats,
      status,
      delayReason,
      revisedDepartureTime,
      estimatedArrivalTime,
    });
    const data = res.data;
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const editflight = async (
  id,
  flightName,
  from,
  to,
  departureTime,
  arrivalTime,
  price,
  availableSeats,
  status,
  delayReason,
  revisedDepartureTime,
  estimatedArrivalTime
) => {
  try {
    const res = await axios.put(`${BACKEND_URL}/admin/flight/${id}`, {
      flightName,
      from,
      to,
      departureTime,
      arrivalTime,
      price,
      availableSeats,
      status,
      delayReason,
      revisedDepartureTime,
      estimatedArrivalTime,
    });
    const data = res.data;
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const gethotel = async () => {
  try {
    const res = await axios.get(`${BACKEND_URL}/admin/hotels`);
    const data = res.data;
    return data;
  } catch (error) {
    console.log("Error fetching hotels:", error);
    return []; // Return empty array on error to prevent undefined crashes
  }
};

export const addhotel = async (
  hotelName,
  location,
  pricePerNight,
  availableRooms,
  amenities
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/admin/hotel`, {
      hotelName,
      location,
      pricePerNight,
      availableRooms,
      amenities,
    });
    const data = res.data;
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const edithotel = async (
  id,
  hotelName,
  location,
  pricePerNight,
  availableRooms,
  amenities
) => {
  try {
    const res = await axios.put(`${BACKEND_URL}/admin/hotel/${id}`, {
      hotelName,
      location,
      pricePerNight: Number(pricePerNight),
      availableRooms: Number(availableRooms),
      amenities,
    });
    return res.data;
  } catch (error) {
    console.error("Error updating hotel:", error?.response?.data || error.message);
    throw error;
  }
};

export const handleflightbooking = async (
  userId,
  flightId,
  seats,
  price,
  seatNumber,
  travelDate
) => {
  try {
    // 1. Ensure numeric values have fallbacks and strings are non-empty
    const safeUserId = userId || localStorage.getItem("userId") || "";
    const safeFlightId = flightId || "";
    const safeSeats = seats && !isNaN(seats) && Number(seats) > 0 ? Number(seats) : 1;
    const safePrice = price && !isNaN(price) ? Number(price) : 0;

    // 2. Build URL with query params
    let url = `${BACKEND_URL}/booking/flight?userId=${encodeURIComponent(
      safeUserId
    )}&flightId=${encodeURIComponent(
      safeFlightId
    )}&seats=${safeSeats}&price=${safePrice}`;

    if (seatNumber) url += `&seatNumber=${encodeURIComponent(seatNumber)}`;
    if (travelDate) url += `&travelDate=${encodeURIComponent(travelDate)}`;

    const res = await axios.post(url);
    return res.data;
  } catch (error) {
    console.error("Flight booking failed:", error?.response?.data || error.message);
    throw error;
  }
};

export const handlehotelbooking = async (userId, hotelId, rooms, price, roomId = null) => {
  try {
    let url = `${BACKEND_URL}/booking/hotel?userId=${userId}&hotelId=${hotelId}&rooms=${rooms}&price=${price}`;
    if (roomId) {
      url += `&roomId=${roomId}`;
    }
    const res = await axios.post(url);
    const data = res.data;
    return data;
  } catch (error) {
    console.log(error);
  }
};

// -------------------------------------------------------------
// NEWLY ADDED: Cancellation API handler matching Spring Controller
// -------------------------------------------------------------
export const cancelBooking = async (userId, bookingId, reason) => {
  try {
    const url = `${BACKEND_URL}/booking/cancel?userId=${userId}&bookingId=${bookingId}&reason=${encodeURIComponent(
      reason || "User requested cancellation"
    )}`;
    const res = await axios.post(url);
    return res.data;
  } catch (error) {
    console.error("Cancellation failed:", error?.response?.data || error.message);
    throw error;
  }
};

export const getHotelReviews = async (hotelId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/reviews/hotel/${hotelId}`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const addReview = async (
  userId,
  userName,
  targetId,
  targetType,
  rating,
  reviewText,
  photoUrl
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/reviews`, {
      userId,
      userName,
      targetId,
      targetType,
      rating,
      reviewText,
      photoUrl,
    });

    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const getFlightReviews = async (flightId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/reviews/flight/${flightId}`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const markHelpful = async (reviewId) => {
  try {
    const res = await axios.put(`${BACKEND_URL}/reviews/${reviewId}/helpful`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const flagReview = async (reviewId) => {
  try {
    const res = await axios.put(`${BACKEND_URL}/reviews/${reviewId}/flag`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const getFlaggedReviews = async () => {
  try {
    const res = await axios.get(`${BACKEND_URL}/reviews/flagged`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const deleteReview = async (reviewId) => {
  try {
    const res = await axios.delete(`${BACKEND_URL}/reviews/${reviewId}`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const addReply = async (reviewId, userName, message) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/reviews/${reviewId}/reply`, {
      userName,
      message,
    });
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const getNotifications = async (userId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/notifications/${userId}`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const addBookingToUser = async (userId, bookingPayload) => {
  try {
    const response = await axios.post(
      `${BACKEND_URL}/user/${userId}/book`,
      bookingPayload
    );
    return response.data;
  } catch (error) {
    console.error("Failed to add booking to user profile:", error);
  }
};