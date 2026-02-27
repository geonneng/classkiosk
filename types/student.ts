export interface Student {
  id: string;
  student_no: number;
  name: string;
  pin_number: string;
  student_code: string;
  qr_url: string | null;
}

export interface StudentFormData {
  student_no: number | "";
  name: string;
  pin_number: string;
  student_code: string;
  qr_url?: string;
}
