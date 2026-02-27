import { StudentTable } from "@/components/admin/StudentTable";
import { ArrowLeft, Database, Shield } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="min-h-screen kiosk-grid-bg">
      {/* Header */}
      <header
        className="sticky top-0 z-40 border-b border-border
          bg-kiosk-bg/90 backdrop-blur-md"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-muted-foreground
              hover:text-foreground transition-colors font-uiyeon group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            키오스크로
          </Link>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-kiosk-blue" />
            <span className="font-uiyeon text-sm text-foreground font-semibold">
              관리자 패널
            </span>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground font-uiyeon">
            <Database className="w-3.5 h-3.5" />
            Supabase
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Info banner */}
        <div
          className="mb-6 px-4 py-3 rounded-lg kiosk-card-border bg-white
            flex items-start gap-3 text-sm font-uiyeon"
        >
          <Shield className="w-4 h-4 text-kiosk-blue mt-0.5 shrink-0" />
          <div className="text-muted-foreground leading-relaxed">
            <span className="text-foreground font-semibold">Supabase 설정 안내</span>
            {" "}—{" "}
            학생 데이터를 저장하려면 Supabase 대시보드에서{" "}
            <code className="bg-kiosk-surface px-1 py-0.5 rounded text-kiosk-blue text-xs border border-border">
              students
            </code>{" "}
            테이블을 생성하고{" "}
            <code className="bg-kiosk-surface px-1 py-0.5 rounded text-kiosk-blue text-xs border border-border">
              qr-codes
            </code>{" "}
            Storage 버킷(public)을 만들어야 합니다. 자세한 내용은 README를 참고하세요.
          </div>
        </div>

        <StudentTable />
      </div>
    </main>
  );
}
