"use client";

import { Card, CardBody, CardFooter, Button, Chip } from "@heroui/react";
import { Schedule, schedulesApi } from "../lib/api";
import { LuMapPin, LuClock, LuArmchair } from "react-icons/lu";
import Link from "next/link";

interface ScheduleCardProps {
  schedule: Schedule;
}

export default function ScheduleCard({ schedule }: ScheduleCardProps) {
  const availableSeats = schedulesApi.getAvailableSeatsCount(schedule);
  const totalSeats = schedule.seats.length;
  const departureDate = new Date(schedule.departure_time);

  return (
    <Card className="w-full">
      <CardBody className="gap-3">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-2 flex-1">
            <div className="flex items-center gap-2">
              <LuMapPin className="text-red" size={20} />
              <div className="flex items-center gap-2">
                <span className="font-semibold text-lg">{schedule.route.origin.name}</span>
                <span className="text-default-500">→</span>
                <span className="font-semibold text-lg">{schedule.route.destination.name}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-default-600">
              <LuClock size={18} />
              <span>
                {departureDate.toLocaleDateString()} at {departureDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <LuArmchair size={18} />
              <span className="text-default-600">
                {availableSeats} of {totalSeats} seats available
              </span>
              {availableSeats < 10 && availableSeats > 0 && (
                <Chip color="warning" size="sm" variant="flat">
                  Few seats left
                </Chip>
              )}
              {availableSeats === 0 && (
                <Chip color="danger" size="sm" variant="flat">
                  Sold out
                </Chip>
              )}
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-default-500">From</p>
            <p className="text-2xl font-bold text-red">${schedule.route.base_price}</p>
          </div>
        </div>
      </CardBody>
      
      <CardFooter>
        <Link href={`/schedules/${schedule.id}`} className="w-full">
          <Button
            className="bg-red w-full"
            color="primary"
            isDisabled={availableSeats === 0}
          >
            {availableSeats === 0 ? 'Sold Out' : 'View Seats'}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
