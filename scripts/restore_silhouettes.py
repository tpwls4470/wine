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
 n,lab,stats,cent=cv2.connectedComponentsWithStats((mask>80).astype("uint8"),8)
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
  if id not in refined and holes.mean()<.012:return {"id":id,"status":"unchanged"}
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
  ispack=bool(re.search(r"세트|set|본입|[12]입|[12]본|팩|[Ww]\d",p["name"],re.I)) or id in pack_ids
  rgb=np.array(original.convert("RGB"))
  corners=np.array([rgb[0,0],rgb[0,-1],rgb[-1,0],rgb[-1,-1]])
  if ispack and np.median(corners.min(axis=1))>235:
   alpha=border_mask(original);method="preserved-packaging"
  else:
   alpha=clean(np.array(mask),ispack);method="restored-silhouette"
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
js=(root/"photo-overrides.js").read_text().replace("id+'.webp'","id+'.webp?v=20261203-restore1'")
(root/"photo-overrides.js").write_text(js)
html=(root/"index.html").read_text()
html=re.sub(r"20261202-25","20261203-26",html)
html=re.sub(r'photo-overrides.js\?v=[^"]+','photo-overrides.js?v=20261203-restore1',html)
(root/"index.html").write_text(html)
print("MASK_REPAIR", {s:sum(p["status"]==s for p in results) for s in ["repaired","review","unchanged","non-product"]},flush=True)
