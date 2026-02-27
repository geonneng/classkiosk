"use client";

import { Delete, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NumberKeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onClear: () => void;
}

const KEYPAD_LAYOUT = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["clear", "0", "backspace"],
];

export function NumberKeypad({ onDigit, onBackspace, onClear }: NumberKeypadProps) {
  return (
    <div className="grid grid-cols-3 gap-2.5 w-full">
      {KEYPAD_LAYOUT.flat().map((key, idx) => {
        if (key === "clear") {
          return (
            <Button
              key={idx}
              type="button"
              onClick={onClear}
              variant="outline"
              className="h-14 sm:h-16 text-sm font-semibold
                bg-red-50 border-red-200 text-red-500
                hover:bg-red-100 hover:border-red-300 hover:text-red-600
                active:scale-95 transition-all duration-100 select-none font-uiyeon"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          );
        }

        if (key === "backspace") {
          return (
            <Button
              key={idx}
              type="button"
              onClick={onBackspace}
              variant="outline"
              className="h-14 sm:h-16 text-sm font-semibold
                bg-amber-50 border-amber-200 text-amber-600
                hover:bg-amber-100 hover:border-amber-300 hover:text-amber-700
                active:scale-95 transition-all duration-100 select-none"
            >
              <Delete className="w-5 h-5" />
            </Button>
          );
        }

        return (
          <Button
            key={idx}
            type="button"
            onClick={() => onDigit(key)}
            variant="outline"
            className="h-14 sm:h-16 text-2xl font-bold
              bg-white border-border text-foreground
              hover:bg-kiosk-blue/8 hover:border-kiosk-blue/40 hover:text-kiosk-blue
              active:scale-95 active:bg-kiosk-blue/15
              transition-all duration-100 select-none font-uiyeon"
          >
            {key}
          </Button>
        );
      })}
    </div>
  );
}
