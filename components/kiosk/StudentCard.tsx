"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X, Shield, Key, QrCode, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Student } from "@/types/student";

const AUTO_CLOSE_SECONDS = 60;

interface StudentCardProps {
  student: Student;
  onClose: () => void;
}

export function StudentCard({ student, onClose }: StudentCardProps) {
  const [timeLeft, setTimeLeft] = useState(AUTO_CLOSE_SECONDS);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // onClose를 updater 밖에서 호출해 "setState during render" 오류 방지
  useEffect(() => {
    if (timeLeft === 0) onClose();
  }, [timeLeft, onClose]);

  const progress = (timeLeft / AUTO_CLOSE_SECONDS) * 100;

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(253, 248, 238, 0.88)", backdropFilter: "blur(4px)" }}
    >
      {/* Card — white paper sheet */}
      <div
        className="card-enter relative w-full max-w-lg rounded-2xl bg-white overflow-hidden"
        style={{
          boxShadow: "0 8px 32px rgba(44,44,62,0.14), 0 2px 8px rgba(44,44,62,0.08)",
          border: "1px solid rgba(44,44,62,0.1)",
        }}
      >
        {/* Top ink-blue accent bar */}
        <div className="h-1 w-full bg-kiosk-blue" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4
          border-b border-border">
          <div className="flex items-center gap-2">
            <div>
              <h2 className="font-uiyeon text-lg text-foreground font-bold kiosk-glow-text leading-none">
                상태창이 열렸습니다
              </h2>
              <p className="text-muted-foreground text-xs mt-1 font-uiyeon">
                {student.student_no}번 &nbsp;
                <span className="text-foreground font-semibold">{student.name}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground
              hover:text-foreground hover:bg-kiosk-surface transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col sm:flex-row gap-5">
          {/* QR Code */}
          <div className="flex flex-col items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-uiyeon mb-1">
              <QrCode className="w-3.5 h-3.5" />
              QR 코드 스캔
            </div>
            <div
              className="w-44 h-44 rounded-xl border border-border
                flex items-center justify-center bg-white overflow-hidden"
            >
              {student.qr_url ? (
                <Image
                  src={student.qr_url}
                  alt={`${student.name} QR 코드`}
                  width={176}
                  height={176}
                  className="object-contain"
                  unoptimized={false}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground/50 p-4">
                  <QrCode className="w-12 h-12" />
                  <span className="text-xs text-center">QR 미등록</span>
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-uiyeon text-center max-w-44">
              스마트폰으로 스캔하면<br />상태창으로 바로 이동해요
            </p>
          </div>

          {/* Stats */}
          <div className="flex-1 flex flex-col gap-4 justify-center">
            {/* PIN */}
            <div className="rounded-xl p-4 bg-kiosk-surface border border-border">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-uiyeon mb-3">
                <Shield className="w-3.5 h-3.5" />
                PIN 번호
              </div>
              <div className="flex gap-2 items-center justify-center">
                {student.pin_number.split("").map((digit, i) => (
                  <span
                    key={i}
                    className="w-12 h-12 rounded-lg border border-kiosk-blue/30
                      flex items-center justify-center bg-white
                      font-uiyeon text-2xl font-bold text-kiosk-blue"
                  >
                    {digit}
                  </span>
                ))}
              </div>
            </div>

            {/* Student Code */}
            <div className="rounded-xl p-4 bg-kiosk-surface border border-border">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-uiyeon mb-2">
                <Key className="w-3.5 h-3.5" />
                학생 코드
              </div>
              <div
                className="font-uiyeon text-2xl font-bold tracking-[0.2em]
                  text-kiosk-green kiosk-green-glow-text text-center"
              >
                {student.student_code}
              </div>
            </div>
          </div>
        </div>

        {/* Footer: countdown */}
        <div className="px-6 pb-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-uiyeon">
              <Timer className="w-3.5 h-3.5" />
              개인정보 보호를 위해 자동으로 닫힙니다
            </div>
            <span
              className={`text-xs font-bold font-uiyeon tabular-nums ${
                timeLeft <= 10 ? "text-red-500" : "text-kiosk-blue"
              }`}
            >
              {timeLeft}초
            </span>
          </div>
          <Progress
            value={progress}
            className="h-1.5 bg-kiosk-surface"
          />
          <Button
            onClick={onClose}
            variant="outline"
            className="mt-4 w-full h-10 text-sm font-semibold font-uiyeon
              border-border text-muted-foreground bg-white
              hover:bg-kiosk-surface hover:text-foreground
              transition-all duration-150"
          >
            <X className="w-4 h-4 mr-2" />
            지금 닫기
          </Button>
        </div>
      </div>
    </div>
  );
}
