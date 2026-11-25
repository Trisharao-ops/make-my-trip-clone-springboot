import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Lock, Clock, TrendingUp, X } from "lucide-react";

interface PriceAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: "HOTEL" | "FLIGHT";
  targetId: string;
  targetName: string;
  currentPrice: number;
  userId: string;
}

interface PriceHistoryPoint {
  calculatedPrice: number;
  appliedRuleName: string;
  timestamp: string;
}

interface PriceFreeze {
  id: string;
  frozenPrice: number;
  expiresAt: string;
  used: boolean;
}

export const PriceAnalyticsModal: React.FC<PriceAnalyticsModalProps> = ({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName,
  currentPrice,
  userId,
}) => {
  const [history, setHistory] = useState<PriceHistoryPoint[]>([]);
  const [activeFreeze, setActiveFreeze] = useState<PriceFreeze | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [freezeLoading, setFreezeLoading] = useState<boolean>(false);

  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";

  useEffect(() => {
    if (isOpen && targetId) {
      fetchPriceHistory();
      checkActiveFreeze();
    }
  }, [isOpen, targetId]);

  const fetchPriceHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${BACKEND_URL}/api/pricing/history/${targetType}/${targetId}`
      );

      const formatted = (res.data || []).map((item: PriceHistoryPoint) => ({
        ...item,
        calculatedPrice: item.calculatedPrice,
        formattedTime: new Date(item.timestamp).toLocaleDateString("en-IN", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));

      setHistory(formatted);
    } catch (err) {
      console.error("Error fetching price history:", err);
    } finally {
      setLoading(false);
    }
  };
  const checkActiveFreeze = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/pricing/freeze/check`, {
        params: { userId, targetType, targetId },
      });
      if (res.data) {
        setActiveFreeze(res.data);
      }
    } catch (err) {
      console.error("Error checking freeze status:", err);
    }
  };

  const displayPrice = activeFreeze ? activeFreeze.frozenPrice : currentPrice;

  const handleFreezePrice = async () => {
    setFreezeLoading(true);
    try {
      const res = await axios.post(`${BACKEND_URL}/api/pricing/freeze`, null, {
        params: {
          userId,
          targetType,
          targetId,
          currentPrice: currentPrice,
          durationHours: 24,
        },
      });
      setActiveFreeze(res.data);
      alert("Price locked for 24 hours!");
    } catch (err) {
      console.error("Error freezing price:", err);
      alert("Failed to freeze price. Please try again.");
    } finally {
      setFreezeLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 relative animate-in fade-in zoom-in duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-indigo-600 mb-1">
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Dynamic Pricing Engine
            </span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">{targetName}</h2>
          <p className="text-sm text-gray-500">
            Real-time price trend insights and price freeze shield.
          </p>
        </div>

        {/* Current Price & Price Freeze Card */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-lg p-5 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs text-gray-400 uppercase tracking-wider block">
              Current Live Rate
            </span>
            <div className="text-3xl font-extrabold text-emerald-400">
              ₹{displayPrice}
              {activeFreeze && (
                <span className="ml-2 text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">
                  FROZEN
                </span>
              )}
            </div>
          </div>

          <div>
            {activeFreeze ? (
              <div className="flex items-center gap-2 bg-indigo-900/60 border border-indigo-500/30 px-4 py-2 rounded-lg text-sm">
                <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
                <div>
                  <div className="text-xs text-gray-300">Price Lock Active</div>
                  <div className="font-semibold text-amber-300 text-xs">
                    Expires: {new Date(activeFreeze.expiresAt).toLocaleString()}
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={handleFreezePrice}
                disabled={freezeLoading}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-semibold px-5 py-2.5 rounded-lg transition shadow-md disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                {freezeLoading ? "Locking..." : "Freeze Price (24h)"}
              </button>
            )}
          </div>
        </div>

        {/* Price History Chart */}
        <div>
          <h3 className="text-md font-semibold text-gray-700 mb-3">
            Price History Log
          </h3>

          {loading ? (
            <div className="h-48 flex items-center justify-center text-gray-400">
              Loading price trends...
            </div>
          ) : history.length > 0 ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="formattedTime" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={["auto", "auto"]} />
                  <Tooltip
                    formatter={(value: any) => [`₹${value}`, "Calculated Price"]}
                    labelFormatter={(label) => `Time: ${label}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="calculatedPrice"
                    stroke="#4f46e5"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#4f46e5" }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm border border-dashed rounded-lg">
              No historical price adjustments logged yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};