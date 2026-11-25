"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import FlightList from "@/components/Flights/Flightlist";
import {
  addflight,
  addhotel,
  editflight,
  edithotel,
  getuserbyemail,
  getFlaggedReviews,
  deleteReview,
} from "@/api";
import HotelList from "@/components/Hotel/Hotel";

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  phoneNumber: string;
}

function UserSearch() {
  const [email, setEmail] = useState("");
  const [user, setUser] = useState<User | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await getuserbyemail(email);
    setUser(data);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1">
          <Label htmlFor="email" className="sr-only">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="Search user by email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <Button type="submit">Search</Button>
      </form>
      {user && (
        <div className="border p-4 rounded-md">
          <h3 className="font-bold mb-2">User Details</h3>
          <p>
            <strong>Name:</strong> {user.firstName} {user.lastName}
          </p>
          <p>
            <strong>Email:</strong> {user.email}
          </p>
          <p>
            <strong>Role:</strong> {user.role}
          </p>
          <p>
            <strong>Phone:</strong> {user.phoneNumber}
          </p>
        </div>
      )}
    </div>
  );
}

interface Hotel {
  id?: string;
  hotelName: string;
  location: string;
  pricePerNight: number;
  availableRooms: number;
  amenities: string;
  roomTypes?: any[];
}

function AddEditHotel({
  hotel,
  onSuccess,
}: {
  hotel: Hotel | null;
  onSuccess?: () => void;
}) {
  const [formData, setFormData] = useState<Hotel>({
    hotelName: "",
    location: "",
    pricePerNight: 0,
    availableRooms: 0,
    amenities: "",
  });

  useEffect(() => {
    if (hotel) {
      setFormData(hotel);
    } else {
      setFormData({
        hotelName: "",
        location: "",
        pricePerNight: 0,
        availableRooms: 0,
        amenities: "",
      });
    }
  }, [hotel]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hotelId = hotel?.id || (hotel as any)?._id;

    try {
      if (hotel) {
        if (!hotelId) {
          alert("Error: Selected hotel does not have a valid ID.");
          return;
        }
        await edithotel(
          hotelId,
          formData.hotelName,
          formData.location,
          Number(formData.pricePerNight),
          Number(formData.availableRooms),
          formData.amenities
        );
      } else {
        await addhotel(
          formData.hotelName,
          formData.location,
          Number(formData.pricePerNight),
          Number(formData.availableRooms),
          formData.amenities
        );
      }

      if (!hotel) {
        setFormData({
          hotelName: "",
          location: "",
          pricePerNight: 0,
          availableRooms: 0,
          amenities: "",
        });
      }

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error submitting hotel form:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold mb-2">
        {hotel ? "Edit Hotel" : "Add New Hotel"}
      </h3>
      <div>
        <Label htmlFor="hotelName">Hotel Name</Label>
        <Input
          id="hotelName"
          name="hotelName"
          value={formData.hotelName}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="pricePerNight">Price Per Night</Label>
        <Input
          id="pricePerNight"
          name="pricePerNight"
          type="number"
          value={formData.pricePerNight}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="availableRooms">Available Rooms</Label>
        <Input
          id="availableRooms"
          name="availableRooms"
          type="number"
          value={formData.availableRooms}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="amenities">Amenities</Label>
        <Textarea
          id="amenities"
          name="amenities"
          value={formData.amenities}
          onChange={handleChange}
          required
        />
      </div>
      <Button type="submit">{hotel ? "Update Hotel" : "Add Hotel"}</Button>
    </form>
  );
}

interface Seat {
  seatNumber: string;
  category?: "STANDARD" | "PREMIUM" | "EXIT_ROW" | string;
  extraPrice?: number;
  booked?: boolean;
}

interface Flight {
  id?: string;
  flightName: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableSeats: number;
  status: string;
  delayReason: string;
  revisedDepartureTime: string;
  estimatedArrivalTime: string;
  seats?: Seat[];
  date?: string;
  seatsByDate?: Record<string, Seat[]>;
}

function AddEditFlight({
  flight,
  clearSelection,
}: {
  flight: Flight | null;
  clearSelection: () => void;
}) {
  const [formData, setFormData] = useState<Flight>({
    flightName: "",
    from: "",
    to: "",
    departureTime: "",
    arrivalTime: "",
    price: 0,
    availableSeats: 0,
    status: "On Time",
    delayReason: "",
    revisedDepartureTime: "",
    estimatedArrivalTime: "",
  });

  useEffect(() => {
    if (flight) {
      setFormData(flight);
    } else {
      setFormData({
        flightName: "",
        from: "",
        to: "",
        departureTime: "",
        arrivalTime: "",
        price: 0,
        availableSeats: 0,
        status: "On Time",
        delayReason: "",
        revisedDepartureTime: "",
        estimatedArrivalTime: "",
      });
    }
  }, [flight]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (flight) {
      await editflight(
        flight.id,
        formData.flightName,
        formData.from,
        formData.to,
        formData.departureTime,
        formData.arrivalTime,
        formData.price,
        formData.availableSeats,
        formData.status,
        formData.delayReason,
        formData.revisedDepartureTime,
        formData.estimatedArrivalTime
      );
      clearSelection();
      return;
    }

    await addflight(
      formData.flightName,
      formData.from,
      formData.to,
      formData.departureTime,
      formData.arrivalTime,
      formData.price,
      formData.availableSeats,
      formData.status,
      formData.delayReason,
      formData.revisedDepartureTime,
      formData.estimatedArrivalTime
    );

    if (!flight) {
      setFormData({
        flightName: "",
        from: "",
        to: "",
        departureTime: "",
        arrivalTime: "",
        price: 0,
        availableSeats: 0,
        status: "On Time",
        delayReason: "",
        revisedDepartureTime: "",
        estimatedArrivalTime: "",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold mb-2">
        {flight ? "Edit Flight" : "Add New Flight"}
      </h3>
      <div>
        <Label htmlFor="flightName">Flight Name</Label>
        <Input
          id="flightName"
          name="flightName"
          value={formData.flightName}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="from">From</Label>
        <Input
          id="from"
          name="from"
          value={formData.from}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="to">To</Label>
        <Input
          id="to"
          name="to"
          value={formData.to}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="departureTime">Departure Time</Label>
        <Input
          id="departureTime"
          name="departureTime"
          type="datetime-local"
          value={formData.departureTime}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="arrivalTime">Arrival Time</Label>
        <Input
          id="arrivalTime"
          name="arrivalTime"
          type="datetime-local"
          value={formData.arrivalTime}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="price">Price</Label>
        <Input
          id="price"
          name="price"
          type="number"
          value={formData.price}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="availableSeats">Available Seats</Label>
        <Input
          id="availableSeats"
          name="availableSeats"
          type="number"
          value={formData.availableSeats}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label>Status</Label>
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full border rounded p-2"
        >
          <option value="On Time">On Time</option>
          <option value="Boarding">Boarding</option>
          <option value="Delayed">Delayed by 1hr</option>
        </select>
      </div>
      {formData.status === "Delayed" && (
        <>
          <div>
            <Label>Delay Reason</Label>
            <Input
              name="delayReason"
              value={formData.delayReason}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label>Revised Departure</Label>
            <Input
              type="datetime-local"
              name="revisedDepartureTime"
              value={formData.revisedDepartureTime}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label>Estimated Arrival</Label>
            <Input
              type="datetime-local"
              name="estimatedArrivalTime"
              value={formData.estimatedArrivalTime}
              onChange={handleChange}
            />
          </div>
        </>
      )}
      <Button type="submit">{flight ? "Update Flight" : "Add Flight"}</Button>
    </form>
  );
}

interface PricingRule {
  id: string;
  ruleName: string;
  name?: string;
  targetType: "ALL" | "FLIGHT" | "HOTEL";
  targetId: string;
  priceMultiplier: number;
  startDate: string;
  endDate: string;
  active: boolean;
}

function HolidayPricingManager() {
  const BACKEND_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080";

  const [rules, setRules] = useState<PricingRule[]>([]);
  const [ruleName, setRuleName] = useState("");
  const [targetType, setTargetType] = useState<"ALL" | "FLIGHT" | "HOTEL">("ALL");
  const [surgePercent, setSurgePercent] = useState<number>(20);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadRules = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/pricing/rules`);
      if (res.ok) {
        const data = await res.json();
        setRules(data || []);
      }
    } catch (error) {
      console.error("Failed to fetch pricing rules:", error);
    }
  };

  useEffect(() => {
    loadRules();
  }, []);

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName || !startDate || !endDate) return;

    setSubmitting(true);
    try {
      const multiplier = Number((1 + surgePercent / 100).toFixed(2));
      const res = await fetch(`${BACKEND_URL}/api/pricing/pricing-rules/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ruleName,
          name: ruleName,
          targetType,
          targetId: "ALL",
          priceMultiplier: multiplier,
          startDate,
          endDate,
          active: true,
        }),
      });

      if (res.ok) {
        setRuleName("");
        setStartDate("");
        setEndDate("");
        setSurgePercent(20);
        loadRules();
      }
    } catch (error) {
      console.error("Failed to add holiday rule:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRule = async (id: string) => {
    if (!id) {
      alert("Rule ID is missing—try refreshing the page first.");
      return;
    }
    try {
      const res = await fetch(`${BACKEND_URL}/api/pricing/rules/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setRules((prev) => prev.filter((r) => r.id !== id));
      } else {
        console.error("Delete failed with status:", res.status);
        alert(`Failed to delete rule (Status: ${res.status}). Make sure Spring Boot was restarted.`);
      }
    } catch (error) {
      console.error("Failed to delete pricing rule:", error);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddRule}
        className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 border rounded-lg bg-slate-50 items-end"
      >
        <div className="md:col-span-2">
          <Label htmlFor="ruleName">Holiday / Event Name</Label>
          <Input
            id="ruleName"
            placeholder="e.g., Christmas Peak Surge"
            value={ruleName}
            onChange={(e) => setRuleName(e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="targetType">Applies To</Label>
          <select
            id="targetType"
            value={targetType}
            onChange={(e) =>
              setTargetType(e.target.value as "ALL" | "FLIGHT" | "HOTEL")
            }
            className="w-full h-10 border rounded-md px-3 bg-white text-sm"
          >
            <option value="ALL">All (Flights &amp; Hotels)</option>
            <option value="FLIGHT">Flights Only</option>
            <option value="HOTEL">Hotels Only</option>
          </select>
        </div>

        <div>
          <Label htmlFor="startDate">Start Date</Label>
          <Input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="endDate">End Date</Label>
          <Input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>

        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <Label htmlFor="surgePercent">Surge (%)</Label>
            <Input
              id="surgePercent"
              type="number"
              min={1}
              max={200}
              value={surgePercent}
              onChange={(e) => setSurgePercent(Number(e.target.value))}
              required
            />
          </div>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Adding..." : "Add Rule"}
          </Button>
        </div>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Holiday / Rule</TableHead>
            <TableHead>Target</TableHead>
            <TableHead>Date Range</TableHead>
            <TableHead>Surge</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rules.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-gray-500 py-6">
                No holiday surge rules configured yet.
              </TableCell>
            </TableRow>
          ) : (
            rules.map((rule) => {
              const pct = Math.round(((rule.priceMultiplier || 1) - 1) * 100);
              return (
                <TableRow key={rule.id}>
                  <TableCell className="font-semibold">
                    {rule.ruleName || rule.name}
                  </TableCell>
                  <TableCell>{rule.targetType}</TableCell>
                  <TableCell>
                    {rule.startDate} to {rule.endDate}
                  </TableCell>
                  <TableCell>
                    <span className="px-2 py-1 text-xs font-bold rounded bg-amber-100 text-amber-800">
                      +{pct}% ({rule.priceMultiplier}x)
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteRule(rule.id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("flights");
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [flaggedReviews, setFlaggedReviews] = useState([]);

  const loadFlaggedReviews = async () => {
    try {
      const data = await getFlaggedReviews();
      setFlaggedReviews(data || []);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (activeTab === "reviews") {
      loadFlaggedReviews();
    }
  }, [activeTab]);

  return (
    <div className="container mx-auto p-4 bg-white max-w-full">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5 text-black">
          <TabsTrigger value="flights">Flights</TabsTrigger>
          <TabsTrigger value="hotels">Hotels</TabsTrigger>
          <TabsTrigger value="pricing">Pricing &amp; Holidays</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="flights">
          <Card>
            <CardHeader>
              <CardTitle>Manage Flights</CardTitle>
              <CardDescription>
                Add, edit, or remove flights from the system.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <FlightList onSelect={setSelectedFlight} />
                <AddEditFlight
                  flight={selectedFlight}
                  clearSelection={() => setSelectedFlight(null)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hotels">
          <Card>
            <CardHeader>
              <CardTitle>Manage Hotels</CardTitle>
              <CardDescription>
                Add, edit, or remove hotels from the system.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <HotelList onSelect={setSelectedHotel} />
                <AddEditHotel hotel={selectedHotel} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader>
              <CardTitle>Holiday &amp; Dynamic Surge Rules</CardTitle>
              <CardDescription>
                Configure holiday peak dates and percentage price surges for
                flights and hotels.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HolidayPricingManager />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Search for users by email.</CardDescription>
            </CardHeader>
            <CardContent>
              <UserSearch />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Flagged Reviews</CardTitle>
              <CardDescription>
                Review and remove inappropriate content.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={loadFlaggedReviews} className="mb-4">
                Refresh Reviews
              </Button>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Review</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {flaggedReviews.map((review: any) => (
                    <TableRow key={review.id}>
                      <TableCell>{review.userName}</TableCell>
                      <TableCell>{review.targetType}</TableCell>
                      <TableCell>{review.reviewText}</TableCell>
                      <TableCell>{review.rating}</TableCell>
                      <TableCell>
                        <Button
                          variant="destructive"
                          onClick={async () => {
                            await deleteReview(review.id);
                            loadFlaggedReviews();
                          }}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}