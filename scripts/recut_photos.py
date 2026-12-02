import os,io,json,pathlib,sys,threading,concurrent.futures,inspect,time,math
os.environ["OMP_NUM_THREADS"]="1"
import requests,numpy as np
from PIL import Image,ImageDraw,ImageFont
from rembg import remove,new_session
ROOT=pathlib.Path(__file__).resolve().parents[1]
part=int(sys.argv[1]);parts=int(sys.argv[2])
out=ROOT/"photo-batch"/"assets"/"cutouts";out.mkdir(parents=True,exist_ok=True)
reviews=ROOT/"photo-batch"/"assets"/"photo-review";reviews.mkdir(parents=True,exist_ok=True)
raw=(ROOT/"catalog-import.js").read_text().split("=",1)[1].strip().rstrip(";")
data=json.loads(raw)
priority={"1000003447","1000003438","1000003335","1000003402","1000003325"}
prior_audit=set(x["id"] for x in json.loads((ROOT/"image-audit.json").read_text()).get("reviewRequired",[]))
items=[p for i,p in enumerate(data) if i%parts==part]
session=new_session("u2net")
local=threading.local()
def http():
 if not hasattr(local,"http"):local.http=requests.Session()
 return local.http
overrides={"1000003402":"https://www.antinori.it/wp-content/uploads/2014/01/Tignanello_Ver2.jpg"}
# Original RGB pixels are retained: only the alpha mask and outer crop change.
def process(p):
 result={"id":p["id"],"name":p["name"],"source":p.get("imageSource") or p.get("sourceImage")}
 original=None
 try:
  url=overrides.get(p["id"],result["source"])
  r=http().get(url,timeout=25)
  if r.status_code!=200 and url!=result["source"]:r=http().get(result["source"],timeout=25)
  r.raise_for_status();result["source"]=r.url
  original=Image.open(io.BytesIO(r.content)).convert("RGBA")
  original.thumbnail((1400,1900))
  args={"session":session,"post_process_mask":True}
  if "decontaminate" in inspect.signature(remove).parameters:args["decontaminate"]=True
  im=remove(original,**args).convert("RGBA")
  a=np.asarray(im.getchannel("A"))
  bounds=im.getchannel("A").point(lambda v:255 if v>18 else 0).getbbox()
  if not bounds:raise ValueError("No product foreground detected")
  ratio=float((a>200).mean())
  result.update({"foregroundRatio":round(ratio,4),"inputSize":list(original.size),"bounds":list(bounds)})
  if ratio<.008 or ratio>.95:raise ValueError("Foreground mask requires individual review")
  # Remove fully transparent noise outside the principal product; preserve bottle labels and separate boxes.
  im=im.crop(bounds);im.thumbnail((700,950))
  im.save(out/(p["id"]+".webp"),"WEBP",quality=95,method=4)
  result["status"]="ready"
  if p["id"] in priority or p["id"] in prior_audit:review(result,original,im)
 except Exception as e:
  result.update({"status":"review","error":str(e)})
  if original:review(result,original,None)
 return result
lock=threading.Lock()
tiles=[]
def review(result,original,cut):
 tile=Image.new("RGB",(360,220),"#f2eee8");draw=ImageDraw.Draw(tile)
 for x,bg,image in [(0,"#eee8df",original),(120,"#f2eee8",cut),(240,"#3e2f33",cut)]:
  draw.rectangle((x,0,x+119,189),fill=bg)
  if image:
   thumb=image.copy();thumb.thumbnail((110,178))
   tile.paste(thumb,(x+(120-thumb.width)//2,(188-thumb.height)//2),thumb)
 draw.text((5,193),result["id"],fill="#292125")
 draw.text((5,206),result["status"],fill="#8b2b43")
 with lock:tiles.append(tile)
start=time.monotonic()
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 results=[]
 for result in pool.map(process,items):
  results.append(result)
  if len(results)%25==0:print("PROCESSED",part,len(results),"OF",len(items),flush=True)
for n in range(0,len(tiles),20):
 selected=tiles[n:n+20];sheet=Image.new("RGB",(1440,220*math.ceil(len(selected)/4)),"white")
 for i,tile in enumerate(selected):sheet.paste(tile,((i%4)*360,(i//4)*220))
 sheet.save(reviews/("part-"+str(part)+"-"+str(n//20)+".jpg"),quality=90)
report=ROOT/"photo-batch"/("photo-report-"+str(part)+".json")
report.write_text(json.dumps({"part":part,"seconds":time.monotonic()-start,"products":results},ensure_ascii=False,indent=2))
print("PART_SUMMARY",part,"ready",sum(p["status"]=="ready" for p in results),"review",sum(p["status"]!="ready" for p in results),flush=True)
