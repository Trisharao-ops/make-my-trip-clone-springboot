"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import {
  Info,
  ThumbsUp,
  X,
  Sparkles,
  Building2,
  Plane,
  MapPin,
  ArrowUpRight,
} from "lucide-react";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";

export interface RecommendationItem {
  id: string;
  type: "HOTEL" | "FLIGHT";
  title: string;
  location: string;
  price: number;
  tags: string[];
  reason: string;
  matchScore: number;
}

interface Props {
  userId?: string;
}

export default function RecommendationsSection({ userId }: Props) {
  const router = useRouter();
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [likedItems, setLikedItems] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<"ALL" | "HOTEL" | "FLIGHT">("ALL");

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    fetchRecommendations();
  }, [userId]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const [recRes, likedRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/recommendations/${userId}`),
        fetch(`${BACKEND_URL}/api/recommendations/liked/${userId}`),
      ]);

      if (recRes.ok) {
        setItems(await recRes.json());
      }
      if (likedRes.ok) {
        const likedIds: string[] = await likedRes.json();
        setLikedItems(new Set(likedIds));
      }
    } catch (error) {
      console.error("Failed to load recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (
    e: React.MouseEvent,
    itemId: string,
    itemType: string,
    feedbackType: "LIKE" | "DISMISS"
  ) => {
    e.stopPropagation();
    if (!userId) return;

    if (feedbackType === "DISMISS") {
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } else if (feedbackType === "LIKE") {
      setLikedItems((prev) => {
        const next = new Set(prev);
        if (next.has(itemId)) {
          next.delete(itemId);
        } else {
          next.add(itemId);
        }
        return next;
      });
    }

    try {
      await fetch(`${BACKEND_URL}/api/recommendations/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          itemId,
          itemType,
          feedbackType,
        }),
      });
    } catch (error) {
      console.error("Failed to send feedback:", error);
    }
  };

  const handleCardClick = (item: RecommendationItem) => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    if (item.type === "HOTEL") {
      router.push(`/book-hotel/${item.id}`);
    } else {
      router.push(`/book-flight/${item.id}?date=${tomorrow}`);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto my-8 px-4">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg p-8 text-center text-gray-600 text-sm">
          <Sparkles className="w-5 h-5 animate-spin inline mr-2 text-blue-600" />
          Curating recommendations tailored for you...
        </div>
      </div>
    );
  }

  if (!items || items.length === 0) return null;

  const filteredItems =
    filterType === "ALL"
      ? items
      : items.filter((item) => item.type === filterType);

  return (
    <section className="w-full max-w-6xl mx-auto my-10 px-4">
      {/* Main Elevated Container (MakeMyTrip-style White Card Section) */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
        {/* Section Header + Category Filter Pills */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
              <Sparkles className="h-5 w-5" />
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-gray-900">
                  Recommended for You
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                  For You
                </span>
              </div>
              <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                Handpicked stays &amp; flights curated from your travel style
              </p>
            </div>
          </div>

          {/* Filter Tabs (All / Stays / Flights) */}
          <div className="inline-flex rounded-xl bg-gray-100 p-1 self-start sm:self-auto">
            {(["ALL", "HOTEL", "FLIGHT"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterType(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filterType === tab
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {tab === "ALL" ? "All Picks" : tab === "HOTEL" ? "Stays" : "Flights"}
              </button>
            ))}
          </div>
        </div>

        {/* Recommendations Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const isLiked = likedItems.has(item.id);

            return (
              <div
                key={item.id}
                onClick={() => handleCardClick(item)}
                className="group relative bg-white border border-gray-200/90 rounded-xl p-5 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  {/* Top Strip: Category Pill + Dismiss */}
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide px-2.5 py-1 rounded-full ${
                        item.type === "HOTEL"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-sky-50 text-sky-700 border border-sky-200"
                      }`}
                    >
                      {item.type === "HOTEL" ? (
                        <Building2 className="w-3.5 h-3.5" />
                      ) : (
                        <Plane className="w-3.5 h-3.5" />
                      )}
                      {item.type === "HOTEL" ? "STAY" : "FLIGHT"}
                    </span>

                    <button
                      type="button"
                      onClick={(e) =>
                        handleFeedback(e, item.id, item.type, "DISMISS")
                      }
                      className="text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-gray-100 transition-colors"
                      title="Not interested"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Title & Location */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>

                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1 mb-3">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>{item.location}</span>
                  </p>

                  {/* Tags */}
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {item.tags.map((tag: string, index: number) => {
                        const cleanTag = tag.replace(/['"]+/g, "").trim();
                        return (
                          <span
                            key={`${cleanTag}-${index}`}
                            className="text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                          >
                            #{cleanTag}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Bottom Price & Action Footer */}
                <div className="pt-3.5 border-t border-gray-100 flex items-end justify-between">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase font-semibold tracking-wider block">
                      {item.type === "HOTEL" ? "Per Night" : "Starting From"}
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xl font-extrabold text-gray-900">
                        ₹{item.price.toLocaleString("en-IN")}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        + taxes
                      </span>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1.5 relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Why Button */}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTooltip(
                          activeTooltip === item.id ? null : item.id
                        )
                      }
                      onMouseEnter={() => setActiveTooltip(item.id)}
                      onMouseLeave={() => setActiveTooltip(null)}
                      className="flex items-center gap-1 text-xs text-slate-600 hover:text-blue-600 font-medium px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200/80 transition-colors"
                    >
                      <Info className="w-3.5 h-3.5 text-blue-600" />
                      <span>Why?</span>
                    </button>

                    {/* Tooltip Popover */}
                    {activeTooltip === item.id && (
                      <div className="absolute bottom-full right-8 mb-2 w-64 bg-slate-900 text-white text-xs rounded-xl p-3.5 shadow-xl z-20 pointer-events-none">
                        <p className="font-semibold text-amber-300 mb-1">
                          Why this recommendation?
                        </p>
                        <p className="leading-relaxed text-slate-200">
                          {item.reason}
                        </p>
                        <div className="absolute -bottom-1 right-6 w-2.5 h-2.5 bg-slate-900 rotate-45"></div>
                      </div>
                    )}

                    {/* Like / Helpful Toggle */}
                    <button
                      type="button"
                      onClick={(e) =>
                        handleFeedback(e, item.id, item.type, "LIKE")
                      }
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isLiked
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "text-gray-500 border-gray-200 hover:bg-gray-50 hover:text-blue-600"
                      }`}
                      title={isLiked ? "Unlike" : "Helpful recommendation"}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}