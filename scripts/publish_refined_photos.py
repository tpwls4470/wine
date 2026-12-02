import pathlib,json,re,datetime,math
from PIL import Image,ImageDraw
root=pathlib.Path(".")
report=json.loads((root/"photo-processing-report.json").read_text())
results=[p for file in root.glob("refined-report-*.json") for p in json.loads(file.read_text())]
by_id={p["id"]:p for p in report["sources"]}
for p in results:by_id[p["id"]]=p
report["sources"]=list(by_id.values())
report["review"]=[p for p in by_id.values() if p["status"]!="ready"]
report["ready"]=sum(p["status"]=="ready" for p in by_id.values())
report["refinedPhotos"]=len(results)
(root/"photo-processing-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
ids=[p["id"] for p in by_id.values() if p["status"]=="ready"]
(root/"photo-overrides.js").write_text("const verifiedCutouts="+json.dumps(ids)+";\nfor(const p of catalog){const id=p.sourceId||p.id;if(verifiedCutouts.includes(id)&&p.img.startsWith('imported/'))p.img='cutouts/'+id+'.webp'}\n")
html=(root/"index.html").read_text()
html=re.sub(r'photo-overrides.js\?v=[^"]+', 'photo-overrides.js?v='+datetime.datetime.now().strftime("%Y%m%d%H%M%S"),html)
(root/"index.html").write_text(html)
for start in range(0,len(ids),100):
 selected=ids[start:start+100];sheet=Image.new("RGB",(1600,210*math.ceil(len(selected)/10)),"white");draw=ImageDraw.Draw(sheet)
 for i,id in enumerate(selected):
  x=(i%10)*160;y=(i//10)*210
  draw.rectangle((x,y,x+79,y+189),fill="#f2eee8");draw.rectangle((x+80,y,x+159,y+189),fill="#3e2f33")
  im=Image.open(root/"assets/cutouts"/(id+".webp")).convert("RGBA");im.thumbnail((68,175))
  for offset in [0,80]:sheet.paste(im,(x+offset+(80-im.width)//2,y+(188-im.height)//2),im)
  draw.text((x+3,y+193),id[-6:],fill="#33272c")
 sheet.save(root/"assets/photo-review"/("overview-"+str(start//100).zfill(2)+".jpg"),quality=90)
print("FINAL_REFINED",len(results),"READY",report["ready"],"REVIEW",len(report["review"]))
