import { createClient, SupabaseClient } from "@supabase/supabase-js";

const getSupabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const getAnonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

let _browserClient: SupabaseClient | null = null;

/** 브라우저(클라이언트) 전용 - anon key 사용, 싱글턴 */
export function getSupabaseClient(): SupabaseClient {
  if (!_browserClient) {
    _browserClient = createClient(getSupabaseUrl(), getAnonKey());
  }
  return _browserClient;
}

/** 서버 전용 - service_role key 사용 (API route에서만 호출) */
export function createAdminClient(): SupabaseClient {
  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
