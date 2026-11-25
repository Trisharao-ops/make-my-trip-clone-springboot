"use client";

import { useRouter } from "next/router";
import {
  Star,
  MapPin,
  School as Pool,
  UtensilsCrossed,
  Wine,
  Power,
  ChevronRight,
  Camera,
  Image,
  CreditCard,
  Ticket,
  Home,
  Calendar,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  gethotel,
  handlehotelbooking,
  getHotelReviews,
  addReview,
  markHelpful,
  addReply,
  flagReview,
} from "@/api";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
interface Hotel {
  id: string;
  hotelName: string;
  location: string;
  pricePerNight: number;
  availableRooms: number;
  amenities: string;
  roomTypes?: any[];
}

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDispatch, useSelector } from "react-redux";
import SignupDialog from "@/components/SignupDialog";
import RoomPicker from "@/components/RoomPicker";
import Loader from "@/components/Loader";
import { PriceAnalyticsModal } from "@/components/PriceAnalyticsModal";
import { setUser } from "@/store";
import axios from "axios";

const BookHotelPage = () => {
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const router = useRouter();
  const { id, date: dateFromUrl } = router.query;
  const [hotels, sethotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [dynamicPrice, setDynamicPrice] = useState<number>(0);
  const [reviewText, setReviewText] = useState("");
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState("");
  const [replyText, setReplyText] = useState("");
  const [activeReply, setActiveReply] = useState("");
  const [checkInDate, setCheckInDate] = useState<string>("");
  const [sortType, setSortType] = useState("newest");
  const user = useSelector((state: any) => state.user.user);
  const [open, setopem] = useState(false);
  const dispatch = useDispatch();
  const hotel = hotels[0];

  useEffect(() => {
    const fetchHotelData = async () => {
      if (!id) return;

      try {
        const data = await gethotel();
        const foundHotel = data.find((h: any) => h.id === id || h._id === id);

        if (foundHotel) {
          sethotels([foundHotel]);
        }

        const reviewData = await getHotelReviews(id);
        setReviews(reviewData);
      } catch (error) {
        console.error("Error fetching hotel data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHotelData();
  }, [id]);

  const fetchDynamicPrice = async (forcedDate?: string) => {
    if (!id) return;

    const dateToSend =
      forcedDate && forcedDate.trim() !== ""
        ? forcedDate.trim()
        : checkInDate && checkInDate.trim() !== ""
        ? checkInDate.trim()
        : new Date().toISOString().split("T")[0];

    try {
      const requestUrl = `${BACKEND_URL}/api/pricing/hotel/${id}?date=${dateToSend}`;
      const priceRes = await axios.get(requestUrl);

      const extractedPrice =
        typeof priceRes.data === "object" && priceRes.data !== null
          ? Number(priceRes.data.price)
          : Number(priceRes.data);

      if (!isNaN(extractedPrice) && extractedPrice > 0) {
        setDynamicPrice(extractedPrice);
      }
    } catch (error) {
      console.error("Error fetching dynamic price:", error);
    }
  };

  useEffect(() => {
    if (!id) return;

    const targetDate =
      typeof dateFromUrl === "string" && dateFromUrl.trim() !== ""
        ? dateFromUrl
        : new Date().toISOString().split("T")[0];

    setCheckInDate(targetDate);
    fetchDynamicPrice(targetDate);

    const intervalId = setInterval(() => {
      fetchDynamicPrice(targetDate);
    }, 15000);

    return () => clearInterval(intervalId);
  }, [id, dateFromUrl]);

  if (loading) {
    return <Loader />;
  }

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum: number, review: any) => sum + review.rating, 0) /
        reviews.length
      : 0;

  const sortedReviews = [...reviews];
  if (sortType === "highest") {
    sortedReviews.sort((a: any, b: any) => b.rating - a.rating);
  }
  if (sortType === "helpful") {
    sortedReviews.sort((a: any, b: any) => b.helpfulCount - a.helpfulCount);
  }
  if (sortType === "newest") {
    sortedReviews.sort((a: any, b: any) => b.createdAt - a.createdAt);
  }

  const hotelData = {
    name: "Magnum Resorts- Near Candolim Beach",
    rating: 3,
    maxRating: 5,
    propertyPhotos: 91,
    guestPhotos: 386,
    description:
      "One of the best hotels in North Goa, operating since 2001 catering to international and domestic individual and group travelers.",
    amenities: [
      { icon: <Pool className="w-5 h-5" />, name: "Swimming Pool" },
      { icon: <UtensilsCrossed className="w-5 h-5" />, name: "Restaurant" },
      { icon: <Wine className="w-5 h-5" />, name: "Bar" },
      { icon: <Power className="w-5 h-5" />, name: "Power Backup" },
    ],
    room: {
      type: "Standard Room",
      capacity: "Fits 2 Adults",
      features: [
        "No meals included",
        "10% off on food & beverage services",
        "Complimentary welcome drinks on arrival",
        "Non-Refundable",
      ],
      originalPrice: 2000,
      discountedPrice: 1863,
      taxes: 527,
    },
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const value = Number.parseInt(e.target.value);
    const maxRooms = selectedRoom?.availableCount || hotel?.availableRooms || 1;
    setQuantity(isNaN(value) ? 1 : Math.max(1, Math.min(value, maxRooms)));
  };

  // 1. Dynamic Per-Night Base Price calculation with 20% Surge over baseline
  const hotelBaseRate = hotel?.pricePerNight || 2000;
  
  const rawDynamicPrice =
    typeof dynamicPrice === "object" && dynamicPrice !== null
      ? (dynamicPrice as any).price
      : typeof dynamicPrice === "number" && dynamicPrice > 0
      ? dynamicPrice
      : hotelBaseRate;

  // Surge trigger condition: dynamic rate is higher than standard base price
  const isFestiveSurge = rawDynamicPrice > hotelBaseRate;

  // Baseline room price (from selected category or hotel default)
  const selectedBasePrice = selectedRoom?.pricePerNight || hotelBaseRate;

  // Apply +20% surge directly to the room rate when surge is triggered
  const currentRoomPrice = isFestiveSurge
    ? Math.round(selectedBasePrice * 1.20)
    : selectedBasePrice;

  // 2. Base Fare (room price x quantity)
  const totalPrice = currentRoomPrice * quantity;

  // 3. Discount (10% promo baseline)
  const totalDiscounts = Math.round(totalPrice * 0.10);

  // 4. Discounted Base Rate
  const finalBasePrice = totalPrice - totalDiscounts;

  // 5. Taxes (₹527 per room baseline)
  const perRoomTaxes = selectedRoom?.taxes ?? 527;
  const totalTaxes = perRoomTaxes * quantity;

  // 6. Grand Total (Discounted Rate + Taxes)
  const grandTotal = finalBasePrice + totalTaxes;

  const handlebooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      alert("Please log in to make a booking.");
      return;
    }

    if (!selectedRoom) {
      alert("Please select a room category before proceeding.");
      return;
    }
    try {
      const data = await handlehotelbooking(
        user?.id,
        hotel?.id,
        quantity,
        grandTotal,
        selectedRoom?.id || null
      );
      const updateuser = {
        ...user,
        bookings: [...user.bookings, data],
      };
      dispatch(setUser(updateuser));
      setopem(false);
      setQuantity(1);
      setSelectedRoom(null);
      router.push("/profile");
    } catch (error) {
      console.log(error);
    }
  };

  const handleReviewSubmit = async () => {
    try {
      await addReview(
        user?.id,
        user?.firstName,
        hotel?.id,
        "HOTEL",
        rating,
        reviewText,
        photoUrl
      );
      const updatedReviews = await getHotelReviews(hotel?.id);
      setReviews(updatedReviews);
      setRating(5);
      setReviewText("");
      setPhotoUrl("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleReplySubmit = async (reviewId: string) => {
    if (!replyText.trim()) return;
    try {
      await addReply(reviewId, user?.firstName || "Anonymous", replyText);
      const updatedReviews = await getHotelReviews(hotel?.id);
      setReviews(updatedReviews);
      setReplyText("");
      setActiveReply("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleHelpful = async (reviewId: string) => {
    try {
      await markHelpful(reviewId);
      const updatedReviews = await getHotelReviews(hotel?.id);
      setReviews(updatedReviews);
    } catch (error) {
      console.log(error);
    }
  };

  const handleFlag = async (reviewId: string) => {
    try {
      await flagReview(reviewId);
      alert("Review reported successfully");
      const updatedReviews = await getHotelReviews(hotel?.id);
      setReviews(updatedReviews);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center space-x-2 text-sm">
            <a href="/" className="text-blue-500">
              Home
            </a>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <a href="/" className="text-blue-500">
              {hotel?.location || "Goa"}
            </a>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">{hotel?.hotelName}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Left Content */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">{hotel?.hotelName}</h1>
              <div className="flex items-center space-x-1">
                {[...Array(Math.max(1, Math.round(Number(averageRating) || 3)))].map((_, i) => (
                  <Star
                    key={i}
                    className="w-5 h-5 text-yellow-400 fill-current"
                  />
                ))}
              </div>
            </div>

            {/* Image Gallery */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="col-span-2 relative group cursor-pointer">
                <img
                  src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800"
                  alt="Hotel Main"
                  className="w-full h-80 object-cover rounded-lg"
                />
                <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-1 rounded-full flex items-center space-x-1">
                  <Camera className="w-4 h-4" />
                  <span className="text-sm">
                    +{hotelData.propertyPhotos} Property Photos
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="relative group cursor-pointer">
                  <img
                    src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800"
                    alt="Hotel Room"
                    className="w-full h-[152px] object-cover rounded-lg"
                  />
                </div>
                <div className="relative group cursor-pointer">
                  <img
                    src="https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800"
                    alt="Hotel Amenity"
                    className="w-full h-[152px] object-cover rounded-lg"
                  />
                  <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-1 rounded-full flex items-center space-x-1">
                    <Image className="w-4 h-4" />
                    <span className="text-sm">
                      +{hotelData.guestPhotos} Guest Photos
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              {hotelData.description}
              <button className="text-blue-500 ml-2">Read more</button>
            </p>

            {/* Review Section */}
            <div className="mb-8">
              <div className="bg-white p-4 rounded-lg shadow mt-3">
                <h2 className="text-xl font-bold">
                  ⭐ {averageRating.toFixed(1)}
                </h2>
                <p className="text-gray-600">{reviews.length} Reviews</p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow mt-4 mb-4">
                <h2 className="text-xl font-bold mb-3">Write a Review</h2>
                <div className="mb-3">
                  <label className="block mb-1">Photo URL</label>
                  <input
                    type="text"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    className="border p-2 rounded w-full"
                    placeholder="Paste image URL here"
                  />
                </div>
                <div className="mb-3">
                  <label className="block mb-1">Rating (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div className="mb-3">
                  <label className="block mb-1">Review</label>
                  <textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    className="border p-2 rounded w-full"
                    rows={4}
                    placeholder="Write your review..."
                  />
                </div>
                <button
                  onClick={handleReviewSubmit}
                  className="bg-blue-500 text-white px-4 py-2 rounded"
                >
                  Submit Review
                </button>
              </div>

              {/* User Reviews List */}
              <div className="bg-white p-4 rounded-lg shadow mt-4">
                <h2 className="text-xl font-bold mb-4">User Reviews</h2>
                <div className="mb-4">
                  <select
                    value={sortType}
                    onChange={(e) => setSortType(e.target.value)}
                    className="border p-2 rounded"
                  >
                    <option value="newest">Newest</option>
                    <option value="highest">Highest Rated</option>
                    <option value="helpful">Most Helpful</option>
                  </select>
                </div>
                {reviews.length === 0 ? (
                  <p>No reviews yet</p>
                ) : (
                  sortedReviews.map((review: any) => (
                    <div key={review.id} className="border-b py-3">
                      <h3 className="font-semibold">{review.userName}</h3>
                      <div className="flex mb-2">
                        {[...Array(review.rating)].map((_, index) => (
                          <span key={index}>⭐</span>
                        ))}
                      </div>
                      <p className="text-gray-600">{review.reviewText}</p>
                      {review.photoUrl && (
                        <img
                          src={review.photoUrl}
                          alt="Review"
                          className="w-40 h-40 object-cover rounded mt-2 border"
                        />
                      )}
                      {review.replies?.length > 0 && (
                        <div className="ml-4 mt-2">
                          {review.replies.map((reply: any, index: number) => (
                            <div key={index} className="bg-gray-100 p-2 rounded mt-2">
                              <p className="font-semibold">{reply.userName}</p>
                              <p>{reply.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        className="text-blue-500 text-sm mt-2"
                        onClick={() => setActiveReply(review.id)}
                      >
                        Reply
                      </button>
                      {activeReply === review.id && (
                        <div className="mt-2">
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="border p-2 rounded w-full"
                            placeholder="Write reply..."
                          />
                          <button
                            className="bg-blue-500 text-white px-3 py-1 rounded mt-2"
                            onClick={() => handleReplySubmit(review.id)}
                          >
                            Post Reply
                          </button>
                        </div>
                      )}
                      <div className="mt-2">
                        <button
                          onClick={() => handleHelpful(review.id)}
                          className="text-blue-500 text-sm"
                        >
                          👍 Helpful ({review.helpfulCount})
                        </button>
                        <button
                          onClick={() => handleFlag(review.id)}
                          className="text-red-500 text-sm ml-3"
                        >
                          🚩 Report
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <h2 className="text-xl font-semibold mb-4 mt-6">Amenities</h2>
              <div className="flex flex-wrap gap-6">
                {hotelData.amenities.map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-2 text-gray-600"
                  >
                    {amenity.icon}
                    <span>{amenity.name}</span>
                  </div>
                ))}
                <button className="text-blue-500">+ 31 Amenities</button>
              </div>
            </div>
          </div>

          {/* Right Column: Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-1">
                {selectedRoom?.name || hotelData.room.type}
              </h3>
              <p className="text-gray-600 mb-4">{hotelData.room.capacity}</p>

              <ul className="space-y-3 mb-6">
                {hotelData.room.features.map((feature, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mb-6">
                {/* Price Per Night Line & Dynamic 20% Surge Badge */}
                <div className="flex items-center justify-between my-2">
                  <span className="font-bold text-gray-900 text-sm">
                    Price Per Night:
                  </span>

                  <div className="flex items-center space-x-2">
                    {isFestiveSurge ? (
                      <span className="px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 rounded-full whitespace-nowrap">
                        Festive Surge (+20%)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 border border-green-200 rounded-full whitespace-nowrap">
                        Standard Rate
                      </span>
                    )}

                    <span className="font-bold text-gray-900 text-base">
                      ₹ {currentRoomPrice.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => setIsAnalyticsOpen(true)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold underline flex items-center gap-1"
                  >
                    📈 Price History & Freeze Rate
                  </button>
                </div>

                {/* Available Rooms */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-800 font-semibold text-sm">
                    Available Rooms:
                  </span>
                  <span className="text-lg font-medium text-gray-800">
                    {selectedRoom?.availableCount || hotel?.availableRooms || 24}
                  </span>
                </div>

                {/* Amenities */}
                <div>
                  <h4 className="text-gray-800 font-semibold mb-1 text-sm">
                    Amenities:
                  </h4>
                  <p className="text-gray-600 text-sm">
                    {hotel?.amenities && hotel.amenities.trim() !== ""
                      ? hotel.amenities
                      : "Swimming pool,Gym,Spa"}
                  </p>
                </div>
              </div>

              {/* Price Calculation */}
              <div className="space-y-2 mb-6 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 line-through text-sm">
                    ₹ {totalPrice.toLocaleString()}
                  </span>
                  <span className="text-gray-500 text-sm">Per Night:</span>
                </div>
                <div className="flex items-center justify-between text-2xl font-bold">
                  <span>₹ {finalBasePrice.toLocaleString()}</span>
                  <span className="text-xs text-gray-500 font-normal">
                    + ₹ {totalTaxes.toLocaleString()} taxes & fees
                  </span>
                </div>
              </div>

              {/* Booking Action Modal Trigger */}
              <Dialog open={open} onOpenChange={setopem}>
                <DialogTrigger asChild>
                  <button className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors mb-3 font-semibold text-sm shadow">
                    BOOK THIS NOW
                  </button>
                </DialogTrigger>
                {user ? (
                  <DialogContent className="sm:max-w-[600px] bg-white max-h-[85vh] overflow-y-auto pr-2">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold flex items-center">
                        <Home className="w-6 h-6 mr-2" />
                        Hotel Booking Details
                      </DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-6 mt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="hotelName" className="flex items-center">
                            <MapPin className="w-4 h-4 mr-2" />
                            Hotel Name
                          </Label>
                          <Input id="hotelName" value={hotel?.hotelName || "Magnum Resorts"} readOnly />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="location" className="flex items-center">
                            <MapPin className="w-4 h-4 mr-2" />
                            Location
                          </Label>
                          <Input id="location" value={hotel?.location || "Candolim, Goa"} readOnly />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="pricePerNight" className="flex items-center">
                            <Ticket className="w-4 h-4 mr-2" />
                            Price Per Night
                          </Label>
                          <Input
                            id="pricePerNight"
                            value={`₹ ${currentRoomPrice.toLocaleString()}`}
                            readOnly
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            Check-In Date
                          </label>
                          <input
                            type="text"
                            id="checkInDateModal"
                            value={checkInDate || "No date selected"}
                            readOnly
                            disabled
                            className="w-full p-2 border rounded-md bg-gray-100 text-gray-700 cursor-not-allowed"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="availableRooms" className="flex items-center">
                            <Ticket className="w-4 h-4 mr-2" />
                            Available Rooms
                          </Label>
                          <Input
                            id="availableRooms"
                            value={selectedRoom?.availableCount || hotel?.availableRooms || 24}
                            readOnly
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="quantity" className="flex items-center">
                            <Ticket className="w-4 h-4 mr-2" />
                            Number of Rooms to Book
                          </Label>
                          <Input
                            id="quantity"
                            type="number"
                            min="1"
                            max={selectedRoom?.availableCount || hotel?.availableRooms || 24}
                            value={quantity}
                            onChange={handleQuantityChange}
                          />
                        </div>

                        <div className="col-span-1 md:col-span-2 border-t pt-4 mt-2">
                          <RoomPicker
                            roomTypes={hotel?.roomTypes}
                            baseHotelPrice={hotel?.pricePerNight}
                            onSelectRoom={(room) => setSelectedRoom(room)}
                          />
                        </div>
                      </div>

                      {/* Fare Summary */}
                      <div className="bg-gray-100 rounded-lg p-4">
                        <h3 className="text-lg font-bold mb-4 flex items-center">
                          <CreditCard className="w-5 h-5 mr-2" />
                          Fare Summary
                        </h3>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Base Fare</span>
                            <span className="font-medium">
                              ₹ {totalPrice.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Taxes and Extracharges</span>
                            <span className="font-medium">
                              ₹ {totalTaxes.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-green-600">
                            <span className="font-medium">Discounts</span>
                            <span className="font-medium">
                              - ₹ {totalDiscounts.toLocaleString()}
                            </span>
                          </div>
                          <div className="border-t pt-2 mt-2">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-lg">Total Amount</span>
                              <span className="font-bold text-lg">
                                ₹ {grandTotal.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button className="w-full mt-4" onClick={handlebooking}>
                      Proceed to Payment
                    </Button>
                  </DialogContent>
                ) : (
                  <DialogContent className="bg-white">
                    <DialogHeader>
                      <DialogTitle>Login Required</DialogTitle>
                    </DialogHeader>
                    <p>Please log in to continue with your booking.</p>
                    <SignupDialog
                      trigger={
                        <Button className="w-full">Log In / Sign Up</Button>
                      }
                    />
                  </DialogContent>
                )}
              </Dialog>

              <button className="w-full text-blue-500 text-center text-sm font-medium hover:underline">
                14 More Options
              </button>
            </div>
          </div>
        </div>
      </div>

      {hotel && (
        <PriceAnalyticsModal
          isOpen={isAnalyticsOpen}
          onClose={() => setIsAnalyticsOpen(false)}
          targetType="HOTEL"
          targetId={hotel.id || (hotel as any)._id}
          targetName={hotel.hotelName}
          currentPrice={currentRoomPrice}
          userId={user?.id || "user_123"}
        />
      )}
    </div>
  );
};

export default BookHotelPage;