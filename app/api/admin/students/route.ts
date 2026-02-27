import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";

export async function GET() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("student_no", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ students: data });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { student_no, name, pin_number, student_code } = body;

  if (!student_no || !name || !pin_number || !student_code) {
    return NextResponse.json(
      { error: "번호, 이름, PIN, 학생코드는 필수입니다." },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("students")
    .insert({ student_no, name, pin_number, student_code })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ student: data }, { status: 201 });
}
