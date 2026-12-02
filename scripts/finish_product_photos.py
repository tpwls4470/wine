import pathlib,json,sys
import onnxruntime as ort
original_options=ort.SessionOptions
def low_memory_options():
 options=original_options()
 options.graph_optimization_level=ort.GraphOptimizationLevel.ORT_DISABLE_ALL
 options.enable_cpu_mem_arena=False
 options.enable_mem_pattern=False
 return options
ort.SessionOptions=low_memory_options

root=pathlib.Path(__file__).resolve().parents[1]
source=(root/"scripts/recut_photos.py").read_text().split("start=time.monotonic()")[0].replace('new_session("u2net")','new_session("birefnet-general-lite")')
sys.argv=["recut","0","1"];env={"__file__":str(root/"scripts/recut_photos.py")};exec(compile(source,"missing-packshot","exec"),env)
env["overrides"]["1000004380"]="https://cdn.vineshop24.de/media/6e/2d/61/1762428745/1804816-juan-gil-blue-label-dop_10203.jpg?ts=1762428745"
product=next(p for p in env["data"] if p["id"]=="1000004380")
result=env["process"](product)
assert result["status"]=="ready",str(result)
import shutil,datetime,re,math
shutil.copy2(root/"photo-batch/assets/cutouts/1000004380.webp",root/"assets/cutouts/1000004380.webp")
report=json.loads((root/"photo-processing-report.json").read_text())
by_id={p["id"]:p for p in report["sources"]};by_id[result["id"]]=result
if by_id["1000003402"]["status"]!="ready" and (root/"assets/cutouts/1000003402.webp").exists():
 for file in root.glob("photo-report-*.json"):
  old=next((p for p in json.loads(file.read_text())["products"] if p["id"]=="1000003402" and p["status"]=="ready"),None)
  if old:by_id["1000003402"]=old;break
report["sources"]=list(by_id.values());report["review"]=[p for p in by_id.values() if p["status"]!="ready"];report["ready"]=sum(p["status"]=="ready" for p in by_id.values())
(root/"photo-processing-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
ids=[p["id"] for p in by_id.values() if p["status"]=="ready"]
(root/"photo-overrides.js").write_text("const verifiedCutouts="+json.dumps(ids)+";\nfor(const p of catalog){const id=p.sourceId||p.id;if(verifiedCutouts.includes(id)&&p.img.startsWith('imported/'))p.img='cutouts/'+id+'.webp'}\n")
html=(root/"index.html").read_text();html=re.sub(r'photo-overrides.js\?v=[^"]+', 'photo-overrides.js?v='+datetime.datetime.now().strftime("%Y%m%d%H%M%S"),html);(root/"index.html").write_text(html)
from PIL import Image,ImageDraw
for start in range(0,len(ids),100):
 selected=ids[start:start+100];sheet=Image.new("RGB",(1600,210*math.ceil(len(selected)/10)),"white");draw=ImageDraw.Draw(sheet)
 for i,id in enumerate(selected):
  x=(i%10)*160;y=(i//10)*210;draw.rectangle((x,y,x+79,y+189),fill="#f2eee8");draw.rectangle((x+80,y,x+159,y+189),fill="#3e2f33")
  im=Image.open(root/"assets/cutouts"/(id+".webp")).convert("RGBA");im.thumbnail((68,175))
  for offset in [0,80]:sheet.paste(im,(x+offset+(80-im.width)//2,y+(188-im.height)//2),im)
  draw.text((x+3,y+193),id[-6:],fill="#33272c")
 sheet.save(root/"assets/photo-review"/("overview-"+str(start//100).zfill(2)+".jpg"),quality=90)
print("FINAL_READY",report["ready"],"REVIEW",len(report["review"]),flush=True)
