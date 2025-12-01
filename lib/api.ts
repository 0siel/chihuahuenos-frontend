import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export interface Location {
  id: string;
  name: string;
}

export interface Route {
  id: string;
  name?: string;
  origin: Location;
  destination: Location;
  base_price: string;
}

export interface Seat {
  id: string;
  seat_number: number;
  status: 'AVAILABLE' | 'LOCKED' | 'SOLD';
  locked_at?: Date;
}

export interface Schedule {
  id: string;
  route: Route;
  departure_time: string;
  bus_id?: string;
  seats: Seat[];
}

export const schedulesApi = {
  getAll: async (): Promise<Schedule[]> => {
    const response = await api.get<Schedule[]>('/schedules');
    return response.data;
  },

  getById: async (id: string): Promise<Schedule> => {
    const response = await api.get<Schedule>(`/schedules/${id}`);
    return response.data;
  },

  getAvailableSeatsCount: (schedule: Schedule): number => {
    return schedule.seats.filter(seat => seat.status === 'AVAILABLE').length;
  },
};

export const seatsApi = {
  lockSeat: async (seatId: string): Promise<void> => {
    await api.post(`/seats/${seatId}/lock`);
  },

  unlockSeat: async (seatId: string): Promise<void> => {
    await api.post(`/seats/${seatId}/unlock`);
  },

  lockMultipleSeats: async (seatIds: string[]): Promise<void> => {
    // Lock seats sequentially (could be optimized with bulk endpoint)
    for (const seatId of seatIds) {
      await api.post(`/seats/${seatId}/lock`);
    }
  },

  validateSeats: async (seatIds: string[], scheduleId: string): Promise<{ valid: boolean; invalidSeats: string[] }> => {
    // Fetch current schedule state to check seat availability
    const response = await api.get(`/schedules/${scheduleId}`);
    const schedule = response.data;
    
    const invalidSeats: string[] = [];
    
    for (const seatId of seatIds) {
      const seat = schedule.seats.find((s: Seat) => s.id === seatId);
      if (!seat || seat.status !== 'AVAILABLE') {
        invalidSeats.push(seatId);
      }
    }
    
    return {
      valid: invalidSeats.length === 0,
      invalidSeats
    };
  },
};

export interface User {
  id: string;
  email: string;
  name: string;
  isVerified: boolean;
  idDocumentPath?: string;
}

export const usersApi = {
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/users/me');
    return response.data;
  },

  verifyIdentity: async (file: File): Promise<{ message: string; isVerified: boolean }> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/users/verify-identity', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export interface Booking {
  id: string;
  passenger_name: string;
  passenger_email: string;
  booking_date: string;
  seat: Seat & { schedule: Schedule };
}

export const bookingsApi = {
  purchase: async (seatIds: string[], passengerName: string, passengerEmail: string): Promise<Booking[]> => {
    const response = await api.post<Booking[]>('/bookings/purchase', {
      seatIds,
      passenger_name: passengerName,
      passenger_email: passengerEmail,
    });
    return response.data;
  },

  getMyBookings: async (): Promise<Booking[]> => {
    const response = await api.get<Booking[]>('/bookings/my-bookings');
    return response.data;
  },

  getById: async (id: string): Promise<Booking> => {
    const response = await api.get<Booking>(`/bookings/${id}`);
    return response.data;
  },
};

