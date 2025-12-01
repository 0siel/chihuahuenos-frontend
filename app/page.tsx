"use client";

import { useEffect, useState } from "react";
import { schedulesApi, Schedule } from "../lib/api";
import ScheduleCard from "../components/ScheduleCard";
import { Spinner } from "@heroui/react";

export default function Home() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const data = await schedulesApi.getAll();
        setSchedules(data);
      } catch (err) {
        setError("Failed to load schedules. Please try again later.");
        console.error("Error fetching schedules:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedules();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" label="Loading schedules..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-danger text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Available Schedules</h1>
        <p className="text-default-600">Choose your destination and book your seat</p>
      </div>

      {schedules.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl text-default-500">No schedules available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {schedules.map((schedule) => (
            <ScheduleCard key={schedule.id} schedule={schedule} />
          ))}
        </div>
      )}
    </div>
  );
}

