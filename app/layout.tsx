import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "상태창 접속 키오스크",
  description: "학급 상태창(클래스 플랫폼) 접속 정보를 조회하는 전용 키오스크",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="font-uiyeon antialiased">
        {children}
      </body>
    </html>
  );
}
