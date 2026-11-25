import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import { gethotel } from "@/api";
import Loader from "../Loader";

const HotelList = ({ onSelect }: any) => {
  const [hotel, sethotel] = useState<any[]>([]);
  const [loading, setloading] = useState(true);

  useEffect(() => {
    const fetchhotel = async () => {
      try {
        const response: any = await gethotel();
        console.log("--> RAW GET HOTEL RESPONSE:", response);

        const list = Array.isArray(response)
          ? response
          : response?.data || response?.hotels || [];

        sethotel(list);
      } catch (error) {
        console.error("Error loading hotel list:", error);
      } finally {
        setloading(false);
      }
    };
    fetchhotel();
  }, []);

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-2">Hotel List</h3>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Hotel Name</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Price/Night</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {hotel && hotel.length > 0 ? (
            hotel.map((item: any) => (
              <TableRow key={item._id || item.id}>
                {/* Checks all possible property names so hotel name always shows */}
                <TableCell>{item.hotelName || item.name || "N/A"}</TableCell>
                <TableCell>{item.location || item.city || "N/A"}</TableCell>
                <TableCell>
                  ₹{item.pricePerNight ?? item.price ?? item.cost ?? 0}
                </TableCell>
                <TableCell>
                  <Button onClick={() => onSelect(item)}>Edit</Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-gray-500 py-4">
                No hotels found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default HotelList;