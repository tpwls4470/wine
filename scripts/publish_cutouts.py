import pathlib,json,re,datetime
root=pathlib.Path(".")
reports=[json.loads(p.read_text()) for p in root.glob("photo-report-*.json")]
items=[p for report in reports for p in report["products"]]
ready={p["id"]:p for p in items if p["status"]=="ready"}
assert len(items)==2049,"Not all products were processed"
data="const verifiedCutouts="+json.dumps(list(ready))+";\nfor(const p of catalog){const id=p.sourceId||p.id;if(verifiedCutouts.includes(id)&&p.img.startsWith('imported/'))p.img='cutouts/'+id+'.webp'}\n"
(root/"photo-overrides.js").write_text(data)
(root/"photo-processing-report.json").write_text(json.dumps({"processed":len(items),"ready":len(ready),"review":[p for p in items if p["status"]!="ready"],"sources":items},ensure_ascii=False,indent=2))
stamp=datetime.datetime.now().strftime("%Y%m%d%H%M%S")
html=(root/"index.html").read_text()
html=re.sub(r'photo-overrides.js\?v=[^"]+', 'photo-overrides.js?v='+stamp,html)
(root/"index.html").write_text(html)
print("FINAL",len(items),"READY",len(ready),"REVIEW",len(items)-len(ready))
