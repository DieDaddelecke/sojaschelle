import json,glob,os,subprocess,sys
from PIL import Image
LPC='/tmp/claude-0/s/057038259314/scratchpad/dl/lpc'
OUT='/home/user/sojaschelle/assets'
os.makedirs(OUT,exist_ok=True)
ANIMS=[('walk',9),('thrust',8),('slash',6),('hurt',6),('spellcast',7)]
def defn(name):
    g=glob.glob(LPC+'/sheet_definitions/**/'+name+'.json',recursive=True); assert g,name
    return json.load(open(g[0]))
PAL={}
def pal(mat,name):
    if mat not in PAL:
        PAL[mat]={}
        for f in glob.glob(LPC+f'/palette_definitions/{mat}/*_ulpc.json'):
            if 'meta' in f: continue
            PAL[mat].update(json.load(open(f)))
        meta=json.load(open(glob.glob(LPC+f'/palette_definitions/{mat}/meta_*.json')[0]))
        PAL[mat]['__base']=meta.get('base')
    return PAL[mat][name], PAL[mat][PAL[mat]['__base']]
def hx(c):c=c.lstrip('#');return tuple(int(c[i:i+2],16) for i in (0,2,4))
def recolor(im,mat,name):
    tgt,base=pal(mat,name)
    m={hx(b):hx(t) for b,t in zip(base,tgt)}
    px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y]
            if p[3]==0: continue
            k=p[:3]
            if k in m: px[x,y]=m[k]+(p[3],)
            else:
                best=min(m,key=lambda c:sum((a-b)**2 for a,b in zip(c,k)))
                if sum((a-b)**2 for a,b in zip(best,k))<300: px[x,y]=m[best]+(p[3],)
    return im
# layer spec: (defname, color, [layer index])
def layers_for(spec,body):
    res=[]
    for name,color in spec:
        d=defn(name)
        for li in (1,2,3):
            L=d.get(f'layer_{li}')
            if not L or body not in L: continue
            if L.get('custom_animation'): continue
            mat=None
            rc=d.get('recolors')
            if rc:
                mat=rc.get('material') or rc.get('color_1',{}).get('material')
            res.append(dict(z=L['zPos'],path=L[body],mat=mat,color=color,variants='variants' in d and not rc))
    return sorted(res,key=lambda l:l['z'])
def files_needed(layers):
    out=[]
    for l in layers:
        for a,_ in ANIMS:
            if l['variants'] and str(l['color']).startswith('collar:'):
                for c in l['color'].split(':')[1:]: out.append(f"spritesheets/{l['path']}{a}/{c}.png")
            elif l['variants']: out.append(f"spritesheets/{l['path']}{a}/{l['color']}.png")
            else: out.append(f"spritesheets/{l['path']}{a}.png")
    return out
def fetch(paths):
    pats=['/'+p for p in paths]
    subprocess.run(['git','sparse-checkout','add','--no-cone',*pats],cwd=LPC,capture_output=True)
    subprocess.run(['git','sparse-checkout','add',*pats],cwd=LPC,capture_output=True)
EXTRA={'habeck':[('walk',9,'tool_shovel'),('thrust',8,'tool_shovel'),('walk',9,'tool_hoe'),('thrust',8,'tool_hoe')]}
def build(key,body,spec):
    layers=layers_for(spec,body)
    fetch(files_needed(layers))
    rows=[(a,n,None) for a,n in ANIMS]+EXTRA.get(key,[])
    sheet=Image.new('RGBA',(64*9,64*len(rows)),(0,0,0,0))
    for ai,(a,n,tool) in enumerate(rows):
        ls=layers
        if tool:
            ls=layers_for(spec+[(tool,None)],body);fetch(files_needed(ls))
        for l in ls:
            col=l['color'];gf=None
            if str(col).startswith('collar:'):
                _,cc,col=col.split(':');gf=f"{LPC}/spritesheets/{l['path']}{a}/{cc}.png"
            f=f"{LPC}/spritesheets/{l['path']}{a}/{col}.png" if l['variants'] else f"{LPC}/spritesheets/{l['path']}{a}.png"
            if not os.path.exists(f):
                if a not in('hurt','spellcast','jump','idle'): print('  miss',key,f.replace(LPC,''))
                continue
            im=Image.open(f).convert('RGBA')
            row=0 if im.height<=64 else 3
            strip=im.crop((0,row*64,min(im.width,64*n),row*64+64))
            if str(l['color']).startswith('lum:'):
                tgt,_=pal(l['mat'] or 'cloth',l['color'][4:]);tg=[hx(c) for c in tgt]
                px=strip.load()
                for y in range(strip.height):
                    for x in range(strip.width):
                        p=px[x,y]
                        if p[3]:
                            lum=(p[0]*3+p[1]*6+p[2])/2550
                            px[x,y]=tg[min(len(tg)-1,int(lum*len(tg)*1.3))]+(p[3],)
            elif gf:
                gi=Image.open(gf).convert('RGBA');base=strip
                if col=='white':
                    q=base.load()
                    for yy in range(base.height):
                        for xx in range(base.width):
                            p=q[xx,yy]
                            if p[3]: q[xx,yy]=(int(p[0]*.66),int(p[1]*.68),int(p[2]*.66),p[3])
                grn=gi.crop((0,row*64,min(gi.width,64*n),row*64+64))
                bp=base.load();gp=grn.load()
                for fx in range(0,strip.width,64):
                    for x in range(fx+23,fx+42):
                        k=0
                        for y in range(strip.height):
                            if bp[x,y][3]:
                                bp[x,y]=gp[x,y];k+=1
                                if k>=3: break
                strip=base
            elif l['mat'] and l['color'] and not l['variants']:
                try: strip=recolor(strip,l['mat'],l['color'])
                except KeyError as e: print('  palette?',key,l['mat'],l['color'])
            sheet.alpha_composite(strip,(0,ai*64))
    sheet.save(f'{OUT}/{key}.png')
    print('built',key)
CH={
 'habeck':('male',[('body','light'),('heads_human_male','light'),('legs_pants','black'),('feet_shoes_basic','black'),('torso_clothes_longsleeve_formal','white'),('neck_necktie','lum:black'),('torso_jacket_collared','black'),('beards_trimmed','gray'),('hair_messy1','gray')]),
 'soeder':('male',[('body','light'),('heads_human_male_plump','light'),('legs_pants','charcoal'),('feet_shoes_basic','black'),('torso_clothes_longsleeve_formal','white'),('torso_jacket_collared','collar:forest:white'),('hair_parted','gray')]),
 'weidel':('female',[('body','light'),('heads_human_female','light'),('legs_pants','navy'),('feet_shoes_basic','black'),('torso_clothes_blouse_longsleeve','white'),('torso_clothes_longsleeve2_cardigan','navy'),('neck_necklace_beaded_small','white'),('hair_bangs_bun','platinum')]),
 'lindner':('male',[('body','light'),('heads_human_male','light'),('legs_pants','charcoal'),('feet_shoes_basic','black'),('torso_clothes_longsleeve_formal','white'),('torso_jacket_collared','charcoal'),('beards_5oclock_shadow','sandy'),('hair_swoop','sandy')]),
 'buerger':('male',[('body','light'),('heads_human_male_elderly','light'),('legs_pants','blue'),('feet_shoes_basic','brown'),('torso_clothes_longsleeve','gray'),('torso_jacket_collared','tan'),('hat_cap_leather','forest')]),
 'leugner':('male',[('body','light'),('heads_human_male_gaunt','light'),('legs_pants','gray'),('feet_shoes_basic','white'),('torso_clothes_longsleeve2','purple'),('beards_beard','dark_brown'),('hair_long','chestnut') if False else ('hair_messy','chestnut'),('hat_magic_wizard','base_gray')]),
 'afd':('male',[('body','light'),('heads_human_male_plump','light'),('legs_pants','black'),('feet_shoes_basic','black'),('torso_clothes_tshirt','white'),('torso_jacket_collared','blue'),('hair_buzzcut','blonde')]),
 'lobby':('male',[('body','light'),('heads_human_male','light'),('legs_pants','gray'),('feet_shoes_basic','black'),('torso_clothes_longsleeve_formal','white'),('neck_necktie','red'),('torso_jacket_collared','gray'),('hair_parted','black')]),
}
which=sys.argv[1:] or list(CH)
for k in which:
    try: build(k,*CH[k])
    except AssertionError as e: print('NODEF',k,e)
