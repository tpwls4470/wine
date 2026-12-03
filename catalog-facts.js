// Sources are retained with the catalog data for review. Product stories contain no external links.
const catalogResearch = {
  '1000003447': {origin:'이탈리아 · 피에몬테',grape:'브라케토',volume:'750ml',alcohol:'7%', type:'sparkling',
    story:'피에몬테의 브라케토로 빚은 레드 스파클링입니다. 장미꽃과 딸기를 떠올리게 하는 향과 달콤한 맛이 특징으로, 차갑게 식혀 베리 디저트나 초콜릿과 즐기기 좋습니다.',
    source:'https://banfiusa.com/italy/rosa-regale-brachetto-dacqui-docg/'},
  '1000003438': {origin:'이탈리아 · 바실리카타 · 불투레',grape:'알리아니코 100%',volume:'750ml',alcohol:'13.5%',
    story:'단젤로의 알리아니코 델 불투레는 10월 중·하순에 손으로 수확한 알리아니코로 만듭니다. 젊을 때는 힘 있는 인상을 주고 병에서 숙성되면서 한층 부드러워집니다.',
    source:'https://www.dangelowine.com/en/product/aglianico-del-vulture/'},
  '1000003335': {origin:'이탈리아 · 토스카나',grape:'산지오베제 · 메를로',volume:'750ml',alcohol:'14%',
    story:'레 포르코나테의 티케는 산지오베제와 메를로를 블렌딩한 토스카나 레드입니다. 바리크에서 최소 12개월 숙성해 과실 향에 코코아와 향신료의 풍미가 더해집니다.',
    source:'https://www.vino.com/en/dettaglio/toscana-igt-ticche-le-forconate-2018.html'},
  '1000003325': {origin:'이탈리아 · 토스카나',grape:'토스카나 IGT 허용 품종 블렌드',volume:'750ml',alcohol:'13.5% (생산자 표기)',
    story:'바르바네라 고베르노는 토스카나의 레드 블렌드입니다. 잘 익은 체리와 붉은 과실 향에 향신료가 더해지고, 부드럽고 풍부한 질감은 고기 요리나 소스가 진한 파스타와 잘 어울립니다.',
    source:'https://www.barbaneravini.it/vini/barbanera-since-1938/governo-toscana-rosso-igt'},
  '1000003402': {origin:'이탈리아 · 토스카나',grape:'산지오베제 · 카베르네 소비뇽 · 카베르네 프랑',volume:'750ml',alcohol:'14–14.5% (유통 자료 표기 차이)',
    story:'티냐넬로는 토스카나의 단일 포도밭에서 나옵니다. 산지오베제를 작은 오크통에 숙성하고 카베르네 품종을 섞어 당시 키안티 클라시코의 관행에서 벗어난 와인입니다.',
    source:'https://www.antinori.it/en/vino/tignanello-en/?wineyear=2022'},
  '1000002419': {story:'샤또 오브리옹은 보르도 1855년 분류에서 1등급에 오른 와인입니다. 생산자는 2019년 레드 와인의 특징으로 미네랄 풍미와 길게 이어지는 여운을 꼽습니다.',
    source:'https://www.haut-brion.com/nos-vins/chateau-haut-brion-rouge/chateau-haut-brion-rouge-2019/'},
  '1000003394': {origin:'이탈리아 · 토스카나 · 볼게리',grape:'카베르네 소비뇽 · 카베르네 프랑',volume:'750ml',alcohol:'13.5–14% (유통 자료 표기 차이)',
    story:'사씨카이아는 토스카나 해안의 볼게리에서 카베르네 소비뇽과 카베르네 프랑으로 빚습니다. 2022년에는 카베르네 소비뇽의 비중이 높아 두 품종이 만드는 구조와 향을 함께 느낄 수 있습니다.',
    source:'https://www.tenutasanguido.com/en/sassicaia-2022-en'},
  '1000003143': {origin:'이탈리아 · 피에몬테 · 바롤로 부시아',grape:'네비올로',volume:'750ml',alcohol:'14.5%',
    story:'알도 콘테르노의 바롤로 부시아는 피에몬테 몬포르테 달바의 부시아에서 생산한 네비올로입니다. 풍미가 진한 버섯 요리나 고기 요리와 곁들이기 좋습니다.',
    source:'https://www.wine.com/product/aldo-conterno-barolo-bussia-2018/499702'},
  '1000001574': {origin:'스코틀랜드 · 스페이사이드',grape:'싱글 몰트 스카치 위스키',alcohol:'48%',
    story:'발베니 레어 매리지 25년은 유럽산과 미국산 오크통에서 숙성한 원액을 선별해 만든 싱글 몰트입니다. 꿀과 가을 과일 향에 바닐라와 오크가 이어집니다.',
    source:'https://shop.us.thebalvenie.com/products/the-balvenie-twenty-five'}
};
catalogResearch['1000004306'] = catalogResearch['1000003394'];

Object.assign(catalogResearch, {
  '1000002407': {
    story:'샤또 마고가 1815년 건물의 200주년을 맞은 빈티지입니다. 2015년 수확분의 35%만 그랑 뱅에 사용했으며, 블렌드의 87%를 카베르네 소비뇽이 차지합니다.',
    source:'https://chateau-margaux.com/en/vins/grand-vin-du-chateau-margaux-2015'
  },
  '1000000824': {
    origin:'프랑스 · 샹파뉴', grape:'피노 누아 · 피노 뮈니에 · 샤르도네',
    story:'모엣 샹동 아이스 임페리얼은 얼음을 넣어 즐기도록 만든 샴페인입니다. 피노 누아와 뮈니에가 과실 풍미를 만들고, 샤르도네가 신선함을 더합니다.',
    source:'https://www.moet.com/kr-kr/ice-imperial'
  },
  '1000001596': {
    origin:'스코틀랜드 · 스페이사이드', grape:'싱글 몰트 스카치 위스키',
    story:'맥캘란 셰리 오크 12년은 스페이사이드에서 최소 12년 숙성합니다. 셰리 와인으로 길들인 유럽산 오크통이 건과일과 향신료의 풍미를 더합니다.',
    source:'https://www.themacallan.com/en-us/single-malt-scotch-whisky/sherry-oak-12-years-old'
  }
});
catalogResearch['1000004374'] = catalogResearch['1000001596'];

// The storefront's country tabs identify the country, even when no finer origin is public.
const catalogCountries = {
  '001002001':'프랑스', '001002002':'이탈리아', '001002003':'미국',
  '001002004':'스페인', '001002005':'칠레', '001002006':'호주', '001002008':'아르헨티나',
  '001004001':'프랑스', '001004002':'이탈리아', '001004003':'미국',
  '001004004':'뉴질랜드', '001004005':'스페인', '001004007':'칠레'
};

const catalogWineTypes = new Set(['red','white','sparkling','rose','fortified','nonalcohol']);
const catalogGrapes = [
  ['카베르네 소비뇽', /cabernet sauvignon|카베르네\s*소비뇽|까베르네\s*(?:쇼비뇽|소비뇽)/i],
  ['카베르네 프랑', /cabernet franc|카베르네\s*프랑|까베르네\s*프랑/i],
  ['소비뇽 블랑', /sauvi(?:g)?non blanc|(?:소비뇽|쇼비뇽)\s*블랑/i],
  ['피노 누아', /pinot noir|피노\s*누아(?:르)?/i],
  ['피노 그리', /pinot gri(?:gio|s)|피노\s*그리(?:지오)?/i],
  ['피노 뮈니에', /pinot meunier|피노\s*뮈니에/i],
  ['샤르도네', /chardonnay|샤(?:르도네|도네|르도니)/i],
  ['리슬링', /riesling|리슬링/i],
  ['메를로', /\bmerlot\b|메를로|멜롯/i],
  ['시라', /\b(?:syrah|shiraz)\b|쉬라즈|시라즈|(?:^|[ ,])시라(?:$|[ ,])/i],
  ['말벡', /\bmalbec\b|말벡/i],
  ['산지오베제', /sangiovese|산지오베제/i],
  ['템프라니요', /tempranillo|템프라니[요오]|뗌쁘라니요/i],
  ['네비올로', /nebbiolo|네비올로|바롤로|바르바레스코|\bbarolo\b|\bbarbaresco\b/i],
  ['알리아니코', /aglianico|알리아니코/i],
  ['모스카토', /moscato|모스카토/i],
  ['브라케토', /brachetto|브라케토/i],
  ['카르메네르', /carm[eé]n[eè]re|카르메네르|까르미네르/i],
  ['진판델', /zinfandel|진판델/i],
  ['피노타주', /pinotage|피노타주/i],
  ['그르나슈', /grenache|garnacha|그르나슈|가르나차/i],
  ['프리미티보', /primitivo|프리미티보/i],
  ['가메', /\bgamay\b|가메이/i],
  ['슈냉 블랑', /chenin blanc|슈냉\s*블랑|슈닌\s*블랑/i],
  ['게뷔르츠트라미너', /gew[uü]rztraminer|게뷔르츠트라미너|게부르츠트라미너/i],
  ['세미용', /s[eé]millon|세미용/i],
  ['알바리뇨', /albari[nñ]o|알바리뇨/i],
  ['비오니에', /viognier|비오니에/i],
  ['베르데호', /verdejo|베르데호/i],
  ['코르테제', /\bgavi\b|가비\s*디\s*가비/i]
];

function readCatalogFacts(product) {
  const name = [product.name, product.en].filter(Boolean).join(' ');
  const categories = product.categories || [];
  const found = {};
  const places = [...new Set(categories.map(key => catalogCountries[key]).filter(Boolean))];
  if (places.length === 1) found.origin = places[0];
  if (product.type === 'olive') return found;
  const size = name.match(/(?:^|[^\d.,])(\d+(?:[.,]\d+)?)\s*(m[lℓ]|㎖|cl|[lℓ]|리터|밀리리터)(?=$|[^a-z])/i);
  if (size && !categories.includes('005')) {
    const unit = size[2].toLowerCase();
    const multiplier = /^(?:l|ℓ|리터)$/.test(unit) ? 1000 : unit === 'cl' ? 10 : 1;
    found.volume = Number(size[1].replace(',', '.')) * multiplier + 'ml';
  }
  const strength = name.match(/(?:도수|ABV|alc\.?\s*(?:by\s*vol\.?)?)\s*[:：]?\s*(\d{1,2}(?:[.,]\d+)?)\s*(?:%|도)|\b(\d{1,2}(?:[.,]\d+)?)\s*%\s*(?:ABV|(?:alc\.?\s*\/?\s*)?vol\.)/i);
  if (strength) found.alcohol = (strength[1] || strength[2]).replace(',', '.') + '%';
  if (catalogWineTypes.has(product.type) && !categories.includes('005')) {
    const grapes = catalogGrapes.filter(([,pattern]) => pattern.test(name)).map(([grape]) => grape);
    if (grapes.length) found.grape = grapes.join(' · ');
    const regions = [
      [/champagne|샹파뉴|상파뉴/i, '프랑스 · 샹파뉴'],
      [/chablis|샤블리/i, '프랑스 · 부르고뉴 · 샤블리'],
      [/bourgogne|burgundy|부르고뉴/i, '프랑스 · 부르고뉴'],
      [/bordeaux|보르도/i, '프랑스 · 보르도'],
      [/marlborough|말보로|말버러/i, '뉴질랜드 · 말보로'],
      [/napa valley|나파\s*밸리/i, '미국 · 캘리포니아 · 나파 밸리'],
      [/barolo|barbaresco|바롤로|바르바레스코/i, '이탈리아 · 피에몬테'],
      [/toscana|tuscany|토스카나|투스카니/i, '이탈리아 · 토스카나'],
      [/rioja|리오하/i, '스페인 · 리오하'],
      [/mendoza|멘도사/i, '아르헨티나 · 멘도사']
    ];
    const region = regions.find(([pattern, place]) => pattern.test(name) && (!found.origin || place.startsWith(found.origin + ' · ')));
    if (region) found.origin = region[1];
  } else if (product.type === 'spirit') {
    if (/single malt|싱글\s*몰트/i.test(name)) found.grape = '싱글 몰트 위스키';
    if (/blended scotch|블렌디드\s*스카치/i.test(name)) found.grape = '블렌디드 스카치 위스키';
    if (/scotch|스카치/i.test(name)) found.origin = '스코틀랜드';
  } else if (product.type === 'cognac') {
    found.origin = '프랑스 · 코냑';
    found.grape = '코냑';
  }
  return found;
}
