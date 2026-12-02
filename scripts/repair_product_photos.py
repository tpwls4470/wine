import pathlib,json,sys,os,concurrent.futures,math
root=pathlib.Path(__file__).resolve().parents[1]
report=json.loads((root/"photo-processing-report.json").read_text())
wanted={p["id"] for p in report["review"]}|{"1000003447","1000003438","1000003335","1000003402","1000003325"}
source=(root/"scripts/recut_photos.py").read_text().split("start=time.monotonic()")[0]
source=source.replace('im=remove(original,**args).convert("RGBA")','im=(original if float((np.asarray(original.getchannel("A"))<10).mean())>.03 else remove(original,**args)).convert("RGBA")')
sys.argv=["recut","0","1"]
env={"__file__":str(root/"scripts/recut_photos.py")}
exec(compile(source,"individual-repair","exec"),env)
env["session"]=env["new_session"]("isnet-general-use")
env["overrides"].update({
"1000003447":"https://banfiusa.com/wp-content/uploads/2022/06/Rosa-Regale_Red_750ml-scaled.png",
"1000003438":"https://www.dangelowine.com/wp-content/uploads/2017/02/aglianico-del-vulture-dangelo-800x1200-2.webp",
"1000003335":"https://resources.vino.com/data/offertaFileFile/offertaFileFile-209704.jpg"
})
items=[p for p in env["data"] if p["id"] in wanted]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(env["process"],items))
import shutil
for path in (root/"photo-batch/assets/cutouts").glob("*.webp"):
 shutil.copy2(path,root/"assets/cutouts"/path.name)
tiles=env["tiles"]
from PIL import Image
for n in range(0,len(tiles),20):
 selected=tiles[n:n+20];sheet=Image.new("RGB",(1440,220*math.ceil(len(selected)/4)),"white")
 for i,tile in enumerate(selected):sheet.paste(tile,((i%4)*360,(i//4)*220))
 sheet.save(root/"assets/photo-review"/("individual-"+str(n//20)+".jpg"),quality=92)
by_id={p["id"]:p for p in report["sources"]}
for p in results:by_id[p["id"]]=p
report["sources"]=list(by_id.values())
report["review"]=[p for p in by_id.values() if p["status"]!="ready"]
report["ready"]=sum(p["status"]=="ready" for p in by_id.values())
report["individualRepairs"]=results
(root/"photo-processing-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
ids=[p["id"] for p in by_id.values() if p["status"]=="ready"]
(root/"photo-overrides.js").write_text("const verifiedCutouts="+json.dumps(ids)+";\nfor(const p of catalog){const id=p.sourceId||p.id;if(verifiedCutouts.includes(id)&&p.img.startsWith('imported/'))p.img='cutouts/'+id+'.webp'}\n")
print("REPAIRED",len(results),"REMAINING",len(report["review"]),flush=True)
for p in results:print(json.dumps(p,ensure_ascii=False),flush=True)

# Whole-catalog proof sheets: every accepted cutout on both site backgrounds.
all_paths=sorted((root/"assets/cutouts").glob("*.webp"))
from PIL import ImageDraw
for start in range(0,len(all_paths),100):
 selected=all_paths[start:start+100]
 sheet=Image.new("RGB",(1600,210*math.ceil(len(selected)/10)),"white")
 draw=ImageDraw.Draw(sheet)
 for i,path in enumerate(selected):
  x=(i%10)*160;y=(i//10)*210
  draw.rectangle((x,y,x+79,y+189),fill="#f2eee8")
  draw.rectangle((x+80,y,x+159,y+189),fill="#3e2f33")
  im=Image.open(path).convert("RGBA");im.thumbnail((68,175))
  for offset in [0,80]:sheet.paste(im,(x+offset+(80-im.width)//2,y+(188-im.height)//2),im)
  draw.text((x+3,y+193),path.stem[-6:],fill="#33272c")
 sheet.save(root/"assets/photo-review"/("overview-"+str(start//100).zfill(2)+".jpg"),quality=90)
