import pathlib,json,io,re
import requests,numpy as np,cv2
from PIL import Image,ImageDraw,ImageChops,ImageFilter
root=pathlib.Path(".")
def get(url):
 r=requests.get(url,timeout=35);r.raise_for_status()
 im=Image.open(io.BytesIO(r.content)).convert("RGBA");im.thumbnail((1400,1900));return im
def white_mask(im,threshold=240):
 white=Image.new("RGB",im.size,"white");white.paste(im,mask=im.getchannel("A"))
 rgb=np.array(white);near=(rgb.min(axis=2)>threshold).astype("uint8")
 n,lab,stats,c=cv2.connectedComponentsWithStats(near,8)
 edge=set(np.unique(lab[0]))|set(np.unique(lab[-1]))|set(np.unique(lab[:,0]))|set(np.unique(lab[:,-1]))
 a=(~np.isin(lab,list(edge-{0}))).astype("uint8")*255
 a=np.minimum(a,np.array(im.getchannel("A")))
 return Image.fromarray(cv2.erode(a,np.ones((3,3),np.uint8)))
def save(id,im,a):
 bbox=a.point(lambda v:255 if v>50 else 0).getbbox()
 assert bbox,id
 im.putalpha(a);im=im.crop(bbox);im.thumbnail((700,950));im.save(root/"assets/cutouts"/(id+".webp"),"WEBP",quality=95,method=4)
sources={
"1000001779":"https://drinkshouse247.co.uk/cdn/shop/products/taittinger-nocturne-sec-champagne-city-lights-limited-edition-gift-box-75cl.webp?v=1784386149",
"1000001356":"https://www.glenmoray.com/sites/default/files/styles/product_flag/public/2025-02/GLEN%20MORAY_15YO_BT_3.png?itok=VLJr2uyE",
"1000001574":"https://paneco-sg-moonshine-production.s3.ap-southeast-1.amazonaws.com/ullcyi9mu8aq2k8hdgao74vzfemd",
"1000002318":"https://images.ctfassets.net/31x7zf94v2b3/2Jj5kgaQlqOgxs7OlTFMZB/0a37a5c22ffd00f7d3e0bcfe6b5691ec/Bottle_Primary_PDPv2.png"
}
records=[]
for id,url in sources.items():
 im=get(url);a=white_mask(im,180 if id=="1000001779" else (215 if id=="1000001574" else 240))
 assert (np.array(a)>100).mean()<.96,id+" unresolved canvas"
 print("SOURCE_BOUNDS",id,im.size,a.point(lambda v:255 if v>50 else 0).getbbox(),flush=True)
 save(id,im,a);records.append({"id":id,"source":url,"status":"replaced"})
report=json.loads((root/"photo-processing-report.json").read_text())
for id in ["1000000754","1000000764"]:
 p=next(x for x in report["sources"] if x["id"]==id)
 im=get(p["source"])
 if id=="1000000754":
  white=Image.new("RGB",im.size,"white");white.paste(im,mask=im.getchannel("A"))
  bbox=Image.fromarray((np.array(white).min(axis=2)<235).astype("uint8")*255).getbbox()
  if bbox:im=im.crop(bbox)
  im=im.resize(tuple(p["inputSize"]))
  a=Image.new("L",im.size,0);old=Image.open(root/"assets/cutouts"/(id+".webp")).getchannel("A")
  b=p["bounds"];a.paste(old.resize((b[2]-b[0],b[3]-b[1])),(b[0],b[1]));m=np.array(a)>80
 else:
  white=Image.new("RGB",im.size,"white");white.paste(im,mask=im.getchannel("A"))
  bounds=Image.fromarray((np.array(white).min(axis=2)<235).astype("uint8")*255).getbbox()
  if bounds:im=im.crop(bounds)
  rgb=np.array(im.convert("RGB")).astype("int16");m=(rgb[:,:,0]-rgb[:,:,2]>25)&(rgb[:,:,0]>rgb[:,:,1])
  # Restrict analysis to the bottle side of this original bottle-and-box photograph.
  m[:,int(im.width*.62):]=False
 n,lab,stats,c=cv2.connectedComponentsWithStats(m.astype("uint8"),8)
 main=1+np.argmax(stats[1:,4]);area=stats[main,4]
 x,y,w,h,_=stats[main];keep=np.zeros_like(m)
 for j in range(1,n):
  if stats[j,4]>area*.008 and (id=="1000000754" or abs(c[j,0]-(x+w/2))<w*.38):
   keep[lab==j]=True
 rows=np.where(keep.any(axis=1))[0]
 a=np.zeros_like(m,dtype="uint8")
 for yy in rows:
  xx=np.where(keep[yy])[0];a[yy,xx[0]:xx[-1]+1]=255
 # Interpolate missing rows across small breaks in foil and glass.
 for yy in range(rows[0],rows[-1]+1):
  if not a[yy].any():
   prev=rows[rows<yy];nxt=rows[rows>yy]
   if len(prev) and len(nxt):
    lo=np.where(a[prev[-1]])[0];hi=np.where(a[nxt[0]])[0]
    t=(yy-prev[-1])/(nxt[0]-prev[-1]);l=int(lo[0]*(1-t)+hi[0]*t);r=int(lo[-1]*(1-t)+hi[-1]*t)
    a[yy,l:r+1]=255
 save(id,im,Image.fromarray(np.minimum(a,np.array(im.getchannel("A")))).filter(ImageFilter.GaussianBlur(.35)))
 records.append({"id":id,"source":p["source"],"status":"restored"})
(root/"photo-final-source-report.json").write_text(json.dumps(records,ensure_ascii=False,indent=2))
sheet=Image.new("RGB",(1800,420),"white");d=ImageDraw.Draw(sheet)
for i,p in enumerate(records):
 im=Image.open(root/"assets/cutouts"/(p["id"]+".webp")).convert("RGBA");im.thumbnail((135,375))
 for off,col in [(0,"#f2eee8"),(150,"#3e2f33")]:
  x=i*300+off;d.rectangle((x,0,x+149,389),fill=col);sheet.paste(im,(x+(150-im.width)//2,(385-im.height)//2),im)
 d.text((i*300+4,397),p["id"],fill="black")
sheet.save(root/"assets/photo-review/final-source-check.jpg",quality=95)
print("FINAL_SOURCES",records,flush=True)
