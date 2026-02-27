"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SearchForm } from "@/components/kiosk/SearchForm";
import { StudentCard } from "@/components/kiosk/StudentCard";
import type { Student } from "@/types/student";
import { Shield, Delete } from "lucide-react";

const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN ?? "0000";
const PIN_LENGTH = ADMIN_PIN.length;

export default function KioskPage() {
  const router = useRouter();
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);

  const [showAdminDialog, setShowAdminDialog] = useState(false);
  const [pin, setPin] = useState("");
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleResult = useCallback((student: Student) => {
    setActiveStudent(student);
  }, []);

  const handleClose = useCallback(() => {
    setActiveStudent(null);
  }, []);

  const openAdminDialog = useCallback(() => {
    setPin("");
    setShake(false);
    setShowAdminDialog(true);
  }, []);

  const closeAdminDialog = useCallback(() => {
    setShowAdminDialog(false);
    setPin("");
    setShake(false);
  }, []);

  const handlePinKey = useCallback((digit: string) => {
    setPin((prev) => {
      if (prev.length >= PIN_LENGTH) return prev;
      return prev + digit;
    });
  }, []);

  const handlePinDelete = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    if (pin.length !== PIN_LENGTH) return;
    if (pin === ADMIN_PIN) {
      setShowAdminDialog(false);
      router.push("/admin");
    } else {
      setShake(true);
      setTimeout(() => {
        setPin("");
        setShake(false);
      }, 600);
    }
  }, [pin, router]);

  useEffect(() => {
    if (showAdminDialog) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [showAdminDialog]);

  return (
    <main
      className="min-h-screen w-full kiosk-grid-bg
        flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        backgroundColor: "#fdf8ee",
        backgroundImage:
          "linear-gradient(90deg, transparent 3.5rem, rgba(210,70,70,0.3) 3.5rem, rgba(210,70,70,0.3) calc(3.5rem + 1.5px), transparent calc(3.5rem + 1.5px)), linear-gradient(rgba(59,111,212,0.15) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 100% 2rem",
      }}
    >
      {/* Content */}
      <div className="relative z-10 w-full py-10 sm:py-14">
        <SearchForm onResult={handleResult} />
      </div>

      {/* Admin button */}
      <button
        onClick={openAdminDialog}
        className="fixed top-6 right-6 z-20
          flex items-center gap-1.5 px-3 py-1.5 rounded-md
          text-xs text-muted-foreground/50 hover:text-kiosk-blue
          border border-transparent hover:border-kiosk-blue/25
          hover:bg-kiosk-blue/5 transition-all duration-200 font-uiyeon"
        aria-label="관리자 모드"
      >
        <Shield className="w-3.5 h-3.5" />
        관리자
      </button>

      {/* Admin PIN Dialog */}
      {showAdminDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          onClick={(e) => { if (e.target === e.currentTarget) closeAdminDialog(); }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-kiosk-bg/75 backdrop-blur-sm" />

          {/* Dialog — paper card */}
          <div className="relative z-10 w-72 rounded-xl kiosk-card-border bg-white p-6">
            {/* Accent top line */}
            <div className="absolute top-0 left-6 right-6 h-0.5 bg-kiosk-blue/60 rounded-full" />

            {/* Header */}
            <div className="flex items-center gap-2 mb-5 mt-1">
              <Shield className="w-4 h-4 text-kiosk-blue" />
              <span className="font-uiyeon text-sm text-foreground font-semibold">
                관리자 인증
              </span>
            </div>

            {/* PIN dots */}
            <div
              className={`flex justify-center gap-3 mb-5
                ${shake ? "animate-[shake_0.5s_ease-in-out]" : ""}`}
            >
              {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full border-2 transition-all duration-150
                    ${i < pin.length
                      ? "bg-kiosk-blue border-kiosk-blue scale-110"
                      : "bg-transparent border-muted-foreground/30"
                    }`}
                />
              ))}
            </div>

            {/* Hidden input for keyboard */}
            <input
              ref={inputRef}
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, PIN_LENGTH);
                setPin(val);
              }}
              className="sr-only"
              aria-label="PIN 입력"
            />

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-2">
              {["1","2","3","4","5","6","7","8","9"].map((d) => (
                <button
                  key={d}
                  onClick={() => handlePinKey(d)}
                  className="h-12 rounded-lg bg-kiosk-surface hover:bg-kiosk-blue/10
                    border border-border hover:border-kiosk-blue/40
                    text-foreground font-uiyeon text-lg font-semibold
                    transition-all active:scale-95"
                >
                  {d}
                </button>
              ))}
              <button
                onClick={closeAdminDialog}
                className="h-12 rounded-lg bg-kiosk-surface hover:bg-red-50
                  border border-border hover:border-red-300
                  text-muted-foreground hover:text-red-500 font-uiyeon text-xs
                  transition-all active:scale-95"
              >
                취소
              </button>
              <button
                onClick={() => handlePinKey("0")}
                className="h-12 rounded-lg bg-kiosk-surface hover:bg-kiosk-blue/10
                  border border-border hover:border-kiosk-blue/40
                  text-foreground font-uiyeon text-lg font-semibold
                  transition-all active:scale-95"
              >
                0
              </button>
              <button
                onClick={handlePinDelete}
                className="h-12 rounded-lg bg-kiosk-surface hover:bg-kiosk-blue/10
                  border border-border hover:border-kiosk-blue/40
                  text-muted-foreground hover:text-foreground
                  flex items-center justify-center
                  transition-all active:scale-95"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Result overlay */}
      {activeStudent && (
        <StudentCard student={activeStudent} onClose={handleClose} />
      )}
    </main>
  );
}
