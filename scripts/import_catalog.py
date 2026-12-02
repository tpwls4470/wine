"""Import publicly accessible Seoul Wine catalog; do not bypass adult verification."""
import concurrent.futures, datetime, io, json, pathlib, re, time
from collections import deque
from urllib.parse import urljoin, urlparse, parse_qs
import requests
from bs4 import BeautifulSoup
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE="https://seoulwines.com"
ASSETS=ROOT/"assets"/"imported"
ASSETS.mkdir(parents=True,exist_ok=True)
CODES=["001","004","001002001","001002002","001002003","001002004","001002005","001002006","001002007","001002008","001004001","001004002","001004003","001004004","001004005","001004006","001004007","001005","001006","001007","001008","001009","002","003","004001","004002","004003","004004","005","006","007","009"]
products={}
errors=[]
def get(url):
 r=requests.get(url,timeout=35,headers={"User-Agent":"SeoulWinePortfolio/1.0"},allow_redirects=True)
 r.raise_for_status()
 if "/intro/adult" in r.url: raise ValueError("Adult verification required: "+url)
 r.encoding=r.apparent_encoding or "utf-8"
 return BeautifulSoup(r.text,"html.parser")
def number(text):
 m=re.search(r"[0-9][0-9,]*",text)
 return int(m[0].replace(",","")) if m else 0
def category(code):
 count=0
 seen=set()
 for page in range(1,151):
  soup=get(BASE+"/goods/goods_list.php?cateCd="+code+"&page="+str(page)+"&pageNum=100")
  found={}
  for link in soup.select('a[href*="goods_view.php?goodsNo="]'):
   q=parse_qs(urlparse(link.get("href","")).query); ids=q.get("goodsNo")
   if not ids: continue
   pid=ids[0]; box=link.find_parent(class_="item_cont") or link.find_parent("li")
   if not box: continue
   im=box.select_one(".item_photo_box img") or box.find("img")
   title=box.select_one(".item_name")
   if not title or not im: continue
   money=box.select_one(".item_price .item_money") or box.select_one(".item_money")
   price=number(money.get_text(" ",strip=True)) if money else 0
   old=box.select_one(".fixed_price")
   image=im.get("data-src") or im.get("src") or ""
   if not image or "blank.gif" in image: continue
   image=urljoin(BASE,image)
   found[pid]={"id":pid,"name":title.get_text(" ",strip=True),"en":"","price":price,"old":number(old.get_text()) if old else None,"type":"spirit" if code.startswith(("002","004","009")) else "white" if code.startswith("001004") else "sparkling" if code.startswith(("001005","003")) else "red" if code.startswith("001002") else "other","purposes":[],"categories":[code],"sourceImage":image,"sourceUrl":BASE+"/goods/goods_view.php?goodsNo="+pid}
  new_ids=set(found)-seen
  seen.update(found)
  fresh=0
  for pid,p in found.items():
   if pid in products:
    if code not in products[pid]["categories"]: products[pid]["categories"].append(code)
   else: products[pid]=p; fresh+=1
  count+=fresh
  if not found or (page>1 and not new_ids): break
  time.sleep(.2)
 print(code,count,flush=True)
def photo(p):
 pid=p["id"]; target=ASSETS/(pid+".webp")
 try:
  detail=get(p["sourceUrl"])
  facts={}
  pairs=[]
  for dt in detail.select("dt"):
   dd=dt.find_next_sibling("dd")
   if dd:pairs.append((dt.get_text(" ",strip=True),dd.get_text(" ",strip=True)))
  for th in detail.select("th"):
   dd=th.find_next_sibling("td")
   if dd:pairs.append((th.get_text(" ",strip=True),dd.get_text(" ",strip=True)))
  for label,value in pairs:
   if any(x in label for x in ["원산지","생산지역","지역"]):facts["origin"]=value
   if "품종" in label:facts["grape"]=value
   if "용량" in label:
    m=re.search(r"[0-9,.]+\s*(?:ml|mL|ML|L|리터)",value)
    if m:facts["volume"]=m[0]
   if "도수" in label:
    m=re.search(r"[0-9.]+\s*%",value)
    if m:facts["alcohol"]=m[0]
  p["facts"]=facts
 except Exception as e:
  errors.append({"id":pid,"detailError":str(e)})
 try:
  if not target.exists():
   r=requests.get(p["sourceImage"],timeout=30);r.raise_for_status()
   im=Image.open(io.BytesIO(r.content)).convert("RGBA")
   # Remove only near-white background connected to the image edge; preserve label interiors.
   from PIL import ImageDraw
   rgb=im.convert("RGB"); mask=Image.new("RGB",im.size,"black")
   px=rgb.load();mp=mask.load();w,h=im.size
   for y in range(h):
    for x in range(w):
     rr,gg,bb=px[x,y]
     if min(rr,gg,bb)>238 and max(rr,gg,bb)-min(rr,gg,bb)<12:mp[x,y]=(255,255,255)
   for seed in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]:
    if mask.getpixel(seed)==(255,255,255): ImageDraw.floodfill(mask,seed,(128,128,128),thresh=0)
   alpha=mask.convert("L").point(lambda v:0 if v==128 else 255)
   im.putalpha(alpha)
   bounds=im.getbbox()
   if bounds: im=im.crop(bounds)
   im.thumbnail((700,950)); im.save(target,"WEBP",quality=92)
  p["img"]="imported/"+pid+".webp"
 except Exception as e:
  p["img"]=p["sourceImage"];errors.append({"id":pid,"error":str(e)})
 p.pop("sourceImage",None)
 return p
for code in CODES:
 try: category(code)
 except Exception as e: errors.append({"category":code,"error":str(e)})
if not products: raise SystemExit("No products retrieved; retaining existing catalog. See source access errors: "+json.dumps(errors,ensure_ascii=False))
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 data=list(pool.map(photo,products.values()))
payload="window.importedCatalog="+json.dumps(data,ensure_ascii=False,separators=(",",":"))+";\n"
(ROOT/"catalog-import.js").write_text(payload,encoding="utf-8")
(ROOT/"catalog-status.json").write_text(json.dumps({"updatedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"products":len(data),"errors":errors},ensure_ascii=False,indent=2),encoding="utf-8")
print("Imported",len(data),"products;",len(errors),"errors",flush=True)
