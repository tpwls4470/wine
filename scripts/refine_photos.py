import pathlib,json,sys,concurrent.futures,math
root=pathlib.Path(__file__).resolve().parents[1]
part=int(sys.argv[1]);parts=8
wanted=set(x["id"] for x in json.loads((root/"image-audit.json").read_text())["reviewRequired"])|{"1000003447","1000003438","1000003335","1000003402","1000003325"}
source=(root/"scripts/recut_photos.py").read_text().split("start=time.monotonic()")[0]
source=source.replace('new_session("u2net")','new_session("birefnet-general-lite")')
sys.argv=["recut",str(part),str(parts)]
env={"__file__":str(root/"scripts/recut_photos.py")}
exec(compile(source,"refine-cutouts","exec"),env)
env["overrides"].update({
"1000003447":"https://banfiusa.com/wp-content/uploads/2022/06/Rosa-Regale_Red_750ml-scaled.png",
"1000003438":"https://www.dangelowine.com/wp-content/uploads/2017/02/aglianico-del-vulture-dangelo-800x1200-2.webp",
"1000003335":"https://resources.vino.com/data/offertaFileFile/offertaFileFile-209704.jpg"
})
all_items=[p for p in env["data"] if p["id"] in wanted]
items=[p for i,p in enumerate(all_items) if i%parts==part]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 results=[]
 for result in pool.map(env["process"],items):
  results.append(result)
  if len(results)%5==0:print("REFINED",part,len(results),"OF",len(items),flush=True)
from PIL import Image
tiles=env["tiles"]
for n in range(0,len(tiles),20):
 selected=tiles[n:n+20];sheet=Image.new("RGB",(1440,220*math.ceil(len(selected)/4)),"white")
 for i,tile in enumerate(selected):sheet.paste(tile,((i%4)*360,(i//4)*220))
 sheet.save(root/"photo-batch/assets/photo-review"/("refined-"+str(part)+"-"+str(n//20)+".jpg"),quality=92)
(root/"photo-batch"/("refined-report-"+str(part)+".json")).write_text(json.dumps(results,ensure_ascii=False,indent=2))
print("REFINE_RESULT",part,"ready",sum(p["status"]=="ready" for p in results),"review",sum(p["status"]!="ready" for p in results),flush=True)
