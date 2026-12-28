export const SUPABASE_CONFIG=Object.freeze({
  url:'https://pzamzvalrudhnaubwzpj.supabase.co',
  anonKey:'sb_publishable_AYoDbSs7HdErta6R47tunA_WDB05vlG',
  bucket:'guest-memories',
  table:'guest_memories',
  signedUrlSeconds:3600,
  pageSize:24
});

export function isSupabaseConfigured(){
  return SUPABASE_CONFIG.anonKey&&!SUPABASE_CONFIG.anonKey.startsWith('[');
}
