"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Check,
  X,
  Loader2,
  ImageIcon,
  RefreshCw,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { Student, StudentFormData } from "@/types/student";

const EMPTY_FORM: StudentFormData = {
  student_no: "",
  name: "",
  pin_number: "",
  student_code: "",
};

export function StudentTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentFormData>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<Student | null>(null);

  const [sortField, setSortField] = useState<keyof Student>("student_no");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const fetchStudents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/students");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStudents(data.students ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "불러오기 실패");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const openCreate = () => {
    setEditingStudent(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setIsDialogOpen(true);
  };

  const openEdit = (student: Student) => {
    setEditingStudent(student);
    setForm({
      student_no: student.student_no,
      name: student.name,
      pin_number: student.pin_number,
      student_code: student.student_code,
    });
    setFormError(null);
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.student_no || !form.name || !form.pin_number || !form.student_code) {
      setFormError("모든 필드를 입력해주세요.");
      return;
    }
    setIsSaving(true);
    setFormError(null);
    try {
      const url = editingStudent
        ? `/api/admin/students/${editingStudent.id}`
        : "/api/admin/students";
      const method = editingStudent ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setIsDialogOpen(false);
      await fetchStudents();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (student: Student) => {
    if (!confirm(`"${student.name}" 학생을 삭제할까요?`)) return;
    try {
      const res = await fetch(`/api/admin/students/${student.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await fetchStudents();
    } catch (e) {
      alert(e instanceof Error ? e.message : "삭제 실패");
    }
  };

  const handleUploadClick = (student: Student) => {
    uploadTargetRef.current = student;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = uploadTargetRef.current;
    if (!file || !target) return;
    e.target.value = "";

    setUploadingId(target.id);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("studentId", target.id);
      fd.append("studentCode", target.student_code);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await fetchStudents();
    } catch (e) {
      alert(e instanceof Error ? e.message : "업로드 실패");
    } finally {
      setUploadingId(null);
    }
  };

  const toggleSort = (field: keyof Student) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const sorted = [...students].sort((a, b) => {
    const va = a[sortField] ?? "";
    const vb = b[sortField] ?? "";
    const cmp = String(va).localeCompare(String(vb), "ko", { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  });

  const SortIcon = ({ field }: { field: keyof Student }) =>
    sortField === field ? (
      sortDir === "asc" ? (
        <ChevronUp className="w-3 h-3 inline ml-0.5" />
      ) : (
        <ChevronDown className="w-3 h-3 inline ml-0.5" />
      )
    ) : null;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-uiyeon text-lg text-foreground">
            학생 목록
          </h2>
          <Badge variant="secondary" className="font-uiyeon">
            {students.length}명
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={fetchStudents}
            variant="outline"
            size="sm"
            className="border-kiosk-blue/30 text-muted-foreground hover:text-foreground font-uiyeon"
          >
            <RefreshCw className="w-4 h-4 mr-1.5" />
            새로고침
          </Button>
          <Button
            onClick={openCreate}
            size="sm"
            className="bg-kiosk-blue text-kiosk-bg hover:bg-kiosk-blue/90 font-uiyeon"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            학생 추가
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-950/50 border border-red-500/40
          text-red-300 text-sm font-uiyeon">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="kiosk-card-border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-kiosk-blue/15 hover:bg-transparent">
              {(
                [
                  ["student_no", "번호"],
                  ["name", "이름"],
                  ["pin_number", "PIN"],
                  ["student_code", "학생코드"],
                ] as [keyof Student, string][]
              ).map(([field, label]) => (
                <TableHead
                  key={field}
                  className="text-muted-foreground font-uiyeon text-xs cursor-pointer
                    select-none hover:text-foreground transition-colors"
                  onClick={() => toggleSort(field)}
                >
                  {label}
                  <SortIcon field={field} />
                </TableHead>
              ))}
              <TableHead className="text-muted-foreground font-uiyeon text-xs">QR</TableHead>
              <TableHead className="text-muted-foreground font-uiyeon text-xs text-right">
                작업
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-kiosk-blue" />
                </TableCell>
              </TableRow>
            ) : sorted.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-muted-foreground font-uiyeon text-sm"
                >
                  등록된 학생이 없습니다. 학생을 추가해주세요.
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((student) => (
                <TableRow
                  key={student.id}
                  className="border-kiosk-blue/10 hover:bg-kiosk-surface/40 transition-colors"
                >
                  <TableCell className="font-uiyeon text-kiosk-blue font-bold">
                    {student.student_no}
                  </TableCell>
                  <TableCell className="font-uiyeon font-semibold">
                    {student.name}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {student.pin_number.split("").map((d, i) => (
                        <span
                          key={i}
                          className="w-6 h-6 rounded bg-kiosk-surface border border-kiosk-blue/20
                            flex items-center justify-center text-xs font-uiyeon text-kiosk-blue"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="font-uiyeon text-kiosk-green text-sm tracking-wider">
                    {student.student_code}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {student.qr_url ? (
                        <div className="relative w-8 h-8 rounded overflow-hidden border border-kiosk-blue/30 bg-white">
                          <Image
                            src={student.qr_url}
                            alt="QR"
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded border border-kiosk-blue/20
                          flex items-center justify-center bg-kiosk-surface">
                          <ImageIcon className="w-3.5 h-3.5 text-muted-foreground/40" />
                        </div>
                      )}
                      <Button
                        onClick={() => handleUploadClick(student)}
                        disabled={uploadingId === student.id}
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-muted-foreground
                          hover:text-kiosk-blue hover:bg-kiosk-blue/10 font-uiyeon"
                      >
                        {uploadingId === student.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Button
                        onClick={() => openEdit(student)}
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-muted-foreground
                          hover:text-kiosk-blue hover:bg-kiosk-blue/10"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        onClick={() => handleDelete(student)}
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-muted-foreground
                          hover:text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Create / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-kiosk-card border-kiosk-blue/25 text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="font-uiyeon text-lg kiosk-glow-text">
              {editingStudent ? "학생 정보 수정" : "학생 추가"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground font-uiyeon">번호 *</label>
                <Input
                  type="number"
                  value={form.student_no}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      student_no: e.target.value ? parseInt(e.target.value) : "",
                    }))
                  }
                  placeholder="1"
                  className="bg-kiosk-surface border-kiosk-blue/20 font-uiyeon
                    focus-visible:ring-kiosk-blue"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground font-uiyeon">이름 *</label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="홍길동"
                  className="bg-kiosk-surface border-kiosk-blue/20 font-uiyeon
                    focus-visible:ring-kiosk-blue"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground font-uiyeon">
                  PIN 번호 * <span className="text-muted-foreground/60">(4자리)</span>
                </label>
                <Input
                  value={form.pin_number}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      pin_number: e.target.value.replace(/\D/g, "").slice(0, 4),
                    }))
                  }
                  placeholder="1234"
                  maxLength={4}
                  className="bg-kiosk-surface border-kiosk-blue/20 font-uiyeon
                    tracking-widest focus-visible:ring-kiosk-blue"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground font-uiyeon">학생코드 *</label>
                <Input
                  value={form.student_code}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      student_code: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="ABC123"
                  className="bg-kiosk-surface border-kiosk-blue/20 font-uiyeon
                    tracking-wider focus-visible:ring-kiosk-blue"
                />
              </div>
            </div>

            {formError && (
              <p className="text-red-400 text-xs font-uiyeon">{formError}</p>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                onClick={() => setIsDialogOpen(false)}
                variant="outline"
                className="flex-1 border-kiosk-blue/25 text-muted-foreground
                  hover:text-foreground font-uiyeon"
              >
                <X className="w-4 h-4 mr-1.5" />
                취소
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 bg-kiosk-blue text-kiosk-bg
                  hover:bg-kiosk-blue/90 font-uiyeon"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                ) : (
                  <Check className="w-4 h-4 mr-1.5" />
                )}
                {editingStudent ? "수정" : "추가"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
