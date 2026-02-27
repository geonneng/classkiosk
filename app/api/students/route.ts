import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const studentNo = searchParams.get("student_no");
  const name = searchParams.get("name");

  if (!studentNo || !name) {
    return NextResponse.json(
      { error: "번호와 이름을 모두 입력해주세요." },
      { status: 400 }
    );
  }

  const parsedNo = parseInt(studentNo, 10);
  if (isNaN(parsedNo)) {
    return NextResponse.json(
      { error: "번호는 숫자여야 합니다." },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("student_no", parsedNo)
    .eq("name", name.trim())
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "학생 정보를 찾을 수 없습니다. 번호와 이름을 다시 확인해주세요." },
      { status: 404 }
    );
  }

  return NextResponse.json({ student: data });
}
