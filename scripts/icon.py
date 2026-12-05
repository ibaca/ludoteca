"""Regenerate the checked-in application icons; requires Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

out=Path(__file__).resolve().parents[1]/"icons"
out.mkdir(exist_ok=True)
for name,size,maskable in [('icon-192',192,False),('icon-512',512,False),('maskable-512',512,True),('apple-touch-icon',180,False)]:
    im=Image.new("RGB",(512,512),"#23694f")
    dr=ImageDraw.Draw(im)
    dr.ellipse((91,91,421,421),fill="#2c795b")
    dr.polygon([(256,233),(173,204),(131,208),(131,338),(184,334),(256,360),(328,334),(381,338),(381,208),(339,204)],fill="#fff2ce")
    dr.line([(256,240),(256,351)],fill="#b98046",width=8)
    for y in (237,262,287,312):
        dr.line([(151,y),(180,y-1),(227,y+13)],fill="#b98046",width=5)
        dr.line([(285,y+13),(332,y-1),(361,y)],fill="#b98046",width=5)
    dr.line([(254,217),(254,168),(273,152)],fill="#bde173",width=8)
    dr.ellipse((254,134,296,158),fill="#bde173")
    dr.ellipse((219,148,254,168),fill="#91cd70")
    if not maskable:
        for x,y in [(96,152),(405,160),(108,388),(405,378)]:
            dr.ellipse((x-5,y-5,x+5,y+5),fill="#a3d594")
    im.resize((size,size),Image.Resampling.LANCZOS).save(out/(name+".png"),optimize=True)
