const settings = window.SEOUL_WINE_ADMIN_CONFIG;
const {data} = window.WineAdminModel;
const appScript = document.querySelector('#storefront-app');
window.wineStorefrontContent = data();
async function loadPublished() {
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(settings.supabaseUrl)
      || !/^sb_publishable_[\w-]+$/.test(settings.publishableKey)) return;
  const timer = new AbortController();
  const timeout = setTimeout(() => timer.abort(),3500);
  try {
    const url = settings.supabaseUrl + '/rest/v1/wine_published?id=eq.true&select=content';
    const response = await fetch(url,{headers:{apikey:settings.publishableKey},signal:timer.signal,cache:'no-store'});
    if (!response.ok) throw new Error('Published content unavailable');
    const [release] = await response.json();
    window.wineStorefrontContent = data(release?.content);
  } catch (error) { console.warn('서울와인 기본 상품 정보를 표시합니다.',error.message); }
  finally { clearTimeout(timeout); }
}
await loadPublished();
const script = document.createElement('script');
script.src = appScript.dataset.src;
document.body.append(script);
