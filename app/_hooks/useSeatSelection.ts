"use client";

import { useCallback, useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
import { HALLS } from "@/constants/hall";
import { toast } from "sonner";

type HallId = keyof typeof HALLS;

export function useSeatSelection(hall: HallId, enabled: boolean) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  useEffect(() => {
    if (!enabled) {
      setSelectedSeats([]);
    }
  }, [enabled, hall]);

  const toggleSeat = useCallback((seatId: string) => {
    setSelectedSeats((current) => {
      if (current.includes(seatId)) {
        return current.filter((seat) => seat !== seatId);
      }

      if (current.length >= 8) {
        toast.info("You can choose up to 8 seats per booking.", {});

        return current;
      }

      return [...current, seatId];
    });
  }, []);

  const clearSeats = useCallback(() => {
    setSelectedSeats([]);
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    const directions: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };

    const direction = directions[event.key];

    if (!direction) return;

    const current = (event.target as HTMLElement).closest<HTMLButtonElement>(
      "[data-seat-id]",
    );

    if (!current) return;

    event.preventDefault();

    const row = Number(current.dataset.row);
    const column = Number(current.dataset.column);

    const candidates = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-seat-id]"),
    )
      .filter((seat) => {
        const nextRow = Number(seat.dataset.row);
        const nextColumn = Number(seat.dataset.column);

        if (event.key === "ArrowUp") return nextRow < row;
        if (event.key === "ArrowDown") return nextRow > row;
        if (event.key === "ArrowLeft") return nextColumn < column;
        if (event.key === "ArrowRight") return nextColumn > column;

        return false;
      })
      .sort((a, b) => {
        const distance = (seat: HTMLButtonElement) => {
          const nextRow = Number(seat.dataset.row);
          const nextColumn = Number(seat.dataset.column);

          return Math.abs(nextRow - row) + Math.abs(nextColumn - column);
        };

        return distance(a) - distance(b);
      });

    candidates[0]?.focus();
  }, []);

  const isSelected = useCallback(
    (seatId: string) => selectedSeats.includes(seatId),
    [selectedSeats],
  );

  const vipCount = selectedSeats.filter((seat) => {
    const row = seat.match(/^[A-Z]+/)?.[0];
    return row ? HALLS[hall].vipRows.includes(row) : false;
  }).length;

  const standardCount = selectedSeats.length - vipCount;

  const totalPrice = standardCount * 20000 + vipCount * 40000;

  return {
    selectedSeats,
    selectedCount: selectedSeats.length,
    standardCount,
    vipCount,
    totalPrice,
    toggleSeat,
    clearSeats,
    isSelected,
    handleKeyDown,
  };
}
