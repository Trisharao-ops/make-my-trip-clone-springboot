"use client";

import React from "react";

export interface Seat {
  seatNumber: string;
  category?: "STANDARD" | "PREMIUM" | "EXIT_ROW" | string;
  extraPrice?: number;
  booked?: boolean;
}

interface SeatPickerProps {
  seats: Seat[];
  basePrice: number;
  maxSeats?: number;
  selectedSeats?: Seat[];
  onSeatSelect: (seats: Seat[], totalPrice: number) => void;
}

export default function SeatPicker({
  seats = [],
  basePrice = 0,
  maxSeats = 1,
  selectedSeats = [],
  onSeatSelect,
}: SeatPickerProps) {
  // Calculate extra price from selected seats prop
  const extraTotal = selectedSeats.reduce(
    (sum, seat) => sum + (seat.extraPrice || 0),
    0
  );
  const totalPrice = basePrice + extraTotal;

  const handleSeatClick = (seat: Seat) => {
    if (seat.booked) return;

    const isAlreadySelected = selectedSeats.some(
      (s) => s.seatNumber === seat.seatNumber
    );

    let updatedSeats: Seat[] = [];

    if (isAlreadySelected) {
      updatedSeats = selectedSeats.filter(
        (s) => s.seatNumber !== seat.seatNumber
      );
    } else {
      if (selectedSeats.length >= maxSeats) {
        if (maxSeats === 1) {
          updatedSeats = [seat];
        } else {
          return;
        }
      } else {
        updatedSeats = [...selectedSeats, seat];
      }
    }

    const newExtra = updatedSeats.reduce(
      (sum, s) => sum + (s.extraPrice || 0),
      0
    );
    onSeatSelect(updatedSeats, basePrice + newExtra);
  };

  const rows: { [key: number]: Seat[] } = {};
  seats.forEach((seat) => {
    const rowNum = parseInt(seat.seatNumber, 10);
    if (!isNaN(rowNum)) {
      if (!rows[rowNum]) rows[rowNum] = [];
      rows[rowNum].push(seat);
    }
  });

  const getSeatColor = (seat: Seat) => {
    if (seat.booked) return "bg-gray-300 text-gray-500 cursor-not-allowed";

    const isSelected = selectedSeats.some(
      (s) => s.seatNumber === seat.seatNumber
    );
    if (isSelected)
      return "bg-blue-600 text-white font-bold ring-2 ring-blue-400 scale-105";

    if (seat.category === "PREMIUM")
      return "bg-purple-100 border-purple-500 text-purple-700 hover:bg-purple-200";
    if (seat.category === "EXIT_ROW" || seat.category === "EXIT ROW")
      return "bg-amber-100 border-amber-500 text-amber-700 hover:bg-amber-200";
    return "bg-emerald-50 border-emerald-500 text-emerald-700 hover:bg-emerald-100";
  };

  return (
    <div className="bg-white p-4 rounded-xl border shadow-sm max-w-xl mx-auto space-y-4">
      <div className="text-center space-y-1">
        <h3 className="text-xl font-bold text-gray-800">
          Select Your Flight Seat
        </h3>
        <p className="text-xs text-gray-500">
          Select up to {maxSeats} seat{maxSeats > 1 ? "s" : ""} for your booking
        </p>
      </div>

      {/* Legend */}
      <div className="flex justify-between items-center text-[11px] bg-gray-50 p-2.5 rounded-lg border">
        <div className="flex items-center space-x-1">
          <div className="w-3.5 h-3.5 bg-emerald-100 border border-emerald-500 rounded"></div>
          <span>Standard (₹0)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3.5 h-3.5 bg-purple-100 border border-purple-500 rounded"></div>
          <span>Premium (₹500)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3.5 h-3.5 bg-amber-100 border border-amber-500 rounded"></div>
          <span>Exit Row (₹300)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3.5 h-3.5 bg-gray-300 rounded"></div>
          <span>Booked</span>
        </div>
      </div>

      {/* Airplane Layout */}
      <div className="border-2 border-dashed border-gray-300 rounded-3xl p-4 bg-slate-50 space-y-3">
        <div className="text-center text-[10px] font-semibold text-gray-400 tracking-widest uppercase">
          ✈ Front / Cockpit
        </div>

        {Object.keys(rows).map((rowStr) => {
          const rowNum = parseInt(rowStr, 10);
          const rowSeats = rows[rowNum];
          const leftSide = rowSeats.slice(0, 3); // A, B, C
          const rightSide = rowSeats.slice(3, 6); // D, E, F

          return (
            <div key={rowNum} className="flex items-center justify-between">
              {/* Row Number */}
              <span className="w-5 text-xs text-gray-400 font-bold">
                {rowNum}
              </span>

              {/* Left Side Seats (A, B, C) */}
              <div className="flex space-x-1.5">
                {leftSide.map((seat) => (
                  <button
                    type="button"
                    key={seat.seatNumber}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSeatClick(seat);
                    }}
                    disabled={seat.booked}
                    className={`w-8 h-8 text-xs font-semibold rounded-md border flex items-center justify-center transition-all ${getSeatColor(
                      seat
                    )}`}
                    title={`${seat.seatNumber} - ${seat.category || "STANDARD"} (+₹${seat.extraPrice || 0})`}
                  >
                    {seat.seatNumber.replace(/[0-9]/g, "")}
                  </button>
                ))}
              </div>

              {/* Aisle */}
              <div className="text-[10px] text-gray-300 font-semibold uppercase px-1">
                Aisle
              </div>

              {/* Right Side Seats (D, E, F) */}
              <div className="flex space-x-1.5">
                {rightSide.map((seat) => (
                  <button
                    type="button"
                    key={seat.seatNumber}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSeatClick(seat);
                    }}
                    disabled={seat.booked}
                    className={`w-8 h-8 text-xs font-semibold rounded-md border flex items-center justify-center transition-all ${getSeatColor(
                      seat
                    )}`}
                    title={`${seat.seatNumber} - ${seat.category || "STANDARD"} (+₹${seat.extraPrice || 0})`}
                  >
                    {seat.seatNumber.replace(/[0-9]/g, "")}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selection Summary Footer */}
      <div className="flex justify-between items-center pt-2 border-t">
        <div>
          <p className="text-xs text-gray-500">Selected Seats</p>
          <p className="font-bold text-sm text-gray-800">
            {selectedSeats.length > 0
              ? selectedSeats.map((s) => s.seatNumber).join(", ")
              : "None"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Total Seat Fare</p>
          <p className="font-bold text-lg text-blue-600">
            ₹{totalPrice.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}