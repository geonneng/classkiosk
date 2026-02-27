# ⚔ 상태창 접속 키오스크

학생이 번호와 이름을 입력하면 개인별 **QR코드 · PIN · 학생코드**를 조회할 수 있는 전용 키오스크 웹앱입니다.

## 기술 스택

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4** + **Shadcn UI**
- **Supabase** (PostgreSQL DB + Storage)
- **Lucide React** 아이콘

---

## 1단계: Supabase 설정

### 1-1. 테이블 생성

Supabase 대시보드 → **SQL Editor**에서 아래 쿼리를 실행합니다.

```sql
CREATE TABLE students (
  id            UUID    DEFAULT gen_random_uuid() PRIMARY KEY,
  student_no    INTEGER NOT NULL,
  name          TEXT    NOT NULL,
  pin_number    TEXT    NOT NULL,
  student_code  TEXT    NOT NULL UNIQUE,
  qr_url        TEXT,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- 번호+이름 인덱스 (검색 최적화)
CREATE INDEX idx_students_no_name ON students (student_no, name);
```

### 1-2. Storage 버킷 생성

Supabase 대시보드 → **Storage** → **New Bucket**

- **Bucket name**: `qr-codes`
- **Public bucket**: ✅ 체크

### 1-3. Storage 정책 설정 (선택)

필요에 따라 업로드 정책을 추가합니다 (기본적으로 서비스 롤 키를 사용하므로 별도 설정 불필요).

---

## 2단계: 환경변수 설정

`.env.local` 파일을 열고 Supabase 프로젝트 정보를 입력합니다.

Supabase 대시보드 → **Project Settings** → **API**에서 확인:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
```

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY`는 절대 클라이언트 코드에 포함하지 마세요.

---

## 3단계: 개발 서버 실행

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

---

## 화면 구성

| 경로 | 설명 |
|------|------|
| `/` | 키오스크 메인 화면 (학생용) |
| `/admin` | 관리자 페이지 (학생 CRUD + QR 업로드) |

### 키오스크 메인 화면 (`/`)

1. 숫자 키패드로 번호 입력
2. 이름 텍스트 입력
3. **상태창 열기** 버튼 클릭
4. 결과 카드에서 QR코드·PIN·학생코드 확인
5. **15초 후 자동 닫힘** (개인정보 보호)

우측 하단 버튼으로 **전체화면** 전환 가능

### 관리자 페이지 (`/admin`)

- 학생 목록 조회 (번호 정렬 기본)
- 학생 추가 / 수정 / 삭제
- QR 이미지 파일 업로드 → Supabase Storage 자동 저장

---

## Vercel 배포

```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel --prod
```

Vercel 대시보드 → **Environment Variables**에 `.env.local` 값 3개를 입력합니다.

---

## 데이터 스키마

```
students
├── id           UUID (PK)
├── student_no   INTEGER
├── name         TEXT
├── pin_number   TEXT (4자리 권장)
├── student_code TEXT UNIQUE
└── qr_url       TEXT (Supabase Storage public URL)
```

## 라이선스

MIT
