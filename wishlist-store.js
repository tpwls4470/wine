function productText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const wishlistKey = 'seoul-wine-wishlist';
let wishlist = [];
try { const stored = JSON.parse(localStorage.getItem(wishlistKey) || '[]'); if (Array.isArray(stored)) wishlist = [...new Set(stored.map(resolveProductId))].filter(id => catalog.some(p => p.id === id)); } catch {}
function heartButton(p, extra = '') {
  const active = wishlist.includes(p.id);
  return `<button class="heart-button ${extra}" type="button" data-wishlist="${p.id}" aria-pressed="${active}" aria-label="${productText(p.name)} ${active ? '찜 해제' : '찜하기'}" title="${active ? '찜 해제' : '찜하기'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 5.9l-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.3a5.5 5.5 0 0 0 0-7.8z"/></svg></button>`;
}
function updateHeartButtons() {
 document.querySelectorAll('[data-wishlist]').forEach(button => {
  const product = catalog.find(p => p.id === button.dataset.wishlist); if (!product) return;
  const active = wishlist.includes(product.id);
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', product.name + (active ? ' 찜 해제' : ' 찜하기'));
  button.title = active ? '찜 해제' : '찜하기';
 });
}
document.addEventListener('click', event => {
 const button = event.target.closest('[data-wishlist]'); if (!button) return;
 event.preventDefault();
 const id = button.dataset.wishlist;
 wishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [id, ...wishlist];
 try { localStorage.setItem(wishlistKey, JSON.stringify(wishlist)); } catch {}
 updateHeartButtons();
 document.dispatchEvent(new CustomEvent('wishlistchange'));
});
window.addEventListener('storage', event => {
 if (event.key !== wishlistKey) return;
 try { const saved = JSON.parse(event.newValue || '[]'); wishlist = Array.isArray(saved) ? [...new Set(saved.map(resolveProductId))] : []; } catch { wishlist = []; }
 updateHeartButtons();
 document.dispatchEvent(new CustomEvent('wishlistchange'));
});