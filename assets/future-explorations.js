(() => {
'use strict';
const M=window.FutureStats,root=document.querySelector('#lab');if(!root||!M)return;
const params=new URLSearchParams(location.search),week=Number(params.get('week')||7),mode=params.get('mode')||'spread';
const fmt=(x,d=3)=>Number.isFinite(x)?Number(x.toFixed(d)).toString():'—',percent=x=>(100*x).toFixed(2)+'%',esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bookPages={spread:'126・132', 'class-data':'131〜132',tails:'123〜125・202',sampling:'131〜132',estimators:'131〜132（母数・推定量・不偏性）','mean-ci':'133〜135・203','variance-ci':'135〜136',coverage:'133',tea:'119（組合せ。紅茶の物語は教科書外）',test:'143〜145・148〜150',proportions:'145〜148（公式p.147）',line:'191〜194（第3章での再掲）',output:'190〜193',pairs:'191〜192・195',interpret:'189〜196',choose:'133〜136',review:'118〜129・131〜150・189〜196'};
const math=(tex,fallback)=>`<div class="math" data-tex="${esc(tex)}">${esc(fallback||tex.replace(/\\[a-zA-Z]+/g,''))}</div>`;
async function typeset(){if(!window.MathJax?.typesetPromise)return;await window.MathJax.startup.promise;const nodes=[...root.querySelectorAll('[data-tex]:not([data-typeset])')];for(const e of nodes){e.dataset.typeset='true';e.textContent='\\['+e.dataset.tex+'\\]';}try{await MathJax.typesetPromise(nodes);}catch{}}
window.addEventListener('load',typeset);
const link=(kind,label)=>`<a target="_blank" rel="noopener" href="${kind==='normal'?'../week05/normal-upper-tail-table.html?p':kind==='t'?'../week06/t-table.html?p':'chi-table.html?p'}">${label} ↗</a>`;
const svg=body=>`<svg viewBox="0 0 820 340" role="img"><g fill="#264650" font-family="Arial,Hiragino Sans,sans-serif">${body}</g></svg>`;
const line=(x1,y1,x2,y2,color='#99abad',width=1,dash='')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''} fill="none"/>`;
function curve({mean=0,sd=1,df=null,chi=false,lo=null,hi=null,mark=null,tails=false,critical=null,label='',unit='',dual=false}={}){
 const min=chi?0:mean-4*sd,max=chi?Math.max(df*3+8,hi||0):mean+4*sd,X=x=>55+(x-min)/(max-min)*710,pdf=x=>chi?M.chiPdf(x,df):df?M.tPdf((x-mean)/sd,df)/sd:M.normalPdf(x,mean,sd),ys=Array.from({length:321},(_,i)=>pdf(min+(max-min)*i/320)),peak=Math.max(...ys),Y=y=>235-165*y/peak;
 const area=(a,b)=>{a=Math.max(min,Math.min(max,a));b=Math.max(min,Math.min(max,b));if(b<=a)return '';return `<path d="M${X(a)} 235 ${Array.from({length:151},(_,i)=>{const x=a+(b-a)*i/150;return `L${X(x)} ${Y(pdf(x))}`;}).join(' ')}L${X(b)} 235Z" fill="${tails?'#ebc299':'#cce3dd'}"/>`;};
 let body=`<text x="35" y="28" font-size="19">${esc(label)}</text>`;
 if(lo!==null&&hi!==null)body+=tails?area(min,Math.max(min,lo))+area(Math.min(max,hi),max):area(Math.max(min,lo),Math.min(max,hi));
 body+=`<path d="${ys.map((y,i)=>`${i?'L':'M'}${X(min+(max-min)*i/320)} ${Y(y)}`).join(' ')}" stroke="#217d89" stroke-width="3" fill="none"/>`+line(55,235,780,235);
 const ticks=chi?[0,df,df*2,df*3]:[-3,-2,-1,0,1,2,3].map(z=>mean+z*sd);
 for(const x of ticks)body+=line(X(x),235,X(x),243)+`<text x="${X(x)}" y="267" font-size="17" text-anchor="middle">${fmt(x,1)}</text>${dual?`<text x="${X(x)}" y="295" font-size="16" text-anchor="middle" fill="#aa632b">${fmt((x-mean)/sd,1)}</text>`:''}`;
 if(mark!==null){const clipped=Math.max(min,Math.min(max,mark));body+=line(X(clipped),Y(pdf(clipped))-8,X(clipped),235,'#bf763b',3,'5 5')+`<text x="${Math.max(95,Math.min(720,X(clipped)))}" y="58" font-size="21" text-anchor="middle" fill="#b46b30">${fmt(mark,3)}</text>`;}
 if(critical)for(const c of critical){const x=mean+c*sd;if(x>=min&&x<=max)body+=line(X(x),85,X(x),235,'#ad4b43',2,'4 4');}
 body+=`<text x="780" y="325" text-anchor="end" font-size="17">${esc(unit)}${dual?' ／ Z':''}</text>`;return svg(body);
}
function dots(values,label='値の位置と、標本平均'){
 const s=M.summary(values),spread=Math.max(1,Math.max(...values)-Math.min(...values)),min=Math.min(...values)-spread*.2,max=Math.max(...values)+spread*.2,X=x=>55+(x-min)/(max-min)*710,seen={};let b=`<text x="35" y="30" font-size="20">${esc(label)}</text>`+line(55,245,780,245);
 for(const v of values){const n=seen[v]||0;seen[v]=n+1;const y=190-n*24;b+=`<circle cx="${X(v)}" cy="${y}" r="9" fill="#258184"/><text x="${X(v)}" y="${y-16}" text-anchor="middle" font-size="17">${fmt(v,2)}</text>`;}
 b+=line(X(s.mean),70,X(s.mean),245,'#bd753b',3,'6 5')+`<text x="${X(s.mean)}" y="60" font-size="24" text-anchor="middle" fill="#aa622c">平均 ${fmt(s.mean)}</text>`;
 for(let i=0;i<5;i++){const x=min+(max-min)*i/4;b+=`<text x="${X(x)}" y="279" text-anchor="middle" font-size="17">${fmt(x,1)}</text>`;}return svg(b+`<text x="410" y="325" text-anchor="middle" font-size="18">n＝${values.length} ／ 標本不偏分散 ${fmt(s.s2)}</text>`);
}
function intervalPlot(center,lo,hi,label='',truth=null){const span=Math.max(1,hi-lo),min=Math.min(lo,truth??lo)-span*.12,max=Math.max(hi,truth??hi)+span*.12,X=x=>60+(x-min)/(max-min)*700;return svg(`<text x="35" y="30" font-size="20">${esc(label)}</text>${line(60,250,775,250)}${truth===null?'':line(X(truth),65,X(truth),260,'#bd753b',3,'6 5')}<path d="M${X(lo)} 170H${X(hi)}M${X(lo)} 155V185M${X(hi)} 155V185" stroke="#217d79" stroke-width="7"/><circle cx="${X(center)}" cy="170" r="10" fill="#bd753b"/><text x="${X(center)}" y="120" font-size="28" text-anchor="middle">${fmt(center)}</text><text x="${X(lo)}" y="290" font-size="23" text-anchor="middle">${fmt(lo)}</text><text x="${X(hi)}" y="290" font-size="23" text-anchor="middle">${fmt(hi)}</text>`);}
function barPlot(values,labels,{other=null,title='',highlight=null,max=null}={}){const top=max||Math.max(...values,...(other||[]))*1.2||1,w=680/values.length;let b=`<text x="35" y="28" font-size="20">${esc(title)}</text>`+line(55,255,780,255);values.forEach((v,i)=>{const x=65+i*w,h=v/top*180,ww=Math.min(other?w*.35:w*.65,65);b+=`<rect x="${x}" y="${255-h}" width="${ww}" height="${h}" rx="3" fill="${highlight===null?'#217d79':i===highlight?'#bf763b':'#acb9ba'}"/><text x="${x+ww/2}" y="${245-h}" text-anchor="middle" font-size="16">${fmt(v,3)}</text><text x="${x+w*.32}" y="290" text-anchor="middle" font-size="17">${esc(labels[i])}</text>`;if(other){const h2=other[i]/top*180;b+=`<rect x="${x+ww+3}" y="${255-h2}" width="${ww}" height="${h2}" fill="#bf763b" rx="3"/>`;}});return svg(b);}
function steps(given,formula,sub,answer){return `<div class="steps"><section class="step"><h3>① 与えられた値 / Given</h3>${given}</section><section class="step"><h3>② 公式 / Formula</h3>${formula}</section><section class="step"><h3>③ 数値を代入 / Substitute</h3>${sub}</section><section class="step"><h3>④ 答えと意味 / Result</h3>${answer}</section></div>`;}
const week10Pictures={
 battery:['     +---+',' .---|   |---.',' |   + + +   |'," '-----------'"].join('\n'),
 hoop:['   .------+','   |  [ ] |',"   '==o==='",'       \\_/'].join('\n'),
 tuna:['       __', '  ____/  \\___   /|',' <_ o       _>--< |',"   '-------'     \\|"].join('\n')
};
function week10Art(kind){
 if(week!==10)return;
 const header=root.querySelector('header');
 let picture=header.querySelector('[data-week10-art]');
 if(!picture){root.classList.add('w10-ascii-lab');picture=document.createElement('pre');picture.dataset.week10Art='';picture.setAttribute('aria-hidden','true');header.append(picture);}
 picture.textContent=week10Pictures[kind];
};
function shell(title,en,question,html){root.innerHTML=`<header><h1>${title}<span class="en">${en}</span></h1><p class="question">${question}</p></header>${html}<footer><p>教科書 p.${document.body.hasAttribute('data-chi-table')?'135〜136（読み方・母分散の区間）':bookPages[mode]||'131〜132'} ／ <a href="../textbook-guide.html?p#week-${String(week).padStart(2,'0')}" target="_blank" rel="noopener">内容・公式のページ対応表 ↗</a></p>${week===12&&['line','output'].includes(mode)?'NBAの初期値は6選手の実際のシーズン平均。複数の指標から選んだ授業例で、リーグ全体には一般化できません。':'授業用の架空データ・モデルで練習。実際のNBA記録・商品の評価・宿題の解答ではありません。'}<br>任意のクラスデータは匿名の数値だけ。入力はこのページ内だけで扱い、保存・送信しません。</footer>`;if(week===10&&mode==='choose')week10Art('battery');document.title=title+' · Statistics B';}
function parseValues(text,min=2,max=100){const parts=text.trim().split(/[,\s、，]+/).filter(Boolean),v=parts.map(Number);if(v.length<min||v.length>max||v.some(x=>!Number.isFinite(x)))throw Error(`${min}〜${max}個の数値を、空白かカンマで区切ってください。`);return v;}
let mathTimer;
const q=s=>root.querySelector(s),on=(s,event,fn)=>q(s)?.addEventListener(event,fn),renderMath=()=>{clearTimeout(mathTimer);mathTimer=setTimeout(typeset,120);};
function hoverTable(host){host.addEventListener('pointerover',e=>{const cell=e.target.closest('td');if(!cell)return;for(const c of host.querySelectorAll('.hover-col,.hover-row,.hover-cell,.header-on'))c.classList.remove('hover-col','hover-row','hover-cell','header-on');const col=cell.cellIndex;cell.parentElement.classList.add('hover-row');cell.classList.add('hover-cell');cell.parentElement.querySelector('th')?.classList.add('header-on');for(const row of host.querySelectorAll('tr'))row.children[col]?.classList.add(row.parentElement.tagName==='THEAD'?'header-on':'hover-col');});host.addEventListener('pointerleave',()=>host.querySelectorAll('.hover-col,.hover-row,.hover-cell,.header-on').forEach(c=>c.classList.remove('hover-col','hover-row','hover-cell','header-on')));}
function lookupNormal(z){const abs=Math.abs(Math.round(z*100)/100),row=Math.floor(abs*10)/10,col=Math.round((abs-row)*100);return `<p class="note">上側確率Q(z)＝Pr(Z ≥ z)。負のZは対称性を使う。表の値は小数第4位に丸め。</p><div class="table-wrap"><table class="lookup"><thead><tr><th>z</th>${Array.from({length:10},(_,i)=>`<th>${(i/100).toFixed(2)}</th>`).join('')}</tr></thead><tbody>${[-.1,0,.1].map(offset=>row+offset).filter(r=>r>=0).map(r=>`<tr><th>${r.toFixed(1)}</th>${Array.from({length:10},(_,i)=>`<td class="${Math.abs(r-row)<.001&&i===col?'on':''}">${(1-M.normalCdf(r+i/100)).toFixed(4)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
function lookupT(df,alpha=.025){return `<div class="table-wrap"><table><thead><tr><th>自由度</th>${[.05,.025,.005].map(a=>`<th>右側${a}</th>`).join('')}</tr></thead><tbody>${[df-1,df,df+1].filter(x=>x>0).map(n=>`<tr><th>${n}</th>${[.05,.025,.005].map(a=>`<td class="${n===df&&Math.abs(a-alpha)<1e-6?'on':''}">${M.tq(a,n).toFixed(4)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
function lookupChi(df,alpha=.025){
 const columns=[{a:1-alpha,name:'分散の上限に使う',kind:'upper'},{a:alpha,name:'分散の下限に使う',kind:'lower'}];
 return `<p class="note chi-lookup-guide">「右側」は、各境界より右に残る面積。右側${fmt(alpha,3)}の列は大きい境界、右側${fmt(1-alpha,3)}の列は小さい境界。</p>`+
 `<div class="table-wrap"><table><thead><tr><th scope="col">自由度</th>${columns.map(({a,name,kind})=>`<th scope="col" class="chi-${kind}">右側 ${fmt(a,3)}<small>${name}</small></th>`).join('')}</tr></thead>`+
 `<tbody>${[df-1,df,df+1].filter(n=>n>0).map(n=>`<tr><th scope="row">${n}</th>${columns.map(({a,kind})=>`<td class="chi-${kind}${n===df?' on':''}">${M.chiq(a,n).toFixed(4)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function fullChiTable(){const cols=[.995,.99,.975,.95,.9,.1,.05,.025,.01,.005];shell('カイ二乗分布表','Chi-square distribution · upper-tail quantiles','列は「右側に残る面積」。分散の95％区間では、0.025と0.975の二つを使います。',`<p class="given">χ²α(ν) は、Pr(U ≥ χ²α(ν))＝α となる境界値。自由度νは行で選びます。</p><div class="table-wrap" style="max-height:75vh"><table class="lookup"><thead><tr><th>ν ／ α</th>${cols.map(a=>`<th>${a}</th>`).join('')}</tr></thead><tbody>${Array.from({length:40},(_,i)=>i+1).map(df=>`<tr><th>${df}</th>${cols.map(a=>`<td>${M.chiq(a,df).toFixed(4)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note">数値は分布の数値計算から小数第4位に丸め。授業の配布表と丸めが異なる場合は、指定された表を使ってください。教科書：母分散の区間推定（第2章第3節）。</p>`);hoverTable(q('.table-wrap'));}
function spread(){let values=mode==='class-data'?[20,25,30,35,40]:[156,158,160,162,164],variant=0;shell(mode==='class-data'?'匿名のクラスデータで、中心と分散':'同じ中心でも、ばらつきは違う','Mean, squared deviations and unbiased variance','値を変えると、平均との差、偏差二乗和、不偏分散がどう変わる？',`<details open><summary>数値を変えてみる</summary><label>数値だけを入力（単位をそろえる）<textarea data-values>${values.join(', ')}</textarea></label><div class="controls"><button class="primary" data-apply>この数値で計算</button><button data-change>別の練習の数値</button></div></details><p class="error" data-error></p><div class="chart" data-chart></div><div data-work></div>`);
 function draw(){const s=M.summary(values);q('[data-chart]').innerHTML=dots(values);q('[data-work]').innerHTML=steps(`n＝${s.n} ／ ${values.map(v=>fmt(v)).join('、')}`,math(String.raw`\bar X=\frac{\sum X_i}{n},\qquad\widehat{\sigma_x^2}=\frac{\sum(X_i-\bar X)^2}{n-1}`,'平均＝合計÷n ／ 不偏分散＝偏差二乗和÷(n−1)'),math(`\\bar X=${fmt(s.mean)},\\quad\\widehat{\\sigma_x^2}=\\frac{${fmt(s.ss)}}{${s.n}-1}=${fmt(s.s2)}`,'平均 '+fmt(s.mean)+'、偏差二乗和 '+fmt(s.ss)+'、不偏分散 '+fmt(s.s2)),`<p class="answer">平均 ${fmt(s.mean)} ／ 不偏分散 ${fmt(s.s2)}</p><p>標準偏差は${fmt(s.sd)}。分散の単位は、元の単位の二乗。</p>`);renderMath();}
 on('[data-apply]','click',()=>{try{values=parseValues(q('[data-values]').value);q('[data-error]').textContent='';draw();}catch(e){q('[data-error]').textContent=e.message;}});on('[data-change]','click',()=>{variant++;values=mode==='class-data'?(variant%2?[10,20,30,40,50]:[22,24,26,28,30]):(variant%2?[152,156,160,164,168]:[158,159,160,161,162]);q('[data-values]').value=values.join(', ');draw();});draw();}
function tails(){
 const slider=(key,label,value,min,max,step)=>`<label class="tail-slider"><span>${label}<output data-value="${key}">${value}</output></span><input data-${key} type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
 shell('元の数値 → Z → 上側確率表','Normal curve · Z score · Right-tail lookup','スライダーで動かす。青緑の面積が、求める確率。',`<div class="tail-controls"><label class="tail-kind">範囲<select data-tail><option value="right">右側：X以上</option><option value="left">左側：X以下</option><option value="central">中央：左右同じ幅</option><option value="interval">区間：下限〜上限</option></select></label>${slider('m','平均 μ',160,140,180,.5)}${slider('s','標準偏差 σ',5,1,15,.5)}${slider('x','境界 x / 上限',167.5,120,200,.5)}<div data-lower-label hidden>${slider('lower','下限 a',157.5,120,200,.5)}</div></div><p class="error" data-error></p><div class="tail-layout"><div class="tail-visual"><div class="chart" data-chart></div><section class="tail-lookup" data-lookup aria-label="上側確率表の読み取り"></section></div><section class="tail-work" data-work></section></div>`);
 root.classList.add('tail-lab');
 q('footer').innerHTML=`<span>教科書 p.123〜125・202 · 授業用の正規モデル · 表は小数第4位に丸め</span>${link('normal','上側確率表を開く')}`;
 const compactLookup=(z,label)=>{
  const abs=Math.abs(Number(z.toFixed(2))),row=Math.floor(abs*10)/10,col=Math.round((abs-row)*100),cols=[...new Set([Math.max(0,col-1),col,Math.min(9,col+1)])];
  return `<div class="tail-table"><p>${label} <strong>Q(${abs.toFixed(2)})</strong> <span>行 ${row.toFixed(1)} ＋ 列 ${(col/100).toFixed(2)}</span></p><table><thead><tr><th>z</th>${cols.map(c=>`<th class="${c===col?'header-on':''}">${(c/100).toFixed(2)}</th>`).join('')}</tr></thead><tbody><tr><th class="header-on">${row.toFixed(1)}</th>${cols.map(c=>`<td class="${c===col?'on':''}">${(1-M.normalCdf(row+c/100)).toFixed(4)}</td>`).join('')}</tr></tbody></table></div>`;
 };
 hoverTable(q('[data-lookup]'));
 const Q=z=>Number((1-M.normalCdf(Math.abs(Number(z.toFixed(2))))).toFixed(4)),R=z=>z<0?1-Q(z):Q(z);
 const draw=()=>{const m=+q('[data-m]').value,s=+q('[data-s]').value,x=+q('[data-x]').value,lower=+q('[data-lower]').value,kind=q('[data-tail]').value,interval=kind==='interval';q('[data-lower-label]').hidden=!interval;
 if(![m,s,x,...(interval?[lower]:[])].every(Number.isFinite)||s<=0||(interval&&lower>=x)){q('[data-error]').textContent=interval&&lower>=x?'下限は上限より小さい数にしてください。':'標準偏差は0より大きい数にしてください。';q('[data-chart]').innerHTML='';q('[data-work]').innerHTML='';q('[data-lookup]').innerHTML='';return;}
 q('[data-error]').textContent='';const z=(x-m)/s,za=(lower-m)/s,abs=Math.abs(Number(z.toFixed(2))),tail=Q(z),right=R(z),p=interval?R(za)-right:kind==='right'?right:kind==='left'?1-right:1-2*tail,a=interval?lower:kind==='right'?x:kind==='left'?m-4*s:m-abs*s,b=kind==='right'?m+4*s:kind==='left'?x:kind==='interval'?x:m+abs*s;
 q('[data-chart]').innerHTML=curve({mean:m,sd:s,lo:a,hi:b,mark:x,dual:true,unit:'元の単位',label:interval?`${lower} ≤ X ≤ ${x}：二つの境界の間`:'青緑の面積が、求める確率'});
 const calculation=interval?math(`z_a=\\frac{${lower}-${m}}{${s}}=${fmt(za,2)}`)+math(`z_b=\\frac{${x}-${m}}{${s}}=${fmt(z,2)}`):math(`z=\\frac{${x}-${m}}{${s}}=${fmt(z,2)}`);
 const region=interval?String.raw`\Pr(${fmt(za,2)}\le Z\le${fmt(z,2)})`:kind==='central'?String.raw`\Pr(${-abs}\le Z\le${abs})`:String.raw`\Pr(Z${kind==='right'?'\\ge':'\\le'}${fmt(z,2)})`;
 const area=interval?`${R(za).toFixed(4)}-${right.toFixed(4)}`:kind==='central'?`1-2\\times${tail.toFixed(4)}`:kind==='right'?(z<0?`1-${tail.toFixed(4)}`:tail.toFixed(4)):(z<0?tail.toFixed(4):`1-${tail.toFixed(4)}`);
 const cue=interval?'下限から右の面積 − 上限から右の面積':kind==='central'?'全体1 − 左右の尾':z<0?'負のZは、左右対称を使う。':kind==='left'?'全体1 − 右の面積':'右の面積＝上側表の値';
 q('[data-work]').innerHTML=`<h2>標準化 <span>Standardize</span></h2>${math(String.raw`Z=\frac{X-\mu}{\sigma}`)}${calculation}<div class="tail-result"><p class="note">${cue}</p>${math(region)}${math(area===p.toFixed(4)?`=${p.toFixed(4)}`:`=${area}=${p.toFixed(4)}`)}<p class="answer">${percent(p)}</p></div>`;
 q('[data-lookup]').innerHTML=interval?compactLookup(za,'下限')+compactLookup(z,'上限'):compactLookup(z,'上側表');renderMath();};
 const update=event=>{
  if(q('[data-tail]').value==='interval'&&+q('[data-lower]').value>=+q('[data-x]').value){
   if(event?.target===q('[data-lower]')){
    q('[data-lower]').value=Math.min(199.5,+q('[data-lower]').value);
    q('[data-x]').value=+q('[data-lower]').value+.5;
   }else{
    q('[data-x]').value=Math.max(120.5,+q('[data-x]').value);
    q('[data-lower]').value=+q('[data-x]').value-.5;
   }
  }
  for(const key of ['m','s','x','lower'])q(`[data-value="${key}"]`).textContent=fmt(+q(`[data-${key}]`).value,1);
  draw();
 };
 for(const sel of ['[data-m]','[data-s]','[data-x]','[data-tail]','[data-lower]'])on(sel,'input',update);update();}
function fishShoal(){
 let seed=20261118;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return(seed+.5)/4294967296;};
 const population=Array.from({length:200},()=>Math.round((50+10*Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand()))*10)/10),truth=M.mean(population),histories={5:[],20:[],50:[]};let n=5,history=histories[5],selected=[],busy=false,batchRunning=false,stopRequested=false;
 const fish=(v,selected=false)=>`<svg class="shoal-fish" viewBox="0 0 80 40" aria-hidden="true" style="--fish-scale:${(.86+Math.max(0,Math.min(1,(v-20)/60))*.28).toFixed(3)}"><path d="M59 20 78 5v30z" fill="currentColor"/><path d="M8 20Q24 -5 59 20Q24 45 8 20Z" fill="currentColor"/><path d="M29 10 38 3l5 12M29 29l10 8 5-12" fill="currentColor"/><path d="M14 21Q32 30 55 21" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><circle cx="19" cy="17" r="2" fill="#193c47"/></svg>`;
 shell('標本から、群れを推定する','From the shoal to a sample','200匹の中から5匹。どれが選ばれる？',`<div class="shoal-toolbar"><label class="shoal-size">標本数 n <select data-shoal-n aria-label="標本の魚の数"><option value="5">5匹</option><option value="20">20匹</option><option value="50">50匹</option></select></label><button class="primary" data-draw>5匹を選んで量る</button><button data-batch>100回高速 / ×100</button><button data-reset-shoal title="すべての標本数の記録を消す">↺ リセット</button><button data-stop hidden>停止</button><output class="shoal-batch-progress" data-batch-progress aria-live="polite"></output><span data-truth-value></span></div><div class="fish-scene"><section class="shoal-population"><h2>母集団 <span>Population · 200匹</span></h2><div class="shoal-grid" data-population aria-label="大きさが少しずつ異なる200匹の魚">${population.map((v,i)=>`<span class="shoal-cell" data-fish-id="${i}" title="魚 ${i+1}" role="img" aria-label="魚 ${i+1}">${fish(v)}</span>`).join('')}</div></section><section class="measuring-deck"><h2 data-deck-title>選ばれた5匹を、計測デッキへ <span>Sample · n = 5</span></h2><div class="deck-slots">${Array.from({length:5},(_,i)=>`<div class="deck-slot" data-slot="${i}"><span class="deck-number">${i+1}</span><span class="deck-placeholder">— kg</span></div>`).join('')}</div></section></div><p class="shoal-status" data-status role="status" aria-live="polite">まず、5匹を選んでみよう。</p><div class="shoal-result" data-result><p>選ばれた魚の重さから、標本平均を計算します。</p></div><section class="shoal-history"><h2>標本平均の分布 <span>Sampling distribution</span><span data-count>0回</span></h2><p class="note" data-sample-note>1回の抽出につき、5匹の平均を1件追加。破線は、この200匹の母平均。</p><div class="chart" data-history></div><p class="shoal-history-summary" data-history-summary></p></section><p class="note">授業用の架空の魚。1回の中で同じ魚は選びません。もう一度では前回と別の魚を選びます。標本数ごとに記録を分け、横軸の範囲をそろえています。魚は次の抽出にも使う母集団に戻ります。</p>`);
 root.classList.add('shoal-lab');q('[data-truth-value]').textContent=`母平均（検証用） μ = ${fmt(truth,2)} kg`;
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms)),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const binWidth=2,lo=Math.floor(Math.min(...population)/binWidth)*binWidth,hi=Math.ceil(Math.max(...population)/binWidth)*binWidth,binCount=Math.round((hi-lo)/binWidth);
 function historyChart(){
  const counts=Array(binCount).fill(0),binFor=v=>Math.max(0,Math.min(binCount-1,Math.floor((v-lo)/binWidth)));history.forEach(v=>counts[binFor(v)]++);
  const latest=history.length?binFor(history[history.length-1]):-1,peak=Math.max(1,...counts),tick=Math.max(1,Math.ceil(peak/4)),top=tick*Math.ceil(peak/tick),X=v=>65+(v-lo)/(hi-lo)*700,Y=n=>245-n/top*175,w=700/binCount;
  let body='';for(let n=0;n<=top;n+=tick)body+=line(65,Y(n),765,Y(n),'#dce5e2',1)+`<text x="53" y="${Y(n)+5}" text-anchor="end" font-size="15">${n}</text>`;
  counts.forEach((n,i)=>{const height=n/top*175,oldHeight=Math.max(0,n-(i===latest?1:0))/top*175;body+=`<rect data-bin-count="${n}" data-latest="${i===latest}" x="${65+i*w+1}" y="${Y(n)}" width="${Math.max(1,w-2)}" height="${height}" fill="${i===latest?'#176561':'#6fa6a0'}" rx="2"><title>${fmt(lo+i*binWidth,0)}〜${fmt(lo+(i+1)*binWidth,0)} kg：${n}回${i===latest?'（最新の標本を含む）':''}</title>${i===latest&&!reduced?`<animate attributeName="height" from="${oldHeight}" to="${height}" dur=".3s"/><animate attributeName="y" from="${245-oldHeight}" to="${Y(n)}" dur=".3s"/>`:''}</rect>`;});
  body+=line(X(truth),48,X(truth),245,'#be7138',3,'6 5')+`<text x="${X(truth)}" y="32" text-anchor="middle" font-size="19" fill="#a9632d">母平均 μ = ${fmt(truth,2)} kg</text><text x="65" y="57" font-size="16">標本の回数</text>`;
  const labelStep=10;for(let v=Math.ceil(lo/labelStep)*labelStep;v<=hi;v+=labelStep)body+=`<text x="${X(v)}" y="272" text-anchor="middle" font-size="17">${v}</text>`;
  body+=`<text x="765" y="309" text-anchor="end" font-size="18">${n}匹の標本平均 kg</text>`;
  if(!history.length)body+='<text x="440" y="151" text-anchor="middle" font-size="20" fill="#728c8e">計測が終わるたびに、棒が積み上がります。</text>';
  q('[data-history]').innerHTML=svg(body).replace('<svg ','<svg aria-label="各回の標本平均を集めたヒストグラム。破線は母平均。" ');
  q('[data-history-summary]').textContent=history.length?`${history.length}回の標本平均の平均：${fmt(M.mean(history),2)} kg ／ 母平均：${fmt(truth,2)} kg`:'棒の高さは魚の数ではなく、標本平均がその範囲に入った回数。';
 }
 async function draw(fast=false){if(busy)return;busy=true;const button=q('[data-draw]');button.disabled=true;q('[data-batch]').disabled=true;q('[data-shoal-n]').disabled=true;q('[data-reset-shoal]').disabled=true;button.textContent='計測中…';q('[data-result]').innerHTML=`<p>${n}匹がそろったら、平均を計算しよう。</p>`;
  const previous=new Set(selected),pool=population.map((_,i)=>i).filter(i=>!previous.has(i));for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}selected=pool.slice(0,n);
  root.querySelectorAll('.shoal-cell').forEach(el=>{el.classList.remove('departed');el.classList.toggle('selected',selected.includes(+el.dataset.fishId));});q('[data-population]').classList.add('sampling');q('[data-status]').textContent=`この${n}匹が選ばれた。ほかの魚は、そのまま群れに。`;root.querySelectorAll('.deck-slot').forEach((el,i)=>{el.classList.remove('measured');el.innerHTML=`<span class="deck-number">${i+1}</span><span class="deck-placeholder">— kg</span>`;});
  await pause(fast?12:reduced?120:650);
  try{await Promise.all(selected.map(async(id,i)=>{await pause(reduced?0:i*(fast?0:Math.min(160,450/(n-1))));const cell=q(`[data-fish-id="${id}"]`),slot=q(`[data-slot="${i}"]`),scene=q('.fish-scene'),origin=cell.getBoundingClientRect(),target=slot.getBoundingClientRect(),bounds=scene.getBoundingClientRect(),flight=document.createElement('div');flight.className='fish-flight';flight.innerHTML=fish(population[id]);flight.style.left=`${origin.left-bounds.left}px`;flight.style.top=`${origin.top-bounds.top}px`;flight.style.width=`${origin.width}px`;flight.style.height=`${origin.height}px`;scene.append(flight);cell.classList.add('departed');const dx=target.left+target.width/2-origin.left-origin.width/2,dy=target.top+target.height*.4-origin.top-origin.height/2;
   const animation=flight.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.45}px,${dy*.25-28}px) scale(1.5)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(2.5)`}],{duration:reduced?0:fast?70:1050,easing:'cubic-bezier(.25,.65,.35,1)',fill:'forwards'});await animation.finished;flight.remove();slot.innerHTML=`<span class="deck-number">${i+1}</span>${fish(population[id])}<strong>${population[id].toFixed(1)} <small>kg</small></strong>`;slot.title=`魚 ${id+1}：${population[id].toFixed(1)} kg`;slot.classList.add('measured');}));
   const values=selected.map(i=>population[i]),mean=M.mean(values),sum=values.reduce((a,b)=>a+b,0);history.push(mean);q('[data-count]').textContent=`${history.length}回`;q('[data-status]').textContent=`${history.length}回目の計測完了。同じ群れでも、選ばれる${n}匹と推定値は変わります。`;q('[data-result]').innerHTML=math(n===5?String.raw`\bar X=\frac{${values.map(v=>v.toFixed(1)).join('+')}}{5}=\frac{${sum.toFixed(1)}}5\approx${mean.toFixed(2)}\ \mathrm{kg}`:String.raw`\bar X=\frac{\sum X_i}{${n}}=\frac{${sum.toFixed(1)}}{${n}}\approx${mean.toFixed(2)}\ \mathrm{kg}`)+`<p class="answer">今回の推定値：${mean.toFixed(2)} kg</p>`;historyChart();renderMath();
  }finally{busy=false;button.disabled=batchRunning;q('[data-batch]').disabled=batchRunning;q('[data-shoal-n]').disabled=batchRunning;q('[data-reset-shoal]').disabled=batchRunning;button.textContent='もう一度 / Do again';}
 }
 async function runHundred(){
  if(busy||batchRunning)return;batchRunning=true;stopRequested=false;root.classList.add('batch-fast');let completed=0;
  q('[data-draw]').disabled=true;q('[data-batch]').disabled=true;q('[data-shoal-n]').disabled=true;q('[data-reset-shoal]').disabled=true;q('[data-stop]').hidden=false;q('[data-stop]').disabled=false;q('[data-stop]').textContent='停止';
  try{
   while(completed<100&&!stopRequested){q('[data-batch-progress]').textContent=`${completed+1} / 100 計測中`;await draw(true);completed++;q('[data-batch-progress]').textContent=`${completed} / 100`;}
  }finally{batchRunning=false;root.classList.remove('batch-fast');q('[data-draw]').disabled=false;q('[data-batch]').disabled=false;q('[data-shoal-n]').disabled=false;q('[data-reset-shoal]').disabled=false;q('[data-stop]').hidden=true;q('[data-batch-progress]').textContent=completed===100?'100 / 100 完了':`${completed} / 100 で停止`;}
 }
 function changeSize(){
  n=+q('[data-shoal-n]').value;history=histories[n];selected=[];
  q('header .question').textContent=`200匹の中から${n}匹。標本数を変えて、平均のばらつきを比べよう。`;
  q('[data-deck-title]').innerHTML=`選ばれた${n}匹を、計測デッキへ <span>Sample · n = ${n}</span>`;
  q('.deck-slots').classList.toggle('many-fish',n>5);
  q('.deck-slots').innerHTML=Array.from({length:n},(_,i)=>`<div class="deck-slot" data-slot="${i}"><span class="deck-number">${i+1}</span><span class="deck-placeholder">— kg</span></div>`).join('');
  q('[data-population]').classList.remove('sampling');root.querySelectorAll('.shoal-cell').forEach(el=>el.classList.remove('selected','departed'));
  q('[data-draw]').textContent=`${n}匹を選んで量る`;q('[data-batch-progress]').textContent='';
  q('[data-sample-note]').textContent=`1回の抽出につき、${n}匹の平均を1件追加。標本数ごとに別の記録。破線は母平均。`;
  q('[data-count]').textContent=`${history.length}回`;
  q('[data-result]').innerHTML=`<p>${n}匹の重さを合計し、${n}で割ります。</p>`;
  q('[data-status]').textContent=history.length?`n = ${n} の過去${history.length}回の分布を表示。記録は残っています。`:`n = ${n}。まず1標本を取り、100回高速で分布を比べよう。`;historyChart();
 }
 on('[data-reset-shoal]','click',()=>{if(busy||batchRunning)return;for(const values of Object.values(histories))values.length=0;changeSize();q('[data-status]').textContent='全標本数の記録をリセット。同じ200匹から、もう一度始めよう。';});
 on('[data-shoal-n]','change',changeSize);
 on('[data-draw]','click',()=>draw());on('[data-batch]','click',runHundred);on('[data-stop]','click',()=>{stopRequested=true;q('[data-stop]').disabled=true;q('[data-stop]').textContent='この計測で停止';});historyChart();
}

function biasLab(){
 let seed=20261118;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return(seed+.5)/4294967296;};
 const population=Array.from({length:200},(_,id)=>({id,value:Math.round((50+10*Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand()))*10)/10}));
 const large=[...population].sort((a,b)=>b.value-a.value).slice(0,50),largeIds=new Set(large.map(f=>f.id)),truth=M.mean(population.map(f=>f.value)),largeMean=M.mean(large.map(f=>f.value));
 let n=5,records=[],busy=false,stopping=false,reveal=0;
 const fishIcon='<svg viewBox="0 0 60 32" aria-hidden="true"><path d="M44 16 59 3v26z" fill="currentColor"/><ellipse cx="25" cy="16" rx="23" ry="13" fill="currentColor"/><circle cx="11" cy="12" r="2.3" fill="white"/></svg>';
 const grid=lane=>population.map(f=>`<span class="bias-fish ${lane==='large'&&!largeIds.has(f.id)?'excluded':''}" data-id="${f.id}" title="${f.value}kg${lane==='large'&&!largeIds.has(f.id)?'：選ばれない':''}">${fishIcon}</span>`).join('');
 const lane=(kind,title,en,note)=>`<section class="bias-lane ${kind}" data-lane="${kind}"><h2>${title}<span class="en">${en}</span></h2><p class="bias-rule">${note}</p><div class="bias-pool" aria-label="${kind==='random'?'全200匹が選択対象':'大きい50匹だけが選択対象'}">${grid(kind)}</div><div class="bias-tray" data-tray="${kind}"><span>選ばれた魚がここに並ぶ</span></div><div class="bias-latest"><span>今回の標本平均</span><strong data-latest="${kind}">—<small>kg</small></strong></div></section>`;
 shell('たくさん測れば、正しくなる？','Selection bias · More fish ≠ a fairer sample','同じ群れ。同じ匹数。違うのは「選び方」だけ。まず、どちらが群れ全体の平均に近づくか予想しよう。',`<div class="bias-controls"><label>1回に選ぶ匹数 <select data-bias-n aria-label="1回に選ぶ匹数"><option value="5">5匹</option><option value="20">20匹</option><option value="50">50匹</option></select></label><button class="primary" data-bias-run="1">両方から1回選ぶ</button><button data-bias-run="100">100回を速く見る</button><button data-bias-stop hidden>■ 停止</button><button class="bias-reset" data-bias-reset>↺ リセット</button><span class="bias-count" data-bias-count>各方法 0回</span></div><div class="bias-layout"><div class="bias-selection">${lane('random','群れ全体から、無作為に','Random selection','全200匹に、選ばれるチャンスがある。')}${lane('large','大きい魚だけ、えり好み','Large fish only','大きい50匹だけが対象。灰色の150匹は選ばれない。')}</div><section class="bias-evidence"><h2>推定値は、どこに集まる？<span class="en">Where do our estimates land?</span></h2><p class="bias-benchmark">本当に全200匹を量った母平均 <strong>${fmt(truth,2)}<small> kg</small></strong></p><div class="bias-legend"><span class="random">● 無作為</span><span class="large">● 大きい魚だけ</span><span class="target">┆ 母平均</span></div><div data-bias-chart role="img" aria-label="無作為抽出と大きい魚だけの標本平均を、同じ軸で比較するヒストグラム"></div><div class="bias-centers"><div class="random"><span>繰り返した推定値の平均</span><strong data-center="random">—</strong><small data-gap="random">まだ記録なし</small></div><div class="large"><span>繰り返した推定値の平均</span><strong data-center="large">—</strong><small data-gap="large">まだ記録なし</small></div></div></section></div><p class="bias-status" data-bias-status role="status" aria-live="polite">① まず5匹ずつ。予想してから「両方から1回選ぶ」を押そう。</p><div class="bias-teach"><button data-bias-reveal>なぜ、違う？ →</button><p data-bias-insight>次は20匹、50匹へ。同じ選び方のまま、記録を作り直して比べよう。</p></div><p class="bias-method">授業用の架空の200匹。1回の標本内は重複なし、次の回では全て元の群れに戻す。匹数を変えると記録はリセット。母平均は方法を検証するために表示。</p>`);
 root.classList.add('bias-lab');
 root.querySelectorAll('.bias-fish').forEach(el=>{el.style.setProperty('--size',(.67+population[+el.dataset.id].value/130).toFixed(2));});
 const choose=source=>{const a=source.slice();for(let i=0;i<n;i++){const j=i+Math.floor(rand()*(a.length-i));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n);};
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function draw(){
  const min=Math.floor(Math.min(...population.map(f=>f.value))/5)*5,max=Math.ceil(Math.max(...population.map(f=>f.value))/5)*5,bins=Math.ceil((max-min)/2),binWidth=(max-min)/bins,X=v=>65+(v-min)/(max-min)*690;
  const hist=kind=>{const a=Array(bins).fill(0);records.forEach(r=>a[Math.min(bins-1,Math.max(0,Math.floor((r[kind]-min)/binWidth)))]++);return a;},a=hist('random'),b=hist('large'),top=Math.max(1,...a,...b),bw=690/bins;
  let body=`<text x="60" y="27" font-size="16">縦軸：その範囲に入った標本の回数</text>`;
  [0,.5,1].forEach(t=>{const y=240-t*165;body+=line(65,y,760,y,'#e3e9e6')+`<text x="52" y="${y+5}" text-anchor="end" font-size="15">${fmt(top*t,1)}</text>`;});
  for(let i=0;i<bins;i++)for(const [h,c,side] of [[a[i],'#187d7e',0],[b[i],'#8552a2',1]])if(h)body+=`<rect x="${65+i*bw+side*bw*.46}" y="${240-h/top*165}" width="${Math.max(1,bw*.43)}" height="${h/top*165}" rx="2" fill="${c}"><title>${side?'大きい魚だけ':'無作為'}：${fmt(min+i*binWidth,1)}〜${fmt(min+(i+1)*binWidth,1)}kg、${h}回</title></rect>`;
  body+=line(X(truth),47,X(truth),240,'#bd702f',2.5,'5 5')+`<text x="${X(truth)}" y="45" text-anchor="middle" font-size="17" fill="#ad5c24">母平均 ${fmt(truth,2)}</text>`;
  for(let x=Math.ceil(min/10)*10;x<=max;x+=10)body+=`<text x="${X(x)}" y="266" text-anchor="middle" font-size="16">${x}</text>`;
  if(!records.length)body+='<text x="410" y="145" text-anchor="middle" font-size="22" fill="#758b8c">1回の標本平均が、1件ずつここに加わる</text>';
  body+='<text x="760" y="304" text-anchor="end" font-size="17">各標本の平均重量 kg</text>';
  q('[data-bias-chart]').innerHTML=svg(body);
  for(const kind of ['random','large']){const center=records.length?M.mean(records.map(r=>r[kind])):null;q(`[data-center="${kind}"]`).textContent=center===null?'—':fmt(center,2)+' kg';q(`[data-gap="${kind}"]`).textContent=center===null?'まだ記録なし':`母平均との差 ${center-truth>=0?'+':''}${fmt(center-truth,2)} kg`;}
  q('[data-bias-count]').textContent=`各方法 ${records.length}回`;
 }
 function insight(){
  const messages=['① 標本数をそろえた。違いを生むのは、選ばれる魚の範囲。','② 無作為抽出は群れ全体を対象にする。大きい魚だけなら、何回選び直しても小さい魚は入らない。',`③ 大きい50匹を全て量ると、平均は必ず${fmt(largeMean,2)}kg。全200匹の${fmt(truth,2)}kgとは違う。安定していても、偏った推定は残る。`,'結論：たくさん集めると「ばらつき」は小さくできる。でも、選び方の「偏り」は直らない。','身近な例：フォロワー1万人に聞いても、大学全体の意見を代表するとは限らない。人数より先に、誰が調査から外れているかを考えよう。'];
  q('[data-bias-insight]').textContent=messages[reveal];q('[data-bias-reveal]').textContent=reveal===4?'↺ 説明を最初から':'次のポイント →';reveal=(reveal+1)%5;
 }
 function controls(){root.querySelectorAll('[data-bias-run],[data-bias-n],[data-bias-reset]').forEach(el=>el.disabled=busy);q('[data-bias-stop]').hidden=!busy;}
 async function run(count){if(busy)return;busy=true;stopping=false;controls();try{for(let k=0;k<count&&!stopping;k++){
   const samples={random:choose(population),large:choose(large)};
   for(const kind of ['random','large']){const ids=new Set(samples[kind].map(f=>f.id));q(`[data-lane="${kind}"]`).querySelectorAll('.bias-fish').forEach(el=>el.classList.toggle('selected',ids.has(+el.dataset.id)));q(`[data-tray="${kind}"]`).innerHTML=samples[kind].slice(0,8).map(f=>`<span class="bias-catch" title="${f.value}kg">${fishIcon}<small>${fmt(f.value,1)}</small></span>`).join('')+(n>8?`<span class="bias-more">+${n-8}匹</span>`:'');}
   q('[data-bias-status]').textContent=`両方から${n}匹を選択 → 重さを平均 → 2つの推定値を記録。${count>1?k+1+' / '+count+'回':''}`;
   await wait(count>1?55:400);
   const result={random:M.mean(samples.random.map(f=>f.value)),large:M.mean(samples.large.map(f=>f.value))};records.push(result);
   for(const kind of ['random','large'])q(`[data-latest="${kind}"]`).innerHTML=`${fmt(result[kind],2)}<small> kg</small>`;
   draw();await wait(count>1?25:100);
  }}finally{busy=false;controls();q('[data-bias-status]').textContent=stopping?'停止しました。記録は残っています。':records.length<20?'1回の結果だけでは判断できない。100回で、推定値の「集まり」を見よう。':n===50?`大きい50匹の側は、毎回${fmt(largeMean,2)}kg。ばらつきがなくても、母平均${fmt(truth,2)}kgからずれている。`:`各方法${records.length}回。次は匹数を増やそう。紫の集まりは、母平均へ近づくだろうか？`;}}
 function reset(){if(busy)return;records=[];reveal=0;root.querySelectorAll('.bias-fish.selected').forEach(el=>el.classList.remove('selected'));for(const kind of ['random','large']){q(`[data-latest="${kind}"]`).innerHTML='—<small> kg</small>';q(`[data-tray="${kind}"]`).innerHTML='<span>選ばれた魚がここに並ぶ</span>';}
 q('[data-bias-insight]').textContent=n===50?'大きい50匹を全て量る。毎回同じ答えなら、正しいと言える？':'次は20匹、50匹へ。同じ選び方のまま、記録を作り直して比べよう。';q('[data-bias-reveal]').textContent='なぜ、違う？ →';q('[data-bias-status]').textContent=`${n}匹ずつで、新しく比較。選び方はそのまま。`;draw();}
 root.querySelectorAll('[data-bias-run]').forEach(b=>b.addEventListener('click',()=>run(+b.dataset.biasRun)));on('[data-bias-stop]','click',()=>{stopping=true;});on('[data-bias-n]','change',()=>{n=+q('[data-bias-n]').value;reset();});on('[data-bias-reset]','click',reset);on('[data-bias-reveal]','click',insight);draw();
}
function week10SampleMarkup(values,variance,levels){
 const unit=variance?'kg':'点';
 return `<div class="w10-sample-controls">
  <button class="primary" type="button" data-change>新しい標本を引く ↻</button>
  ${levels}
  <details data-edit-sample><summary>数値を編集</summary><label>2〜100個の値（${unit}）<textarea data-values rows="2">${values.join(', ')}</textarea></label>
  <button type="button" data-apply>この数値で計算</button></details></div>
  <p class="error" data-error role="alert"></p>
  <div class="w10-sample-view"><section class="w10-sample-visual" aria-labelledby="w10-sample-heading">
  <h2 id="w10-sample-heading">${variance?'マグロの重さ':'練習得点'} <small data-sample-count></small></h2>
  <ol data-visual-sample aria-label="${variance?'マグロの重さ':'練習得点'}"></ol>
  <p data-sample-key class="w10-sample-key"></p></section><div class="chart" data-chart></div></div>`;
}
function drawWeek10Sample(values,variance){
 const scale=Math.max(variance?65:35,...values.map(Math.abs));
 const sample=q('[data-visual-sample]');
 sample.classList.toggle('long-sample',values.length>8);
 sample.tabIndex=values.length>8?0:-1;
 q('[data-sample-count]').textContent=values.length+(variance?'尾':'回');
 q('[data-sample-key]').textContent=values.some(v=>v<0)?'長さは値の絶対値に比例。':variance?'胴の長さは重さに比例。':'線の長さは得点に比例。';
 const bar='='.repeat(160);
 sample.innerHTML=values.map((value,i)=>{
  const start=variance?'&gt;&lt;(':'[', end=variance?'o&gt;':']';
  return `<li data-sample-value="${value}"><span class="w10-sample-index" aria-hidden="true">${i+1}</span>
    <samp aria-hidden="true"><span>${start}</span><span class="w10-sample-length" style="--sample-ratio:${Math.abs(value)/scale}">${bar}</span><span>${end}</span></samp>
    <strong>${esc(value)}<small>${variance?'kg':'点'}</small></strong></li>`;
 }).join('');
}
function newWeek10Sample(previous,variance){
 const center=variance?50:20, sigma=variance?4.5:4, min=variance?1:0;
 const next=previous.map(()=>Math.max(min,Math.round(center+sigma*M.normal())));
 if(next.every(v=>v===next[0])||next.every((v,i)=>v===previous[i]))next[0]++;
 return next;
}
function meanOrVariance(){const variance=mode==='variance-ci',test=mode==='test',visual=week===10&&!test;let values=week===10?(variance?[47,49,50,51,53]:[18,19,20,21,22]):test?[180,185,190,195,200]:[24,28,30,32,36],variant=0;
 const levels='<label>信頼係数 <select data-confidence><option value="0.90">90%</option><option selected value="0.95">95%</option><option value="0.99">99%</option></select></label>';
 const legacyLevels=test?'<label>H₀の母平均 <input data-target type="number" value="200"></label><label>H₁の向き <select data-side><option value="two">異なる（両側）</option><option value="less">小さい（下側）</option><option value="greater">大きい（上側）</option></select></label><label>α <select data-confidence><option value="0.95">0.05</option><option value="0.99">0.01</option><option value="0.90">0.10</option></select></label>':levels;
 const legacyEditor=`<details open><summary>数値を変えてみる</summary><label>独立な正規モデルの標本（2〜100個）<textarea data-values>${values.join(', ')}</textarea></label><div class="controls"><button class="primary" data-apply>この数値で計算</button><button data-change>別の練習の数値</button>${legacyLevels}</div></details><p class="error" data-error></p><div class="chart" data-chart></div>`;
 shell(test?'仮説 → T → p → 判断':variance?'偏差二乗和から、母分散の区間へ':'練習得点から、母平均の区間へ',test?'A t test with editable data':variance?'Variance interval and chi-square lookup':'Mean interval and t-table lookup',test?'架空の飲料の表示200mLと、標本平均に差があるか？ 仮説と有意水準はデータを見る前に決めます。':variance?'標本を引き直すと、母分散の区間はどう変わる？':'練習得点を引き直して、母平均の区間を比べよう。',
   (visual?week10SampleMarkup(values,variance,levels):legacyEditor)+`<div data-work></div><section data-lookup></section><p class="resource">${link(variance?'chi':'t',variance?'カイ二乗分布表':'t分布表')}</p>`);
 if(visual)root.classList.add('w10-ascii-lab','w10-sample-lab');
 function draw(){if(visual)drawWeek10Sample(values,variance);const s=M.summary(values),confidence=+q('[data-confidence]').value,alpha=1-confidence;if(s.ss===0){q('[data-error]').textContent='全て同じ値なので、標本からの標準誤差が0です。異なる値を含めてください。';q('[data-work]').innerHTML='';q('[data-lookup]').innerHTML='';q('[data-chart]').innerHTML=dots(values);return;}q('[data-error]').textContent='';
  if(test){const target=+q('[data-target]').value,side=q('[data-side]').value;if(!Number.isFinite(target))return;const T=(s.mean-target)/s.se,p=side==='two'?2*(1-M.tCdf(Math.abs(T),s.df)):side==='less'?M.tCdf(T,s.df):1-M.tCdf(T,s.df),crit=M.tq(side==='two'?alpha/2:alpha,s.df),reject=p<alpha;const bound=side==='two'?[-Math.abs(T),Math.abs(T)]:side==='less'?[T,20]:[-20,T];q('[data-chart]').innerHTML=curve({df:s.df,lo:bound[0],hi:bound[1],tails:true,mark:T,critical:side==='two'?[-crit,crit]:[side==='less'?-crit:crit],unit:'T',label:'色の面積＝p値 ／ 赤の破線＝棄却域の境界'});q('[data-work]').innerHTML=steps(`n＝${s.n}、平均${fmt(s.mean)}、不偏分散${fmt(s.s2)}。<br>H₀：μ＝${target}。H₁：${side==='two'?'μ≠':side==='less'?'μ＜':'μ＞'}${target}。α＝${fmt(alpha,2)}`,math(String.raw`T=\frac{\bar X-\mu_0}{\sqrt{\widehat{\sigma_x^2}/n}}`,'T＝(標本平均−H₀の母平均)÷標本平均の標準誤差'),math(`T=\\frac{${fmt(s.mean)}-${target}}{\\sqrt{${fmt(s.s2)}/${s.n}}}=${fmt(T)}`,'T＝'+fmt(T)),`<p class="answer">p ≈ ${fmt(p,5)} ／ ${reject?'H₀を棄却':'H₀を棄却できない'}</p><p>${reject?'選んだモデルの下で、H₀に反する証拠がある。':'差がないと証明したわけではない。'} p値はH₀が正しい確率ではない。</p>`);q('[data-lookup]').innerHTML=lookupT(s.df,side==='two'?alpha/2:alpha);
  }else if(variance){const a=alpha/2,high=Number(M.chiq(a,s.df).toFixed(4)),low=Number(M.chiq(1-a,s.df).toFixed(4)),lower=s.ss/high,upper=s.ss/low;q('[data-chart]').innerHTML=intervalPlot(s.s2,lower,upper,`${Math.round(confidence*100)}%の母分散の区間 ／ 中央の点は不偏分散`);q('[data-work]').innerHTML=steps(`n＝${s.n}、自由度${s.df}、偏差二乗和${fmt(s.ss)}。正規母集団を仮定。`,math(String.raw`\left[\frac{\sum(X_i-\bar X)^2}{\chi^2_{\alpha/2}(n-1)},\frac{\sum(X_i-\bar X)^2}{\chi^2_{1-\alpha/2}(n-1)}\right]`,'下限＝偏差二乗和÷大きいχ²値、上限＝偏差二乗和÷小さいχ²値'),math(`\\left[\\frac{${fmt(s.ss)}}{${high}},\\frac{${fmt(s.ss)}}{${low}}\\right]`,'偏差二乗和 '+fmt(s.ss)+' を '+high+' と '+low+' で割る'),`<p class="answer">${fmt(lower)} 〜 ${fmt(upper)}</p><p>求めたのは母分散。単位は元の単位の二乗。右側${fmt(a,3)}と${fmt(1-a,3)}を読む。</p>`);q('[data-lookup]').innerHTML=lookupChi(s.df,a);
  }else{const a=alpha/2,critical=Number(M.tq(a,s.df).toFixed(4)),margin=critical*s.se,lo=s.mean-margin,hi=s.mean+margin;q('[data-chart]').innerHTML=intervalPlot(s.mean,lo,hi,`${Math.round(confidence*100)}%の母平均の信頼区間 ／ 個々の得点の範囲ではない`);q('[data-work]').innerHTML=steps(`n＝${s.n}、平均${fmt(s.mean)}、不偏分散${fmt(s.s2)}。<br>標準誤差${fmt(s.se)}、自由度${s.df}。`,math(String.raw`\bar X\pm t_{\alpha/2}(n-1)\sqrt{\widehat{\sigma_x^2}/n}`,'標本平均 ± tの境界 × 標準誤差'),math(`${fmt(s.mean)}\\pm${critical}\\sqrt{${fmt(s.s2)}/${s.n}}=${fmt(s.mean)}\\pm${fmt(margin)}`,'平均 '+fmt(s.mean)+' ± 幅 '+fmt(margin)),`<p class="answer">${fmt(lo)} 〜 ${fmt(hi)}</p><p>${Math.round(confidence*100)}%は、同じ区間の作り方を繰り返したときの被覆率。今回の母平均の確率とは区別する。</p>`);q('[data-lookup]').innerHTML=lookupT(s.df,a);}
  renderMath();
 }
 on('[data-apply]','click',()=>{
  try{values=parseValues(q('[data-values]').value);const edit=q('[data-edit-sample]');if(edit){edit.open=false;edit.querySelector('summary').focus();}draw();}
  catch(e){q('[data-error]').textContent=e.message;}
 });
 on('[data-change]','click',()=>{
  variant++;values=visual?newWeek10Sample(values,variance):test?(variant%2?[190,195,200,205,210]:[185,188,190,192,195]):variant%2?[26,28,30,32,34]:[24,28,30,32,36];
  q('[data-values]').value=values.join(', ');const edit=q('[data-edit-sample]');if(edit)edit.open=false;draw();
 });
 for(const sel of ['[data-confidence]','[data-target]','[data-side]'])on(sel,'input',draw);
 hoverTable(q('[data-lookup]'));draw();
}
function coverage(){let records=[],timer=null;shell('95％の区間を、100回作る','Repeated confidence intervals','真の母平均は動かず、標本と区間が動きます。正規母集団から標本を取り直し、tで区間を作ります。',`<div class="controls"><label>標本数 n <select data-n><option>5</option><option selected>10</option><option>30</option></select></label><label>信頼係数 <select data-level><option value="0.9">90%</option><option value="0.95" selected>95%</option><option value="0.99">99%</option></select></label><button class="primary" data-run="1">1標本</button><button data-run="100">100標本を順に</button><button data-reset>リセット</button></div><p class="given">仮想の正規母集団：母平均50、母標準偏差10。区間を作るときは母分散を未知として扱う。</p><p class="coverage-summary" data-status></p><div class="legend"><span><i class="key teal"></i>母平均50を含む</span><span><i class="key gray"></i>含まない</span></div><div class="chart" data-chart></div><div data-work></div>`);
 function draw(){const level=+q('[data-level]').value,n=+q('[data-n]').value,t=M.tq((1-level)/2,n-1);let yes=0;records.forEach(r=>{r.lo=r.mean-t*r.se;r.hi=r.mean+t*r.se;r.cover=r.lo<=50&&r.hi>=50;if(r.cover)yes++;});const last=records.slice(-22),min=0,max=100,X=x=>60+(Math.max(min,Math.min(max,x))-min)/(max-min)*700;let b=`<text x="35" y="25" font-size="19">最後の22区間 ／ 母平均50はオレンジの線</text>`+line(X(50),40,X(50),302,'#be7138',3,'5 5');last.forEach((r,i)=>{const y=47+i*11.4;b+=line(X(r.lo),y,X(r.hi),y,r.cover?'#217d79':'#a9b4b7',3)+`<circle cx="${X(r.mean)}" cy="${y}" r="3" fill="${r.cover?'#217d79':'#a9b4b7'}"/>`;});b+=[0,25,50,75,100].map(x=>`<text x="${X(x)}" y="330" text-anchor="middle" font-size="20">${x}</text>`).join('');q('[data-chart]').innerHTML=svg(b);q('[data-status]').textContent=records.length?`${records.length}区間のうち ${yes}本が母平均を含む（${percent(yes/records.length)}）。有限回では、ぴったり${Math.round(level*100)}%とは限らない。`:'まず、1本の区間を作ってみよう。';if(records.length){const r=records.at(-1);q('[data-work]').innerHTML=steps(`最新のn＝${n}、平均${fmt(r.mean)}、標準誤差${fmt(r.se)}`,math(String.raw`\bar X\pm t_{\alpha/2}(n-1)\sqrt{\widehat{\sigma_x^2}/n}`,'平均 ± tの境界 × 標準誤差'),math(`${fmt(r.mean)}\\pm${fmt(t,4)}\\times${fmt(r.se)}`,'平均 '+fmt(r.mean)+' ± '+fmt(t,4)+' × '+fmt(r.se)),`最新の区間：${fmt(r.lo)}〜${fmt(r.hi)}。<br>${r.cover?'今回は50を含む。':'今回は50を含まない。'} 50自体が動いているわけではない。`);renderMath();}}
 function stop(){clearInterval(timer);timer=null;root.querySelectorAll('[data-run]').forEach(b=>b.disabled=false);}
 function one(){const n=+q('[data-n]').value,s=M.summary(Array.from({length:n},()=>50+10*M.normal()));records.push({mean:s.mean,se:s.se});draw();}
 root.querySelectorAll('[data-run]').forEach(b=>b.addEventListener('click',()=>{if(timer)return;let left=+b.dataset.run;root.querySelectorAll('[data-run]').forEach(b=>b.disabled=true);one();if(!--left){stop();return;}timer=setInterval(()=>{one();if(!--left)stop();},55);}));on('[data-reset]','click',()=>{stop();records=[];q('[data-work]').innerHTML='';draw();});on('[data-n]','change',()=>{stop();records=[];q('[data-work]').innerHTML='';draw();});on('[data-level]','change',()=>{stop();draw();});draw();}
function tea(){let actual=[],selected=new Set(),shown=false,counts=Array(5).fill(0),timer=null;const combinations=[];for(let a=0;a<5;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<7;c++)for(let d=c+1;d<8;d++)combinations.push([a,b,c,d]);const theory=[1,16,36,16,1].map(x=>x/70);
 shell('紅茶が先？ ミルクが先？','The lady tasting tea · eight cups, choose four','8杯中4杯がミルク先。ミルク先と思う4杯を選ぼう。「4杯ずつ」という条件付きなので、独立な8回の二項実験とは違います。',`<div class="given">H₀：味で区別できず、4杯を無作為に選ぶ。選び方は全部で₈C₄＝70通り。</div><div class="cups" data-cups></div><div class="controls"><button class="primary" data-reveal>4杯を選んで答え合わせ</button><button data-new>新しい8杯</button><button data-run="1">偶然の1回</button><button data-run="100">偶然の100回を順に</button></div><p class="status" data-status></p><div class="legend"><span><i class="key teal"></i>実際の割合</span><span><i class="key orange"></i>H₀での正確な確率</span></div><div class="chart" data-chart></div><div data-work></div>`);
 function newCups(){actual=combinations[Math.floor(Math.random()*70)];selected=new Set();shown=false;draw();}
 function draw(){q('[data-cups]').innerHTML=Array.from({length:8},(_,i)=>{const chosen=selected.has(i),truth=actual.includes(i),ok=chosen===truth;return `<button class="cup ${shown?(ok?'correct':'wrong'):''}" data-cup="${i}" aria-pressed="${chosen}"><svg viewBox="0 0 60 45" aria-hidden="true"><path d="M8 7h36v22c0 15-36 15-36 0zM44 10h6c12 0 12 17-6 17" fill="${chosen?'#d3ad78':'#eee8db'}" stroke="#5b777d" stroke-width="2"/></svg><span>${i+1}</span>${shown?`<small>${truth?'ミルク先':'紅茶先'}</small>`:''}</button>`;}).join('');q('[data-reveal]').disabled=selected.size!==4||shown;const total=counts.reduce((s,v)=>s+v,0);q('[data-chart]').innerHTML=barPlot(counts.map(x=>total?x/total:0),['0正解','2正解','4正解','6正解','8正解'],{other:theory,max:1,title:'正解数は偶数だけ ／ オレンジは常に同じ正確な確率'});if(!shown)q('[data-status]').textContent=`4杯を選ぼう：現在${selected.size}杯。`;
 root.querySelectorAll('[data-cup]').forEach(b=>b.addEventListener('click',()=>{if(shown||timer)return;const i=+b.dataset.cup;if(selected.has(i))selected.delete(i);else if(selected.size<4)selected.add(i);draw();}));}
 function evaluate(){const match=[...selected].filter(i=>actual.includes(i)).length,correct=2*match;shown=true;counts[match]++;draw();const tail=theory.slice(match).reduce((s,p)=>s+p,0);q('[data-status]').textContent=`${correct}/8正解。H₀で同じかそれ以上の正解になる確率は${percent(tail)}。`;q('[data-work]').innerHTML=steps('8杯のうちミルク先4杯。その4杯を選ぶ。',math(String.raw`{}_8C_4=\frac{8!}{4!4!}=70`,'8個から4個を選ぶ組合せ＝70通り'),math(String.raw`\Pr(8\text{杯すべて正解}\mid H_0)=\frac1{70}\approx0.01429`,'全て正解する偶然の確率＝1÷70'),`<p class="answer">全部正解なら約1.43％</p><p>今回${correct}正解の片側p値は${percent(tail)}。設計に合った「同じか、もっと極端」を数える。H₀が正しい確率ではない。</p>`);renderMath();}
 on('[data-reveal]','click',evaluate);on('[data-new]','click',()=>{if(!timer){q('[data-work]').innerHTML='';newCups();}});root.querySelectorAll('[data-run]').forEach(b=>b.addEventListener('click',()=>{if(timer)return;let left=+b.dataset.run;root.querySelectorAll('[data-run]').forEach(b=>b.disabled=true);const one=()=>{actual=combinations[Math.floor(Math.random()*70)];selected=new Set(combinations[Math.floor(Math.random()*70)]);evaluate();};one();if(!--left){root.querySelectorAll('[data-run]').forEach(b=>b.disabled=false);return;}timer=setInterval(()=>{one();if(!--left){clearInterval(timer);timer=null;root.querySelectorAll('[data-run]').forEach(b=>b.disabled=false);}},65);}));newCups();}
function proportions(){shell('二つの母比率に、差がある？','Two-proportion z test','架空の独立な無作為標本。H₀：二つの母比率は等しい。H₁：異なる。両側5％で確認します。',`<div class="controls"><label>Aの人数 <input type="number" min="1" max="10000" data-n1 value="50"></label><label>Aの支持人数 <input type="number" min="0" data-a value="20"></label><label>Bの人数 <input type="number" min="1" max="10000" data-n2 value="50"></label><label>Bの支持人数 <input type="number" min="0" data-b value="30"></label><button data-change>別の練習の数値</button></div><p class="error" data-error></p><div class="chart" data-chart></div><div data-work></div><p class="resource">${link('normal','標準正規分布表')}</p>`);
 function draw(){const n1=+q('[data-n1]').value,n2=+q('[data-n2]').value,a=+q('[data-a]').value,b=+q('[data-b]').value;if(![n1,n2,a,b].every(Number.isInteger)||n1<=0||n2<=0||a<0||b<0||a>n1||b>n2){q('[data-error]').textContent='人数は整数で、支持人数は0〜その群の人数にしてください。';return;}const p1=a/n1,p2=b/n2,p=(a+b)/(n1+n2),se=Math.sqrt(p*(1-p)*(1/n1+1/n2));if(se===0||Math.min(n1*p,n1*(1-p),n2*p,n2*(1-p))<5){q('[data-error]').textContent='正規近似には各群の期待する支持・不支持人数が十分必要です。この例では各5以上を目安とし、別の数値を選んでください。';q('[data-work]').innerHTML='';return;}q('[data-error]').textContent='';const Z=(p2-p1)/se,pvalue=2*(1-M.normalCdf(Math.abs(Z)));q('[data-chart]').innerHTML=curve({lo:-Math.abs(Z),hi:Math.abs(Z),tails:true,mark:Z,critical:[-1.96,1.96],unit:'Z',label:'色の面積＝両側p値 ／ 赤破線＝±1.96'});q('[data-work]').innerHTML=steps(`A：${a}/${n1}＝${fmt(p1)}。B：${b}/${n2}＝${fmt(p2)}。<br>全体p＝(${a}＋${b})÷(${n1}＋${n2})＝${fmt(p)}`,math(String.raw`Z=\frac{p_2-p_1}{\sqrt{p(1-p)(1/n_1+1/n_2)}}`,'Z＝(Bの標本比率−Aの標本比率)÷H₀での標準誤差'),math(`Z=\\frac{${fmt(p2)}-${fmt(p1)}}{\\sqrt{${fmt(p)}(1-${fmt(p)})(1/${n1}+1/${n2})}}=${fmt(Z)}`,'Z＝'+fmt(Z)),`<p class="answer">p ≈ ${fmt(pvalue,5)} ／ ${pvalue<.05?'H₀を棄却':'H₀を棄却できない'}</p><p>母比率の差についての正規近似。差の原因や重要性を自動的に示すわけではない。</p>`);renderMath();}
 for(const sel of ['[data-n1]','[data-n2]','[data-a]','[data-b]'])on(sel,'input',draw);on('[data-change]','click',()=>{q('[data-a]').value=q('[data-a]').value==='20'?'22':'20';q('[data-b]').value=q('[data-a]').value==='22'?'28':'30';draw();});draw();}
function regression(){
 const isLine=mode==='line',isPairs=mode==='pairs',nba=!isPairs&&week===12?window.StatsBNbaSeason:null;
 const initial=nba?nba.players.map(player=>[player.minutes,player.points]):isPairs?[[5,30],[10,35],[15,44],[20,48],[25,58]]:[[10,8],[15,9],[20,16],[25,16],[30,24],[35,23]];
 let points=[...initial],named=Boolean(nba),manualA=nba?8:2,manualB=nba ? .5 : .4;
 let outcome='points';
 const compare=nba && mode==='output';
 const playerLabel=i=>named?nba.players[i]?.label:null;
 const chartDescription=()=>isPairs?'匿名の練習データ':named?'NBA選手のシーズン平均':'授業用の練習データ';
 root.classList.add('regression-lab');
 shell(isLine?'直線を動かして、残差を見る':isPairs?'匿名のペアデータを、散布図へ':'散布図から、回帰の出力を読む','Simple regression with editable pairs',isPairs?'名前を付けず、練習分数と打鍵数など同じ人・同じ回の二つの値を一組ずつ入力。入力はこのページ内だけです。':nba?`1点は1選手。xは平均出場時間（分／試合）、yは${compare?'平均得点または平均アシスト数':'平均得点（点／試合）'}。<small> <a href="${nba.source}" target="_blank" rel="noopener">NBA.com · ${nba.season} レギュラーシーズン · ${nba.accessed} 閲覧 ↗</a></small>`:'練習用のデータ。xは出場時間（分）、yは得点。',`${compare?`<div class="controls" aria-label="NBAの6選手">
   <button data-outcome="points" class="primary" aria-pressed="true">得点</button>
   <button data-outcome="assists" aria-pressed="false">アシスト</button>
   <output data-model-r2></output>
 </div>`:''}<details ${isLine||compare?'':'open'}><summary>数値を変えてみる（1行にx,y）</summary><textarea data-pairs>${points.map(p=>p.join(', ')).join('\n')}</textarea><div class="controls"><button class="primary" data-apply>このペアで計算</button><button data-change>別の練習データ</button><button data-outlier>外れ値を1点追加</button>${nba?'<button data-reset-roster>NBAの6選手に戻す</button>':''}</div></details>${isLine?`<div class="controls"><label>切片 a <input data-intercept type="range" min="-10" max="20" step="0.05" value="${manualA}"><output data-a-label>${manualA}</output></label><label>傾き b <input data-slope type="range" min="-1" max="2" step="0.01" value="${manualB}"><output data-b-label>${manualB}</output></label><button data-fit>最小二乗法の直線にする</button></div>`:''}<p class="error" data-error></p><div class="regression-view"><div class="regression-plot"><div class="chart" data-chart></div><p class="note">縦の線が残差。散布図の空いている位置をクリックすると、点を追加できます。</p></div><div class="regression-current"><div data-current-fit></div><div><p><ruby>残差<rt>ざんさ</rt></ruby><ruby>二乗和<rt>にじょうわ</rt></ruby> <small>Residual sum of squares</small></p><strong data-current-sse></strong></div></div></div><div data-output></div><div data-work></div>`);
 function draw(){const r=M.regression(points);if(!Number.isFinite(r.b)||!Number.isFinite(r.r2)){q('[data-error]').textContent='xとyに、それぞればらつきがある3組以上のペアを入れてください。';return;}q('[data-error]').textContent='';const a=isLine?manualA:r.a,b=isLine?manualB:r.b;
 if(compare){
   q('[data-model-r2]').textContent='R² = '+fmt(r.r2,4);
   for(const button of root.querySelectorAll('[data-outcome]')){
     const active=named && points.length===nba.players.length && button.dataset.outcome===outcome;
     button.classList.toggle('primary',active);
     button.setAttribute('aria-pressed',String(active));
   }
 }
 const xValues=points.map(([x])=>x),yValues=points.map(([,y])=>y);
 const xPadding=Math.max(2,(Math.max(...xValues)-Math.min(...xValues))*.14);
 const xmin=Math.min(...xValues)-xPadding,xmax=Math.max(...xValues)+xPadding;
 const showingAssists=named && outcome==='assists' && points.length===nba.players.length;
 const ymin=showingAssists?0:Math.min(...yValues,a+b*xmin,a+b*xmax)-3;
 const ymax=showingAssists?12:Math.max(...yValues,a+b*xmin,a+b*xmax)+4;
 const X=x=>65+(x-xmin)/(xmax-xmin)*700,Y=y=>250-(y-ymin)/(ymax-ymin)*190;let graph=`<text x="35" y="28" font-size="20">${chartDescription()} ／ 直線と残差</text>`+line(65,60,65,250)+line(65,250,780,250)+line(X(xmin),Y(a+b*xmin),X(xmax),Y(a+b*xmax),'#be7138',3);let ss=0;
 points.forEach(([x,y],i)=>{const fit=a+b*x;ss+=(y-fit)**2;const label=playerLabel(i);
  const dx=X(x)>620||i===1?-11:11;
  const dy=outcome==='assists'?[25,17,20,-14,-12,-10][i]:(i===1||i===4?-11:18);
  graph+=line(X(x),Y(y),X(x),Y(fit),'#be7138',2,'4 4')+`<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="#217d89"><title>${label?esc(label)+': ':''}x=${fmt(x)}, y=${fmt(y)}, 予測=${fmt(fit)}</title></circle>`;
  if(label)graph+=`<text x="${X(x)+dx}" y="${Y(y)+dy}" text-anchor="${dx<0?'end':'start'}" font-size="18" font-weight="430" fill="#556864" stroke="white" stroke-width="3" paint-order="stroke">${esc(label)}</text>`;
 });for(let i=0;i<5;i++){const x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;graph+=`<text x="${X(x)}" y="280" font-size="17" text-anchor="middle">${fmt(x,1)}</text><text x="55" y="${Y(y)+5}" text-anchor="end" font-size="17">${fmt(y,1)}</text>`;}graph+=`<text x="750" y="325" text-anchor="end" font-size="18">${isPairs?'x：練習分数など':'x：出場時間（分）'}</text><text x="65" y="52" font-size="17">${isPairs?'y：打鍵数など':outcome==='assists'?'y：アシスト（本）':'y：得点'}</text>`;q('[data-chart]').innerHTML=svg(graph);
 q('[data-chart] svg').addEventListener('click',e=>{const rect=e.currentTarget.getBoundingClientRect(),px=(e.clientX-rect.left)/rect.width*820,py=(e.clientY-rect.top)/rect.height*340;if(px<65||px>765||py<60||py>250||points.length>=50)return;points.push([Number(((px-65)/700*(xmax-xmin)+xmin).toFixed(1)),Number(((250-py)/190*(ymax-ymin)+ymin).toFixed(1))]);sync();draw();});
 const equation=`${fmt(a,4)}${b<0?'-':'+'}${fmt(Math.abs(b),4)}x`;
 q('[data-current-fit]').innerHTML=math(`\\widehat y=${equation}`,`予測y＝${equation}`);
 q('[data-current-sse]').textContent=fmt(ss);
 q('[data-output]').innerHTML=`<div class="table-wrap"><table><thead><tr><th>観測数</th><th>R²</th><th>調整済みR²</th><th>傾き</th><th>標準誤差</th><th>t値</th><th>p値</th></tr></thead><tbody><tr><td>${r.n}</td><td>${fmt(r.r2,4)}</td><td>${fmt(r.adjusted,4)}</td><td>${fmt(r.b,4)}</td><td>${fmt(r.se,4)}</td><td>${fmt(r.t,4)}</td><td>${fmt(r.p,5)}</td></tr></tbody></table></div><p class="note">Excel形式で読む、同じデータの最小二乗法による数値計算。実際のExcel画面ではありません。</p>`;
 q('[data-work]').innerHTML=steps(`n＝${r.n}、xの平均${fmt(r.xm)}、yの平均${fmt(r.ym)}`,math(String.raw`y_i=a+bx_i+u_i`,'y＝切片a＋係数b×x＋誤差'),math(`\\widehat y=${equation}`,`予測y＝${equation}`)+`<p>この直線の残差二乗和：${fmt(ss)}。最小二乗法なら${fmt(r.sse)}。</p>`,`<p class="answer">xが1増えると、予測yは${fmt(b,3)}変わる</p><p>出力表の係数検定：${r.p<.05?'5％で傾き0を棄却':'5％で傾き0を棄却できない'}。有意性と因果を混同しない。</p>`);if(isLine){q('[data-a-label]').textContent=fmt(a);q('[data-b-label]').textContent=fmt(b);}renderMath();}
 function sync(){q('[data-pairs]').value=points.map(p=>p.join(', ')).join('\n');}
 function loadRoster(key){
   outcome=key;
   points=nba.players.map(player=>[player.minutes,player[key]]);
   named=true;
   sync();
   draw();
 }
 for(const button of root.querySelectorAll('[data-outcome]')){
   button.addEventListener('click',()=>loadRoster(button.dataset.outcome));
 }
 on('[data-apply]','click',()=>{try{const rows=q('[data-pairs]').value.trim().split(/\n+/).map(l=>parseValues(l,2,2));if(rows.length<3||rows.length>50)throw Error('3〜50組のペアを入力してください。');points=rows;named=false;draw();}catch(e){q('[data-error]').textContent=e.message;}});
 on('[data-change]','click',()=>{outcome='points';points=[[10,15],[15,8],[20,18],[25,9],[30,17]];named=false;sync();draw();});on('[data-reset-roster]','click',()=>loadRoster(outcome));on('[data-outlier]','click',()=>{if(points.length>=50)return;points.push([Math.max(...points.map(p=>p[0]))+5,Math.max(...points.map(p=>p[1]))+35]);sync();draw();});on('[data-fit]','click',()=>{const r=M.regression(points);manualA=r.a;manualB=r.b;q('[data-intercept]').value=manualA;q('[data-slope]').value=manualB;draw();});on('[data-intercept]','input',()=>{manualA=+q('[data-intercept]').value;draw();});on('[data-slope]','input',()=>{manualB=+q('[data-slope]').value;draw();});draw();}
function interpretation(){const cases=[
 {q:'回帰係数のp値は0.30。「関係がないことが証明された」？',choices:['そのとおり','十分な証拠がない、と読む'],correct:1,why:'pが大きいことは、関係がないと証明したことではない。標本数や誤差にも注目する。'},
 {q:'予測得点＝2＋0.6×出場時間。「1分増で予測得点が0.6点増」？',choices:['この式の読み方として正しい','必ず現実にも0.6点増える'],correct:0,why:'係数は直線上の予測の変化。因果効果を保証するわけではない。'},
 {q:'母平均50kg、標準偏差10kgの魚。分散の単位は？',choices:['kg','kg²'],correct:1,why:'標準偏差は元の単位、分散はその二乗。CV＝10/50＝0.20。'},
 {q:'調整済みR²が−0.20。次にするのは？',choices:['変数・モデル・データを見直す','そのまま強い予測力があると報告'],correct:0,why:'少ない説明力や小さい自由度が反映され得る。負の値をよい当てはまりとは読まない。'},
 {q:'勝ち1・負け0の勝率を、直線で予測したら1.2になった。',choices:['120％の勝率と読む','二値の結果に合う手法を検討'],correct:1,why:'0〜1の範囲を考慮する別のモデルを通常検討する。'},
 {q:'暑い日にアイスも熱中症も増えた。「アイスが原因」？',choices:['散布図だけでは言えない','高い相関なら原因と証明できる'],correct:0,why:'気温など、両方に関係する変数を考える。相関と因果は違う。'},
 {q:'対象は今日のクラス全員。その全員の数値を測った。',choices:['そのクラスの平均は直接計算できる','必ず標本推定をする必要がある'],correct:0,why:'同じ有限母集団の全数なら平均は既知。全国や将来の学生へ広げると別の推測になる。'}
 ];let index=0,answered=false;shell('この結論、言い過ぎていない？','Seven interpretation checks','まず自分で説明を選び、理由を一言考えてから答えを見る。どれも授業用の新しい例です。',`<p class="given" data-question></p><div class="choices" data-choices></div><div class="quiz-feedback" data-feedback>説明を選んでください。</div><div class="controls"><button data-next>次の場面 →</button></div><div class="chart" data-chart></div>`);
 function draw(){answered=false;const c=cases[index];q('[data-question]').textContent=`${index+1}/7：${c.q}`;q('[data-choices]').innerHTML=c.choices.map((v,i)=>`<button data-choice="${i}">${v}</button>`).join('');q('[data-feedback]').textContent='説明を選んでください。';q('[data-chart]').innerHTML=index===2?barPlot([10,100],['標準偏差 kg','分散 kg²'],{title:'同じばらつきを、別の単位で表す'}):index===5?svg(`<text x="410" y="60" text-anchor="middle" font-size="30">気温</text>${line(370,90,200,210,'#be7138',4)}${line(450,90,620,210,'#be7138',4)}<text x="190" y="255" text-anchor="middle" font-size="26">アイス売上</text><text x="630" y="255" text-anchor="middle" font-size="26">熱中症</text>`):curve({lo:-1.96,hi:1.96,mark:1.1,label:'計算結果と、そこから言えることを分ける',unit:'例の標準化された値'});root.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{answered=true;const correct=+b.dataset.choice===c.correct;q('[data-feedback]').textContent=(correct?'✓ ':'もう一度考えよう：')+c.why;}));}on('[data-next]','click',()=>{index=(index+1)%cases.length;draw();});draw();}
function chooseMethod(){const cases=[{q:'架空のロボ電池16個。母標準偏差8時間は既知。母平均の区間を作る。',answer:'Z',why:'母分散が既知なので、標準正規分布の境界を使う。'},{q:'架空の5試合の得点。母分散は未知、正規モデル。母平均の区間を作る。',answer:'t',why:'不偏分散から標準誤差を推定し、自由度n−1のt分布を使う。'},{q:'架空の機械の応答時間。正規モデル。母分散の区間を作る。',answer:'χ²',why:'平均ではなく母分散を求める。偏差二乗和と二つのカイ二乗境界を使う。'}];let index=0;shell('条件から、使う分布を選ぶ','Choose the quantity before the formula','数値を代入する前に、何が既知で、何を推定したいかを読む。',`<p class="given" data-question></p><div class="choices">${['Z','t','χ²'].map(v=>`<button data-method="${v}">${v}</button>`).join('')}</div><div class="quiz-feedback" data-feedback>分布を選んでください。</div><button data-next>次の条件 →</button><div class="chart" data-chart></div>`);function draw(){const c=cases[index];week10Art(['battery','hoop','tuna'][index]);q('[data-question]').textContent=c.q;q('[data-feedback]').textContent='分布を選んでください。';q('[data-chart]').innerHTML=curve({label:'まず、分布の名前を選ぶ',unit:'境界を読む軸'});}root.querySelectorAll('[data-method]').forEach(b=>b.addEventListener('click',()=>{const c=cases[index];q('[data-feedback]').textContent=(b.dataset.method===c.answer?'✓ ':'正しくは'+c.answer+'：')+c.why;q('[data-chart]').innerHTML=curve({df:c.answer==='t'?4:c.answer==='χ²'?4:null,chi:c.answer==='χ²',label:c.answer+'を選ぶ：'+c.why,unit:c.answer});}));on('[data-next]','click',()=>{index=(index+1)%cases.length;draw();});draw();}
function review(){let kind='binomial',variant=0,visible=false;shell('式を選んでから、解いてみよう','New-number review problems','宿題や過去の試験の解答ではない、新しい練習です。最初は問題だけを読み、必要なら公式、最後に代入と答えを開きます。',`<div class="controls"><label>分野 <select data-kind><option value="binomial">二項分布</option><option value="normal">正規分布表</option><option value="ci">母平均の信頼区間</option><option value="test">t検定</option></select></label><button data-change>数値を変えて新しい問題</button><button class="primary" data-answer>代入と答えを表示</button></div><p class="given" data-question></p><div class="chart" data-chart></div><div data-work></div><p class="resource">${link('normal','標準正規分布表')} ${link('t','t分布表')}</p>`);
 function draw(){kind=q('[data-kind]').value;const n=variant%2?5:6,p=.5,k=variant%2?3:4;let question,formula,sub,answer,chart;
 if(kind==='binomial'){const prob=M.choose(n,k)*p**n;question=`架空の独立なシュート${n}本、成功率0.5。ちょうど${k}本成功する確率と、成功数の期待値・分散を求めよ。`;formula=math(String.raw`\Pr(X=x)={}_nC_x\pi^x(1-\pi)^{n-x}`,'二項分布：組合せ×成功確率の積×失敗確率の積');sub=math(`\\Pr(X=${k})={}_${n}C_${k}(0.5)^${k}(0.5)^${n-k}=${fmt(prob,6)}`,'確率＝'+fmt(prob,6));answer=`<p class="answer">${percent(prob)}</p><p>E(X)＝${n/2}、Var(X)＝${n/4}。</p>`;chart=barPlot(Array.from({length:n+1},(_,i)=>M.choose(n,i)*.5**n),Array.from({length:n+1},(_,i)=>String(i)),{highlight:k,title:'求める成功数の棒を、オレンジで強調'});
 }else if(kind==='normal'){const x=variant%2?167.5:170,z=(x-160)/5,prob=Number((1-M.normalCdf(z)).toFixed(4));question=`架空のロボ身長は正規モデル。母平均160cm、母標準偏差5cm。${x}cm以上の割合を表で求めよ。`;formula=math(String.raw`Z=\frac{X-\mu}{\sigma}`,'Z＝(X−平均)÷標準偏差');sub=math(`Z=(${x}-160)/5=${z}\\quad\\Rightarrow\\quad Q(${z})=${prob}`,'Z＝'+z+'、上側確率 '+prob);answer=`<p class="answer">約${percent(prob)}</p>`;chart=curve({mean:160,sd:5,lo:x,hi:180,mark:x,dual:true,label:'求める面積を強調',unit:'cm'});
 }else{const values=variant%2?[26,28,30,32,34]:[24,28,30,32,36],s=M.summary(values),c=M.ci(values),target=variant%2?28:30,T=(s.mean-target)/s.se,pv=2*(1-M.tCdf(Math.abs(T),s.df));question=`架空の独立な正規モデルの得点：${values.join('、')}。母分散は未知。`+(kind==='ci'?'母平均の95％信頼区間を求めよ。':`H₀：母平均${target}、H₁：異なる。両側5％で判断せよ。`);formula=kind==='ci'?math(String.raw`\bar X\pm t_{0.025}(n-1)\sqrt{\widehat{\sigma_x^2}/n}`,'平均±t境界×標準誤差'):math(String.raw`T=\frac{\bar X-\mu_0}{\sqrt{\widehat{\sigma_x^2}/n}}`,'T＝平均とH₀の差÷標準誤差');sub=kind==='ci'?math(`${s.mean}\\pm2.7764\\sqrt{${s.s2}/${s.n}}`,'平均'+s.mean+'±2.7764×標準誤差'+fmt(s.se)):math(`T=(${s.mean}-${target})/${fmt(s.se)}=${fmt(T)}`,'T＝'+fmt(T));answer=kind==='ci'?`<p class="answer">${fmt(c.lower)}〜${fmt(c.upper)}点</p><p>母平均の区間であり、個々の試合の範囲ではない。</p>`:`<p class="answer">p≈${fmt(pv,5)}：${pv<.05?'H₀を棄却':'H₀を棄却できない'}</p>`;chart=kind==='ci'?intervalPlot(s.mean,c.lower,c.upper,'母平均の95％信頼区間'):curve({df:4,lo:-Math.abs(T),hi:Math.abs(T),tails:true,mark:T,critical:[-2.7764,2.7764],label:'両側p値を色で示す',unit:'T'});}
 q('[data-question]').textContent=question;q('[data-chart]').innerHTML=chart;q('[data-work]').innerHTML=visible?steps(question,formula,sub,answer):`<div class="step"><h3>参考の公式（自分で値を代入）</h3>${formula}</div>`;renderMath();}
 on('[data-answer]','click',()=>{visible=true;draw();});on('[data-change]','click',()=>{variant++;visible=false;draw();});on('[data-kind]','change',()=>{visible=false;draw();});draw();}
if(document.body.hasAttribute('data-chi-table'))fullChiTable();else if(['spread','class-data'].includes(mode))spread();else if(mode==='tails')tails();else if(mode==='sampling')fishShoal();else if(mode==='estimators')biasLab();else if(['mean-ci','variance-ci','test'].includes(mode))meanOrVariance();else if(mode==='coverage')coverage();else if(mode==='tea')tea();else if(mode==='proportions')proportions();else if(['line','output','pairs'].includes(mode))regression();else if(mode==='interpret')interpretation();else if(mode==='choose')chooseMethod();else if(mode==='review')review();else spread();
new ResizeObserver(()=>{if(parent!==window)parent.postMessage({type:'statsb-future-lab-height',height:Math.ceil(root.getBoundingClientRect().height)+20},location.origin);}).observe(root);
})();
