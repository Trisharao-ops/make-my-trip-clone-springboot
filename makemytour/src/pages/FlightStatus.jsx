import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { addNotification } from "../store";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";

function FlightStatus() {
    const user = useSelector((state) => state.user.user);
    const dispatch = useDispatch();
    const bookedFlightIds = user?.bookings
        ?.filter((b) => b.type === "Flight" && b.flightId)
        .map((b) => b.flightId);
    console.log("Flight IDs =", bookedFlightIds);

    const [flights, setFlights] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const previousFlightsRef = useRef([]);

    useEffect(() => {
        const fetchFlights = () => {
            axios
                .get(`${BACKEND_URL}/admin/flights`)
                .then((res) => {
                    const newFlights = res.data;

                    if (previousFlightsRef.current.length > 0) {
                        newFlights.forEach((flight) => {
                            const oldFlight = previousFlightsRef.current.find(
                                (f) => f.id === flight.id
                            );

                            if (
                                oldFlight &&
                                oldFlight.status !== flight.status
                            ) {
                                const notificationMessage =
                                    `🔔 ${flight.flightName} changed from ${oldFlight.status} to ${flight.status}`;
                                console.log("ADDING NOTIFICATION =", notificationMessage);

                                setNotifications((prev) => [
                                    notificationMessage,
                                    ...prev
                                ].slice(0, 5));

                                toast.info(
                                    `${flight.flightName} changed to ${flight.status}`
                                );
                            }
                        });
                    }

                    console.log("All Flights =", newFlights);

                    const userFlights = newFlights.filter(
                        (flight) => bookedFlightIds?.includes(flight.id)
                    );

                    console.log("Booked Flight IDs =", bookedFlightIds);
                    console.log("Flights after filter =", userFlights);

                    setFlights(userFlights);
                    previousFlightsRef.current = userFlights;
                });
        };

        fetchFlights();

        const interval = setInterval(() => {
            fetchFlights();
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div
            style={{
                maxWidth: "900px",
                margin: "20px auto",
                padding: "20px"
            }}
        >
            <h1
                style={{
                    textAlign: "center",
                    marginBottom: "30px"
                }}
            >
                ✈ Live Flight Status Dashboard
            </h1>

            {notifications.length > 0 && (
                <div
                    style={{
                        background: "#fff8e1",
                        padding: "15px",
                        borderRadius: "10px",
                        marginBottom: "20px",
                        border: "1px solid #ddd",
                    }}
                >
                    <h3 style={{ fontWeight: "bold", marginBottom: "10px" }}> Recent Flight Updates</h3>

                    {notifications.slice(0, 5).map((note, index) => (
                        <p key={index}>{note}</p>
                    ))}
                </div>
            )}

            {flights.map((flight) => (
                <div
                    key={flight.id}
                    style={{
                        border: "1px solid #ddd",
                        borderRadius: "12px",
                        padding: "15px",
                        marginBottom: "15px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
                    }}
                >
                    <h3>{flight.flightName}</h3>

                    <p
                        style={{
                            fontSize: "18px",
                            fontWeight: "bold"
                        }}
                    >
                        {flight.from} ✈ {flight.to}
                    </p>

                    <p
                        style={{
                            color: "#666",
                            fontSize: "13px",
                            marginBottom: "10px"
                        }}
                    >
                        Last Updated: {new Date().toLocaleTimeString()}
                    </p>

                    <div style={{ marginBottom: "10px" }}>
                        <strong>Status:</strong>{" "}
                        <span
                            style={{
                                marginLeft: "10px",
                                padding: "4px 10px",
                                borderRadius: "20px",
                                color: "white",
                                backgroundColor:
                                    flight.status === "On Time"
                                        ? "green"
                                        : flight.status === "Boarding"
                                            ? "orange"
                                            : "red",
                            }}
                        >
                            {flight.status || "Not Available"}
                        </span>
                    </div>

                    {/* ONLY DISPLAY DELAY DETAILS WHEN STATUS IS 'Delayed' */}
                    {flight.status === "Delayed" && (
                        <div>
                            <p>⚠ Delay Reason: {flight.delayReason || "None"}</p>

                            <p>
                                🕒 Revised Departure:{" "}
                                {flight.revisedDepartureTime
                                    ? new Date(flight.revisedDepartureTime).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        hour12: true,
                                    })
                                    : "Not Updated"}
                            </p>

                            <p>
                                🛬 Estimated Arrival:{" "}
                                {flight.estimatedArrivalTime
                                    ? new Date(flight.estimatedArrivalTime).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        hour12: true,
                                    })
                                    : "Not Updated"}
                            </p>
                        </div>
                    )}

                    <hr />
                </div>
            ))}

            <ToastContainer
                position="top-right"
                autoClose={5000}
            />
        </div>
    );
}

export default FlightStatus;