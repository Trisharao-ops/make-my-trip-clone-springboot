import React, { useEffect, useRef } from "react";
import SignupDialog from "./SignupDialog";
import { LogOut, Plane, User, Bell } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import axios from "axios";
import { addNotification, clearNotifications, clearUser, setUser } from "@/store";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useRouter } from "next/navigation";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";

const isTomorrow = (dateInput?: string | null) => {
  if (!dateInput) return false;

  const raw = String(dateInput).trim();
  let target: Date;

  //DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch) {
    const [, day, month, year] = dmyMatch;
    target = new Date(Number(year), Number(month) - 1, Number(day));
  } else {
    const ymdMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (ymdMatch) {
      const [, year, month, day] = ymdMatch;
      target = new Date(Number(year), Number(month) - 1, Number(day));
    } else {
      target = new Date(raw);
    }
  }

  if (isNaN(target.getTime())) return false;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return (
    target.getFullYear() === tomorrow.getFullYear() &&
    target.getMonth() === tomorrow.getMonth() &&
    target.getDate() === tomorrow.getDate()
  );
};

const Navbar = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user.user);
  const notifications = useSelector(
    (state: any) => state.notifications.notifications
  );

  const router = useRouter();
  const previousFlightsRef = useRef<Record<string, string>>({});

  const logout = () => {
    dispatch(clearUser());
  };

  const triggerBrowserNotification = async (title: string, body: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;

    let permission = Notification.permission;
    if (permission === "default") {
      permission = await Notification.requestPermission();
    }

    if (permission !== "granted") {
      console.warn("Browser notification permission not granted:", permission);
      return;
    }

    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.showNotification(title, {
            body,
            icon: "/favicon.ico",
          });
          return;
        }
      }
      new Notification(title, { body });
    } catch (e) {
      new Notification(title, { body });
    }
  };
  useEffect(() => {
    if (!user?.id) return;

    const fetchSavedNotifications = async () => {
      try {
        const res = await axios.get(
          `${BACKEND_URL}/notifications/${user.id}`
        );

        if (Array.isArray(res.data)) {
          res.data.forEach((note: any) => {
            const msg = note.message || note.title;
            if (msg && !notifications.includes(msg)) {
              dispatch(addNotification(msg));
            }
          });
        }
      } catch (err) {
        console.error("Error fetching notifications from DB:", err);
      }
    };

    const syncUserBookings = async () => {
      if (!user?.email) return;
      try {
        const res = await axios.get(
          `${BACKEND_URL}/user/email?email=${user.email}`
        );
        if (res.data?.bookings) {
          dispatch(setUser(res.data));
        }
      } catch (err) {
        console.error("Error syncing user bookings:", err);
      }
    };

    fetchSavedNotifications();
    syncUserBookings();
  }, [user?.id, dispatch]);

  useEffect(() => {
    if (!user) return;

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(async (registration) => {
          let subscription = await registration.pushManager.getSubscription();

          if (!subscription) {
            subscription = await registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey:
                "BMgZuruV_N2AR8lQLRnP2879ulwoTqL8AjbGCw1i4EmyEq9kfOZsQG0ZioCEoNQTCGWy_Y0Bjpr0MAoauhKurhw",
            });
          }

          await axios.post(`${BACKEND_URL}/push/subscribe`, {
            userId: user.id,
            endpoint: subscription.endpoint,
            p256dh: btoa(
              String.fromCharCode(
                ...new Uint8Array(subscription.getKey("p256dh")!)
              )
            ),
            auth: btoa(
              String.fromCharCode(
                ...new Uint8Array(subscription.getKey("auth")!)
              )
            ),
          });
        })
        .catch((err) => {
          console.log("SW Error", err);
        });
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user) return;

    const storageKey = `flight_statuses_${user.id || user.email}`;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        previousFlightsRef.current = JSON.parse(saved);
      }
    } catch {
      previousFlightsRef.current = {};
    }

    const fetchFlights = async () => {
      try {
        const activeFlightBookings = (user?.bookings || []).filter(
          (b: any) =>
            (b.type?.toLowerCase() === "flight" || Boolean(b.flightId)) &&
            b.status?.toLowerCase() !== "cancelled"
        );

        if (activeFlightBookings.length === 0) return;

        const res = await axios.get(`${BACKEND_URL}/admin/flights`);
        const allFlights = Array.isArray(res.data) ? res.data : [];

        const tomorrowUserFlights = allFlights.filter((flight: any) => {
          const fId = String(flight.id || flight._id);
          return activeFlightBookings.some(
            (b: any) => String(b.flightId) === fId && isTomorrow(b.date)
          );
        });

        const updatedStatusMap: Record<string, string> = {
          ...previousFlightsRef.current,
        };

        tomorrowUserFlights.forEach((flight: any) => {
          const fId = String(flight.id || flight._id);
          const currentStatus = (flight.status || "On Time").trim();
          const oldStatus = previousFlightsRef.current[fId];

          if (
            oldStatus &&
            oldStatus.toLowerCase() !== currentStatus.toLowerCase()
          ) {
            const label =
              flight.flightName || flight.flightNumber || "Your Flight";
            const message = `🔔 ${label} (Tomorrow) status changed from ${oldStatus} to ${currentStatus}`;

            dispatch(addNotification(message));
            triggerBrowserNotification("Flight Status Update", message);
          }

          updatedStatusMap[fId] = currentStatus;
        });

        previousFlightsRef.current = updatedStatusMap;
        localStorage.setItem(storageKey, JSON.stringify(updatedStatusMap));
      } catch (err) {
        console.error("Error fetching flights:", err);
      }
    };

    fetchFlights();
    const interval = setInterval(fetchFlights, 5000);

    return () => clearInterval(interval);
  }, [user, dispatch]);

  const handleClearAll = async () => {
    dispatch(clearNotifications());

    if (user?.id) {
      try {
        await axios.delete(`${BACKEND_URL}/notifications/user/${user.id}`);
      } catch (err) {
        console.error("Failed to clear notifications in DB:", err);
      }
    }
  };

  return (
    <header className="backdrop-blur-md py-4 sticky top-0 z-50">
      <div className="container mx-auto px-4 flex items-center justify-between">
        <div
          onClick={() => router.push("/")}
          className="flex items-center space-x-2 text-white cursor-pointer"
        >
          <Plane className="w-8 h-8 text-red-500" />
          <span className="text-2xl font-bold text-black">MakeMyTour</span>
        </div>
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Button
                  variant="default"
                  onClick={() => router.push("/admin")}
                >
                  ADMIN
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => router.push("/FlightStatus")}
              >
                <Plane className="w-4 h-4 mr-0.2" />
                Track Flights
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative overflow-visible"
                    onClick={() => {
                      if (
                        "Notification" in window &&
                        Notification.permission === "default"
                      ) {
                        Notification.requestPermission();
                      }
                    }}
                  >
                    <Bell className="w-5 h-5" />

                    {notifications.length > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-2">
                        {notifications.length}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-80">
                  <DropdownMenuLabel>Flight Notifications</DropdownMenuLabel>

                  <DropdownMenuSeparator />

                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-3 text-sm text-gray-500">
                        No Notifications
                      </p>
                    ) : (
                      notifications.map((note: string, index: number) => (
                        <DropdownMenuItem
                          key={index}
                          className="whitespace-normal text-xs py-2"
                        >
                          {note}
                        </DropdownMenuItem>
                      ))
                    )}
                  </div>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={handleClearAll}
                    className="cursor-pointer font-semibold text-red-500 justify-center"
                  >
                    Clear All
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {user?.firstName?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.firstName}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => logout()}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <SignupDialog
              trigger={
                <Button
                  variant="outline"
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  Sign Up
                </Button>
              }
            />
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;