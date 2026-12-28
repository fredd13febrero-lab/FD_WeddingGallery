import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.8/+esm';
import {SUPABASE_CONFIG,isSupabaseConfigured} from './supabase-config.js';

const client=isSupabaseConfigured()?createClient(SUPABASE_CONFIG.url,SUPABASE_CONFIG.anonKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}):null;

export function requireClient(){
  if(!client)throw Object.assign(new Error('Configura la clave pública de Supabase en js/supabase-config.js.'),{code:'CONFIG_MISSING'});
  return client;
}

function report(operation,error){
  console.error(`[Supabase:${operation}]`,{code:error?.code,status:error?.status,message:error?.message,details:error?.details,hint:error?.hint});
  throw Object.assign(error instanceof Error?error:new Error(error?.message||String(error)),{operation,code:error?.code||'SUPABASE_ERROR'});
}

export async function fetchMemories({from=0,limit=SUPABASE_CONFIG.pageSize,type='all'}={}){
  let query=requireClient().from(SUPABASE_CONFIG.table).select('id,storage_path,uploader_name,message,original_name,media_type,mime_type,file_size,created_at',{count:'exact'}).eq('is_approved',true).order('created_at',{ascending:false}).range(from,from+limit-1);
  if(type==='photo'||type==='video')query=query.eq('media_type',type);
  const {data,error,count}=await query;if(error)report('list',error);
  return {items:data||[],count:count||0};
}

export async function fetchMemoryById(id){
  const {data,error}=await requireClient().from(SUPABASE_CONFIG.table).select('id,storage_path,uploader_name,message,original_name,media_type,mime_type,file_size,created_at').eq('id',id).eq('is_approved',true).maybeSingle();
  if(error)report('memory-detail',error);return data||null;
}

export async function signMemories(items){
  if(!items.length)return [];
  const {data,error}=await requireClient().storage.from(SUPABASE_CONFIG.bucket).createSignedUrls(items.map(item=>item.storage_path),SUPABASE_CONFIG.signedUrlSeconds);
  if(error)report('signed-urls',error);
  return items.map((item,index)=>({...item,signedUrl:data?.[index]?.signedUrl||null,signedAt:Date.now()}));
}

export async function uploadMemory(path,file){
  const {error}=await requireClient().storage.from(SUPABASE_CONFIG.bucket).upload(path,file,{contentType:file.type,cacheControl:'3600',upsert:false});
  if(error)report('storage-upload',error);return path;
}

export async function registerMemory(payload){
  const {error}=await requireClient().from(SUPABASE_CONFIG.table).insert(payload);
  if(error)report('metadata-insert',error);
}

export async function createDownloadUrl(item){
  const safe=(item.original_name||`recuerdo-${item.id}`).replace(/[\r\n"\\/]/g,'_').slice(0,180);
  const {data,error}=await requireClient().storage.from(SUPABASE_CONFIG.bucket).createSignedUrl(item.storage_path,300,{download:safe});
  if(error)report('download-url',error);return data.signedUrl;
}

export function friendlyError(error){
  const message=(error?.message||'').toLowerCase();const code=error?.code;
  if(code==='CONFIG_MISSING')return 'La galería de invitados aún no está conectada. Falta configurar la clave pública de Supabase.';
  if(code==='IMAGE_PROCESSING')return 'No fue posible procesar esta fotografía en el navegador. Intenta exportarla como JPEG y selecciónala nuevamente.';
  if(message.includes('bucket')&&message.includes('not found'))return 'No se encontró el almacenamiento de recuerdos. Avísanos para revisarlo.';
  if(code==='42501'||message.includes('row-level security')||message.includes('permission')||message.includes('policy'))return 'Supabase rechazó la operación por permisos. Es necesario revisar las políticas RLS.';
  if(message.includes('maximum')||message.includes('too large')||message.includes('payload'))return 'El archivo supera el límite permitido por el almacenamiento.';
  if(message.includes('paused')||message.includes('project not found'))return 'El proyecto de recuerdos no está disponible en este momento.';
  if(!navigator.onLine||message.includes('fetch')||message.includes('network'))return 'Se perdió la conexión. Revisa tu internet e inténtalo nuevamente.';
  if(error?.operation==='metadata-insert')return 'El archivo se guardó, pero no pudo publicarse en la galería. Puedes reintentar solo el registro.';
  if(error?.operation==='storage-upload')return 'No se pudo guardar el archivo en Storage. Revisa la conexión y vuelve a intentarlo.';
  if(error?.operation==='signed-urls')return 'No se pudieron generar los enlaces temporales de los recuerdos.';
  return 'No pudimos completar la operación. Inténtalo nuevamente.';
}
