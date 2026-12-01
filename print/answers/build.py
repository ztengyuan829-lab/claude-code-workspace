import sys,html
tpl=open('../form.html').read()
def build(txt,name,out):
    ans=[a.strip() for a in open(txt).read().split('===')]
    s=tpl.replace('.q:last-child','.q{display:flex;flex-direction:column}.q{min-height:0}.a{min-height:0;flex:1;overflow:hidden;text-indent:1em;font-size:10.5pt;line-height:1.55;margin-top:1mm;padding:0 1mm}.a p{margin:0}.circ{border:0.3mm solid #000;border-radius:2.5mm;padding:0 0.8mm}\n.q:last-child')
    s=s.replace('.q{border-bottom','.qq{text-indent:1em}.q{border-bottom').replace('text-indent:1em}\n.q:last','}\n.q:last')
    s=s.replace('<div class="h2"></div>',f'<div class="h2" style="font-size:13pt;letter-spacing:0.3em">{name}</div>')
    s=s.replace('<span>親族里親・専門養育家庭</span>','<span>親族里親・<span class="circ">専門養育家庭</span></span>')
    parts=s.split('<div class="q" ')
    for i in range(1,6):
        head,rest=parts[i].split('>',1)
        q,tail=rest.split('</div>',1)
        body=''.join(f'<p>{html.escape(p)}</p>' for p in ans[i-1].split('\n'))
        parts[i]=f'{head}><div class="qq">{q}</div><div class="a">{body}</div></div>{tail}'
    s='<div class="q" '.join(parts)
    s=s.replace('</body>','''<script>for(const a of document.querySelectorAll('.a')){let f=10.5;while(a.scrollHeight>a.clientHeight+1&&f>7){f-=0.25;a.style.fontSize=f+'pt'}a.dataset.f=f}</script></body>''')
    open(out,'w').write(s)
build('father.txt','藤原　良司','father.html')
build('mother.txt','藤原　直美','mother.html')
