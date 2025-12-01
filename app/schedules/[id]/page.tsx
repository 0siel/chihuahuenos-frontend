"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { schedulesApi, seatsApi, Schedule } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import SeatGrid from "../../../components/SeatGrid";
import { Spinner, Button, Card, CardBody, Chip } from "@heroui/react";
import { LuMapPin, LuClock, LuDollarSign } from "react-icons/lu";

export default function ScheduleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [isLocking, setIsLocking] = useState(false);

  useEffect(() => {
    // Wait for params to be available
    if (!params?.id) return;
    
    // Wait for auth check to complete
    if (authLoading) return;

    // Redirect to login if not authenticated
    if (!user) {
      router.push(`/login?redirect=/schedules/${params.id}`);
      return;
    }

    // Fetch schedule data
    const fetchSchedule = async () => {
      try {
        const data = await schedulesApi.getById(params.id as string);
        setSchedule(data);
      } catch (err) {
        setError("Failed to load schedule. Please try again.");
        console.error("Error fetching schedule:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, [params, user, authLoading, router]);

  const handleSeatSelect = (seatId: string) => {
    setSelectedSeatIds(prev => {
      // Toggle seat selection
      if (prev.includes(seatId)) {
        return prev.filter(id => id !== seatId);
      } else {
        // Add seat if under max limit
        if (prev.length < 3) {
          return [...prev, seatId];
        }
        return prev;
      }
    });
  };

  const handleProceed = async () => {
    if (selectedSeatIds.length === 0) return;
    
    setIsLocking(true);
    setError(null);

    try {
      // Step 1: Validate seats are still available
      const validation = await seatsApi.validateSeats(selectedSeatIds, params.id as string);
      
      if (!validation.valid) {
        // Seats are no longer available
        setError(`Some seats are no longer available. Please select different seats.`);
        setSelectedSeatIds([]);
        
        // Refresh schedule to show current state
        const updatedSchedule = await schedulesApi.getById(params.id as string);
        setSchedule(updatedSchedule);
        setIsLocking(false);
        return;
      }

      // Step 2: Lock all selected seats
      await seatsApi.lockMultipleSeats(selectedSeatIds);
      
      // Step 3: Redirect to payment with seat IDs
      const seatIdsParam = selectedSeatIds.join(',');
      router.push(`/payment?schedule=${params.id}&seats=${seatIdsParam}`);
      
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError("Please log in to proceed.");
        router.push(`/login?redirect=/schedules/${params.id}`);
      } else if (err.response?.status === 409) {
        setError("One or more seats are already locked. Please select different seats.");
        setSelectedSeatIds([]);
        
        // Refresh schedule
        const updatedSchedule = await schedulesApi.getById(params.id as string);
        setSchedule(updatedSchedule);
      } else {
        setError("Failed to lock seats. Please try again.");
      }
      console.error("Error processing booking:", err);
      setIsLocking(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" label="Loading schedule..." />
      </div>
    );
  }

  if (error && !schedule) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-danger text-lg">{error}</p>
      </div>
    );
  }

  if (!schedule) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-lg">Schedule not found.</p>
      </div>
    );
  }

  const availableSeats = schedulesApi.getAvailableSeatsCount(schedule);
  const departureDate = new Date(schedule.departure_time);
  const totalPrice = selectedSeatIds.length * parseFloat(schedule.route.base_price);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Schedule Header */}
      <Card className="mb-8">
        <CardBody className="gap-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <LuMapPin className="text-red" />
                {schedule.route.origin.name} → {schedule.route.destination.name}
              </h1>
              <div className="flex items-center gap-2 text-lg text-default-600 mb-2">
                <LuClock />
                <span>
                  {departureDate.toLocaleDateString()} at {departureDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Chip color={availableSeats > 10 ? "success" : availableSeats > 0 ? "warning" : "danger"}>
                  {availableSeats} of {schedule.seats.length} seats available
                </Chip>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-default-500">Price per seat</p>
              <p className="text-3xl font-bold text-red flex items-center justify-end gap-1">
                <LuDollarSign />
                {schedule.route.base_price}
              </p>
              {selectedSeatIds.length > 0 && (
                <>
                  <p className="text-sm text-default-500 mt-2">Total ({selectedSeatIds.length} seats)</p>
                  <p className="text-2xl font-bold text-red">
                    ${totalPrice.toFixed(2)}
                  </p>
                </>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Seat Selection */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Select Your Seats (Max 3)</h2>
        <p className="text-sm text-default-600 mb-4">Click on available seats to select them</p>
        <SeatGrid
          seats={schedule.seats}
          selectedSeatIds={selectedSeatIds}
          onSeatSelect={handleSeatSelect}
          isLocking={isLocking}
        />
      </div>

      {/* Proceed Button */}
      {selectedSeatIds.length > 0 && (
        <div className="flex justify-center">
          <Button
            size="lg"
            className="bg-red text-white hover:bg-intense-red"
            onPress={handleProceed}
            isLoading={isLocking}
          >
            {isLocking ? 'Validating & Locking Seats...' : `Proceed to Payment ($${totalPrice.toFixed(2)})`}
          </Button>
        </div>
      )}
    </div>
  );
}
