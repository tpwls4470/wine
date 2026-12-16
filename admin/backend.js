const config = window.SEOUL_WINE_ADMIN_CONFIG;
const {empty,imageUrl} = window.WineAdminModel;
const key = 'seoulwine-admin-demo-v1';
const demo = !config.supabaseUrl && !config.publishableKey;
let client;

const checked = ({data,error}) => {
  if (error) throw new Error(error.message);
  return data;
};

function demoRead() {
  return JSON.parse(localStorage.getItem(key) || 'null') || {draft:{version:0,content:empty()},published:null,revisions:[]};
}
function demoWrite(action, version, content, revision) {
  const state = demoRead();
  if (state.draft.version !== version) throw new Error('다른 탭에서 먼저 변경했습니다. 페이지를 새로 열어 확인해 주세요.');
  if (action === 'restore') {
    const found = state.revisions.find(entry => entry.id === revision);
    if (!found) throw new Error('복원할 버전을 찾을 수 없습니다.');
    content = found.content;
  }
  state.draft = {version:version + 1,content};
  if (action !== 'save') {
    const item = {id:version + 1,created_at:new Date().toISOString(),content,action};
    state.published = item;
    state.revisions.unshift(item);
    state.revisions = state.revisions.slice(0,20);
  }
  localStorage.setItem(key, JSON.stringify(state));
}

async function demoImage(file) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  try {
    const scale = Math.min(1, 1100 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1,Math.round(bitmap.width * scale));
    canvas.height = Math.max(1,Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    const url = canvas.toDataURL('image/webp',.82);
    if (!imageUrl(url,true)) throw new Error('이 브라우저에서 사진 변환을 지원하지 않습니다.');
    return url;
  } finally { bitmap.close(); }
}

export const backend = {
  demo,
  async init() {
    if (demo) return;
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.supabaseUrl) ||
      !/^sb_publishable_[\w-]+$/.test(config.publishableKey)) throw new Error('Supabase 프로젝트 URL과 공개용(Publishable) 키를 확인해 주세요.');
    const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.89.0/+esm');
    client = createClient(config.supabaseUrl,config.publishableKey);
  },
  async session() {
    if (demo) return {email:'체험 모드',role:'owner'};
    const {session} = checked(await client.auth.getSession());
    if (!session) return null;
    const role = checked(await client.rpc('wine_staff_role'));
    return {email:session.user.email,role};
  },
  async signIn(email,password) { checked(await client.auth.signInWithPassword({email,password})); },
  async signOut() { if (!demo) checked(await client.auth.signOut()); },
  async read(role) {
    if (demo) return demoRead();
    const [draft,published,revisions] = await Promise.all([
      client.from('wine_draft').select('version,content').eq('id',true).single(),
      client.from('wine_published').select('version,updated_at').eq('id',true).maybeSingle(),
      role === 'owner' ? client.from('wine_revisions').select('id,created_at,action').order('id',{ascending:false}).limit(30) : {data:[]}
    ]);
    return {draft:checked(draft),published:checked(published),revisions:checked(revisions)};
  },
  async write(action,version,content,revision) {
    if (demo) return demoWrite(action,version,content,revision);
    checked(await client.rpc('wine_write',{operation:action,expected_version:version,new_content:content,restore_id:revision ?? null}));
  },
  async upload(file) {
    const ext = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type];
    if (!ext || !file.size || file.size > 8 * 1024 * 1024) throw new Error('8MB 이하의 JPG, PNG 또는 WebP 사진을 선택해 주세요.');
    if (demo) return demoImage(file);
    const path = crypto.randomUUID() + '.' + ext;
    const bucket = client.storage.from('wine-media');
    checked(await bucket.upload(path,file,{upsert:false,contentType:file.type,cacheControl:'31536000'}));
    return bucket.getPublicUrl(path).data.publicUrl;
  }
};
