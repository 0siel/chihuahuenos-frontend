"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { bookingsApi, Booking } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { Spinner, Card, CardBody, CardHeader, Chip, Button } from "@heroui/react";
import { LuMapPin, LuClock, LuArmchair, LuCalendar, LuMail, LuUser } from "react-icons/lu";

export default function BookingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    const fetchBookings = async () => {
      try {
        const data = await bookingsApi.getMyBookings();
        setBookings(data);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchBookings();
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" label="Loading bookings..." />
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-6">My Bookings</h1>
        <Card>
          <CardBody className="text-center py-12">
            <p className="text-lg text-default-600 mb-4">You don't have any bookings yet</p>
            <Button color="primary" onPress={() => router.push('/')}>
              Browse Schedules
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">My Bookings</h1>
      
      <div className="grid gap-4">
        {bookings.map((booking) => {
          const departureDate = new Date(booking.seat.schedule.departure_time);
          const bookingDate = new Date(booking.booking_date);
          
          return (
            <Card key={booking.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex-col items-start pb-0">
                <div className="flex justify-between w-full mb-2">
                  <div className="flex items-center gap-2 text-xl font-bold">
                    <LuMapPin className="text-red" />
                    <span>
                      {booking.seat.schedule.route.origin.name} → {booking.seat.schedule.route.destination.name}
                    </span>
                  </div>
                  <Chip color="success" variant="flat">
                    Confirmed
                  </Chip>
                </div>
              </CardHeader>
              
              <CardBody className="gap-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-default-600">
                    <LuClock size={18} />
                    <div>
                      <p className="text-xs text-default-500">Departure Time</p>
                      <p className="font-semibold text-default-900">
                        {departureDate.toLocaleDateString()} at {departureDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-default-600">
                    <LuArmchair size={18} />
                    <div>
                      <p className="text-xs text-default-500">Seat Number</p>
                      <p className="font-semibold text-default-900">Seat {booking.seat.seat_number}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-default-600">
                    <LuUser size={18} />
                    <div>
                      <p className="text-xs text-default-500">Passenger Name</p>
                      <p className="font-semibold text-default-900">{booking.passenger_name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-default-600">
                    <LuMail size={18} />
                    <div>
                      <p className="text-xs text-default-500">Email</p>
                      <p className="font-semibold text-default-900">{booking.passenger_email}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-3 mt-2">
                  <div className="flex items-center gap-2 text-sm text-default-500">
                    <LuCalendar size={16} />
                    <span>
                      Booked on {bookingDate.toLocaleDateString()} at {bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
