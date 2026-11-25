import React, { useState, useEffect } from "react";
import {
  User,
  Phone,
  Mail,
  Edit2,
  Calendar,
  CreditCard,
  X,
  Check,
  LogOut,
  Plane,
  Building2,
  Ticket,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import { clearUser, setUser } from "@/store";
import { editprofile } from "@/api";
const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
const index = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user.user);
  const router = useRouter();

  const loadUser = async () => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/user/email?email=${user?.email}`
      );
      const data = await response.json();
      dispatch(setUser(data));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (user?.email) {
      loadUser();
    }
  }, []);

  const logout = () => {
    dispatch(clearUser());
    router.push("/");
  };

  const [isEditing, setIsEditing] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [userData, setUserData] = useState({
    firstName: user?.firstName ? user?.firstName : "",
    lastName: user?.lastName ? user?.lastName : "",
    email: user?.email ? user?.email : "",
    phoneNumber: user?.phoneNumber ? user?.phoneNumber : "",
  });

  const [editForm, setEditForm] = useState({ ...userData });

  const handleSave = async () => {
    try {
      const data = await editprofile(
        user?.id,
        userData.firstName,
        userData.lastName,
        userData.email,
        userData.phoneNumber
      );
      dispatch(setUser(data));
      setIsEditing(false);
    } catch (error) {
      setUserData(editForm);
      setIsEditing(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleEditFormChange = (field: any, value: any) => {
    setUserData((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };

  const cancelBooking = async (bookingId: string) => {
    if (!reason) {
      alert("Please select a cancellation reason.");
      return;
    }

    const userId = user?.id || user?._id || localStorage.getItem("userId");
    if (!userId) {
      console.error("User ID not found");
      return;
    }

    try {
      const response = await fetch(
       `${BACKEND_URL}/booking/cancel?userId=${userId}&bookingId=${bookingId}&reason=${encodeURIComponent(reason)}`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        throw new Error(`Server returned status code ${response.status}`);
      }

      const data = await response.json();

      const updatedBookings = user.bookings.map((b: any) => {
        const currentId = b?.bookingId || b?.id || b?._id;
        return currentId === bookingId
          ? {
            ...b,
            ...data,
            status: "Cancelled",
          }
          : b;
      });

      dispatch(
        setUser({
          ...user,
          bookings: updatedBookings,
        })
      );

      setSelectedBooking(null);
      setReason("");
    } catch (error) {
      console.error("Cancellation error:", error);
    }
  };

  const validBookings = (user?.bookings || []).filter((b: any) => {
    const id = b?.bookingId || b?.id || b?._id;
    const price = Number(b?.totalPrice ?? b?.totalAmount ?? 0);
    return Boolean(id) && price > 0;
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Section */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold">Profile</h2>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-red-600 flex items-center space-x-1 hover:text-red-700"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={userData.firstName}
                      onChange={(e) => handleEditFormChange("firstName", e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={userData.lastName}
                      onChange={(e) => handleEditFormChange("lastName", e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={userData.email}
                      onChange={(e) => handleEditFormChange("email", e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={userData.phoneNumber}
                      onChange={(e) => handleEditFormChange("phoneNumber", e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={handleSave}
                      className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setEditForm({ ...user });
                      }}
                      className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="font-medium">
                        {user?.firstName} {user?.lastName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <p>{user?.email}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <p>{user?.phoneNumber}</p>
                  </div>
                  <button
                    className="w-full mt-4 flex items-center justify-center space-x-2 text-red-600 hover:text-red-700"
                    onClick={logout}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bookings Section */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-6">My Bookings</h2>

              {validBookings.length === 0 ? (
                <p className="text-gray-500 text-sm">No bookings found.</p>
              ) : (
                <div className="space-y-6">
                  {validBookings.map((booking: any, index: number) => {
                    const currentBookingId =
                      booking?.bookingId || booking?.id || booking?._id;

                    const isFlight =
                      booking?.type?.toLowerCase() === "flight" ||
                      Boolean(booking?.flightId);

                    const isCancelled =
                      booking?.status?.toLowerCase() === "cancelled";

                    const isCancellingThisCard =
                      Boolean(currentBookingId) &&
                      selectedBooking === currentBookingId;

                    return (
                      <div
                        key={currentBookingId || index}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        {/* Top Row: Type & Price */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            {isFlight ? (
                              <div className="bg-blue-100 p-2 rounded-lg">
                                <Plane className="w-6 h-6 text-blue-600" />
                              </div>
                            ) : (
                              <div className="bg-green-100 p-2 rounded-lg">
                                <Building2 className="w-6 h-6 text-green-600" />
                              </div>
                            )}
                            <div>
                              <h3 className="font-semibold text-lg">
                                {isFlight ? "Flight Booking" : "Hotel Booking"}
                              </h3>
                              <p className="text-sm text-gray-500">
                                Booking ID: {currentBookingId}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">
                              ₹{" "}
                              {(
                                booking?.totalPrice ??
                                booking?.totalAmount ??
                                0
                              ).toLocaleString("en-IN")}
                            </p>
                            <p className="text-sm text-gray-500">
                              {isFlight
                                ? `${booking?.quantity || 1} Ticket(s)`
                                : `${booking?.quantity || 1} Room(s)`}
                            </p>
                          </div>
                        </div>

                        {/* Date & Tags Row */}
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(booking?.date)}</span>
                          </div>

                          {isFlight && booking?.seatNumber && (
                            <div className="flex items-center space-x-1 text-purple-600 font-medium">
                              <Ticket className="w-4 h-4" />
                              <span>Seats: {booking?.seatNumber}</span>
                            </div>
                          )}

                          <div className="flex items-center space-x-1">
                            <CreditCard className="w-4 h-4" />
                            <span>Paid</span>
                          </div>
                        </div>

                        {/* Status Indicator */}
                        <div className="mt-2 text-sm">
                          <strong>Status:</strong>{" "}
                          <span
                            className={`font-semibold ${isCancelled ? "text-red-600" : "text-green-600"
                              }`}
                          >
                            {booking?.status || "Confirmed"}
                          </span>
                        </div>

                        {/* 1. Cancellation Flow for Active Bookings */}
                        {!isCancelled && (
                          <div className="mt-4">
                            {!isCancellingThisCard ? (
                              <button
                                onClick={() => {
                                  setSelectedBooking(currentBookingId);
                                  setReason("");
                                }}
                                className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition-colors"
                              >
                                Cancel Booking
                              </button>
                            ) : (
                              <div className="mt-3 p-3 bg-gray-50 border rounded-lg space-y-3">
                                <label className="block text-sm font-medium text-gray-700">
                                  Select Reason for Cancellation:
                                </label>
                                <select
                                  value={reason}
                                  onChange={(e) => setReason(e.target.value)}
                                  className="border p-2 rounded w-full text-sm bg-white"
                                >
                                  <option value="">-- Select Reason --</option>
                                  <option value="Change of travel plans">
                                    Change of travel plans
                                  </option>
                                  <option value="Found a better deal">
                                    Found a better deal
                                  </option>
                                  <option value="Schedule conflict">
                                    Schedule conflict
                                  </option>
                                  <option value="Medical emergency">
                                    Medical emergency
                                  </option>
                                  <option value="Booking made by mistake">
                                    Booking made by mistake
                                  </option>
                                  <option value="Financial reasons">
                                    Financial reasons
                                  </option>
                                  <option value="Weather concerns">
                                    Weather concerns
                                  </option>
                                  <option value="Other">Other</option>
                                </select>

                                <div className="flex space-x-2">
                                  <button
                                    onClick={() =>
                                      cancelBooking(currentBookingId)
                                    }
                                    className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition-colors"
                                  >
                                    Confirm Cancellation
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedBooking(null);
                                      setReason("");
                                    }}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-300"
                                  >
                                    Dismiss
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 2. Refund Status Tracker Section */}
                        {isCancelled && (
                          <div className="mt-4 border-t pt-3 space-y-1.5 text-sm text-gray-800">
                            {booking?.refundStatus === "Not Eligible" ||
                              Number(booking?.refundAmount ?? 0) === 0 ? (
                              <div className="font-semibold text-red-600">
                                Cancelled - Refund is not eligible
                              </div>
                            ) : (
                              <>
                                <div>
                                  <span className="font-bold">Refund Amount: </span>
                                  ₹{booking?.refundAmount ?? 0}
                                </div>

                                <div>
                                  <span className="font-bold">Refund Status: </span>
                                  <span
                                    className={`font-semibold ${booking?.refundStatus === "Completed"
                                        ? "text-green-600"
                                        : booking?.refundStatus === "Processed"
                                          ? "text-blue-600"
                                          : booking?.refundStatus === "Pending"
                                            ? "text-amber-600"
                                            : "text-gray-500"
                                      }`}
                                  >
                                    {booking?.refundStatus || "Not Applicable"}
                                  </span>
                                </div>

                                {booking?.expectedRefundDate && (
                                  <div>
                                    <span className="font-bold">
                                      Expected Refund Date:{" "}
                                    </span>
                                    {booking?.expectedRefundDate}
                                  </div>
                                )}
                              </>
                            )}

                            {booking?.cancellationReason && (
                              <div>
                                <span className="font-bold">Reason: </span>
                                {booking?.cancellationReason}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default index;