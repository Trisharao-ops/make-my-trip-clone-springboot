import { useRouter } from "next/router";
import {
  Plane,
  Luggage,
  Clock,
  Calendar,
  MapPin,
  Gift,
  CreditCard,
  AlertCircle,
  ChevronRight,
  Star,
  Info,
  ArrowRight,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import SeatPicker from "@/components/SeatPicker";

export interface Seat {
  seatNumber: string;
  category?: "STANDARD" | "PREMIUM" | "EXIT_ROW" | string;
  extraPrice?: number;
  booked?: boolean;
}

export interface Flight {
  id: string;
  flightName: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableSeats: number;
  seats?: Seat[];
  date?: string;
  seatsByDate?: Record<string, Seat[]>;
}
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  getflight,
  handleflightbooking,
  getFlightReviews,
  addReview,
  markHelpful,
  flagReview,
  addReply,
} from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, Ticket } from "lucide-react";
import SignupDialog from "@/components/SignupDialog";
import Loader from "@/components/Loader";
import { setUser } from "@/store";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, Lock } from "lucide-react";
const BookFlightPage = () => {
  const router = useRouter();
  const { id, date } = router.query;
  const user = useSelector((state: any) => state.user.user);
  const dispatch = useDispatch();
  const travelDate = (date as string) || new Date().toISOString().split("T")[0];
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<any[]>([]);
  const [rating, setRating] = useState(5);
  const [sortType, setSortType] = useState("newest");
  const [replyText, setReplyText] = useState("");
  const [activeReply, setActiveReply] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedSeat, setSelectedSeat] = useState<any[]>([]);
  const [open, setopem] = useState(false);
  const [isDynamicPricingOpen, setIsDynamicPricingOpen] = useState(false);
  const [priceHistory, setPriceHistory] = useState<any[]>([]);
  const [pricingRules, setPricingRules] = useState<any[]>([]);
  const [isFreezing, setIsFreezing] = useState(false);
  const [freezeData, setFreezeData] = useState<any>(null); // Added state for freeze data
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
  useEffect(() => {
    const fetchRules = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/booking/flight/pricing-rules`);
        setPricingRules(response.data || []);
      } catch (error) {
        console.error("Failed to load pricing rules:", error);
      }
    };
    fetchRules();
  }, []);

  useEffect(() => {
    const fetchFlights = async () => {
      try {
        const data = await getflight();
        const filteredData = data.filter((flight: any) => flight.id === id);
        setFlights(filteredData);
        const reviewData = await getFlightReviews(id);
        setReviews(reviewData);
      } catch (error) {
        console.error("Error fetching flights:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchFlights();
    }
  }, [id, user, travelDate]);

  const flight = flights[0];
  const baseDatePart =
    (date as string) ||
    (flight as any)?.date ||
    new Date().toISOString().split("T")[0];

  const rawDep = new Date(
    `${baseDatePart}T${flight?.departureTime?.split("T")[1] || "00:00:00"}`
  );
  const departureDateTime = isNaN(rawDep.getTime()) ? new Date() : rawDep;

  const travelDateStr: string =
    (date as string) ||
    (flight as any)?.date ||
    departureDateTime.toISOString().split("T")[0];

  const normalizedDateKey = useMemo(() => {
    const raw = (date as string) || (flight as any)?.date || "";
    if (!raw) return new Date().toISOString().split("T")[0];
    if (raw.includes("T")) return raw.split("T")[0];
    const parsed = new Date(raw);
    if (!isNaN(parsed.getTime())) {
      const y = parsed.getFullYear();
      const m = String(parsed.getMonth() + 1).padStart(2, "0");
      const d = String(parsed.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
    return raw.trim();
  }, [date, flight]);

  const seatsForSelectedDate = useMemo(() => {
    const hasDateSpecificSeats =
      flight?.seatsByDate &&
      normalizedDateKey &&
      Array.isArray(flight.seatsByDate[normalizedDateKey]);

    const rawSeats = hasDateSpecificSeats
      ? flight.seatsByDate![normalizedDateKey]
      : flight?.seats || [];

    return rawSeats.map((seat: any) => {
      const category = seat.category?.toUpperCase() || "";
      let correctExtraPrice = 0;

      if (category === "PREMIUM") {
        correctExtraPrice = 500;
      } else if (category === "EXIT_ROW" || category === "EXIT ROW") {
        correctExtraPrice = 300;
      }

      return {
        ...seat,
        extraPrice: correctExtraPrice,
        booked: hasDateSpecificSeats ? Boolean(seat.booked) : false,
      };
    });
  }, [flight, normalizedDateKey]);

  if (loading) {
    return <Loader />;
  }

  if (flights.length === 0) {
    return <div>No flight data available for this ID.</div>;
  }

  const handlePriceFreeze = async () => {
    try {
      setIsFreezing(true);
      const uId = user?.id || (user as any)?._id || localStorage.getItem("userId");
      const fId = flight?.id || (flight as any)?._id;

      const res = await axios.post(
        `${BACKEND_URL}/booking/flight/freeze-price?flightId=${fId}&userId=${uId}&price=${grandTotal}`
      );

      // Store the returned freeze object so UI updates immediately
      setFreezeData(res.data);
    } catch (err) {
      alert("Could not lock price. Please try again.");
    } finally {
      setIsFreezing(false);
    }
  };
  const handleOpenDynamicPricing = async () => {
    try {
      const fId = flight?.id || (flight as any)?._id;
      const res = await axios.get(`${BACKEND_URL}/booking/flight/price-history/${fId}`);
      setPriceHistory(res.data || []);
    } catch (err) {
      console.error("Failed to load price history", err);
    }
    setIsDynamicPricingOpen(true);
  };
  const promoOffers = [
    {
      code: "MMTSECURE",
      description:
        "Get an instant discount of ₹299 on your flight booking and Trip Secure with this coupon!",
      amount: 299,
    },
    {
      code: "SPECIALUPI",
      description:
        "Use this code and get ₹362 instant discount on payments via UPI only!",
      amount: 362,
    },
  ];

  const hotels = [
    {
      name: "Hotel Park Tree",
      rating: 4,
      price: 9000,
      image:
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800",
      location: "Near Airport, New Delhi",
    },
    {
      name: "Lemon Tree Premier",
      rating: 4,
      price: 43875,
      image:
        "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800",
      location: "Connaught Place, New Delhi",
    },
    {
      name: "Hotel Kian",
      rating: 4,
      price: 1968,
      image:
        "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800",
      location: "Karol Bagh, New Delhi",
    },
  ];

  const formatDate = (dateString: string): string => {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleString("en-US", options);
  };

  const formattedTravelDate = date
    ? new Date(date as string).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    : "";

  const rawArr = new Date(
    `${baseDatePart}T${flight?.arrivalTime?.split("T")[1] || "00:00:00"}`
  );
  let arrivalDateTime = isNaN(rawArr.getTime()) ? new Date() : rawArr;

  if (arrivalDateTime <= departureDateTime) {
    arrivalDateTime.setDate(arrivalDateTime.getDate() + 1);
  }

  const selectedDepartureTime = departureDateTime.toISOString();
  const selectedArrivalTime = arrivalDateTime.toISOString();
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
    sortedReviews.sort(
      (a: any, b: any) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const flightDetails = {
    from: flight?.from,
    to: flight?.to,
    flightNo: "IX 2747",
    aircraft: "Airbus A320",
    airline: flight?.flightName,
    duration: "3h 0m",
    departureTerminal: `${flight?.from} International Airport, Terminal T2`,
    arrivalTerminal: `${flight?.to} International Airport, Terminal T3`,
    cabinBaggage: "7 Kgs / Adult",
    checkInBaggage: "15 Kgs (1 piece only) / Adult",
  };

  const fareSummary = {
    baseFare: 6124,
    taxes: 1374,
    otherServices: 249,
    discounts: -250,
    total: 7497,
  };
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const value = Number.parseInt(e.target.value);
    setQuantity(
      isNaN(value) ? 1 : Math.max(1, Math.min(value, flight.availableSeats))
    );
  };
  // Dynamic rate evaluation based on travel month
  const getSeasonalHikeRate = (dateStr: string) => {
    if (!dateStr) return 0;
    const month = new Date(dateStr).getMonth() + 1;
    if ([10, 11, 12, 1].includes(month)) return 0.20; // 20% Festive Surge
    if ([5, 6].includes(month)) return 0.10; // 10% Summer Surge
    return 0;
  };
  const totalPrice = (flight?.price || 0) * quantity;
  const totalTaxes = (fareSummary?.taxes || 0) * quantity;
  const totalOtherServices = (fareSummary?.otherServices || 0) * quantity;
  const totalDiscounts = (fareSummary?.discounts || 0) * quantity;

  const getSurgeMultiplier = () => {
    if (!travelDateStr || !pricingRules.length) return 1.0;

    // Standardize travel date to start of day for comparison
    const selectedDate = new Date(travelDateStr);
    selectedDate.setHours(0, 0, 0, 0);

    for (const rule of pricingRules) {
      if (rule.active && (rule.targetType === "FLIGHT" || rule.targetType === "ALL")) {
        const targetMatch =
          rule.targetId === "ALL" ||
          rule.targetId === flight?.id ||
          rule.targetId === (flight as any)?._id;

        if (targetMatch && rule.startDate && rule.endDate) {
          const start = new Date(rule.startDate);
          const end = new Date(rule.endDate);

          // Adjust end date to cover the full day if short string provided
          if (rule.endDate.length === 10) {
            end.setHours(23, 59, 59, 999);
          }

          if (selectedDate >= start && selectedDate <= end) {
            return rule.priceMultiplier || 1.0;
          }
        }
      }
    }
    return 1.0;
  };

  // Calculate Festive Hike dynamically from MongoDB rule multiplier
  const multiplier = getSurgeMultiplier();
  const festiveHike = totalPrice * (multiplier - 1.0);

  console.log("SELECTED SEATS DATA:", selectedSeat);

  const seatExtraPrice = selectedSeat.reduce(
    (sum: number, s: any) => sum + (s?.extraPrice || 0),
    0
  );

  // Grand total includes dynamic festive surcharge alongside seat extras and taxes
  const grandTotal =
    totalPrice +
    festiveHike +
    totalTaxes +
    totalOtherServices -
    totalDiscounts +
    seatExtraPrice;
  const handlebooking = async (e: React.FormEvent) => {
    e.preventDefault();

    const userId = user?.id || (user as any)?._id || localStorage.getItem("userId");
    const flightId = flight?.id || (flight as any)?._id || (router.query.id as string);

    if (!userId) {
      alert("User ID missing. Please log in again.");
      return;
    }

    if (!flightId) {
      alert("Flight ID missing. Please reload the page.");
      return;
    }

    const seatNumbersString =
      selectedSeat && selectedSeat.length > 0
        ? selectedSeat.map((s: any) => s.seatNumber).join(",")
        : "";
    const bookingQuantity = selectedSeat && selectedSeat.length > 0
      ? selectedSeat.length
      : (quantity > 0 ? quantity : 1);

    try {
      const data = await handleflightbooking(
        userId,
        flightId,
        bookingQuantity,
        grandTotal,
        seatNumbersString,
        normalizedDateKey
      );

      const formattedBooking = {
        ...data,
        bookingId: data?.bookingId || `FL-${Math.floor(100000 + Math.random() * 900000)}`,
        type: "Flight",
        quantity: bookingQuantity,
        totalPrice: grandTotal,
        seatNumber: seatNumbersString,
        date: normalizedDateKey,
      };

      dispatch(
        setUser({
          ...user,
          bookings: [...(user?.bookings || []), formattedBooking],
        })
      );

      setopem(false);
      setSelectedSeat([]);
      router.push("/profile");
    } catch (error: any) {
      const serverMessage = error?.response?.data || error?.message;
      console.error("Booking error details:", serverMessage);
      alert(`Booking failed: ${serverMessage}`);
    }
  };
  const handleReviewSubmit = async () => {
    try {
      await addReview(
        user?.id,
        user?.firstName,
        flight?.id,
        "FLIGHT",
        rating,
        reviewText,
        photoUrl
      );

      const updatedReviews = await getFlightReviews(flight?.id);
      setReviews(updatedReviews);

      setRating(5);
      setReviewText("");
      setPhotoUrl("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleReplySubmit = async (reviewId: string) => {
    try {
      await addReply(reviewId, user?.firstName, replyText);
      const updatedReviews = await getFlightReviews(flight?.id);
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
      const updatedReviews = await getFlightReviews(flight?.id);
      setReviews(updatedReviews);
    } catch (error) {
      console.log(error);
    }
  };

  const handleFlag = async (reviewId: string) => {
    try {
      await flagReview(reviewId);
      alert("Review reported successfully");
      const updatedReviews = await getFlightReviews(flight?.id);
      setReviews(updatedReviews);
    } catch (error) {
      console.log(error);
    }
  };
  const departureDate = departureDateTime;
  const arrivalDate = arrivalDateTime;

  const BookingContent = () => (
    <DialogContent className="sm:max-w-[700px] bg-white max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="text-2xl font-bold flex items-center">
          <Plane className="w-6 h-6 mr-2" />
          Flight Booking & Seat Selection
        </DialogTitle>
      </DialogHeader>

      <div className="grid gap-6 mt-4">
        {/* Flight Details Readonly Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="flightName" className="flex items-center">
              <Plane className="w-4 h-4 mr-2" />
              Flight Name
            </Label>
            <Input id="flightName" value={flight?.flightName} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="from" className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              From
            </Label>
            <Input id="from" value={flight?.from} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="to" className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              To
            </Label>
            <Input id="to" value={flight?.to} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity" className="flex items-center">
              <Ticket className="w-4 h-4 mr-2" />
              Number of Tickets
            </Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={flight?.availableSeats}
              value={quantity}
              onChange={handleQuantityChange}
            />
          </div>
        </div>

        {/* Seat Picker Integration */}
        <div className="border-t pt-4">
          <SeatPicker
            seats={seatsForSelectedDate}
            basePrice={(flight?.price || 0) * quantity}
            maxSeats={quantity}
            selectedSeats={selectedSeat || []} // Keeps selected seats synchronized
            onSeatSelect={(seats: Seat[]) => {
              setSelectedSeat(seats);
            }}
          />
        </div>

        {/* FORM ONLY FOR FINAL SUBMISSION */}
        <form onSubmit={handlebooking} className="space-y-6">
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

              {/* Modal Festive Surge Line Item */}
              {festiveHike > 0 && (
                <div className="flex justify-between items-center text-amber-700">
                  <span className="font-medium">Festive Surge</span>
                  <span className="font-medium">
                    + ₹ {festiveHike.toLocaleString()}
                  </span>
                </div>
              )}

              {selectedSeat && selectedSeat.length > 0 && (
                <div className="flex justify-between items-center text-purple-600">
                  <span className="font-medium">
                    Seat Fee ({selectedSeat.map((s: any) => s.seatNumber).join(", ")})
                  </span>
                  <span className="font-medium">
                    ₹ {seatExtraPrice.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Taxes and Surcharges</span>
                <span className="font-medium">
                  ₹ {totalTaxes.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-green-600">
                <span className="font-medium">Discounts</span>
                <span className="font-medium">
                  - ₹ {Math.abs(totalDiscounts).toLocaleString()}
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

          <Button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white"
          >
            Proceed to Payment
          </Button>
        </form>
      </div>
    </DialogContent>
  );

  return (
    <div className="min-h-screen bg-[#f4f7fa]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Flight Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                <div>
                  <div className="flex items-center flex-wrap gap-4 mb-2">
                    <h2 className="text-lg font-bold flex items-center">
                      <span>{flight?.from}</span>
                      <ArrowRight className="w-5 h-5 mx-2" />
                      <span>{flight?.to}</span>
                    </h2>
                    <span className="bg-green-100 text-green-600 text-xs px-3 py-1 rounded-full font-medium">
                      CANCELLATION FEES APPLY
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>{formattedTravelDate}</span>
                    <span className="mx-2">•</span>
                    <Clock className="w-4 h-4 mr-2" />
                    <span>Non Stop </span>
                  </div>
                </div>
                <button className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center">
                  <Info className="w-4 h-4 mr-1" />
                  View Fare Rules
                </button>
              </div>

              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Plane className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-semibold">{flight?.flightName}</div>
                  <div className="text-sm text-gray-600">
                    {flightDetails?.flightNo} {flightDetails?.aircraft}
                  </div>
                </div>
                <div className="ml-auto text-sm">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full">
                    Economy
                  </span>
                  <span className="ml-2 text-gray-600">MMTSPECIAL</span>
                </div>
              </div>

              <div className="flex flex-wrap md:flex-nowrap justify-between items-start gap-6 border-t pt-6">
                <div>
                  <div className="text-2xl font-bold">
                    {formatDate(selectedDepartureTime)}
                  </div>
                  <div className="text-sm text-gray-600 mt-1 flex items-start">
                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0 mt-0.5" />
                    {flight?.from} International Airport, Terminal T2
                  </div>
                </div>
                <div className="text-center flex-shrink-0">
                  <div className="w-32 h-0.5 bg-gray-300 relative my-2">
                    <div className="absolute -top-2 right-0 w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">
                      <Plane className="w-3 h-3 text-gray-600" />
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">Non-stop</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    {formatDate(selectedArrivalTime)}
                  </div>
                  <div className="text-sm text-gray-600 mt-1 flex items-start justify-end">
                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0 mt-0.5" />
                    {flight?.to} International Airport, Terminal T3
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 mt-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <Luggage className="w-5 h-5 mr-2 text-gray-500" />
                  <span>Cabin Baggage: {flightDetails?.cabinBaggage}</span>
                </div>
                <div className="flex items-center">
                  <Luggage className="w-5 h-5 mr-2 text-gray-500" />
                  <span>Check-in Baggage: {flightDetails?.checkInBaggage}</span>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold mb-2">
                ⭐ {averageRating.toFixed(1)}
              </h2>
              <p className="text-gray-600 mb-4">{reviews.length} Reviews</p>

              <h3 className="text-xl font-bold mb-3">Write a Review</h3>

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

              <div className="mt-6">
                <h3 className="text-xl font-bold mb-3">User Reviews</h3>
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
                      <h4 className="font-semibold">{review.userName}</h4>

                      <div className="mb-2">
                        {[...Array(review.rating)].map((_, i) => (
                          <span key={i}>⭐</span>
                        ))}
                      </div>

                      <p>{review.reviewText}</p>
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
                            <div
                              key={index}
                              className="bg-gray-100 p-2 rounded mt-2"
                            >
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
            </div>

            {/* Cancellation Policy */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
                  Cancellation & Date Change Policy
                </h2>
                <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                  View Policy
                </button>
              </div>
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Plane className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="font-semibold">
                      {flight?.from} → {flight?.to}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-gray-650">
                    Cancellation charges may apply as per airline policy.
                  </div>
                </div>
                <div className="h-2.5 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full"></div>
                <div className="flex justify-between mt-2 text-xs text-gray-600">
                  <span>Now</span>
                  <span>
                    {new Date(selectedDepartureTime).toLocaleDateString("en-IN")}
                  </span>
                  <span>
                    {new Date(selectedArrivalTime).toLocaleDateString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Hotel Offers */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold flex items-center">
                  <Gift className="w-5 h-5 mr-2 text-red-500" />
                  Book a Flight & unlock these offers
                </h2>
                <span className="bg-red-100 text-red-600 text-xs px-3 py-1 rounded-full font-medium">
                  Flyer Exclusive Deal
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {hotels.map((hotel, index) => (
                  <div
                    key={index}
                    className="bg-white border rounded-xl overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="relative">
                      <img
                        src={hotel.image}
                        alt={hotel.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-3 right-3 bg-white px-2 py-1 rounded-full text-xs font-medium">
                        Best Seller
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg mb-1">{hotel.name}</h3>
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 mr-1" />
                        {hotel.location}
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-yellow-400">
                          {[...Array(hotel.rating)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">Starting from</div>
                          <div className="font-bold text-lg">
                            ₹ {hotel.price.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Fare Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <h2 className="text-lg font-bold mb-4 flex items-center">
                <CreditCard className="w-5 h-5 mr-2 text-gray-600" />
                Fare Summary
              </h2>

              {/* Price Per Seat + Festive Badge & History Link */}
              <div className="mb-4 pb-3 border-b">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 uppercase font-semibold">Fare Rate</span>
                  {festiveHike > 0 && (
                    <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded font-semibold border border-amber-300">
                      Festive Surge (+{((multiplier - 1) * 100).toFixed(0)}%)
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleOpenDynamicPricing}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-medium mt-1"
                >
                  📈 Price History & Freeze Rate
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Base Fare</span>
                  <span className="font-medium">
                    ₹ {totalPrice.toLocaleString()}
                  </span>
                </div>
                {selectedSeat && (
                  <div className="flex justify-between items-center text-purple-600">
                    <span className="font-medium">
                      Seat ({selectedSeat.map((s: any) => s.seatNumber).join(", ")})
                    </span>
                    <span className="font-medium">
                      ₹ {seatExtraPrice.toLocaleString()}
                    </span>
                  </div>
                )}

                {/* Festive Demand Surge Line Item */}
                {festiveHike > 0 && (
                  <div className="flex justify-between items-center text-amber-700">
                    <span className="font-medium">Festive Surge</span>
                    <span className="font-medium">+ ₹ {festiveHike.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Taxes and Surcharges</span>
                  <span className="font-medium">
                    ₹ {totalTaxes.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-green-600">
                  <span className="font-medium">Discounts</span>
                  <span className="font-medium">
                    - ₹ {Math.abs(totalDiscounts).toLocaleString()}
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

              <Dialog open={open} onOpenChange={setopem}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-red-600 text-white mt-4">
                    Book Now
                  </Button>
                </DialogTrigger>
                {user ? (
                  <BookingContent />
                ) : (
                  <DialogContent className="bg-white">
                    <DialogHeader>
                      <DialogTitle>Login Required</DialogTitle>
                    </DialogHeader>
                    <p>Please log in to continue with your booking.</p>
                  </DialogContent>
                )}
              </Dialog>

              {/* Promo Codes */}
              <div className="mt-8">
                <div className="bg-[#FFF8E7] p-6 rounded-xl">
                  <h3 className="font-bold mb-4 flex items-center">
                    <Gift className="w-5 h-5 mr-2 text-yellow-600" />
                    PROMO CODES
                  </h3>
                  <div className="relative mb-4">
                    <input
                      type="text"
                      placeholder="Enter promo code here"
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                    />
                  </div>
                  {promoOffers.map((offer, index) => (
                    <div
                      key={index}
                      className="bg-white p-4 rounded-lg mb-3 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="promo"
                          className="mt-1.5 h-4 w-4 text-red-600 focus:ring-red-500"
                        />
                        <div>
                          <div className="font-semibold text-red-600">
                            {offer.code}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {offer.description}
                          </p>
                          <button className="text-blue-600 text-sm font-medium mt-2 hover:text-blue-700">
                            Terms & Conditions
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Pricing Engine Modal */}
      <Dialog open={isDynamicPricingOpen} onOpenChange={setIsDynamicPricingOpen}>
        <DialogContent className="sm:max-w-[650px] bg-white rounded-2xl p-6 shadow-2xl">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
              <TrendingUp className="w-4 h-4" />
              Dynamic Pricing Engine
            </div>
            <DialogTitle className="text-2xl font-extrabold text-gray-900 mt-1">
              {flight?.flightName || "Flight Fare Shield"}
            </DialogTitle>
            <p className="text-sm text-gray-500">
              Real-time price trend insights and price freeze shield.
            </p>
          </DialogHeader>

          {/* Dark Live Rate Card with Active Freeze Badge */}
          <div className="bg-[#111633] text-white p-5 rounded-2xl flex items-center justify-between mb-6 shadow-md">
            <div>
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                CURRENT LIVE RATE
              </div>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-3xl font-extrabold text-[#00E699]">
                  ₹{grandTotal.toLocaleString()}
                </span>
                {freezeData && (
                  <span className="bg-[#0e3a31] text-[#00E699] text-xs font-bold px-2.5 py-1 rounded border border-[#00E699]/30 tracking-wide">
                    FROZEN
                  </span>
                )}
              </div>
            </div>

            {freezeData ? (
              /* Price Lock Active Info Box */
              <div className="bg-[#1e2348] border border-indigo-500/30 rounded-xl px-4 py-2 flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-400" />
                <div>
                  <div className="text-xs text-gray-300 font-medium">Price Lock Active</div>
                  <div className="text-xs font-bold text-amber-400">
                    Expires: {new Date(freezeData.expiresAt || Date.now() + 48 * 60 * 60 * 1000).toLocaleString("en-US", {
                      month: "2-digit",
                      day: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: true
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Freeze Action Button */
              <button
                type="button"
                onClick={handlePriceFreeze}
                disabled={isFreezing}
                className="bg-[#5352ED] hover:bg-[#4341e6] text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                {isFreezing ? "Freezing..." : "Freeze Price (24h)"}
              </button>
            )}
          </div>

          {/* Price History Log Chart */}
          <div className="space-y-3">
            <h4 className="text-md font-bold text-gray-800">Price History Log</h4>
            <div className="h-[220px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={priceHistory.length > 0 ? priceHistory : [
                  { date: "Oct 14", price: grandTotal * 0.9 },
                  { date: "Oct 18", price: grandTotal * 0.95 },
                  { date: "Oct 20", price: grandTotal },
                  { date: "Oct 22", price: grandTotal }
                ]}>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", borderRadius: "8px", border: "none", color: "#fff" }}
                    formatter={(val: any) => [`₹${val}`, "Price"]}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="price"
                    stroke="#5352ED"
                    strokeWidth={3}
                    dot={{ fill: "#5352ED", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookFlightPage;