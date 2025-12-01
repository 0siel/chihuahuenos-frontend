"use client";

import { Seat } from "../lib/api";
import { LuArmchair } from "react-icons/lu";
import { PiSteeringWheelFill } from "react-icons/pi";

interface SeatGridProps {
  seats: Seat[];
  selectedSeatIds: string[];
  onSeatSelect: (seatId: string) => void;
  isLocking: boolean;
}

export default function SeatGrid({ seats, selectedSeatIds, onSeatSelect, isLocking }: SeatGridProps) {
  // Create fixed bus layout: 8 rows, 4 seats per row (2 left, aisle, 2 right)
  const rows = 8;
  const seatsPerRow = 4;
  
  // Sort seats by seat number to ensure proper positioning
  const sortedSeats = [...seats].sort((a, b) => a.seat_number - b.seat_number);
  
  const getSeatColor = (seat: Seat) => {
    if (selectedSeatIds.includes(seat.id)) return "bg-red text-white border-red";
    if (seat.status === 'SOLD') return "bg-gray text-white border-gray cursor-not-allowed";
    if (seat.status === 'LOCKED') return "bg-gray text-white border-gray cursor-not-allowed opacity-75";
    if (seat.status === 'AVAILABLE') return "bg-white text-black border-gray-300 hover:bg-red-50";
    return "bg-gray-100 text-gray-800 border-gray-300";
  };

  const isSeatDisabled = (seat: Seat) => {
    // Disable if sold or locked
    if (seat.status === 'SOLD' || seat.status === 'LOCKED') return true;
    
    // Disable if already selected
    if (selectedSeatIds.includes(seat.id)) return false;
    
    // Disable if max 3 seats already selected
    if (selectedSeatIds.length >= 3) return true;
    
    // Allow locking state to disable all
    return isLocking;
  };

  const renderSeat = (seatNumber: number) => {
    const seat = sortedSeats.find(s => s.seat_number === seatNumber);
    if (!seat) return null;

    return (
      <button
        key={seat.id}
        onClick={() => !isSeatDisabled(seat) && onSeatSelect(seat.id)}
        disabled={isSeatDisabled(seat)}
        className={`
          flex flex-col items-center justify-center
          w-14 h-14 rounded-lg border-2 transition-all
          ${getSeatColor(seat)}
          ${!isSeatDisabled(seat) ? 'cursor-pointer' : ''}
        `}
      >
        <LuArmchair size={20} />
        <span className="text-xs font-semibold">{seat.seat_number}</span>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Legend */}
      <div className="flex flex-wrap gap-4 justify-center mb-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-white border border-gray-300 rounded"></div>
          <span className="text-sm">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red border border-red rounded"></div>
          <span className="text-sm">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray border border-gray rounded"></div>
          <span className="text-sm">Sold/Locked</span>
        </div>
      </div>

      {/* Selection Info */}
      {selectedSeatIds.length > 0 && (
        <div className="text-center mb-4">
          <p className="text-sm font-semibold">
            Selected: {selectedSeatIds.length} of 3 seats
          </p>
        </div>
      )}

      {/* Bus Layout */}
      <div className="max-w-sm mx-auto bg-gray-50 p-6 rounded-lg border-2 border-gray-300">
        {/* Driver area */}
        <div className="mb-4 text-center">
          <div className="inline-block bg-gray-200 px-4 py-2 rounded-lg text-xs font-semibold">
            <PiSteeringWheelFill size={32}/>
          </div>
        </div>

        {/* Seat rows */}
        <div className="space-y-3">
          {Array.from({ length: rows }).map((_, rowIndex) => {
            const rowStartSeat = rowIndex * seatsPerRow + 1;
            
            return (
              <div key={rowIndex} className="flex items-center justify-center gap-2">
                {/* Left seats */}
                <div className="flex gap-2">
                  {renderSeat(rowStartSeat)}
                  {renderSeat(rowStartSeat + 1)}
                </div>
                
                {/* Aisle */}
                <div className="w-6"></div>
                
                {/* Right seats */}
                <div className="flex gap-2">
                  {renderSeat(rowStartSeat + 2)}
                  {rowStartSeat + 3 <= 30 && renderSeat(rowStartSeat + 3)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
