import pathlib,json,io,re,concurrent.futures,threading,math
import requests,numpy as np,cv2
from PIL import Image,ImageDraw
from scipy.ndimage import binary_fill_holes
root=pathlib.Path(".")
report=json.loads((root/"photo-processing-report.json").read_text())
refined={p["id"] for f in root.glob("refined-report-*.json") for p in json.loads(f.read_text())}
pack_ids={ "100000"+s for s in ["0840","4365","4366","1632","1448","1450","1578","1574","1913","3991","0780","3977","0804","0764","1697","1696","3896","1356","1530","1346","1496","0754","0752","0850","1634","2016","3993","0391","3785","3783","3793","3791","4141","4204","4206"]}
local=threading.local()
def http():
 if not hasattr(local,"s"):local.s=requests.Session()
 return local.s
def clean(mask,carton=False):
 n,lab,stats,cent=cv2.connectedComponentsWithStats((cv2.morphologyEx((mask>80).astype("uint8"),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0).astype("uint8"),8)
 if n<2:raise ValueError("empty silhouette")
 largest=1+np.argmax(stats[1:,4]);area=stats[largest,4]
 x,y,w,h,_=stats[largest];cx=x+w/2
 keep=np.zeros_like(mask,dtype="uint8")
 for j in range(1,n):
  xx,yy,ww,hh,aa=stats[j]
  if j==largest or (aa>area*.006 and abs(cent[j,0]-cx)<w*.34):
   keep[lab==j]=1
 keep=binary_fill_holes(keep).astype("uint8")
 # Fill labels and glass highlights inside the silhouette without changing RGB.
 rows=np.where(keep.any(axis=1))[0]
 first,last=rows[0],rows[-1]
 left=np.array([np.where(keep[i])[0][0] for i in rows],dtype=float)
 right=np.array([np.where(keep[i])[0][-1] for i in rows],dtype=float)
 # A straight bottle has a stable centre; restore a missing half from the intact side.
 mids=(left+right)/2
 center=float(np.median(mids[len(mids)//2:]))
 if np.percentile(abs(mids-center),75)<max(3,w*.10) and not carton:
  radius=np.maximum(center-left,right-center)
  left=center-radius;right=center+radius
 allrows=np.arange(first,last+1)
 li=np.interp(allrows,rows,left);ri=np.interp(allrows,rows,right)
 from scipy.ndimage import median_filter
 li=median_filter(li,size=9,mode="nearest");ri=median_filter(ri,size=9,mode="nearest")
 filled=np.zeros_like(mask,dtype="uint8")
 for yy,ll,rr in zip(allrows,li,ri):
  filled[yy,max(0,int(round(ll))):min(mask.shape[1],int(round(rr))+1)]=255
 return Image.fromarray(filled).filter(__import__("PIL.ImageFilter",fromlist=["ImageFilter"]).GaussianBlur(.35))
def border_mask(original):
 rgb=np.asarray(original.convert("RGB"))
 near=(rgb.min(axis=2)>240).astype("uint8")
 n,labels,stats,cent=cv2.connectedComponentsWithStats(near,8)
 edge=set(np.unique(labels[0]))|set(np.unique(labels[-1]))|set(np.unique(labels[:,0]))|set(np.unique(labels[:,-1]))
 bg=np.isin(labels,list(edge-{0}))
 # Keep all pixels enclosed by the gift box, including white labels and lining.
 alpha=(~bg).astype("uint8")*255
 alpha=cv2.morphologyEx(alpha,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
 return Image.fromarray(alpha)
tiles=[];lock=threading.Lock()
def process(p):
 id=p["id"];path=root/"assets/cutouts"/(id+".webp")
 try:
  current=Image.open(path).convert("RGBA")
  a=np.array(current.getchannel("A"))
  holes=binary_fill_holes(a>100)&(a<=100)
  if id not in refined and id not in {"1000002561","1000000326","1000003582","1000002318"} and holes.mean()<.012:return {"id":id,"status":"unchanged"}
  if id in {"1000000752","1000000754","1000000758","1000000790","1000000792","1000000794","1000000798","1000000800","1000000808","1000000810","1000004013","1000001752","1000001356","1000001913","1000001632"}:return {"id":id,"status":"preserved-reviewed-cutout"}
  if id=="1000002573":return {"id":id,"status":"non-product"}
  r=http().get(p["source"],timeout=30);r.raise_for_status()
  original=Image.open(io.BytesIO(r.content)).convert("RGBA");original.thumbnail((1400,1900))
  if id in refined:
   white=Image.new("RGB",original.size,"white");white.paste(original,mask=original.getchannel("A"))
   bounds=Image.fromarray((np.array(white).min(axis=2)<235).astype("uint8")*255).getbbox()
   if bounds:original=original.crop(bounds)
  if tuple(original.size)!=tuple(p["inputSize"]):original=original.resize(tuple(p["inputSize"]))
  bounds=p["bounds"]
  mask=Image.new("L",original.size,0)
  mask.paste(current.getchannel("A").resize((bounds[2]-bounds[0],bounds[3]-bounds[1])),(bounds[0],bounds[1]))
  ispack=bool(re.search(r"세트|set|본입|[12]입|[12]본|팩|[Ww]\d",p["name"],re.I)) or id in pack_ids or id in {"1000000420","1000004152"} or 1049<=int(id[-4:])<=1233 or 4150<=int(id[-4:])<=4303
  rgb=np.array(original.convert("RGB"))
  corners=np.array([rgb[0,0],rgb[0,-1],rgb[-1,0],rgb[-1,-1]])
  if ispack:
   alpha=border_mask(original);method="preserved-packaging"
  else:
   alpha=clean(np.array(mask),ispack);method="restored-silhouette"
   if 1256<=int(id[-4:])<=1340 or id=="1000003842":
    aa=np.array(alpha);yy=np.where((aa>100).any(axis=1))[0]
    if len(yy)>25:
     top=yy[0];end=top+max(12,int((yy[-1]-top)*.13))
     spans=[np.where(aa[y]>100)[0] for y in range(top,end) if (aa[y]>100).any()]
     cx=float(np.median([(v[0]+v[-1])/2 for v in spans]))
     half=float(np.quantile([(v[-1]-v[0]+1)/2 for v in spans],.35))
     aa[top:end,:max(0,int(cx-half))]=0;aa[top:end,min(aa.shape[1],int(cx+half)+1):]=0
     alpha=Image.fromarray(aa)
  # Existing transparent PNG boundaries remain authoritative when available.
  if original.getchannel("A").getextrema()[0]<255:
   alpha=Image.fromarray(np.minimum(np.array(alpha),np.array(original.getchannel("A"))))
  original.putalpha(alpha)
  bbox=alpha.point(lambda x:255 if x>40 else 0).getbbox()
  if not bbox:raise ValueError("empty repaired mask")
  final=original.crop(bbox);final.thumbnail((700,950));final.save(path,"WEBP",quality=95,method=4)
  tile=Image.new("RGB",(240,218),"#f2eee8");d=ImageDraw.Draw(tile)
  for xx,color in [(0,"#f2eee8"),(120,"#3e2f33")]:
   d.rectangle((xx,0,xx+119,189),fill=color)
   thumb=final.copy();thumb.thumbnail((110,178));tile.paste(thumb,(xx+(120-thumb.width)//2,(188-thumb.height)//2),thumb)
  d.text((4,193),id,fill="#292125");d.text((4,205),method,fill="#8b2b43")
  with lock:tiles.append((id,tile))
  return {"id":id,"status":"repaired","method":method}
 except Exception as e:return {"id":id,"status":"review","error":str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
 results=list(pool.map(process,report["sources"]))
for i in range(0,len(tiles),24):
 chosen=sorted(tiles)[i:i+24];sheet=Image.new("RGB",(1440,218*math.ceil(len(chosen)/6)),"white")
 for j,(id,tile) in enumerate(chosen):sheet.paste(tile,((j%6)*240,(j//6)*218))
 sheet.save(root/"assets/photo-review"/("restored-"+str(i//24).zfill(2)+".jpg"),quality=92)
(root/"photo-silhouette-report.json").write_text(json.dumps(results,ensure_ascii=False,indent=2))
js=(root/"photo-overrides.js").read_text().replace("id+'.webp'","id+'.webp?v=20261203-restore3'")
(root/"photo-overrides.js").write_text(js)
html=(root/"index.html").read_text()
html=re.sub(r"20261202-25","20261203-26",html)
html=re.sub(r'photo-overrides.js\?v=[^"]+','photo-overrides.js?v=20261203-restore1',html)
(root/"index.html").write_text(html)
print("MASK_REPAIR", {s:sum(p["status"]==s for p in results) for s in ["repaired","review","unchanged","non-product"]},flush=True)

replacement_sources={
"1000003467":"https://www.wineart.or.kr/mall/shop_image/goodsimg/1581407813_0.jpg",
"1000003143":"https://assets.wine.com/winecom/image/upload/iyvhbcc3skm6ec0horio.jpg",
"1000001779":"https://wine21.speedgabia.com/WINE_MST/TITLE/0161000/W0161259.jpg",
"1000000606":"https://cav.cl/storage/mesa_photos/b16291.jpg",
"1000000531":"https://assets.wine.com/winecom/image/upload/wxmlcxu6f41goruuccb9.jpg"
}
replacement_report=[]
for id,url in replacement_sources.items():
 try:
  r=http().get(url,timeout=35);r.raise_for_status()
  im=Image.open(io.BytesIO(r.content)).convert("RGBA");im.thumbnail((1400,1900))
  im.save(root/"assets/photo-review"/("replacement-source-"+id+".png"))
  alpha=border_mask(im)
  alpha=Image.fromarray(np.minimum(np.array(alpha),np.array(im.getchannel("A"))))
  alpha=Image.fromarray(cv2.erode(np.array(alpha),np.ones((3,3),np.uint8)))
  if (np.array(alpha)>100).mean()>.90:raise ValueError("New source needs individual mask")
  # Keep all foreground, with the white canvas removed only from its edges.
  im.putalpha(alpha);bounds=alpha.getbbox();im=im.crop(bounds);im.thumbnail((700,950))
  im.save(root/"assets/cutouts"/(id+".webp"),"WEBP",quality=95,method=4)
  replacement_report.append({"id":id,"source":url,"status":"replaced"})
 except Exception as e:replacement_report.append({"id":id,"source":url,"status":"review","error":str(e)})
sheet=Image.new("RGB",(1500,400),"white");draw=ImageDraw.Draw(sheet)
for i,item in enumerate(replacement_report):
 im=Image.open(root/"assets/cutouts"/(item["id"]+".webp")).convert("RGBA");im.thumbnail((135,360))
 for offset,color in [(0,"#f2eee8"),(150,"#3e2f33")]:
  x=i*300+offset;draw.rectangle((x,0,x+149,369),fill=color);sheet.paste(im,(x+(150-im.width)//2,(365-im.height)//2),im)
 draw.text((i*300+5,375),item["id"],fill="black");draw.text((i*300+5,388),item["status"],fill="black")
sheet.save(root/"assets/photo-review/replacement-final.jpg",quality=95)
(root/"photo-replacement-report.json").write_text(json.dumps(replacement_report,ensure_ascii=False,indent=2))
print("REPLACEMENTS",replacement_report,flush=True)
