"""Import publicly accessible Seoul Wine catalog; do not bypass adult verification."""
import concurrent.futures, datetime, io, json, pathlib, re, time
from urllib.parse import urljoin, urlparse, parse_qs
import requests, threading
from bs4 import BeautifulSoup
from PIL import Image
import numpy as np
from scipy import ndimage
ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE="https://seoulwines.com"
ASSETS=ROOT/"assets"/"imported"
ASSETS.mkdir(parents=True,exist_ok=True)
category_counts={}
detail_auth_required=threading.Event()
thread_local=threading.local()
def session():
 if not hasattr(thread_local,"session"):thread_local.session=requests.Session()
 return thread_local.session
CODES=["001","004","001002001","001002002","001002003","001002004","001002005","001002006","001002007","001002008","001004001","001004002","001004003","001004004","001004005","001004006","001004007","001005","001006","001007","001008","001009","002","003","004001","004002","004003","004004","005","006","007","009"]
products={}
old_products={}
previous=ROOT/"catalog-import.js"
if previous.exists():
 try:
  raw=previous.read_text(encoding="utf-8").split("=",1)[1].strip().rstrip(";")
  old_products={p["id"]:p for p in json.loads(raw)}
 except Exception:pass
errors=[]
def get(url):
 r=session().get(url,timeout=35,headers={"User-Agent":"SeoulWinePortfolio/1.0"},allow_redirects=True)
 r.raise_for_status()
 if "/intro/adult" in r.url: raise ValueError("Adult verification required: "+url)
 r.encoding="utf-8"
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
  containers=soup.select('.goods_list_cont')
  listing=containers[-1] if containers else soup
  for link in listing.select('a[href*="goods_view.php?goodsNo="]'):
   q=parse_qs(urlparse(link.get("href","")).query); ids=q.get("goodsNo")
   if not ids: continue
   pid=ids[0]; box=link.find_parent(class_="item_cont") or link.find_parent("li")
   if not box: continue
   im=box.select_one(".item_photo_box img") or box.find("img")
   title=box.select_one(".item_name")
   if not title or not im: continue
   money=box.select_one(".item_money") or box.select_one(".item_price")
   pricing=box.select_one(".dcPrice")
   price=number(pricing.get("price","")) if pricing else 0
   if not pricing:
    wish=box.select_one("[data-goods-price]")
    if wish:price=number(wish.get("data-goods-price",""))
    elif money:
     amount=money.select("span")
     price=number(amount[-1].get_text(" ",strip=True) if amount else money.get_text(" ",strip=True))
   old=box.select_one(".fixed_price, .delFixedPrice, del")
   old_value=number(pricing.get("custom","")) if pricing else (number(old.get_text()) if old else 0)
   image=im.get("data-src") or im.get("src") or ""
   if not image or "blank.gif" in image: continue
   image=urljoin(BASE,image)
   found[pid]={"id":pid,"name":title.get_text(" ",strip=True),"en":"","price":price,"old":old_value if old_value>price and price>0 else None,"type":"spirit" if code.startswith(("002","004","009")) else "white" if code.startswith("001004") else "sparkling" if code.startswith(("001005","003")) else "red" if code.startswith("001002") else "other","purposes":[],"categories":[code],"sourceImage":image,"sourceUrl":BASE+"/goods/goods_view.php?goodsNo="+pid}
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
 category_counts[code]=len(seen)
 print(code,len(seen),"items;",count,"new",flush=True)
def photo(p):
 pid=p["id"]; target=ASSETS/(pid+".webp")
 if old_products.get(pid,{}).get("imageSource") and old_products.get(pid,{}).get("imageQualityVersion")==2 and target.exists():
  cached=old_products[pid]
  p.update({k:cached[k] for k in ["facts","img","imageSource","imageSize","imageQualityVersion"] if k in cached})
  p.pop("sourceImage",None)
  return p
 try:
  if detail_auth_required.is_set():raise PermissionError("Source detail requires adult verification")
  detail=get(p["sourceUrl"])
  facts={}
  large=detail.select_one("img#mainImage, #mainImage img, .item_photo_big img, .item_photo_view_box img")
  if large:
   candidate=large.get("data-src") or large.get("src")
   if candidate:p["sourceImage"]=urljoin(p["sourceUrl"],candidate)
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
  if "Adult verification" in str(e):detail_auth_required.set()
  if not isinstance(e,PermissionError):errors.append({"id":pid,"detailError":str(e)})
  p["facts"]=old_products.get(pid,{}).get("facts",{})
 try:
  if not target.exists() or old_products.get(pid,{}).get("imageQualityVersion")!=2:
   original_url=p["sourceImage"]
   candidate=original_url.replace("/main/","/magnify/").replace("_main_","_magnify_")
   r=session().get(candidate,timeout=25)
   if r.status_code!=200 and candidate!=original_url:r=session().get(original_url,timeout=25)
   r.raise_for_status()
   p["sourceImage"]=r.url
   im=Image.open(io.BytesIO(r.content)).convert("RGBA")
   p["imageSize"]=list(im.size)
   im.thumbnail((1400,1900))
   original_alpha=im.getchannel("A")
   # Remove only near-white regions connected to an outer edge.
   pixels=np.asarray(im)
   rgb=pixels[:,:,:3].astype(np.int16)
   near_white=(rgb.min(axis=2)>238)&((rgb.max(axis=2)-rgb.min(axis=2))<12)
   labels,_=ndimage.label(near_white)
   edge_ids=np.unique(np.concatenate((labels[0,:],labels[-1,:],labels[:,0],labels[:,-1])))
   edge_ids=edge_ids[edge_ids!=0]
   outside=np.isin(labels,edge_ids)
   alpha=np.asarray(original_alpha).copy()
   alpha[outside]=0
   im.putalpha(Image.fromarray(alpha))
   bounds=im.getbbox()
   if bounds: im=im.crop(bounds)
   im.thumbnail((700,950)); im.save(target,"WEBP",quality=92)
  p["img"]="imported/"+pid+".webp"
 except Exception as e:
  p["img"]=p["sourceImage"];errors.append({"id":pid,"error":str(e)})
 p["imageQualityVersion"]=2
 p["imageSource"]=p.pop("sourceImage",None)
 return p
for code in CODES:
 try: category(code)
 except Exception as e: errors.append({"category":code,"error":str(e)})
if not products: raise SystemExit("No products retrieved; retaining existing catalog. See source access errors: "+json.dumps(errors,ensure_ascii=False))
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
 data=[]
 for result in pool.map(photo,products.values()):
  data.append(result)
  if len(data)%100==0:print("Processed",len(data),"of",len(products),flush=True)
payload="window.importedCatalog="+json.dumps(data,ensure_ascii=False,separators=(",",":"))+";\n"
(ROOT/"catalog-import.js").write_text(payload,encoding="utf-8")
(ROOT/"catalog-status.json").write_text(json.dumps({"updatedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"products":len(data),"categories":category_counts,"detailAccess":"adult_verification_required" if detail_auth_required.is_set() else "public","errors":errors},ensure_ascii=False,indent=2),encoding="utf-8")
print("Imported",len(data),"products;",len(errors),"errors",flush=True)
