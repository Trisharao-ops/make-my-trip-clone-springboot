"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";

interface PreferenceSaverProps {
  userId: string;
  initialSeatPref?: string;
  initialBedPref?: string;
}

export default function PreferenceSaver({
  userId,
  initialSeatPref = "AISLE",
  initialBedPref = "KING",
}: PreferenceSaverProps) {
  const [seatPref, setSeatPref] = useState(initialSeatPref);
  const [bedPref, setBedPref] = useState(initialBedPref);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/users/${userId}/preferences`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferredSeatType: seatPref,
          preferredBedType: bedPref,
        }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error("Failed to save preferences:", err);
    }
  };

  return (
    <div className="bg-white border rounded-xl p-6 max-w-md mx-auto space-y-6 shadow-sm">
      <h3 className="text-xl font-bold text-gray-800">Booking Preferences</h3>

      {/* Flight Seat Preference */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Flight Seat Preference</label>
        <select
          value={seatPref}
          onChange={(e) => setSeatPref(e.target.value)}
          className="w-full p-2 border rounded-md text-sm bg-gray-50 focus:bg-white"
        >
          <option value="WINDOW">Window Seat</option>
          <option value="AISLE">Aisle Seat</option>
          <option value="EXTRA_LEGROOM">Extra Legroom / Exit Row</option>
        </select>
      </div>

      {/* Hotel Bed Preference */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Hotel Bed Preference</label>
        <select
          value={bedPref}
          onChange={(e) => setBedPref(e.target.value)}
          className="w-full p-2 border rounded-md text-sm bg-gray-50 focus:bg-white"
        >
          <option value="KING">King Bed</option>
          <option value="QUEEN">Queen Bed</option>
          <option value="TWIN">Twin Beds</option>
        </select>
      </div>

      <Button onClick={handleSave} className="w-full">
        {saved ? "Saved ✓" : "Save Preferences"}
      </Button>
    </div>
  );
}