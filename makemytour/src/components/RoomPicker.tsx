"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import LocalPanoramaViewer from "@/components/LocalPanoramaViewer";

export interface RoomType {
  id: string;
  name: string;
  pricePerNight?: number;
  price?: number;
  originalPrice?: number;
  discountedPrice?: number;
  description: string;
  images: string[];
  panorama3dUrl?: string;
  availableCount: number;
}

interface RoomPickerProps {
  roomTypes?: RoomType[];
  onSelectRoom: (room: RoomType) => void;
  baseHotelPrice?: number;
}

// Local project images from /public/rooms/
const LOCAL_ROOM_ASSETS = [
  {
    image: "/rooms/relax_inn_seaview_suite_optimized_3000.jpg",
    panorama: "/rooms/relax_inn_seaview_suite_optimized_3000.jpg",
  },
  {
    image: "/rooms/hotel_room (1).webp",
    panorama: "/rooms/hotel_room (1).webp",
  },
];

// Room counts and fixed prices for the modal categories
const LOCAL_AVAILABLE_COUNTS = [15, 10];
const FIXED_ROOM_PRICES = [2000, 3500];

export default function RoomPicker({ roomTypes, onSelectRoom, baseHotelPrice }: RoomPickerProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [activePreviewRoom, setActivePreviewRoom] = useState<RoomType | null>(null);
  const [previewMode, setPreviewMode] = useState<"2d" | "3d">("3d");

  const getRoomPrice = (room: RoomType, index: number): number => {
    // If incoming room has a valid price > 500, use it; otherwise fallback to fixed price
    const resolved =
      room.pricePerNight ??
      room.price ??
      room.discountedPrice ??
      room.originalPrice;

    if (resolved && resolved > 500) {
      return resolved;
    }
    return FIXED_ROOM_PRICES[index % FIXED_ROOM_PRICES.length];
  };

  const DEFAULT_ROOM_TYPES: RoomType[] = [
    {
      id: "rt-1",
      name: "Standard Queen Room",
      pricePerNight: 2000,
      description: "Cozy room with 1 Queen Bed, free Wi-Fi, and city views.",
      images: [LOCAL_ROOM_ASSETS[0].image],
      panorama3dUrl: LOCAL_ROOM_ASSETS[0].panorama,
      availableCount: 15,
    },
    {
      id: "rt-2",
      name: "Deluxe Ocean Suite",
      pricePerNight: 3500,
      description: "Spacious suite with 1 King Bed, private balcony, and scenic view.",
      images: [LOCAL_ROOM_ASSETS[1].image],
      panorama3dUrl: LOCAL_ROOM_ASSETS[1].panorama,
      availableCount: 10,
    },
  ];

  const rawRooms = roomTypes && roomTypes.length > 0 ? roomTypes : DEFAULT_ROOM_TYPES;

  const displayRooms = rawRooms.map((room, index) => {
    const localAsset = LOCAL_ROOM_ASSETS[index % LOCAL_ROOM_ASSETS.length];
    const roomPrice = getRoomPrice(room, index);
    return {
      ...room,
      pricePerNight: roomPrice,
      images: [localAsset.image],
      panorama3dUrl: localAsset.panorama,
      availableCount: LOCAL_AVAILABLE_COUNTS[index % LOCAL_AVAILABLE_COUNTS.length],
    };
  });

  const handleSelect = (room: RoomType) => {
    setSelectedRoomId(room.id);
    onSelectRoom({
      ...room,
      pricePerNight: room.pricePerNight,
    });
  };

  const handleOpenPreview = (room: RoomType, mode: "2d" | "3d") => {
    setActivePreviewRoom(room);
    setPreviewMode(mode);
  };

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="border-b pb-2">
        <h3 className="text-lg font-bold text-gray-800">Select Room Type</h3>
        <p className="text-xs text-gray-500">
          Compare available room categories and inclusions
        </p>
      </div>

      <div className="border rounded-xl overflow-hidden bg-white shadow-sm divide-y">
        {displayRooms.map((room, index) => {
          const isSelected = selectedRoomId === room.id;
          const roomPrice = room.pricePerNight || FIXED_ROOM_PRICES[index % 2];

          return (
            <div
              key={room.id}
              className={`p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${
                isSelected ? "bg-blue-50/50 border-l-4 border-l-blue-600" : "hover:bg-gray-50"
              }`}
            >
              <div className="relative w-full sm:w-36 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 group">
                <img
                  src={room.images[0]}
                  alt={room.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 p-1">
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(room, "3d")}
                    className="bg-purple-600 hover:bg-purple-700 text-white text-[10px] px-2 py-1 rounded font-bold shadow"
                  >
                    3D View 🔄
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(room, "2d")}
                    className="bg-white hover:bg-gray-100 text-gray-900 text-[10px] px-2 py-1 rounded font-bold shadow"
                  >
                    Photos 🖼️
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-gray-900 text-sm">{room.name}</h4>

                  <button
                    type="button"
                    onClick={() => handleOpenPreview(room, "3d")}
                    className="text-[10px] text-purple-700 bg-purple-100 hover:bg-purple-200 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 transition-colors"
                  >
                    ✨ 3D Room Tour
                  </button>

                  {roomPrice >= 3000 && (
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Upgraded Suite
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600">{room.description}</p>
                <span className="text-[11px] text-emerald-600 font-semibold block">
                  ● {room.availableCount} rooms available
                </span>
              </div>

              <div className="text-right sm:border-l sm:pl-4 flex sm:flex-col justify-between sm:justify-center items-center sm:items-end w-full sm:w-auto gap-2 flex-shrink-0">
                <div>
                  <div className="text-base font-extrabold text-blue-600">
                    ₹{roomPrice.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-gray-400">/ night</div>
                </div>

                <Button
                  type="button"
                  onClick={() => handleSelect(room)}
                  variant={isSelected ? "default" : "outline"}
                  className="text-xs h-8 px-4"
                >
                  {isSelected ? "Selected ✓" : "Select Room"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {activePreviewRoom && (
        <div key={activePreviewRoom.id} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-4 space-y-3 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-2">
              <div>
                <h4 className="font-bold text-base text-gray-900">{activePreviewRoom.name}</h4>
                <p className="text-xs text-gray-500">Interactive preview & room inspection</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-gray-100 p-1 rounded-lg flex gap-1">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("3d")}
                    className={`text-xs px-3 py-1 rounded-md font-bold transition-all ${
                      previewMode === "3d" ? "bg-purple-600 text-white shadow" : "text-gray-600 hover:text-black"
                    }`}
                  >
                    3D View 🔄
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("2d")}
                    className={`text-xs px-3 py-1 rounded-md font-bold transition-all ${
                      previewMode === "2d" ? "bg-blue-600 text-white shadow" : "text-gray-600 hover:text-black"
                    }`}
                  >
                    Photo 🖼️
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActivePreviewRoom(null)}
                  className="text-gray-400 hover:text-black font-bold text-lg px-2"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="h-80 w-full rounded-lg overflow-hidden bg-black relative flex items-center justify-center">
              {previewMode === "3d" ? (
                <LocalPanoramaViewer
                  imagePath={activePreviewRoom.panorama3dUrl || LOCAL_ROOM_ASSETS[0].panorama}
                />
              ) : (
                <img
                  src={activePreviewRoom.images[0]}
                  alt="2D Photo Preview"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-sm font-extrabold text-blue-600">
                ₹{(activePreviewRoom.pricePerNight || 2000).toLocaleString()} / night
              </span>
              <Button
                type="button"
                onClick={() => {
                  handleSelect(activePreviewRoom);
                  setActivePreviewRoom(null);
                }}
              >
                Select This Room
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}