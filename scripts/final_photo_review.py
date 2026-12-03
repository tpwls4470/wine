import pathlib,json,re,math
from PIL import Image,ImageDraw
root=pathlib.Path(".")
ids=["1000000420","1000000752","1000000754","1000000758","1000000764","1000000790","1000001346","1000001356","1000001574","1000001632","1000001913","1000004152","1000002561","1000003582","1000002318","1000001779"]
sheet=Image.new("RGB",(1440,880),"white");draw=ImageDraw.Draw(sheet)
for i,id in enumerate(ids):
 x=(i%4)*360;y=(i//4)*220
 im=Image.open(root/"assets/cutouts"/(id+".webp")).convert("RGBA");im.thumbnail((168,194))
 for off,color in [(0,"#f2eee8"),(180,"#3e2f33")]:
  draw.rectangle((x+off,y,x+off+179,y+203),fill=color);sheet.paste(im,(x+off+(180-im.width)//2,y+(202-im.height)//2),im)
 draw.text((x+4,y+208),id,fill="#292125")
sheet.save(root/"assets/photo-review/final-detail-check.jpg",quality=95)
js=(root/"photo-overrides.js").read_text()
js=re.sub(r"\.webp(?:\?v=[^']*)?'",".webp?v=20261203-final7'",js)
(root/"photo-overrides.js").write_text(js)
html=(root/"index.html").read_text()
html=re.sub(r'photo-overrides.js\?v=[^"]+','photo-overrides.js?v=20261203-final7',html)
(root/"index.html").write_text(html)
data=json.loads((root/"photo-processing-report.json").read_text())
for n in range(0,len(data["sources"]),100):
 selected=data["sources"][n:n+100];overview=Image.new("RGB",(1600,210*math.ceil(len(selected)/10)),"white");d=ImageDraw.Draw(overview)
 for i,p in enumerate(selected):
  x=(i%10)*160;y=(i//10)*210
  im=Image.open(root/"assets/cutouts"/(p["id"]+".webp")).convert("RGBA");im.thumbnail((68,175))
  for offset,color in [(0,"#f2eee8"),(80,"#3e2f33")]:
   d.rectangle((x+offset,y,x+offset+79,y+189),fill=color);overview.paste(im,(x+offset+(80-im.width)//2,y+(188-im.height)//2),im)
  d.text((x+3,y+193),p["id"][-6:],fill="#33272c")
 overview.save(root/"assets/photo-review"/("overview-"+str(n//100).zfill(2)+".jpg"),quality=90)
print("PHOTO_COUNT",len(data["sources"]),"ASSET_PATHS",len(list((root/"assets/cutouts").glob("*.webp"))))
