# 間取り略図（寸法はトヨタホーム図面 1/50 の記載値をもとに簡略化）
F1_OUT=[(500,0),(8320,0),(8320,7320),(3750,7320),(3750,6070),(0,6070),(0,2500),(500,2500)]
F1=[ # (polygon or rect, label lines, fill)
 ((500,0,1750,1500),['玄関'],'#f3f3f3'),
 ((500,1500,1750,2500),['ホール'],'#fff'),
 ((1750,0,4500,2300),['和室','4.0畳'],'#f6f1df'),
 ((4500,0,5500,2500),['階段'],'#eee'),
 ((5500,0,6500,1800),['トイレ'],'#fff'),
 ((6500,0,8320,2000),['浴室'],'#fff'),
 ((6500,2000,8320,3760),['洗面所'],'#fff'),
 ((5500,1800,6500,3760),['廊下'],'#fff'),
 ([(0,2500),(500,2500),(1750,2500),(1750,2300),(4500,2300),(4500,2500),(5500,2500),(5500,3760),(8320,3760),(8320,7320),(3750,7320),(3750,6070),(0,6070)],['LDK','洋室 20.9畳'],'#fff'),
]
F1_EXTRA=[((5600,4000,6300,6200),['キッチン'],'#f7f7f7')]
F2_OUT=[(0,0),(7820,0),(7820,7320),(3250,7320),(3250,3570),(0,3570)]
F2=[
 ((0,0,3250,3570),['主寝室','洋室 6.9畳'],'#fff'),
 ((3250,0,4000,2400),['収納'],'#eee'),
 ((4000,0,5000,2400),['階段'],'#eee'),
 ([(5000,0),(6000,0),(6000,3500),(5500,3500),(5500,4250),(3250,4250),(3250,2400),(5000,2400)],['ホール'],'#fff'),
 ((6000,0,7820,2000),['納戸','洋室','約2.2畳'],'#fff'),
 ((6600,2000,7820,3500),['トイレ'],'#fff'),
 ((6000,2000,6600,3500),['手洗'],'#fff'),
 ((5500,3500,7820,4250),['収納'],'#eee'),
 ((3250,4250,5500,7320),['洋室','4.6畳'],'#fff'),
 ((5500,4250,7820,7320),['洋室','4.6畳'],'#fff'),
]
BAL=(0,3570,3250,7320)
def poly(p,dx): return ' '.join(f'{x+dx},{y}' for x,y in p)
def shape(s,fill,dx,sw=40):
    if isinstance(s,tuple):
        x1,y1,x2,y2=s; return f'<rect x="{x1+dx}" y="{y1}" width="{x2-x1}" height="{y2-y1}" fill="{fill}" stroke="#000" stroke-width="{sw}"/>',((x1+x2)/2+dx,(y1+y2)/2),min(x2-x1,y2-y1)
    xs=[x for x,_ in s]; return f'<polygon points="{poly(s,dx)}" fill="{fill}" stroke="#000" stroke-width="{sw}"/>',None,None
def label(cx,cy,lines,size):
    out='';n=len(lines)
    for i,l in enumerate(lines):
        y=cy+(i-(n-1)/2)*size*1.25+size*0.35
        w='bold' if i==0 else 'normal'
        out+=f'<text x="{cx}" y="{y}" font-size="{size}" text-anchor="middle" font-weight="{w}">{l}</text>'
    return out
def floor(rooms,outline,dx,title,extra=[],centers={}):
    s=f'<g>'
    for r,l,f in rooms:
        el,c,mn=shape(r,f,dx); s+=el
    for r,l,f in extra:
        el,c,mn=shape(r,f,dx,sw=20); s+=el
    s+=f'<polygon points="{poly(outline,dx)}" fill="none" stroke="#000" stroke-width="110"/>'
    for r,l,f in rooms+extra:
        el,c,mn=shape(r,f,dx)
        if c is None: c=centers[l[0]]; c=(c[0]+dx,c[1]); mn=3000
        size=330 if mn>=1700 else 260
        s+=label(c[0],c[1],l,size)
    return s+'</g>'
W=8320
svg1=floor(F1,F1_OUT,0,'1階',F1_EXTRA,{'LDK':(2500,4300)})
bal=f'<rect x="{BAL[0]+500}" y="{BAL[1]}" width="{BAL[2]-BAL[0]}" height="{BAL[3]-BAL[1]}" fill="url(#hatch)" stroke="#000" stroke-width="30" stroke-dasharray="120,80"/>'+label(500+1625,5450,['ルーフ','バルコニー'],300)
svg2=bal+floor(F2,F2_OUT,500,'2階',[],{'ホール':(4400,3300)})
def block(inner,title,area):
    return f'''<svg viewBox="-600 -1300 {W+1200} 9100" width="100%" height="100%" font-family="IPAGothic">
<defs><pattern id="hatch" width="200" height="200" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="200" stroke="#bbb" stroke-width="30"/></pattern></defs>
<text x="-500" y="-400" font-size="420" font-weight="bold">{title}</text><text x="1200" y="-400" font-size="300">{area}</text>
{inner}
<g transform="translate({W+200},-600)"><path d="M0,-300 L130,150 L0,70 L-130,150Z" fill="#000"/><text y="-380" font-size="260" text-anchor="middle">北</text></g>
</svg>'''
html=f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
@page{{size:A4;margin:0}}*{{box-sizing:border-box}}
body{{margin:0;font-family:"IPAGothic",sans-serif}}
.page{{width:210mm;height:297mm;padding:22mm 17mm 14mm 22mm}}
h1{{font-size:15pt;margin:0 0 3mm;font-weight:bold}}
.note{{font-size:10pt;line-height:1.5;margin:0 0 2mm 0;padding-left:7mm;text-indent:-7mm}}
.box{{border:0.35mm solid #000;height:233mm;padding:3mm 4mm;display:flex;flex-direction:column}}
.fl{{flex:1;min-height:0}}
.foot{{font-size:8pt;color:#444;text-align:right}}
</style></head><body><div class="page">
<h1>【自宅の間取図】</h1>
<div class="note">※　第 24 号様式「家庭の状況票（里親登録申請用）」に添付してください。<br>各部屋の種別（和・洋）、畳数も記入してください。　例：和室6畳、洋室8畳</div>
<div class="box">
<div class="fl">{block(svg1,'1階','')}</div>
<div class="fl">{block(svg2,'2階','')}</div>
<div class="foot">※略図（設計図面をもとに作成、縮尺約1/100）</div>
</div></div></body></html>'''
open('madori.html','w').write(html)
