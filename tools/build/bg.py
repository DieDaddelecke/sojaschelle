import random,math
from PIL import Image,ImageDraw,ImageChops
D='/tmp/claude-0/s/057038259314/scratchpad/dl/love2d-lpc-tiles/'
OUT='/home/user/sojaschelle/assets/'
E=Image.open(D+'Exterior Tiles.png').convert('RGBA')
TT=Image.open(D+'Terrain and Outside.png').convert('RGBA')
CO=Image.open(D+'conifers.png').convert('RGBA')
def c(im,b):return im.crop(b)
def tile(tex,w,h):
    o=Image.new('RGBA',(w,h))
    for y in range(0,h,tex.height):
        for x in range(0,w,tex.width):o.paste(tex,(x,y))
    return o
def tint(im,col,k=1.0):
    r,g,b,a=im.split();gray=Image.merge('RGB',(r,g,b)).convert('L')
    base=Image.new('RGB',im.size,col)
    m=ImageChops.multiply(Image.merge('RGB',(gray,gray,gray)),base)
    m=Image.blend(m,base,0.35)
    o=m.convert('RGBA');o.putalpha(a);return o
def shade(im,f):
    r,g,b,a=im.split();rgb=Image.merge('RGB',(r,g,b)).point(lambda v:int(v*f));o=rgb.convert('RGBA');o.putalpha(a);return o
def fill_glass(im,col):
    bg=Image.new('RGBA',im.size,col+(255,));bg.alpha_composite(im);return bg
H=160;WD=1280
rnd=random.Random(7)
# ---------- Level 1: Altstadt
STONE=c(E,(32,96,64,128))
ROOF=c(E,(104,392,136,424))
WIN=c(E,(256,296,288,342));WIN=fill_glass(WIN,(70,96,140))
DOOR=c(E,(112,288,144,352));DOOR2=c(E,(176,288,208,352))
FLOW=c(E,(480,514,512,544))
def l1():
    o=Image.new('RGBA',(WD,H),(0,0,0,0));d=ImageDraw.Draw(o)
    x=0;cols=[(236,214,170),(242,196,160),(214,226,196),(244,226,210),(226,186,186),(196,214,232),(240,230,170)]
    i=0
    while x<WD:
        w=rnd.choice([96,112,128]);h=rnd.choice([104,120,136]);top=H-h
        col=cols[i%len(cols)];i+=1
        wall=tint(tile(STONE,w,h),col)
        o.alpha_composite(wall,(x,top))
        # Fachwerk-Balken
        if i%2==0:
            bc=(92,58,36,255)
            for yy in (top,top+h//2-2):d.rectangle([x,yy,x+w-1,yy+3],fill=bc)
            for xx in range(x,x+w,32):d.rectangle([xx,top,xx+3,H],fill=bc)
            d.rectangle([x+w-4,top,x+w-1,H],fill=bc)
        # Dach
        rh=w//2-8
        rt=tint(tile(ROOF,w+16,rh),(200,90,70) if i%3 else (110,110,130))
        mask=Image.new('L',rt.size,0);ImageDraw.Draw(mask).polygon([(0,rh),(w+15,rh),((w+16)//2,0)],fill=255)
        o.paste(rt,(x-8,top-rh),mask)
        d.line([(x-8,top),(x+w//2,top-rh),(x+w+8,top)],fill=(60,30,24,255),width=2)
        # Fenster
        for fl in range(2 if h>=120 else 1):
            wy=top+10+fl*(h//2)
            if fl==1 and False:pass
            for k in range(w//40):
                wx=x+10+k*((w-20)//max(1,w//40))+4
                if fl==(1 if h>=120 else 0) and k==(w//40)//2:
                    o.alpha_composite(DOOR if i%2 else DOOR2,(wx,H-64));continue
                o.alpha_composite(WIN,(wx,wy))
                if fl==0 and (k+i)%2==0:o.alpha_composite(FLOW,(wx,wy+30))
        # Markise
        if i%3==1:
            ay=H-48
            for k in range(0,w-8,8):d.rectangle([x+4+k,ay,x+11+k,ay+8],fill=(200,50,40,255) if (k//8)%2 else (245,240,230,255))
            for k in range(0,w-8,8):d.polygon([(x+4+k,ay+8),(x+11+k,ay+8),(x+7+k,ay+11)],fill=(200,50,40,255) if (k//8)%2 else (245,240,230,255))
        x+=w
    return o
# ---------- Level 2: Land
GRASS=c(TT,(0,352,32,384));WHEAT=c(TT,(512,290,544,322));HEDGE=c(TT,(288,264,384,352))
def trees():
    a=CO.split()[3];res=[]
    band=CO.crop((0,0,1024,200));al=band.split()[3]
    xs=[x for x in range(band.width) if any(al.getpixel((x,y))>0 for y in range(0,200,2))]
    seg=[];s=None;p=None
    for x in xs:
        if s is None:s=x
        elif x!=p+1:seg.append((s,p));s=x
        p=x
    seg.append((s,p))
    for s0,s1 in seg:
        if s1-s0<20:continue
        cr=band.crop((s0,0,s1+1,200));ca=cr.split()[3]
        ys=[y for y in range(200) if any(ca.getpixel((x,y))>0 for x in range(cr.width))]
        if not ys:continue
        y0=ys[0];y1=y0
        for y in ys[1:]:
            if y!=y1+1:break
            y1=y
        cr=cr.crop((0,y0,cr.width,y1+1));bb=cr.getbbox()
        if bb and bb[3]-bb[1]>60 and (bb[3]-bb[1])>1.3*(bb[2]-bb[0]):res.append(cr.crop(bb))
    return res
TREES=trees()
def l2():
    o=Image.new('RGBA',(WD,H),(0,0,0,0));d=ImageDraw.Draw(o)
    # Weizenfeld-Hügel
    o.alpha_composite(tile(WHEAT,WD,40),(0,H-40))
    for x in range(0,WD,1):
        hgt=int(14+6*math.sin(x/90)+4*math.sin(x/37))
        d.line([(x,H-40-hgt),(x,H-40)],fill=(86,150,64,255))
    g=tile(GRASS,WD,64);m=Image.new('L',(WD,64),0);md=ImageDraw.Draw(m)
    for x in range(WD):
        hgt=int(14+6*math.sin(x/90)+4*math.sin(x/37));md.line([(x,64-hgt),(x,63)],fill=255)
    o.paste(g,(0,H-40-64),m)
    x=10
    while x<WD-60:
        t=rnd.choice(TREES)
        if t.height>150:t=t.resize((t.width*2//3,t.height*2//3),Image.NEAREST)
        o.alpha_composite(t,(x,H-40-t.height+rnd.randint(-2,8)));x+=t.width+rnd.randint(20,140)
    return o
# ---------- Level 3: Berlin
BAY=c(E,(256,768,384,1024));DOORB=c(E,(160,896,224,1024));PIL=c(E,(224,768,256,1024))
def lit(im):
    bg=Image.new('RGBA',im.size,(0,0,0,0))
    px=im.load();out=im.copy();po=out.load()
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y]
            if p[3]==0 or (p[0]<90 and p[1]<80 and p[2]<110 and p[2]>=p[1]):po[x,y]=(248,206,104,255) if (x+y)%7 else (255,236,160,255)
    return out
def l3():
    o=Image.new('RGBA',(WD,H),(0,0,0,0))
    x=0;k=0
    while x<WD:
        if k%5==2:seg=DOORB
        elif k%3==1:seg=BAY
        else:seg=lit(BAY)
        cr=seg.crop((0,max(0,seg.height-H),seg.width,seg.height))
        o.alpha_composite(shade(cr,0.62),(x,H-cr.height));x+=cr.width;k+=1
    return o
# ---------- Bodentexturen (Atlas 32px Zellen)
def ground():
    COB=c(TT,(256,416,288,448));HER=c(TT,(96,608,160,672));BRICK=c(TT,(384,480,416,512));PLANK=c(TT,(256,704,288,736)).rotate(90)
    DIRT=c(TT,(256,736,288,768))
    at=Image.new('RGBA',(32*8,32*3))
    # Zeile = Level; Spalten: fill, top-edge, plank, block
    rows=[(COB,(170,166,176)),(c(TT,(128,736,160,768)),None),(shade(HER.crop((0,0,32,32)),0.8),None)]
    for r,(tex,_) in enumerate(rows):
        at.paste(shade(tex,0.85),(0,r*32))
        at.paste(tex,(32,r*32))
        at.paste(PLANK,(64,r*32))
        at.paste(BRICK,(96,r*32))
    at.paste(GRASS,(32,32))
    return at
l1().save(OUT+'bg1.png');l2().save(OUT+'bg2.png');l3().save(OUT+'bg3.png');ground().save(OUT+'ground.png')
print('trees',len(TREES))
