function productText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const recentArea = document.getElementById('recent-products');
let recentIds = [];
try { const saved = JSON.parse(localStorage.getItem('seoul-wine-recent-products') || '[]'); if (Array.isArray(saved)) recentIds = saved; } catch {}
const items = recentIds.map(id => catalog.find(item => item.id === id)).filter(Boolean);
if (!items.length) {
  recentArea.className = 'recent-empty';
  recentArea.innerHTML = '<p>최근 본 상품이 없습니다.</p><a href="index.html">홈에서 상품 둘러보기</a>';
} else {
  recentArea.innerHTML = items.map(p => `<article class="product"><a class="product-photo" href="index.html?product=${encodeURIComponent(p.id)}" aria-label="${productText(p.name)} 상세 보기"><img src="${/^(https?:)?\/\//.test(p.img) ? p.img : 'assets/' + p.img}" alt="${productText(p.name)}" width="400" height="500" loading="lazy"></a><a class="product-name" href="index.html?product=${encodeURIComponent(p.id)}">${productText(p.name)}<span class="product-en">${productText(p.en)}</span></a><p class="price-line"><strong>${p.price>0?p.price.toLocaleString('ko-KR')+'원':'가격 문의'}</strong></p></article>`).join('');
}
