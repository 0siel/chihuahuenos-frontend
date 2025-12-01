"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { schedulesApi, Schedule, usersApi, User, bookingsApi } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { Spinner, Card, CardBody, CardHeader, Button, Chip, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/react";
import { LuMapPin, LuClock, LuDollarSign, LuArmchair, LuClockAlert, LuCheck } from "react-icons/lu";
import VerifyIdentityForm from "../../components/VerifyIdentityForm";

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user: authUser, loading: authLoading } = useAuth();
  
  const scheduleId = searchParams.get('schedule');
  const seatIdsParam = searchParams.get('seats');
  const seatIds = seatIdsParam?.split(',') || [];
  
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(5 * 60); // 5 minutes in seconds
  const [purchasing, setPurchasing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Fetch user info and schedule
  useEffect(() => {
    // Redirect login if not authenticated
    if (!authLoading && !authUser) {
      router.push('/login');
      return;
    }

    if (!scheduleId || seatIds.length === 0) {
      router.push('/');
      return;
    }

    // Fetch schedule data and user info
    const fetchData = async () => {
      try {
        const [scheduleData, userData] = await Promise.all([
          schedulesApi.getById(scheduleId),
          usersApi.getCurrentUser(),
        ]);
        setSchedule(scheduleData);
        setCurrentUser(userData);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    if (authUser) {
      fetchData();
    }
  }, [scheduleId, authUser, authLoading, router, seatIds.length]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) {
      alert("Time expired! Redirecting to seat selection.");
      router.push(`/schedules/${scheduleId}`);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, router, scheduleId]);

  const handleVerified = async () => {
    // Refetch user data to get updated verification status
    try {
      const userData = await usersApi.getCurrentUser();
      setCurrentUser(userData);
    } catch (err) {
      console.error("Error fetching user data:", err);
    }
  };

  const handleProceedToPayment = async () => {
    if (!currentUser || !schedule) return;

    setPurchasing(true);
    try {
      await bookingsApi.purchase(
        seatIds,
        currentUser.name,
        currentUser.email
      );
      setShowSuccessModal(true);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to complete purchase. Please try again.';
      alert(errorMessage);
    } finally {
      setPurchasing(false);
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    router.push('/bookings');
  };

  // Loading states
  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" label="Loading..." />
      </div>
    );
  }

  // Schedule not found
  if (!schedule || !currentUser) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-lg">Unable to load payment information.</p>
      </div>
    );
  }

  const selectedSeats = schedule.seats.filter(seat => seatIds.includes(seat.id));
  const pricePerSeat = parseFloat(schedule.route.base_price);
  const totalPrice = selectedSeats.length * pricePerSeat;
  const departureDate = new Date(schedule.departure_time);
  
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      
      {/* Timer */}
      <Card className="mb-6 bg-yellow-50 border-yellow-300">
        <CardBody>
          <div className="flex items-center gap-3">
            <LuClockAlert className="text-yellow-600" size={32} />
            <div className="flex-1">
              <h3 className="font-bold text-yellow-900">Complete your booking</h3>
              <p className="text-sm text-yellow-800">
                Your seats are locked for {minutes}:{seconds.toString().padStart(2, '0')}
              </p>
            </div>
            <Chip color="warning" size="lg" className="font-mono text-lg">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </Chip>
          </div>
        </CardBody>
      </Card>

      {/* Identity Verification Form (if not verified) */}
      {!currentUser.isVerified && (
        <VerifyIdentityForm onVerified={handleVerified} />
      )}

      {/* Booking Summary */}
      <Card className="mb-6">
        <CardHeader className="flex-col items-start">
          <h1 className="text-2xl font-bold">Booking Summary</h1>
        </CardHeader>
        <CardBody className="gap-4">
          {/* Route Info */}
          <div>
            <div className="flex items-center gap-2 text-lg font-semibold mb-2">
              <LuMapPin className="text-red" />
              <span>{schedule.route.origin.name} → {schedule.route.destination.name}</span>
            </div>
            <div className="flex items-center gap-2 text-default-600">
              <LuClock size={18} />
              <span>
                {departureDate.toLocaleDateString()} at {departureDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <LuArmchair />
              Selected Seats
            </h3>
            <div className="flex gap-2 mb-4 flex-wrap">
              {selectedSeats.map(seat => (
                <Chip key={seat.id} color="danger" variant="flat">
                  Seat {seat.seat_number}
                </Chip>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="border-t pt-4">
            <div className="flex justify-between mb-2">
              <span>Price per seat:</span>
              <span className="font-semibold">${pricePerSeat.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Number of seats:</span>
              <span className="font-semibold">{selectedSeats.length}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-red border-t pt-2">
              <span>Total:</span>
              <span className="flex items-center gap-1">
                <LuDollarSign />
                {totalPrice.toFixed(2)}
              </span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          size="lg"
          variant="flat"
          className="flex-1"
          onPress={() => router.push(`/schedules/${scheduleId}`)}
          isDisabled={purchasing}
        >
          Cancel
        </Button>
        <Button
          size="lg"
          className="flex-1 bg-red text-white hover:bg-intense-red"
          onPress={handleProceedToPayment}
          isLoading={purchasing}
          isDisabled={!currentUser.isVerified || purchasing}
        >
          {currentUser.isVerified ? 'Proceed to Payment' : 'Verify Identity First'}
        </Button>
      </div>

      {/* Success Modal */}
      <Modal isOpen={showSuccessModal} onClose={handleSuccessModalClose}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <LuCheck className="text-green-600" size={32} />
              <span>Purchase Successful!</span>
            </div>
          </ModalHeader>
          <ModalBody>
            <p>Your booking has been confirmed. You can view your booking details in "My Bookings".</p>
            <div className="bg-default-100 p-4 rounded-lg mt-2">
              <p className="text-sm text-default-600">
                <strong>Route:</strong> {schedule.route.origin.name} → {schedule.route.destination.name}
              </p>
              <p className="text-sm text-default-600">
                <strong>Seats:</strong> {selectedSeats.map(s => s.seat_number).join(', ')}
              </p>
              <p className="text-sm text-default-600">
                <strong>Total:</strong> ${totalPrice.toFixed(2)}
              </p>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" onPress={handleSuccessModalClose}>
              View My Bookings
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
