const recentArea = document.getElementById('recent-products');
let recentIds = [];
try { const saved = JSON.parse(localStorage.getItem('seoul-wine-recent-products') || '[]'); if (Array.isArray(saved)) recentIds = saved; } catch {}
const items = recentIds.map(id => catalog.find(item => item.id === id)).filter(Boolean);
if (!items.length) {
  recentArea.className = 'recent-empty';
  recentArea.innerHTML = '<p>최근 본 상품이 없습니다.</p><a href="index.html">홈에서 상품 둘러보기</a>';
} else {
  recentArea.innerHTML = items.map(p => `<article class="product"><a class="product-photo" href="index.html?product=${encodeURIComponent(p.id)}" aria-label="${p.name} 상세 보기"><img src="${/^(https?:)?\/\//.test(p.img) ? p.img : 'assets/' + p.img}" alt="${p.name}" width="400" height="500" loading="lazy"></a><a class="product-name" href="index.html?product=${encodeURIComponent(p.id)}">${p.name}<span class="product-en">${p.en}</span></a><p class="price-line"><strong>${p.price.toLocaleString('ko-KR')}원</strong></p></article>`).join('');
}
