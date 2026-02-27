"use client";

import { useState, useCallback } from "react";
import { Maximize, Minimize, Search, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NumberKeypad } from "./NumberKeypad";
import type { Student } from "@/types/student";

const MAX_NUMBER_LENGTH = 3;

interface SearchFormProps {
  onResult: (student: Student) => void;
}

export function SearchForm({ onResult }: SearchFormProps) {
  const [studentNo, setStudentNo] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleDigit = useCallback((digit: string) => {
    setError(null);
    setStudentNo((prev) =>
      prev.length < MAX_NUMBER_LENGTH ? prev + digit : prev
    );
  }, []);

  const handleBackspace = useCallback(() => {
    setError(null);
    setStudentNo((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setError(null);
    setStudentNo("");
  }, []);

  const handleSearch = async () => {
    if (!studentNo) {
      setError("번호를 입력해주세요.");
      return;
    }
    if (!name.trim()) {
      setError("이름을 입력해주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/students?student_no=${encodeURIComponent(studentNo)}&name=${encodeURIComponent(name.trim())}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "오류가 발생했습니다.");
        return;
      }

      onResult(data.student);
      setStudentNo("");
      setName("");
    } catch {
      setError("네트워크 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      /* fullscreen not supported */
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      {/* Header */}
      <div className="text-center mb-8 sm:mb-10">
        <div className="inline-flex items-center gap-3 mb-2">
          <span className="text-red-400 text-2xl select-none">♥</span>
          <h1 className="font-uiyeon text-3xl sm:text-4xl font-bold text-foreground kiosk-glow-text tracking-wide">
            상태창 접속
          </h1>
          <span className="text-red-400 text-2xl select-none">♥</span>
        </div>
        <p className="text-muted-foreground text-sm sm:text-base font-uiyeon">
          번호와 이름을 입력하여 나의 상태창을 열어보세요
        </p>
      </div>

      {/* Main input grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        {/* Left: Number keypad */}
        <div className="flex flex-col gap-4">
          <label className="text-xs font-semibold text-kiosk-blue tracking-widest uppercase font-uiyeon">
            번 호
          </label>

          {/* Number display */}
          <div
            className="kiosk-card-border rounded-xl px-5 py-4 min-h-[64px]
              flex items-center justify-between bg-white"
          >
            <span className="font-uiyeon text-4xl font-bold tracking-[0.3em] text-foreground select-none">
              {studentNo || (
                <span className="text-muted-foreground/40 text-3xl font-uiyeon font-normal tracking-normal">
                  번호 입력
                </span>
              )}
            </span>
          </div>

          <NumberKeypad
            onDigit={handleDigit}
            onBackspace={handleBackspace}
            onClear={handleClear}
          />
        </div>

        {/* Right: Name input */}
        <div className="flex flex-col gap-4">
          <label className="text-xs font-semibold text-kiosk-blue tracking-widest uppercase font-uiyeon">
            이 름
          </label>

          <div className="kiosk-card-border rounded-xl px-1 py-1 bg-white">
            <Input
              type="text"
              value={name}
              onChange={(e) => {
                setError(null);
                setName(e.target.value);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="이름을 입력하세요"
              className="border-0 bg-transparent text-xl sm:text-2xl h-14 font-uiyeon
                placeholder:text-muted-foreground/40 placeholder:font-uiyeon placeholder:text-base
                focus-visible:ring-0 focus-visible:ring-offset-0 tracking-wider"
              autoComplete="off"
            />
          </div>

          {/* Info panels */}
          <div className="flex-1 flex flex-col gap-3 mt-2">
            <div className="kiosk-card-border rounded-lg p-3 bg-white">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-kiosk-green animate-pulse" />
                <span className="text-xs text-muted-foreground font-uiyeon">시스템 상태</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-uiyeon">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">데이터베이스</span>
                  <span className="text-kiosk-green font-semibold">연결됨</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">모드</span>
                  <span className="text-kiosk-blue font-semibold">키오스크</span>
                </div>
              </div>
            </div>

            <div className="kiosk-card-border rounded-lg p-3 bg-white">
              <p className="text-xs text-muted-foreground font-uiyeon leading-relaxed">
                ✏️ 번호는 키패드로, 이름은 키보드로 입력 후{" "}
                <span className="text-kiosk-blue font-semibold">조회 버튼</span>을 누르세요.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mt-5 flex items-center gap-2 px-4 py-3 rounded-lg
          bg-red-50 border border-red-200 text-red-600 text-sm font-uiyeon">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Search button */}
      <Button
        onClick={handleSearch}
        disabled={isLoading}
        className="mt-5 w-full h-14 text-lg font-bold font-uiyeon tracking-wider
          bg-kiosk-blue text-white hover:bg-kiosk-blue/90
          kiosk-glow disabled:opacity-50 disabled:cursor-not-allowed
          transition-all duration-200 active:scale-[0.98]"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            조회 중...
          </>
        ) : (
          <>
            <Search className="w-5 h-5 mr-2" />
            상태창 열기
          </>
        )}
      </Button>

      {/* Fullscreen button */}
      <button
        onClick={toggleFullscreen}
        className="fixed bottom-5 right-5 p-2.5 rounded-lg
          bg-white/90 border border-border
          text-muted-foreground hover:text-kiosk-blue hover:border-kiosk-blue/40
          shadow-sm transition-all duration-200 z-50"
        title={isFullscreen ? "전체화면 종료" : "전체화면"}
        aria-label={isFullscreen ? "전체화면 종료" : "전체화면"}
      >
        {isFullscreen ? (
          <Minimize className="w-5 h-5" />
        ) : (
          <Maximize className="w-5 h-5" />
        )}
      </button>
    </div>
  );
}
