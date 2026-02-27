import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const studentId = formData.get("studentId") as string | null;
  const studentCode = formData.get("studentCode") as string | null;

  if (!file || !studentId || !studentCode) {
    return NextResponse.json(
      { error: "파일, 학생 ID, 학생 코드는 필수입니다." },
      { status: 400 }
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const allowedExts = ["png", "jpg", "jpeg", "gif", "webp"];
  if (!allowedExts.includes(ext)) {
    return NextResponse.json(
      { error: "이미지 파일(PNG, JPG, GIF, WebP)만 업로드 가능합니다." },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const filePath = `${studentCode}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error: uploadError } = await supabase.storage
    .from("qr-codes")
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `업로드 실패: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const { data: urlData } = supabase.storage
    .from("qr-codes")
    .getPublicUrl(filePath);

  const { error: updateError } = await supabase
    .from("students")
    .update({ qr_url: urlData.publicUrl })
    .eq("id", studentId);

  if (updateError) {
    return NextResponse.json(
      { error: `URL 업데이트 실패: ${updateError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: urlData.publicUrl });
}
