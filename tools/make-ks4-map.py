import json
# Run from the repo root:  python3 tools/make-ks4-map.py && python3 tools/make-ks4.py
exec(open('tools/ks4-statements.py').read())
s=open('shared/catalogue.js').read(); cat=json.loads(s[s.index('['):s.rindex(']')+1])
T={t['id']:t for t in cat}
# Skills written for the KS3 programme only (they stay in the topic pages and grade sets, but aren't GCSE "I can" statements).
KS3_ONLY={'area-and-perimeter:polyperim',
  'calculations-and-accuracy:decplace',
  'calculations-and-accuracy:laws',
  'calculations-and-accuracy:powersten',
  'calculations-and-accuracy:roundingerror',
  'calculations-and-accuracy:sensible',
  'data-and-interpreting-results:drawcharts',
  'forming-and-solving-equations:balance',
  'forming-and-solving-equations:relations',
  'forming-and-solving-equations:samesolution',
  'fractions-decimals-and-percentages:between',
  'fractions-decimals-and-percentages:fracdivide',
  'fractions-decimals-and-percentages:fracsense',
  'fractions-decimals-and-percentages:pcof',
  'integers-powers-and-roots:multreason',
  'integers-powers-and-roots:numforms',
  'lines-angles-and-shapes:constructions',
  'lines-angles-and-shapes:georeason',
  'probability:listing3',
  'pythagoras-and-trigonometry:unitcircle',
  'ratio-and-proportion:doubleline',
  'ratio-and-proportion:multiplier',
  'ratio-and-proportion:ratiotable',
  'sequences-functions-and-graphs:arithseq',
  'sequences-functions-and-graphs:coordprob',
  'sequences-functions-and-graphs:reallife',
  'simplifying-and-substituting:expandsimp',
  'simplifying-and-substituting:notation',
  'statistical-inquiry:changedata',
  'statistical-inquiry:choosestats',
  'transformations:ks3transform'}
LT={'ratio-and-proportion','simplifying-and-substituting','forming-and-solving-equations','inequalities','sequences-functions-and-graphs'}
def stm_for(key): return [r[0] for r in S if key in r[4]]
Y10=[('Autumn',[IPR,CA,FDP,SS,FS]),('Spring',[SFG,IN,RP,ME,LAS,AP,VS]),('Summer',[TR,PT,PR,SI,DI])]
Y11=[('Autumn',[IPR,CA,FDP,SS,FS,SFG]),('Spring',[IN,RP,ME,LAS,AP,VS,TR,PT]),('Summer',[PR,SI,DI,'EXAM'])]
RES=[('Autumn',[('Number',[IPR,CA]),('Fractions, decimals and percentages',[FDP]),('Expressions and equations',[SS,FS]),('Graphs, sequences and inequalities',[SFG,IN])]),
     ('Spring',[('Ratio and proportion',[RP]),('Measures',[ME]),('Angles, area and volume',[LAS,AP,VS]),('Transformations',[TR]),('Pythagoras and trigonometry',[PT])]),
     ('Summer',[('Probability and statistics',[PR,SI,DI]),('EXAM',[])])]
FALLBACK={PT:[f'{IPR}:squares',f'{AP}:shapes'],VS:[f'{AP}:rectangle',f'{AP}:shapes'],IN:[f'{CA}:directed',f'{FS}:solve1'],SS:[f'{FS}:machines',f'{CA}:bidmas'],TR:[f'{SFG}:coords'],AP:[f'{CA}:fourops'],SI:[f'{CA}:fourops'],LAS:[f'{CA}:fourops']}
GAPS={  # (route, year, topic) -> gap statement codes to show in that unit (none left: all now have question sets)
}
GAPTEXT={'N1':'Use the product rule for counting (e.g. how many 4-digit codes there are)','N2':'Estimate powers and roots of any positive number','G5':'Draw and interpret plans and elevations of 3D shapes','G6':'Interpret and use bearings','N4':'Give exact answers in terms of π','N8':'Find limits of accuracy after truncating','A12':'Find approximate solutions to quadratic equations from a graph','A16':'Write solution sets of inequalities in set notation','A7':'Recognise and sketch exponential graphs and trigonometric graphs for any angle','R5':'Find average rates of change from chords and instantaneous rates from tangents','R2':'Convert compound units including pressure and rates of pay'}
SN={r[0]:r for r in S}
def skills(topics, lo, hi): return [f"{t}:{k['id']}" for t in topics for k in T[t]['skills'] if lo<=k['grade']<=hi and f"{t}:{k['id']}" not in KS3_ONLY]
def ready(topics, lo):
    out=[f"{t}:{k['id']}" for t in topics for k in T[t]['skills'] if lo-2<=k['grade']<=lo-1] if lo>1 else [f"{t}:{k['id']}" for t in topics for k in T[t]['skills'] if k['grade']==1]
    out=[x for x in out if x not in KS3_ONLY]
    if not out:
        for t in topics: out+=FALLBACK.get(t,[])
    return out[:4]
def idea(key):
    t,kid=key.split(':'); sk=[k for k in T[t]['skills'] if k['id']==kid][0]
    return {'code':kid,'text':sk['name'],'grade':sk['grade'],'skills':[key],'coverage':'c','ks4':stm_for(key)}
def gap(code,route):
    return {'code':code,'text':GAPTEXT[code],'grade':None,'skills':[],'coverage':'n','ks4':[code]}
units=[]
def add(route,year,term,title,topics,lo,hi,n,uid):
    if topics==['EXAM'] or title=='EXAM':
        units.append({'id':uid,'route':route,'year':year,'term':term,'title':'Exam practice','grades':f'{lo}–{hi}','exam':True,'ready':[],'readySkills':[],'ideas':[]}); return
    ks=skills(topics,lo,hi); gaps=[]
    for t in topics: gaps+=GAPS.get((route,year,t),[])
    if route=='Resit':
        for t in topics: gaps+=GAPS.get(('Foundation',11,t),[])
    if not ks and not gaps: return
    rs=ready(topics,lo)
    units.append({'id':uid,'route':route,'year':year,'term':term,'title':title,'grades':f'{lo}–{hi}','topics':topics,
        'ready':[T[x.split(':')[0]]['title']+': '+[k['name'] for k in T[x.split(':')[0]]['skills'] if k['id']==x.split(':')[1]][0] for x in rs],
        'readySkills':rs,'ideas':[idea(k) for k in ks]+[gap(g,route) for g in dict.fromkeys(gaps)]})
TC={'Autumn':'au','Spring':'sp','Summer':'su'}
for route,bands,pre in [('Foundation',{10:(1,3),11:(4,5)},'f'),('Higher',{10:(3,5),11:(6,9)},'h')]:
    for year,plan in [(10,Y10),(11,Y11)]:
        lo,hi=bands[year]; n=0
        for term,tops in plan:
            if route=='Higher' and year==11 and term=='Autumn': tops=[('Number',[IPR,CA,FDP])]+tops[3:]
            for t in tops:
                n+=1
                if isinstance(t,tuple): add(route,year,term,t[0],t[1],lo,hi,n,f"{pre}{year}-{TC[term]}-{n}"); continue
                add(route,year,term,'EXAM' if t=='EXAM' else T[t]['title'],[t],lo,hi,n,f"{pre}{year}-{TC[term]}-{n}")
n=0
for term,us in RES:
    for title,tops in us:
        n+=1; add('Resit','Resit',term,title,tops or ['EXAM'],2,5,n,f"r-{TC[term]}-{n}")
# renumber ids per route/year/term
cnt={}
for u in units:
    p=u['id'].rsplit('-',1)[0]; cnt[p]=cnt.get(p,0)+1; u['id']=f"{p}-{cnt[p]}"
json.dump({'units':units,'statements':[{'code':r[0],'domain':r[1],'text':r[2],'level':r[3],'skills':r[4],'coverage':r[5],'note':r[6]} for r in S]},open('tools/ks4-map.json','w'),ensure_ascii=False,indent=1)
for u in units: print(u['id'],u['route'][:1],u['year'],u['term'][:2],u['title'][:34],u['grades'],len(u['ideas']),'ready',len(u['readySkills']))
print(len(units),'units')
# KS4 statements not used anywhere in programme (skills not in any unit)?
used=set(k for u in units for i in u['ideas'] for k in i['skills'])
for r in S:
    for route in ['Foundation','Higher']:
        pass
