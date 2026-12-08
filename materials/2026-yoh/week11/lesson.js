(() => {
  'use strict';
  const M = window.FutureStats;
  const T = String.raw;
  const tFormula = T`t=\frac{\bar{x}-\mu}{\sqrt{\widehat{\sigma_x^2}/n}}`;
  const zFormula = T`z=\frac{p_2-p_1}{\sqrt{p(1-p)(1/n_1+1/n_2)}}`;
  const sampleFormula = T`\widehat{\sigma_x^2}=\frac{\sum (x_i-\bar{x})^2}{n-1}`;
  const poolFormula = T`p=\frac{n_1p_1+n_2p_2}{n_1+n_2}`;
  const bookFisher = 'https://sites.ifi.unicamp.br/brum/files/2014/01/Teste-1-TheLadyTastingTea-fromRFisher-cap2.pdf';
  const historyBristol = 'https://doi.org/10.1111/1740-9713.01572';
  const oudouya = 'https://oudouya.com/shop-info/';
  const queuePhoto = '../week05/images/oudouya-kashiwa-night-supplied.png';
  const bowlPhoto = '../week05/images/oudouya-ramen-rice-supplied.png';
  const tTable = '../week06/t-table.html?p';
  const zTable = '../week05/normal-upper-tail-table.html?p';
  const f = (x,n=2) => (Math.abs(x)<0.5*10**-n?0:x).toFixed(n);
  const pm = x => (x<0?'−':'+')+f(Math.abs(x),3);
  const esc = text => String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const readings = {
    '統計的仮説検定':'とう けい てき か せつ けん てい','仮説検定':'か せつ けん てい',
    '帰無仮説':'き む か せつ','対立仮説':'たい りつ か せつ','有意水準':'ゆう い すい じゅん',
    '臨界値':'りん かい ち','棄却域':'き きゃく いき','棄却':'き きゃく','片側':'かた がわ','両側':'りょう がわ',
    '検定統計量':'けん てい とう けい りょう','標本不偏分散':'ひょう ほん ふ へん ぶん さん',
    '母比率':'ぼ ひ りつ','標本比率':'ひょう ほん ひ りつ','母平均':'ぼ へい きん','母分散':'ぼ ぶん さん',
    '標本平均':'ひょう ほん へい きん','標準誤差':'ひょう じゅん ご さ','偏差二乗和':'へん さ に じょう わ',
    '自由度':'じ ゆう ど','無作為':'む さく い','正規分布':'せい き ぶん ぷ','信頼区間':'しん らい く かん',
    '紅茶':'こう ちゃ','藻類':'そう るい','満足度':'まん ぞく ど','重量':'じゅう りょう','組合せ':'くみ あわ _',
    '王道家':'おう どう や','行列':'ぎょう れつ','着席':'ちゃく せき'
  };
  const pattern = new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join('|'),'g');
  const ruby = str => esc(str).replace(pattern,word=>[...word].map((c,i)=>{
    const reading=readings[word].split(' ')[i];
    return reading==='_'?c:`<ruby>${c}<rt>${reading}</rt></ruby>`;
  }).join(''));
  const math = (formula,cls='') => {
    const markup = window.temml.renderToString(formula,{
      displayMode:true,
      trust:context=>context.command==='\\class' && /^w11-eq-(num|den|symbol)$/.test(context.class)
    });
    return `<div class="w11-math ${cls}">${markup}</div>`;
  };
  const tracked = (symbol,num,den,equals='') => T`\class{w11-eq-symbol}{${symbol}=}\frac{\class{w11-eq-num}{${num}}}{\class{w11-eq-den}{${den}}}${equals}`;
  const link = (href,label) => `<a class="w11-link" href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const labLink = (mode,label) => link(`../../../agenda.html?p&activity=w11-${mode}#week-11`,label+' ↗');
  const rule = (side='両側') => given(`${side}5% ／ 有意水準 α＝0.05`);
  const note = content => `<p class="w11-small">${ruby(content)}</p>`;
  const heading = (ja,en='') => `<header class="w11-heading"><h2>${ruby(ja)}</h2>${en?`<p class="english">${esc(en)}</p>`:''}</header>`;
  const reveal = (i,html,cls='') => `<div class="reveal w11-reveal ${cls}" data-step="${i}">${html}</div>`;
  const hypothesisPair = (nullBody,alternativeBody) => `<div class="w11-two-statements w11-hypotheses">
    <div><h3><span>H₀</span> ${ruby('帰無仮説')}</h3><small lang="en">Null hypothesis</small>${nullBody}</div>
    ${reveal(1,`<h3><span>H₁</span> ${ruby('対立仮説')}</h3><small lang="en">Alternative hypothesis</small>${alternativeBody}`)}
  </div>`;
  const slide = (anchor,title,en,book,html,notes,{theme='',mount,challenge=false,head=true}={}) =>
    ({anchor,title,book,html:(head?heading(title,en):'')+html,notes,mount,challenge,theme:('w11-lesson '+theme).trim()});
  const photoCredit = (href,label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const photoPath = file => file.startsWith('../') ? file : '../week11/images/'+file;
  function photoBeat(anchor, title, {scene,file,next,alt,lines,detail,credits}, notes){
    return slide(anchor,title,'','',`<figure class="w11-story-shot ${scene}">
      <img src="${photoPath(file)}" alt="${esc(alt)}">
      <figcaption>
        <h2>${lines.map(ruby).join('<br>')}</h2>
        <p>${ruby(detail)}</p>
        <small>${credits.map(([href,label])=>photoCredit(href,label)).join(' <span aria-hidden="true">/</span> ')}</small>
      </figcaption>
    </figure>`,notes,{theme:'w11-photo',head:false,mount:next?()=>{
      const following=new Image(); following.src=photoPath(next);
    }:undefined});
  }
  const section = (title,...items) => ({title,items});
  const given = text => `<p class="w11-given">${ruby(text)}</p>`;
  const tasks = (...items) => `<ol class="w11-tasks">${items.map(text=>`<li>${ruby(text)}</li>`).join('')}</ol>`;
  const hint = (...formulas) => `<details class="w11-hint"><summary>参考公式</summary><div class="w11-hint-grid">${formulas.map(f=>math(f)).join('')}</div></details>`;
  const finding = (value,text) => `<div class="w11-finding"><b>${esc(value)}</b><p>${ruby(text)}</p></div>`;
  const chips = (labels,selected=0) => `<div class="w11-switches">${labels.map((label,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===selected}">${esc(label)}</button>`).join('')}</div>`;
  function choices(el,callback,first=0){
    const buttons=[...el.querySelectorAll('[data-choice]')];
    function pick(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));callback(i);}
    buttons.forEach((b,i)=>b.onclick=()=>pick(i));pick(first);
  }
  const waitLimit = 20, peopleAhead = 10;
  const sample = [21,22,24,26,27];
  const variableWaits = [12,18,25,30,35];
  const ramenVisits = [42,100,58,100];
  const pilotVisits = [21,50,29,50];
  const tHypotheses = mu => math(T`H_0:\mu=${mu}\qquad H_1:\mu\ne${mu}`);
  const zHypotheses = () => math(T`H_0:\pi_2-\pi_1=0\qquad H_1:\pi_2-\pi_1\ne0`);
  const observationNote = '前に10人。火〜金の16時台、別々の日に1回ずつ。並び始めから着席まで。';
  const quizT = [242,246,247,248,251,254];
  const quizZ = [55,90,75,96];
  function oneT(data,mu){
    const s=M.summary(data),stat=(s.mean-mu)/s.se;
    return {...s,mu,stat,crit:M.tq(.025,s.df),p:2*M.tCdf(-Math.abs(stat),s.df)};
  }
  function twoZ(x1,n1,x2,n2){
    const p1=x1/n1,p2=x2/n2,p=(x1+x2)/(n1+n2),se=Math.sqrt(p*(1-p)*(1/n1+1/n2)),stat=(p2-p1)/se;
    return {p1,p2,pooled:p,se,stat,crit:M.zq(.025),p:2*M.normalCdf(-Math.abs(stat))};
  }
  const ranges = {given:'#314c6a', formula:'#514273', observed:'#a34a22', limit:'#20645d', alpha:'#e4b896', p:'#baa9d8'};
  function curve({stat=null,df=null,alpha=.05,side='two',mode='critical',max=4.4,lookup=false}={}){
    const density=df?x=>M.tPdf(x,df):M.normalPdf;
    const inv=df?a=>M.tq(a,df):M.zq;
    const threshold=inv(side==='two'?alpha/2:alpha);
    max=Math.max(max,Math.ceil(threshold+.35),stat===null?0:Math.ceil(Math.abs(stat)+.35));
    const x=v=>55+((v+max)/(2*max))*690,y=v=>153-303*density(v);
    function samples(a,b){
      return Array.from({length:121},(_,i)=>{
        const v=a+(b-a)*i/120;return f(x(v))+','+f(y(v));
      }).join(' ');
    }
    const area=(a,b,color)=>`<polygon points="${x(a)},153 ${samples(a,b)} ${x(b)},153" fill="${color}"/>`;
    const extremes=(v,color)=>side==='left'?area(-max,-v,color):side==='right'?area(v,max,color):area(-max,-v,color)+area(v,max,color);
    const red=mode==='p'&&stat!==null;
    const fill=red?extremes(Math.abs(stat),ranges.p):extremes(threshold,ranges.alpha);
    const critLabel=(v,align)=>`<path d="M${x(v)} ${y(v)}V158" stroke="${ranges.limit}" stroke-width="1.4" stroke-dasharray="3 3"/>
      <text class="${lookup?'w11-after-lookup':''}" x="${x(v)}" y="179" text-anchor="${align}" fill="${ranges.limit}">${v<0?'−':'+'}${f(Math.abs(v),df?4:2)}</text>
      ${lookup?`<text class="w11-before-lookup" x="${x(v)}" y="179" text-anchor="${align}" fill="${ranges.limit}">?</text>`:''}`;
    const statLabel = stat===null?'':`<g fill="${ranges.observed}">
      <path d="M${x(stat)} ${y(stat)}V156" stroke="currentColor" style="color:${ranges.observed}" stroke-width="2.4"/>
      <circle cx="${x(stat)}" cy="${y(stat)}" r="4.5"/><text x="${Math.max(52,Math.min(744,x(stat)))}" y="207" text-anchor="middle" font-weight="750">${df?'t':'z'} = ${pm(stat)}</text></g>`;
    const tailText=(v,text)=>`<text x="${(x(v)+x(v<0?-max:max))/2}" y="124" text-anchor="middle" fill="${ranges.observed}">${text}</text>`;
    const tails=red?'':(side!=='right'?tailText(-threshold,f(alpha*100/(side==='two'?2:1),1)+'%'):'')+
       (side!=='left'?tailText(threshold,f(alpha*100/(side==='two'?2:1),1)+'%'):'');
    const alt=(df?'自由度'+df+'のt分布':'標準正規分布')+'。'+(red?'観測値以上に極端な両端を着色。':'棄却域を着色。')+(stat===null?'':'観測値 '+pm(stat));
    const mirror=red&&side==='two'&&stat!==0?`<path d="M${x(-stat)} ${y(-stat)}V158" stroke="${ranges.formula}" stroke-width="2" stroke-dasharray="5 3"/>`:'';
    return `<svg class="w11-curve" viewBox="0 0 800 220" role="img" aria-label="${esc(alt)}">
      ${fill}<path d="M55 153H745" stroke="#819196"/><polyline points="${samples(-max,max)}" fill="none" stroke="#203d41" stroke-width="2.1"/>
      <g font-size="16" font-family="system-ui, sans-serif">${side!=='right'?critLabel(-threshold,'middle'):''}${side!=='left'?critLabel(threshold,'middle'):''}
      <text x="400" y="179" text-anchor="middle" fill="#54676a">0</text>${tails}${mirror}${statLabel}</g></svg>`;
  }
  function tExcerpt(df){
    const qs=[.05,.025,.01];
    return `<figure class="w11-lookup"><figcaption>t 分布表（上側確率）</figcaption><table>
      <thead><tr><th scope="col">自由度</th>${qs.map(q=>`<th scope="col" class="${q===.025?'trace':''}">${q}</th>`).join('')}</tr></thead>
      <tbody>${[df-1,df,df+1].map(row=>`<tr class="${row===df?'trace':''}"><th scope="row">${row}</th>${qs.map(q=>`<td class="${q===.025?(row===df?'hit':'trace'):''}">${f(M.tq(q,row),4)}</td>`).join('')}</tr>`).join('')}</tbody></table>${link(tTable,'t分布表を開く')}</figure>`;
  }
  function zExcerpt(){
    return `<figure class="w11-lookup"><figcaption>標準正規分布表（上側確率）</figcaption><table>
      <thead><tr><th scope="col">z</th><th scope="col">.05</th><th scope="col" class="trace">.06</th><th scope="col">.07</th></tr></thead>
      <tbody><tr class="trace"><th scope="row">1.9</th><td>0.02559</td><td class="hit">0.02500</td><td>0.02442</td></tr></tbody>
      </table>${link(zTable,'標準正規分布表を開く')}</figure>`;
  }
  const values = (data,unit) => `<p class="w11-values">${data.map(x=>`<b>${x}</b>`).join('')}<small>${unit}</small></p>`;
  function deviations(data,s,unit){
    const rows=data.map((v,i)=>{
      const d=v-s.mean;return `<tr><th scope="row">${i+1}</th><td>${v}</td><td>${f(d,2).replace(/\.?0+$/,'')||'0'}</td><td>${f(d*d,2)}</td></tr>`;
    }).join('');
    return `<table class="w11-data-table"><thead><tr><th scope="col">回</th><th scope="col">測定値 (${unit})</th><th scope="col">偏差</th><th scope="col">偏差²</th></tr></thead>
      <tbody>${rows}</tbody><tfoot><tr><th scope="row">合計</th><td>${f(s.mean*s.n,2)}</td><td>0</td><td>${f(s.ss,2)}</td></tr></tfoot></table>`;
  }
  const teaCases=Array.from({length:5},(_,milk)=>{
    const tea=4-milk, milkWays=M.choose(4,milk), teaWays=M.choose(4,tea);
    return {milk,tea,score:2*milk,milkWays,teaWays,count:milkWays*teaWays};
  });
  const teaTotal=M.choose(8,4), teaMax=Math.max(...teaCases.map(c=>c.count));
  const tailsFrom = threshold => teaCases.reduce((sum,c)=>sum+(c.score>=threshold?c.count:0),0);
  function teaBars(threshold,visibleScores=null){
    const visible = score => visibleScores===null || visibleScores.includes(score);
    const label='当てた杯数と組合せ数。'+teaCases.filter(c=>visible(c.score)).map(c=>`${c.score}杯は${c.count}通り。`).join('')+
      (threshold===null?'':`${threshold}杯以上を強調。`);
    return `<figure class="w11-tea-plot" role="img" aria-label="${label}">
      <figcaption>選び方の数（通り）</figcaption>
      <div class="w11-tea-bars">
        ${teaCases.map(c=>`<div class="w11-bar-column${threshold!==null&&c.score>=threshold?' tail':''}" data-score="${c.score}" style="--bar-height:${c.count/teaMax*100}%">
          <div class="w11-bar-track${visible(c.score)?'':' is-pending'}"><b>${c.count}</b><span></span></div><small>${c.score}杯</small>
        </div>`).join('')}
      </div><div class="w11-tea-axis">正解した杯数</div></figure>`;
  }
  const teaIds=[1,2,3,4];
  const cupMark=(group,id,cls='')=>`<span class="w11-cup-mark ${group==='M'?'milk':'tea'} ${cls}">${group}${id}</span>`;
  function perfectTeaResult(){
    const perfect = tailsFrom(8);
    const probability = f(100*perfect/teaTotal,2);
    const groups = Array.from({length:teaTotal},(_,i)=>`<i${i===0?' class="perfect"':''}></i>`).join('');
    return `<div class="w11-tea-finale">
      <div class="w11-perfect-score"><b>8<small> / 8</small></b><span>正解</span></div>
      ${reveal(1,`<div class="w11-perfect-grid" role="img" aria-label="70通りのうち全問正解は1通り">${groups}</div>
        <p><b>${teaTotal}通りのうち1通り</b><small>偶然で8杯すべて正解</small></p>`,'w11-perfect-grid-block')}
    </div>`+
    reveal(2,`<div class="w11-tea-verdict-compare">
      <div><b>${probability}%</b><small>1 ÷ ${teaTotal}（偶然で全問正解）</small></div>
      <span aria-label="より小さい">&lt;</span>
      <div><b>5%</b><small>${ruby('先に決めた有意水準')}</small></div>
    </div>`)+
    reveal(3,`<p class="w11-tea-verdict-call">${ruby('帰無仮説 H₀ を棄却')}</p>
      ${note('「偶然で振り分けた」を棄却。味で見分けられたという証拠。')}`)+
    note('全問正解と伝える証言に沿った例。');
  }
  function teaWhatIfMount(el){
    const chart=el.querySelector('[data-what-if-chart]');
    const result=el.querySelector('[data-what-if-result]');
    return choices(el,wrong=>{
      const right=8-wrong;
      if(wrong%2){
        chart.innerHTML=`<div class="w11-tea-odd-swap">
          <div><b class="w11-milk-text">ミルク先の1杯</b><span>${ruby('紅茶先と回答')}</span></div>
          <div class="w11-tea-miss-times" aria-hidden="true">⇄</div>
          <div><b class="w11-tea-text">${ruby('紅茶先の1杯')}</b><span>ミルク先と回答</span></div>
        </div>`;
        result.innerHTML=`<p class="w11-tea-what-score">${wrong}杯だけ間違うことはない</p>
          ${note('4杯ずつに分けると、1杯ずつ入れ違う。間違った杯数は必ず偶数。')}`;
        return;
      }
      const count=tailsFrom(right);
      const tailCounts=teaCases.filter(outcome=>outcome.score>=right).map(outcome=>outcome.count).join("+");
      const alpha=.05;
      const reject=count/teaTotal<=alpha;
      const relation=reject?'<':'>';
      const probability = count===teaTotal ? '=100' : T`\approx${f(100*count/teaTotal,2)}`;
      chart.innerHTML=teaBars(right);
      result.innerHTML=`<p class="w11-tea-what-score">${wrong}杯間違い ／ ${right}杯正解</p>
        <p class="w11-tea-limit-note">偶然で${right}杯以上正解する確率</p>
        ${math(T`\frac{${tailCounts}}{${teaTotal}}${probability}\%${relation}5\%`,'w11-tea-what-prob')}
        <p class="w11-tea-what-call${reject?' rejects':''}">${ruby(reject?'帰無仮説 H₀ を棄却':'帰無仮説 H₀ は棄却できない')}</p>`;
    },1);
  }
  function teaScoreExample(){
    const scoreRow = (label,answer,cups,step) => `<div class="w11-score-row">
      <div><h3>${label}</h3><small>${ruby(answer==='M'?'「ミルク先」と回答':'「紅茶先」と回答')}</small></div>
      <div class="w11-score-cups">${cups.map(cup=>{
        const actual=cup[0],correct=answer===actual;
        return `<div>${cupMark(actual,cup.slice(1))}
          ${reveal(step,`<span class="${correct?'right':'wrong'}" aria-label="${correct?'正解':'不正解'}">${correct?'✓':'×'}</span>`)}</div>`;
      }).join('')}</div>
      ${reveal(step,'<b>3杯正解</b>','w11-score-subtotal')}
    </div>`;
    return `<p class="w11-score-legend"><b class="w11-milk-text">M：実際にミルク先</b>
      <b class="w11-tea-text">${ruby('T：実際に紅茶先')}</b></p>
      <div class="w11-score-demo">
      ${scoreRow('ミルク先の組','M',['M2','M3','M4','T1'],1)}
      ${scoreRow('紅茶先の組','T',['M1','T2','T3','T4'],2)}
      </div>`+
      reveal(2,math(T`3+3=6\ \text{杯正解}`,'w11-swap-count')+
        note('M1を紅茶先、T1をミルク先と答えたので、間違いは2杯。'));
  }
  function teaSelections(){
    const cups = ['M','T'].flatMap(group=>teaIds.map(i=>group+i));
    const selections = Array.from({length:2**cups.length},(_,mask)=>
      cups.filter((_,i)=>mask & (1<<i))).filter(selected=>selected.length===4);
    return `<div class="w11-tea-mini-legend">
      <span class="w11-milk-text">上段 実際はミルク先</span><span class="w11-tea-text">${ruby('下段 実際は紅茶先')}</span>
      <span>${ruby('● ミルク先と回答　○ 紅茶先と回答')}</span></div>
      <ol class="w11-tea-atlas" aria-label="8杯から選ぶ4杯の組合せ、全70通り">
      ${selections.map(selected=>`<li aria-label="${selected.join('、')}" title="${selected.join('、')}">
        ${cups.map(cup=>`<span aria-hidden="true" class="w11-tea-mini-cup ${cup[0]==='M'?'milk':'tea'}${selected.includes(cup)?' picked':''}"></span>`).join('')}
      </li>`).join('')}</ol>`;
  }
  function omittedMilkRows(){
    return `<table class="w11-omission-table" aria-label="ミルク先1杯を外すたび、代わりに選ぶ紅茶先が4通り">
      <thead><tr><th scope="col">実際はミルク先<br>紅茶先と回答</th><th scope="col">正しく選んだ3杯</th>
        <th scope="col">${ruby('紅茶先をミルク先と回答')}</th><th scope="col">組合せ</th></tr></thead>
      <tbody>${teaIds.map(omitted=>{
        const fixed=teaIds.filter(i=>i!==omitted);
        return `<tr${omitted===1?'':` class="reveal" data-step="${omitted-1}"`}>
          <th scope="row">${cupMark('M',omitted,'omitted')}</th>
          <td><div class="w11-omission-cups">${fixed.map(i=>cupMark('M',i)).join('')}</div></td>
          <td><div class="w11-omission-cups">${teaIds.map(i=>cupMark('T',i)).join('')}</div></td>
          <td class="w11-row-count"><b>4</b>通り</td>
        </tr>`;
      }).join('')}</tbody></table>`;
  }
  function teaBarWork(visibleScores=null){
    return `<p class="w11-tea-axis">選んだ4杯の内訳：<strong class="w11-milk-text">ミルク先</strong>＋<strong class="w11-tea-text">紅茶先</strong></p>
      <div class="w11-bar-work">${teaCases.map(c=>`<div class="w11-count-col${visibleScores===null||visibleScores.includes(c.score)?'':' is-pending'}">
        <small><b class="w11-milk-text">${c.milk}杯</b> ＋ <b class="w11-tea-text">${c.tea}杯</b></small>
        <div class="w11-bar-combos"><b class="w11-milk-text"><sub>4</sub>C<sub>${c.milk}</sub></b> × <b class="w11-tea-text"><sub>4</sub>C<sub>${c.tea}</sub></b></div>
        <div class="w11-bar-product">${c.milkWays} × ${c.teaWays}</div>
      </div>`).join('')}</div>`;
  }
  function teaMount(el){
    const tray=el.querySelector('.w11-cups');
    const cups=[...tray.querySelectorAll('[data-cup]')];
    const out=el.querySelector('[data-tea-result]');
    const check=el.querySelector('[data-check-tea]');
    const key=el.querySelector('[data-cup-key]');
    const unsorted=tray.querySelector('[data-unsorted]');
    const sortedGroups=tray.querySelector('[data-sorted]');
    const milkGroup=tray.querySelector('[data-sort-milk]');
    const teaGroup=tray.querySelector('[data-sort-tea]');
    const demo=el.querySelector('[data-demo-tea]');
    const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
    let picked=new Set(), actual=new Set(), done=false, demoTimer=0;
    const randomFour=()=>new Set([0,1,2,3,4,5,6,7].reduce((a,_,i)=>{
      const j=i+Math.floor(Math.random()*(8-i));[a[i],a[j]]=[a[j],a[i]];return a;
    },[0,1,2,3,4,5,6,7]).slice(0,4));
    function draw(){
      const sorted=picked.size===4;
      const move=sorted===sortedGroups.hidden;
      const before=move&&!reducedMotion.matches?cups.map(cup=>cup.getBoundingClientRect()):null;
      if(move){
        const focused=document.activeElement;
        unsorted.hidden=sorted;
        sortedGroups.hidden=!sorted;
        if(sorted){
          milkGroup.append(...cups.filter((_,i)=>picked.has(i)));
          teaGroup.append(...cups.filter((_,i)=>!picked.has(i)));
        }else unsorted.append(...cups);
        if(cups.includes(focused)) focused.focus({preventScroll:true});
      }
      tray.classList.toggle('is-revealed',done);
      key.hidden=!done;
      cups.forEach((button,i)=>{
        const selected=picked.has(i);
        const milkFirst=actual.has(i);
        const correct=selected===milkFirst;
        const order=milkFirst?'ミルク先':'紅茶先';
        const verdict=correct?'正解':'不正解';
        button.setAttribute('aria-pressed',String(selected));
        button.setAttribute('aria-disabled',String(done||!!demoTimer||(!selected&&sorted)));
        const answer=selected?'ミルク先と回答':sorted?'紅茶先と回答':'未分類';
        button.setAttribute('aria-label',`カップ ${i+1}。${answer}。${done?` 実際は${order}。${verdict}。`:''}`);
        button.dataset.order=done?(milkFirst?'milk':'tea'):'';
        button.dataset.verdict=done?(correct?'correct':'wrong'):'';
        const orderLabel=button.querySelector('.w11-cup-order');
        orderLabel.hidden=!done;
        orderLabel.textContent=done?order:'';
        const verdictLabel=button.querySelector('.w11-cup-verdict');
        verdictLabel.hidden=!done;
        verdictLabel.querySelector('b').textContent=done?(correct?'✓':'×'):'';
        verdictLabel.querySelector('span').textContent=done?verdict:'';
      });
      check.disabled=done||!sorted||!!demoTimer;
      demo.disabled=!!demoTimer;
      if(!done)out.textContent=sorted?'ミルク先 4杯 ＋ 紅茶先 4杯 ＝ 8杯の回答':
        `ミルク先の組：${picked.size} / 4杯`;
      if(before) cups.forEach((cup,i)=>{
        cup.getAnimations().forEach(anim=>anim.cancel());
        const after=cup.getBoundingClientRect();
        cup.animate([{transform:`translate(${before[i].left-after.left}px,${before[i].top-after.top}px)`},
          {transform:'translate(0,0)'}],{duration:460,easing:'cubic-bezier(.2,.7,.2,1)'});
      });
    }
    function stopDemo(){clearTimeout(demoTimer);demoTimer=0;}
    function reset(){stopDemo();done=false;actual=randomFour();picked.clear();draw();}
    cups.forEach((b,i)=>b.onclick=()=>{if(done||demoTimer)return;if(picked.has(i))picked.delete(i);else if(picked.size<4)picked.add(i);draw();});
    check.onclick=()=>{
      if(picked.size!==4||done||demoTimer)return;
      done=true;
      const milkHits=[...picked].filter(i=>actual.has(i)).length;
      const teaHits=cups.filter((_,i)=>!picked.has(i)&&!actual.has(i)).length;
      out.textContent=`ミルク先の組で${milkHits}杯 ＋ 紅茶先の組で${teaHits}杯 ＝ ${milkHits+teaHits}杯正解（全8杯）`;
      draw();
    };
    demo.onclick=()=>{
      if(demoTimer)return;
      done=false;actual=new Set([0,1,2,3]);picked.clear();
      const example=[1,2,3,4];
      function nextPick(){
        picked.add(example[picked.size]);
        demoTimer=picked.size<4?setTimeout(nextPick,240):0;
        draw();
      }
      if(reducedMotion.matches){example.forEach(i=>picked.add(i));draw();}
      else {demoTimer=setTimeout(nextPick,240);draw();}
    };
    el.querySelector('[data-reset-tea]').onclick=reset;
    reset();
    return stopDemo;
  }
  function timerMount(el){
    const btn=el.querySelector('[data-timer]'), reset=el.querySelector('[data-clock-reset]');
    if(!btn||!reset)return;
    const limit=60*Number(btn.dataset.timer), label=btn.querySelector('b');
    let left=limit, end=0, handle=0;
    const draw=()=>{
      label.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
      btn.style.setProperty('--remaining',left/limit*100+'%');
      btn.setAttribute('aria-label',end?'タイマーを一時停止':'タイマーを開始');
    };
    const stop=()=>{clearInterval(handle);handle=0;end=0;};
    const tick=()=>{left=Math.max(0,Math.ceil((end-Date.now())/1000));if(!left)stop();draw();};
    btn.onclick=()=>{
      if(end){tick();stop();}else if(left){end=Date.now()+left*1000;handle=setInterval(tick,200);}
      draw();
    };
    reset.onclick=()=>{stop();left=limit;draw();};
    draw();return stop;
  }
  const clock = (number,minutes) => `<div class="w11-timed"><strong>${number?'チャレンジ '+number:'期末試験形式'}</strong>
    <button type="button" class="w11-clock" data-timer="${minutes}"><b>${minutes}:00</b></button><button type="button" data-clock-reset title="タイマーをリセット" aria-label="タイマーをリセット">↺</button></div>`;
  function downtownOpening(){
    const originals = [
      ['downtown-claim','「開けたら人がいる」が結局一番怖い説','検証。「開けたら人がいる」が結局一番怖い説。'],
      ['downtown-result','検証結果','検証結果。世の中には変わった人がいるということがわかった。'],
      ['downtown-hypotheses','水曜日のダウンタウンで学ぶ','水曜日のダウンタウンで学ぶ。H₀ と H₁。'],
      ['downtown-baseline-and-claim','H₀ と H₁','H₀（帰無仮説）：つまらない前提。H₁（対立仮説）：おもしろい仮説。'],
      ['downtown-null','帰無仮説 H₀','帰無仮説 H₀（つまらない前提）。「その説は成り立たない」。普通の状態・特別なことは起きていない。Null hypothesis = boring baseline.'],
      ['downtown-alternative','対立仮説 H₁','対立仮説 H₁（◯◯説＝おもしろい仮説）。番組の「◯◯説」＝ H₁。成立してほしい、おもしろい世界。Alternative hypothesis = exciting claim.'],
      ['downtown-test','水ダウの検証 = 仮説検定','水ダウの検証 = 仮説検定。H₀ と H₁ を立てる。データ（ロケ・検証）を集める。H₀ を棄却できるか判断する。'],
      ['downtown-reject','「説、立証です」の意味','「説、立証です」の意味。H₀ を棄却 (reject the null)。つまらない説明では説明できない。H₁ がデータとより整合的。'],
      ['downtown-fail-to-reject','「説、立証ならず」の意味','「説、立証ならず」の意味。H₀ を棄却できない (fail to reject)。データ不足で結論を変えられない。H₀ が「正しい」とは限らない。'],
      ['downtown-comedian-example','どんな状況でも芸人はツッコむ説','例：「どんな状況でも芸人はツッコむ説」。H₀：ツッコミ率は普通・高くない。H₁：どんな状況でも高確率でツッコむ。結果が大きく違えば → H₀ 棄却。'],
      ['downtown-summary','まとめ','まとめ。H₀ = つまらない世界（Null）。H₁ = おもしろい世界（◯◯説）。「説、立証です」＝ H₀ を棄却。「説、立証ならず」＝ H₀ を棄却できない。'],
      ['calpis-order','Calpis first, then water?','コップとカルピスのボトル。Calpis first, then water? Or water first, then Calpis?']
    ];
    // The opening uses the exported source pages 2–13. Source page 14 starts the previous tea story.
    const frame = i => photoPath('opening-'+String(i+2).padStart(2,'0')+'.webp');
    return section('水曜日のダウンタウン',
      ...originals.map(([anchor,title,description],i)=>slide(anchor,title,'','',
        `<img class="w11-opening-frame" src="${frame(i)}" alt="${esc(description)}" width="1920" height="1080">`,
        '',{head:false,theme:'w11-photo',mount:()=>{
          const next = new Image();
          next.src=i+1<originals.length ? frame(i+1) : photoPath('tea-pour.webp');
        }}))
    );
  }
  function coinExample(){
    const tosses=100, heads=35, center=tosses/2;
    const probabilities=Array.from({length:tosses+1},(_,k)=>M.choose(tosses,k)*.5**tosses);
    const tail=probabilities.slice(0,heads+1).reduce((sum,p)=>sum+p,0);
    const x=k=>24+k*5.52, floor=163, height=p=>p/probabilities[center]*133;
    const bars=probabilities.map((p,k)=>`<rect x="${x(k)-2.4}" y="${floor-height(p)}" width="4.8" height="${height(p)}" fill="${k<=heads?'var(--w11-warm)':'#a9c4b3'}"/>`).join('');
    const chart=`<figure class="w11-coin-plot"><figcaption>公平なコインを100回投げたとき</figcaption>
      <svg viewBox="0 0 600 217" role="img" aria-label="公平なコインを100回投げたときの表の回数の分布。中心は50回。35回以下をオレンジで表示。">
        <path d="M24 ${floor}H576" stroke="#819196"/>${bars}
        <g font-family="system-ui,sans-serif" font-size="16" text-anchor="middle" fill="var(--w11-muted)">
          ${[0,25,75,100].map(k=>`<text x="${x(k)}" y="184">${k}</text>`).join('')}
          <path d="M${x(heads)} 122V${floor}" stroke="var(--w11-warm)" stroke-width="1.7"/>
          <text x="${x(heads)-7}" y="116" fill="var(--w11-warm)" font-weight="750" text-anchor="end">35回以下</text>
          <text x="${x(heads)}" y="184" fill="var(--w11-warm)" font-weight="750">35</text>
          <text x="${x(center)}" y="184" fill="var(--w11-ink)" font-weight="750">50</text>
          <text x="576" y="208" text-anchor="end">表の回数（回）</text>
        </g>
      </svg></figure>`;
    return `<div class="w11-coin-layout">
      <div class="w11-coin-observed">
        <div class="w11-coin-count"><b>${heads}</b><span> / ${tosses}回</span></div>
        <div class="w11-coin-grid" role="img" aria-label="100枚のコイン。表35枚、裏65枚。">${Array.from({length:tosses},(_,i)=>`<i${i<heads?' class="heads"':''}></i>`).join('')}</div>
        <p class="w11-coin-key"><span>表 ${heads}回</span><span>裏 ${tosses-heads}回</span></p>
      </div>
      <div class="w11-coin-explanation">
        <div class="w11-coin-bridge"><small>ブリストルの紅茶と同じ問い</small><p>偶然だけで、ここまで<ruby>偏<rt>かたよ</rt></ruby>る？</p></div>
        ${reveal(1,`<p class="w11-coin-assume"><b>H₀</b>　公平なら、表の確率は50%。<br><small>100回投げると、平均で表は50回。</small></p>`)}
        ${reveal(2,chart)}
        ${reveal(3,math(T`\Pr(X\leq ${heads}\mid H_0)\approx${f(tail*100)}\%`,'w11-coin-prob'))}
      </div>
    </div>`+
    reveal(3,note('紅茶では「これ以上の正解数」。コインでは「これ以下の表の回数」。どちらも仮定のもとでどれほど珍しいか。'));
  }
  function story(){
    return section('紅茶8杯',
      photoBeat('tea-photo','ミルクが先だと、味は変わる？',{
        scene:'w11-shot-pour',file:'tea-pour.webp',next:'rothamsted-postcard.webp',alt:'紅茶のカップにミルクが注がれ、白く広がる。参考写真。',
        lines:['ミルクが先だと、','味は変わる？'],detail:'紅茶を先に入れたときと、飲んで区別できる？',
        credits:[['https://commons.wikimedia.org/wiki/File:Milk_in_Irish_Breakfast_tea.jpg','参考写真：Lexane Sirac（部分表示）'],['https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0']]
      },"Look at the milk spreading through the tea. Here I can see what went in last. But if somebody handed me the finished cup, would I know which went in first? A scientist in England was sure she could tell by taste. Her colleague wasn’t convinced."),
      photoBeat('tea-rothamsted','1920年代の英国、研究所の午後',{
        scene:'w11-shot-place',file:'rothamsted-postcard.webp',next:'bristol-algae-1920.webp',alt:'英国ハーペンデンにあるロザムステッド農業試験場の建物を写した古い絵はがき。',
        lines:['研究所の午後'],detail:'1920年代の英国、ロザムステッド農業試験場',
        credits:[['https://commons.wikimedia.org/wiki/File:ROTHAMSTED_EXPERIMENTAL_STATION,HARPENDEN,vintage_postcard_(50560352176).jpg','試験場の絵はがき（撮影年不詳）']]
      },"Picture an afternoon tea break at Rothamsted, a research station in England in the 1920s. In Joan Fisher Box’s account, Ronald Fisher offered a colleague a cup. She turned it down because she preferred the milk to go in first. That small refusal turned into an argument they could actually test. [This is an undated postcard of the station.]"+historyBristol),
      photoBeat('tea-bristol','ミュリエル・ブリストル',{
        scene:'w11-shot-bristol',file:'bristol-algae-1920.webp',next:'tea-tasting-table.webp',alt:'ミュリエル・ブリストルが1920年の論文に描いた土壌藻類の細胞と枝分かれの図。',
        lines:['ミュリエル・','ブリストル'],detail:'土の中の藻類を研究した科学者。',
        credits:[['https://archive.org/details/annalsofbotany341920balf/page/n109/mode/1up','本人の図版：Annals of Botany, 1920']]
      },"That colleague was Dr. Muriel Bristol. She studied algae in soil, and this is a drawing from her own 1920 paper. Look at the detail she was trained to notice. She said she could tell whether the milk or the tea went in first. Fisher doubted her. How could they settle it without simply taking either person’s word for it?"+historyBristol),
      photoBeat('tea-challenge','味だけで8杯を分けられる？',{
        scene:'w11-shot-cups',file:'tea-tasting-table.webp',alt:'番号を付けた白い試飲用の器が並ぶ、現代の茶の試飲台。参考写真。',
        lines:['味だけで、','8杯を分けられる？'],detail:'ミルク先4杯、紅茶先4杯。',
        credits:[['https://commons.wikimedia.org/wiki/File:Tea_tasting_set.jpg','参考写真：Marcangela（部分表示）'],['https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0'],[bookFisher,'Fisherの原典（1935）']]
      },"Their colleague William Roach suggested a test. In the design Fisher published, there are eight cups: four with milk first and four with tea first. Mix them up and don’t tell Bristol which is which. Tell her in advance there are four of each. She tastes all eight and assigns each cup to one of two groups of four. Before we see any score, think about what would convince us. [The photo illustrates the setup. The exact historical score is disputed.]"),
      slide('tea-rule','有意水準','Significance level','139–141・148–150',
        `<p class="w11-alpha-definition">${ruby('当てずっぽうなのに「味で分かる」と誤って判断する確率の上限。実験の前に決める。')}</p>`+
        hypothesisPair(`<p>${ruby('味では区別できず、8杯を4杯ずつ無作為に分ける。')}</p>`,
          '<p>味で区別でき、偶然より多く当てられる。</p>')+
        reveal(2,math(T`\alpha=5\%`,'hero'),'w11-alpha')+
        reveal(3,note('偶然で「同じか、それ以上の正解数」が出る確率が5%以下なら、H₀を棄却。')),
        "Suppose Bristol really is guessing. There is still a chance we might get fooled by a good score and say she can taste the difference. The significance level is the most risk of that mistake we’re willing to allow. We set it before seeing her score. H₀ says she assigns the eight cups to two groups of four by guessing. [Reveal H₁.] H₁ says she can taste the difference and do better than guessing. [Reveal α.] We’ll use 5% as the ceiling on that risk. [Reveal the rule.] If someone guessing would get her score or higher at most 5% of the time, we reject H₀.",
        {theme:'w11-rule'}),
      slide('tea-pick','8杯を、4杯ずつに分ける','Sort all eight cups','',given('4杯をタップして「ミルク先」と回答。残り4杯は「紅茶先」と回答。')+
        `<div class="w11-cups" role="group" aria-label="8杯をミルク先4杯と紅茶先4杯に分ける">
        <div class="w11-cup-grid" data-unsorted>${Array.from({length:8},(_,i)=>`<button type="button" data-cup style="--cup-index:${i}" aria-label="カップ ${i+1}" aria-pressed="false">
          <span class="w11-cup-picture" aria-hidden="true"><b>${i+1}</b></span>
          <strong class="w11-cup-order" hidden></strong>
          <span class="w11-cup-verdict" hidden><b aria-hidden="true"></b><span></span></span>
        </button>`).join('')}</div>
        <div class="w11-sorted-cups" data-sorted hidden>
          <div class="w11-sort-bin tea"><h3>${ruby('紅茶先と回答')}<small>奥に残った4杯</small></h3><div class="w11-cup-grid" data-sort-tea></div></div>
          <div class="w11-sort-bin milk"><h3>ミルク先と回答<small>手前に出した4杯</small></h3><div class="w11-cup-grid" data-sort-milk></div></div>
        </div></div>
        <p class="w11-small" data-cup-key hidden>各カップの下に実際の順番を表示。カップの下の層が先。</p>
        <p class="w11-tea-result" data-tea-result role="status"></p><div class="w11-switches"><button type="button" data-demo-tea>例を再生</button><button type="button" data-check-tea disabled>実際の順番を開く</button><button type="button" data-reset-tea>混ぜ直す</button></div>`,
        "Bristol tastes every cup, then sorts them into two groups of four. [Play the example or tap four cups.] Move the four I call milk-first to the front. The four still at the back are my tea-first answers. I have now answered for all eight. [Reveal the actual order.] Each cup shows what went in first and whether I was right. Read the two subtotals. In the example, three are right in each group, for six out of eight. Next we’ll count the possible ways to make the two groups.",{mount:teaMount,theme:'w11-tea'}),
      slide('tea-total','4杯ずつ、何通りに分けられる？','Counting the two groups','119',
        `<div class="w11-combo-sort">
          ${['milk','tea'].map((group,j)=>`<div class="w11-combo-bin ${group}">
            ${reveal(1,`<strong>${ruby(j?'残り4杯は紅茶先と回答':'4杯をミルク先と回答')}</strong>`)}
            <div class="w11-combo-cups">${teaIds.map(i=>`<b>${i+4*j}</b>`).join('')}</div>
          </div>`).join('')}
        </div>`+reveal(1,note('「ミルク先」と答える4杯を決めるだけで、8杯すべての答えが決まる。'))+
        reveal(2,math(T`{}_8C_4=\frac{8\times7\times6\times5}{4\times3\times2\times1}=${teaTotal}`,'hero wide')+
          note('同じ4杯なら、並べる順番を変えても1通り。')),
        "We have two labeled groups of four. [Reveal the split.] Label these four cups milk-first. That automatically labels the other four tea-first. This determines all eight answers before we know how many are right. [Reveal the formula.] There are eight choices for the first cup, then seven, six, and five. Each set appears 24 times in that count because there are 24 orders for the same four cups. Divide by 24 to get 70 complete answers. Under pure guessing each is equally likely."),
      slide('tea-all-combinations','70通り、全部並べる','All 70 ways to sort the eight cups','119',
        teaSelections(),
        'Each miniature is the same eight cups. Filled circles are the four cups called milk-first. The other four circles are the cups called tea-first. Each miniature is one complete answer. There are seventy different selections, and now we can ask how many give exactly six correct.',
        {theme:'w11-tea-atlas-slide'}),
      slide('tea-six','8杯すべてを採点する','How the two groups score six','',
        teaScoreExample(),
        'I call M2, M3, M4 and T1 milk-first. The four I don’t pick are my tea-first answers. M and T show the actual order, now that I can see it. [First reveal.] Three of my milk-first picks really were milk-first. T1 is wrong. [Second reveal.] Three of my tea-first answers are right too. M1 is wrong because it really was milk-first and I didn’t pick it. That’s six right out of eight. Now count how many different picks can give that score.',
        {theme:'w11-tea-swap-slide w11-tea-scoring'}),
      slide('tea-six-row','M1を「紅茶先」と答えた場合','One missed milk-first cup, four possible picks','119',
        `<div class="w11-tea-swap">
          <div><h3>この3杯は固定</h3><p>本当にミルク先</p>
            <div class="w11-swap-cups">${teaIds.slice(1).map(i=>cupMark('M',i)).join('')}</div></div>
          <b class="w11-swap-plus" aria-label="と">＋</b>
          <div><h3>この中から1杯</h3><p>${ruby('本当は紅茶先')}</p>
            <div class="w11-swap-cups">${teaIds.map(i=>cupMark('T',i)).join('')}</div></div>
        </div>`+math(T`1\times4=4\ \text{通り}`,'w11-swap-count')+
        note('M1は「紅茶先」と答えたことになる。T1〜T4のどれを選んでも、間違いは2杯。'),
        'Suppose I answer tea-first for M1, which really was milk-first. I correctly call M2, M3, and M4 milk-first. I must fill the fourth spot in that group with one tea-first cup. I can mislabel T1, T2, T3, or T4. Each choice gives exactly two wrong answers: M1 and the one T cup I called milk-first. That’s four complete answers with six correct.',
        {theme:'w11-tea-swap-slide'}),
      slide('tea-six-grid','どのミルク先を「紅茶先」と答えた？','Four ways to miss one milk-first cup','119',
        omittedMilkRows()+
        reveal(3,math(T`4\times4=16\ \text{通り}`,'w11-swap-count')+note('4行 × 各4通り。どの組も6杯正解。')),
        'The first row is the case where I mislabeled M1 as tea-first. I have four ways to fill the last milk-first spot with a tea-first cup. [Advance once for each row.] Try mislabeling M2, then M3, then M4. Every row gives four complete answers, each with exactly two cups swapped across the groups. Four rows times four choices is sixteen ways to score exactly six.',
        {theme:'w11-tea-swap-slide w11-tea-omissions'}),
      slide('tea-bar-six','棒の高さは、選び方の数','From the grid to the six-correct bar','119',
        teaBars(null,[6])+teaBarWork([6])+note('4 × 4 で数えた16通りが、6杯正解の棒になる。'),
        'Carry the 16 selections from the grid to the bar above six correct. Under the bar, the green three means three actual milk-first cups were picked. The brown one means one actual tea-first cup was picked.',
        {theme:'w11-tea-chart-slide'}),
      slide('tea-bar-four','棒の高さは、選び方の数','Counting the middle bar','119',
        teaBars(null,[4,6])+teaBarWork([4,6])+note('ミルク先を2杯、紅茶先を2杯選ぶと、4杯正解。'),
        'Now pick two cups from each actual group. Two selected milk-first cups and two unselected tea-first cups are correct. There are six ways to pick two of the four cups in each group. Six times six gives 36 selections.',
        {theme:'w11-tea-chart-slide'}),
      slide('tea-bar-counts','棒の高さは、選び方の数','All five bars','119',
        teaBars(null)+teaBarWork()+note(`1 ＋ 16 ＋ 36 ＋ 16 ＋ 1 ＝ ${teaTotal} 通り`),
        'Read across the five columns. If I pick two real milk-first cups, I also leave two real tea-first cups unmarked, so I get four right. There are six ways to pick two from each group. Six times six gives the tallest bar, 36. The other bars use the same rule: multiply the choices from the two groups. At either extreme there’s only one way. All five bars add to 70.',
        {theme:'w11-tea-chart-slide'}),
      slide('tea-conclusion','ブリストル、8杯すべて正解','The perfect-score account','148–150',
        perfectTeaResult(),
        'In the account we’re following, Bristol got all eight right. [Reveal the grid.] There are 70 complete ways to sort the cups at random. Just one gives this result. [Reveal the comparison.] Under H₀, the chance of doing this well is 1 in 70, about 1.43%. That falls below the 5% cutoff we chose before the tasting. [Reveal the conclusion.] We reject H₀, that she was sorting at random. The result is evidence she could taste the difference. Historical accounts disagree about the exact score. The next slide lets us see why that difference matters. Original experiment design: '+bookFisher+' · Accounts of the result: '+historyBristol,
        {theme:'w11-night w11-tea-verdict'}),
      slide('tea-odds','もし、全問正解でなかったら？','What if she missed a cup?','119・148–150',
        `<div class="w11-tea-what-controls"><p>間違えた杯数</p>${chips(Array.from({length:9},(_,i)=>i+'杯'),1)}</div>
        <div class="w11-tea-what-layout"><div data-what-if-chart></div><div data-what-if-result aria-live="polite"></div></div>`+
        labLink('tea','偶然の70通りを試す'),
        'Start with one wrong. Both piles have to contain four cups. If she sends one actual milk-first cup to the tea-first pile, a tea-first cup has to go the other way. That makes two mistakes at once. [Select two wrong.] Six correct means we count six or better under guessing: 16 ways to get six plus one way to get eight, 17 out of 70, about 24.29%. Since that’s above 5%, we fail to reject guessing. Try four or more wrong. Less accuracy makes the observed result easier for guessing to match or beat.',
        {theme:'w11-tea-what-if',mount:teaWhatIfMount}),
      slide('hypothesis','表が35回。少なすぎる？','Could a fair coin do this?','138–139',
        coinExample(),
        'Bristol’s result mattered because we knew how often random sorting could match it. The textbook opens Chapter 2, Section 4 with the same question in a new setting. Picture a friend who flips a coin a hundred times and gets 35 heads. The dots group what we actually saw. [Reveal H₀.] Start by assuming independent tosses of a fair coin. We’d average 50 heads. [Reveal the distribution.] Each bar is the chance of that many heads if we ran the full 100 tosses again. Here we are asking whether heads came up too rarely, so take 35 and every count below it. [Reveal the probability.] Those orange bars add to about 0.18%. In tea, unusual meant unusually many correct. Here it means unusually few heads. The book later shows how to look in both directions. Now let’s take the same idea to a place where a baseline changes what you do: the line at Oudouya.',
        {theme:'w11-coin-slide'}),
    );
  }
  function waitComparison(){
    const x=v=>120+(v-10)*23;
    const row=(label,data,y)=> `<text x="104" y="${y+5}" text-anchor="end">${label}</text><path d="M${x(10)} ${y}H${x(36)}" stroke="#ccd8d5"/>${data.map(v=>`<circle cx="${x(v)}" cy="${y}" r="6" fill="#314c6a"><title>${v}分</title></circle>`).join('')}`;
    return `<svg class="w11-curve w11-wait-compare" viewBox="0 0 760 182" role="img" aria-label="最初は21、22、24、26、27分。練習は12、18、25、30、35分。どちらも平均24分。">
      <g font-size="16"><text x="${x(20)-7}" y="25" text-anchor="end" fill="#a34a22">基準 20分</text><text x="${x(24)+7}" y="25" fill="#20645d">標本平均 24分</text>
      <path d="M${x(20)} 34V145" stroke="#a34a22" stroke-width="2" stroke-dasharray="4 4"/><path d="M${x(24)} 34V145" stroke="#20645d" stroke-width="2"/>
      ${row('最初の例',sample,69)}${row('チャレンジ',variableWaits,119)}
      ${[10,15,20,25,30,35].map(v=>`<text x="${x(v)}" y="165" text-anchor="middle">${v}</text>`).join('')}<text x="742" y="165">分</text></g></svg>`;
  }
  function tBlock(){
    const s=oneT(sample,waitLimit), h=oneT(variableWaits,waitLimit);
    const low=s.mean-s.crit*s.se, high=s.mean+s.crit*s.se;
    const at=x=>66+(x-17)*55;
    return section('王道家の行列と母平均の検定',
      photoBeat('ramen-queue','柏・王道家：この行列、並ぶ？',{
        scene:'w11-shot-ramen-line',file:queuePhoto,next:bowlPhoto,
        alt:'夜、柏の王道家の店先から歩道へ続く行列。授業資料の写真。',
        lines:['この行列、','並ぶ？'],detail:'柏・王道家（おうどうや）',
        credits:[[oudouya,'王道家の公式店舗情報']]
      },"At Oudouya in Kashiwa, the number I need to compare against comes from my schedule. I’ve got class later, so after allowing time to eat and get back, I can spare 20 minutes in line. I count ten people ahead of me. That’s one observation. What else would I need to know before I decide to join? The photo is real. The wait times we’ll use are made up for class."),
      slide('ramen-speed','前に10人。何分かかる？','Same line length, different pace','',
        `<div class="w11-line-people" role="img" aria-label="前に10人">${'<i></i>'.repeat(peopleAhead)}</div>
          <p class="w11-question-line">5分で何人が席へ進んだ？</p>
          ${chips(['2人','5人'],-1)}
          <div class="w11-queue-reveal" aria-live="polite"><output class="w11-hero-number w11-queue-estimate"></output><small class="w11-queue-decision"></small></div>`+
          note('20分だけ待てるとしたら？ 数字は授業用の例。王道家の実測ではない。'),
        "[Click “2 people.”] If two people get seated in five minutes and the pace holds, it takes about 25 minutes just to clear the ten ahead of me. I’d probably skip it. [Click “5 people.”] At five in five minutes, those same ten take about ten minutes. I might join. Count the people, then watch how fast they actually get seated. This is a rough estimate, especially if the staff seats people in groups.",
        {mount:el=>choices(el,i=>{
          el.querySelector('.w11-queue-estimate').textContent=i<0?'':'前の10人で 約 '+peopleAhead*5/[2,5][i]+' 分';
          el.querySelector('.w11-queue-decision').textContent=['このペースなら、20分以内は厳しそう。','このペースなら、並ぶ余地はありそう。'][i]||'';
        },-1)}),
      slide('methods','何を測った？ 何を比べる？','Choose the test','139–140',
        `<table class="w11-methods"><thead><tr><th></th><th scope="col">1群と基準値</th><th scope="col">独立な2群</th></tr></thead>
        <tbody><tr><th scope="row">数値</th><td><b>1群のt検定</b><small>平均待ち時間と20分</small></td><td>2群のt検定<small>2つの時間帯の平均待ち時間</small></td></tr>
        <tr><th scope="row">はい／いいえ</th><td>母比率の検定<small>コインの表と50%</small></td><td><b>母比率の差の検定</b><small>20分以内に座れた割合</small></td></tr></tbody></table>`,
        "Page 140, Table 1, asks two things: what did we measure, and what are we comparing? A wait is a number, and I’m comparing one group with 20 minutes, so we’ll use the one-sample t test. A visit that made the deadline is a yes/no answer. Lunch and after class give me two groups, so I’ll test the difference in proportions."),
      slide('workflow','仮説検定の手順','The seven textbook steps','139–142',`<div class="w11-road"><ol><li>検定方式の決定</li><li>帰無仮説と対立仮説の設定</li><li>有意水準の設定</li></ol>
        ${reveal(1,'<ol start="4"><li>データの収集</li><li>棄却域の計算</li><li>検定統計量の計算</li><li>判断</li></ol>')}</div>`,
        "These are the seven headings on pp.139–142. Before I look at the waits, I choose the test, state the hypotheses, and set the significance level. [Reveal the remaining steps.] I collect the data, find the rejection region, calculate the test statistic, and make the decision. Follow the same order for each ramen question and in Excel."),
      slide('bottle-claim','待てるのは20分','One-sample t test','143–145',
        `<div class="w11-stamp"><b>${waitLimit}</b><span>分</span></div><p class="w11-say">前に10人いるとき、<br>平均の待ち時間は20分と違う？</p>${rule()}${note('教科書の例はポテトの母平均と150 g（p.143）。ここでは待ち時間と20分。')}${note(observationNote+' 授業用の仮想データ。待ち時間は正規分布に従うと仮定し、母分散は未知。')}`,
        "The book’s first worked test on p.143 asks whether the average portion of fries differs from 150 grams. Same setup here, except I’m testing an average wait against 20 minutes. We’ll use simulated visits between four and five, on different Tuesdays through Fridays, with ten people ahead. Start the clock at the end of the line, stop it at seating. We assume independent, normally distributed waits and unknown population variance. We’ll set the two-sided significance level at 5% before opening the five waits.",{theme:'w11-bottle'}),
      slide('hypotheses','帰無仮説と対立仮説','Null and alternative hypotheses','139–141',
        hypothesisPair(math(T`\mu=${waitLimit}`)+`<p>${ruby('母平均は20分')}</p>`,
          math(T`\mu\ne${waitLimit}`)+`<p>${ruby('母平均は20分と異なる')}</p>`)+
        note('μ（ミュー）は、この条件で並ぶときの母平均。'),
        "Read the left heading: H₀ is the null hypothesis. For the ramen line, it says the population mean wait is 20 minutes. [Reveal H₁.] H₁ is the alternative hypothesis. It says the population mean differs from 20 minutes, in either direction. μ, pronounced “mu,” is the average over comparable visits."),
      slide('tails','片側か、両側か','One-sided and two-sided tests','140–142',
        `<div class="w11-question-line" data-tail-question></div><div data-plot></div>${chips(['20分と違う？','20分より長い？'])}
        ${note('有意水準 α＝0.05 は先に設定する。データを見てから片側と両側を変えない。')}`,
        "On the left choice, I’m asking whether the average is different from 20. I put 2.5% in each tail. [Click the right-sided option.] If I’d decided to test only for a longer wait, I’d put the full 5% on the right. [Return to the two-sided option.] We’ll stay with our original question. We can’t change it after seeing the numbers.",
        {mount:el=>choices(el,i=>{el.querySelector('[data-plot]').innerHTML=curve({df:4,side:i?'right':'two'});el.querySelector('[data-tail-question]').textContent=i?'H₁：μ > 20｜右に5%':'H₁：μ ≠ 20｜左右に2.5%ずつ';})}),
      slide('t-cutoff','臨界値は表から決める','Critical values and rejection region','142・144–145・203',
        given('両側5% → 上側0.025。自由度：5 − 1 ＝ 4。')+`<div class="w11-lookup-layout">${curve({df:4,lookup:true})}${reveal(1,tExcerpt(4))}</div>`+
        reveal(2,finding('−2.7764 / +2.7764','左右の端が棄却域。どちらかに入ったら帰無仮説を棄却する。')),
        "We agreed to a two-sided 5% test. Half of that is 0.025 in the upper tail, and five visits give us four degrees of freedom. [Reveal the table, then the cutoffs.] Row 4 and column 0.025 give 2.7764. The curve is symmetric, so the cutoffs are minus and plus 2.7764. Those are our boundaries before we compare the result."),
      slide('drink-data','5回の待ち時間','Five independent waits','132・144',values(sample,'分')+`<div class="w11-prep-split w11-prep-stack">
        ${reveal(2,deviations(sample,s,'分'))}<div>
        ${reveal(1,math(T`\bar{x}=\frac{${s.mean*s.n}}{${s.n}}=${s.mean}\;\mathrm{min}`))}
        ${reveal(2,math(sampleFormula,'w11-original'))}
        ${reveal(3,math(T`\widehat{\sigma_x^2}=\frac{${s.ss}}{${s.n}-1}=${s.s2}\;\mathrm{min}^2`,'w11-substitution'))}</div></div>`,
        "Here are the five waits: 21, 22, 24, 26, and 27 minutes. [Reveal the mean.] They total 120, so the sample mean is 24. [Reveal the table.] For the variance, measure each wait from 24, the sample mean. Square those differences and add them to get 26. [Reveal the substitution.] Divide by four. That gives an unbiased sample variance of 6.5 minutes squared."),
      slide('t-formula','検定統計量 t','One-sample t statistic','145',math(tFormula,'hero')+note('母分散は未知。標本不偏分散を使うので、t 分布で判断する。'),
        "At the top I have the sample mean minus the value I’m testing. In this case, that’s four minutes. At the bottom is the standard error: how much the mean of five waits would tend to vary across samples. Since I don’t know the population variance, I estimate it from these waits and use the t distribution.",{theme:'w11-formula'}),
      slide('t-insert','24分と20分を、どこへ入れる？','From sample to test statistic','145',
        given(`標本平均 ${s.mean} 分 ／ 基準 ${s.mu} 分 ／ 標本不偏分散 ${s.s2} 分² ／ n＝${s.n}`)+
        `<div class="w11-original"><span>公式</span>${math(tracked('t',T`\bar{x}-\mu`,T`\sqrt{\widehat{\sigma_x^2}/n}`))}</div><div class="w11-reveal-grid">
        ${reveal(1,`<div><b>分子｜標本平均 − 基準</b>${math(T`\bar{x}-\mu=${s.mean}-${s.mu}=${s.mean-s.mu}`)}</div>`)}
        ${reveal(2,`<div><b>分母｜標準誤差</b>${math(T`\sqrt{\widehat{\sigma_x^2}/n}=\sqrt{${s.s2}/${s.n}}\approx${f(s.se,3)}`)}</div>`)}</div>
        ${reveal(3,`<div class="w11-substitution"><span>代入</span>${math(tracked('t',`${s.mean}-${s.mu}`,T`\sqrt{${s.s2}/${s.n}}`,T`\approx ${f(s.stat,3)}`))}</div>`)}`,
        "[Reveal the numerator.] Twenty-four minus 20 gives four minutes. [Reveal the denominator.] The square root of 6.5 divided by 5 is about 1.140 minutes. [Reveal the substitution.] Four divided by that standard error gives t of about 3.508. Our average is about three and a half estimated standard errors above 20.",{theme:'w11-work'}),
      slide('t-decision',`${f(s.stat,3)} は境界の外？`,'Use the rejection rule','142・145',
        `<div class="w11-large-plot">${curve({df:s.df,stat:s.stat})}</div>${reveal(1,finding(`${f(s.stat,3)} > ${f(s.crit,4)}`,'5%で帰無仮説を棄却。この条件では母平均が20分と異なる証拠があり、標本平均は20分より長かった。'))}`,
        "Find 2.7764 on the right and then find our t of 3.508. [Reveal the decision.] We’ve gone past the cutoff, so we reject the 20-minute average at the 5% level. These simulated waits point to a longer average under the stated conditions. I still don’t know whether I’ll make it in time on my next visit."),
      slide('p-value','同じ図で、p値を読む','P-value versus significance level','148–150',
        `<div class="w11-question-line" data-area-title></div><div data-area-chart></div>${chips(['α：先に決めた面積','p値：観測値より外側'])}
        ${note('両側検定なので、観測値とその鏡像の外側を足す。p値は「帰無仮説が正しい確率」ではない。')}`,
        "[Show α, then switch to the p-value.] Compare this with Figure 5 on p.149. The book draws a normal curve for a z test. We’re using a t curve here, but reading the tails in the same way. The first area is the 5% rule we chose earlier. The second is the probability of a t at least this extreme in either direction under the null. About 2.47%, below 5%, gives the same decision as the rejection-region test.",
        {mount:el=>choices(el,i=>{el.querySelector('[data-area-chart]').innerHTML=curve({df:s.df,stat:s.stat,mode:i?'p':'critical'});el.querySelector('[data-area-title]').textContent=i?'p ≈ '+f(s.p,4)+'　観測値を基準にする':'α = 0.05　臨界値を基準にする';})}),
      slide('ci-bridge','先週の信頼区間に戻る','The matching 95% confidence interval','133・144–145',
        `<svg class="w11-curve" viewBox="0 0 800 172" role="img" aria-label="95%信頼区間は${f(low)}〜${f(high)}分。基準20分は外側。">
        <path d="M58 114H750" stroke="#899d9d"/><path d="M${at(low)} 80H${at(high)}" stroke="#97b9ae" stroke-width="8"/><path d="M${at(low)} 66V94 M${at(high)} 66V94" stroke="#20645d" stroke-width="4"/>
        <circle cx="${at(s.mean)}" cy="80" r="6" fill="#314c6a"/><path d="M${at(waitLimit)} 53V117" stroke="#a34a22" stroke-width="2" stroke-dasharray="5 4"/>
        <g font-size="18" text-anchor="middle"><text x="${at(low)}" y="143" fill="#20645d">${f(low)}</text><text x="${at(s.mean)}" y="62">${s.mean}</text><text x="${at(high)}" y="143" fill="#20645d">${f(high)}</text><text x="${at(waitLimit)}" y="42" fill="#a34a22">20分</text></g></svg>${note('同じt法：20分が母平均の95%信頼区間の外なら、両側5%で棄却。')}`,
        "Here’s the connection to last week. With the same five waits, the 95% confidence interval for the average is about 20.83 to 27.17 minutes. See how the 20-minute line sits just outside? That’s why the matching two-sided test rejects at 5%. The interval is about the average across visits. An individual wait could still be shorter or longer."),
      slide('t-challenge','前に10人。平均は20分と違う？','Challenge 1','143–145・203',
        clock(1,8)+values(variableWaits,'分')+given(observationNote+' 別の練習用データ。独立な正規標本、母分散は未知。両側5%。')+
        tasks('仮説、自由度、臨界値を書く。','標本平均・標本不偏分散を求め、tを計算する。','平均の待ち時間について結論を書く。')+hint(tFormula,sampleFormula)+link(tTable,'t分布表を開く'),
        "Your turn. You have eight minutes to work on your own. These are five different waits under the same conditions, so use only the numbers on this slide. Write both hypotheses, find the t cutoff, and show your calculation. Finish with one sentence about the average wait. [Start the timer. Leave the formula hint closed unless needed.]",{challenge:true,theme:'w11-challenge',mount:timerMount}),
      slide('t-challenge-work','5回の待ち時間から t へ','Challenge 1 · Worked solution','132・145',
        given('12、18、25、30、35分。基準20分。両側5%。')+
        `<div class="w11-prep-split w11-prep-stack">${reveal(3,deviations(variableWaits,h,'分'))}<div>
        ${math(tFormula,'w11-original')}
        ${reveal(1,tHypotheses(h.mu)+note('自由度4 × 上側0.025 → 臨界値 ±2.7764。'))}
        ${reveal(2,math(T`\bar{x}=\frac{${h.mean*h.n}}{${h.n}}=${h.mean}`))}
        ${reveal(3,math(sampleFormula,'w11-original')+math(T`\widehat{\sigma_x^2}=\frac{${h.ss}}{${h.n}-1}=${h.s2}`))}
        ${reveal(4,math(T`t=\frac{${h.mean}-${h.mu}}{\sqrt{${h.s2}/${h.n}}}\approx${f(h.stat,3)}`,'w11-substitution'))}</div></div>`,
        "[Reveal the setup.] Both hypotheses and the cutoff are the same as before. The five visits give four degrees of freedom. [Reveal the mean.] The waits total 120, so the mean is 24 again. [Reveal the table and variance.] The squared differences now sum to 338. Divide by four to get 84.5. [Reveal t.] The top is still 24 minus 20. With a standard error of about 4.11, t falls to 0.973.",
        {theme:'w11-paced'}),
      slide('t-challenge-decision','境界の内側なら？','Challenge 1 · Decision','142・145・203',
        `<div class="w11-large-plot">${curve({df:h.df,stat:h.stat})}</div>${reveal(1,finding(`|${f(h.stat,3)}| < ${f(h.crit,4)}`,'5%では棄却できない。母平均が20分と異なると結論づけるには、証拠が足りない。'))}`,
        "Our t of 0.973 is between minus and plus 2.7764. [Reveal the decision.] This is step seven on pp.142–143. I haven’t shown that the average differs from 20. I also haven’t shown that it equals 20. Look back at what changed: the two sample means were identical."),
      slide('ramen-spread','同じ平均24分。違うばらつき。','Same mean, different evidence','145',
        waitComparison()+note('どちらも基準20分との差は4分。ばらつきが大きいと、同じ差でも t は小さくなる。')+labLink('test','平均を固定して、ばらつきを動かす'),
        "Both rows average 24 minutes. The orange line marks my 20-minute budget. The dots in the top row sit close together, so four minutes stands out. The second row is much more spread out, so the very same gap tells us less. Open the spread exploration. Move from the top row to the bottom while keeping the mean at 24. Watch the estimated standard error and the t marker move. Then ask a different question: when should I go in the first place?")
    );
  }
  const proportionValues = ([x1,n1,x2,n2]) => `<div class="w11-side-samples"><div><small>1｜12:00–13:00</small><b>${x1}<small> / ${n1}</small></b></div><div><small>2｜16:00–17:00</small><b>${x2}<small> / ${n2}</small></b></div></div>`;
  function proportionsBlock(){
    const s=twoZ(...ramenVisits),h=twoZ(...pilotVisits);
    const [x1,n1,x2,n2]=ramenVisits,[hx1,hn1,hx2,hn2]=pilotVisits;
    const gap=f(s.p2-s.p1),rate1=Math.round(100*s.p1),rate2=Math.round(100*s.p2);
    return section('昼と夕方：母比率の差の検定',
      photoBeat('ramen-bowl','20分しかないなら、いつ行く？',{
        scene:'w11-shot-ramen-bowl',file:bowlPhoto,
        alt:'王道家のラーメンとごはん。黒い器に海苔、肉、卵、ほうれん草が載っている。',
        lines:['並ぶ前に、','何時に行く？'],detail:'昼休みか、授業のあとか。',credits:[[oudouya,'王道家の公式店舗情報']]
      },"I still want the ramen. But suppose I’m on campus and haven’t seen the line. I could go at lunch or after class. What I really want to know is which time gives me a better chance of taking a seat within 20 minutes. For that question, a count of visits that made the deadline is more useful than an average wait."),
      slide('proportion-question','20分以内に座れた？','Comparing two population proportions','145–146',
        `<p class="w11-say">昼と夕方。<br>間に合う割合は違う？</p>${rule()}${note('教科書の例は2社の満足度（pp.145–146）。ここでは2つの時間帯で20分以内に座れた割合。')}${note('12:00〜13:00 と 16:00〜17:00。火〜金の別々の日から、各時間帯の来店を独立に抽出したと仮定。列の長さは問わない。授業用の仮想データ。')}`,
        "On pp.145–146 the book compares two companies. Their yes/no answer is whether each customer is satisfied. Ours is whether we sat down within 20 minutes. Compare noon to one with four to five. We include all line lengths and treat the visits on separate comparable weekdays as independent.",{theme:'w11-night'}),
      slide('proportion-givens','20分以内に座れた回数','Two independent samples','146–147',
        rule()+zHypotheses()+
        reveal(1,proportionValues(ramenVisits))+reveal(2,note('独立な2群を正規近似する。p.147 脚注1：比率が0や1に近くなければ、各群の標本数は50程度以上が目安。')),
        `Set 5% and both hypotheses first. π means the population proportion. The null says that the gap is zero, as on p.146. [Reveal the counts.] At lunch, ${x1} of ${n1} visits made the deadline. Later in the day, ${x2} of ${n2} did. [Reveal the assumptions.] The footnote on p.147 uses roughly 50 per group as a guide when the proportions aren’t near zero or one. We have 100 in each.`),
      slide('proportion-formula','検定統計量 z','Two-proportion z statistic','147',math(zFormula,'hero wide'),
        "At the top, subtract the lunch proportion from the late-afternoon proportion. At the bottom, we need to know how much a gap could bounce around if the two time windows really had the same rate. See the plain p with no subscript? That’s our estimate of the shared rate under that assumption.",{theme:'w11-formula'}),
      slide('pool','差を測る前に、全体の比率 p','Pooled sample proportion','147–148',
        proportionValues(ramenVisits)+math(poolFormula,'w11-original')+
        reveal(1,math(T`p=\frac{${x1}+${x2}}{${n1}+${n2}}=${f(s.pooled)}`,'w11-substitution'))+
        reveal(2,note('帰無仮説では、2つの時間帯の母比率は同じ。両方のデータを合わせて共通の比率を推定する。')),
        `This p is the total row of Table 3 on p.147. [Reveal the calculation.] Add successes from both windows: ${x1} plus ${x2}. Then divide by all ${n1+n2} visits to get ${f(s.pooled)}. That’s the shared estimate under the null. The two separate rates still go on top of the z formula.`),
      slide('z-insert',`${gap} の差は、標準誤差の何個分？`,'Work the numerator and denominator','147',
        given(`p₁＝${f(s.p1)} ／ p₂＝${f(s.p2)} ／ p＝${f(s.pooled)} ／ n₁＝${n1}、n₂＝${n2}`)+
        `<div class="w11-original"><span>公式</span>${math(tracked('z','p_2-p_1',T`\sqrt{p(1-p)(1/n_1+1/n_2)}`))}</div><div class="w11-reveal-grid">
        ${reveal(1,`<div><b>分子｜比率の差</b>${math(T`p_2-p_1=${f(s.p2)}-${f(s.p1)}=${gap}`)}</div>`)}
        ${reveal(2,`<div><b>分母｜全体の p を使う</b>${math(T`\sqrt{${f(s.pooled)}(1-${f(s.pooled)})(1/${n1}+1/${n2})}\approx${f(s.se,4)}`)}</div>`)}</div>
        ${reveal(3,`<div class="w11-substitution"><span>代入</span>${math(tracked('z',f(s.p2)+'-'+f(s.p1),T`\sqrt{${f(s.pooled)}(1-${f(s.pooled)})(1/${n1}+1/${n2})}`,T`\approx${f(s.stat,3)}`))}</div>`)}`,
        `[Reveal the numerator.] The gap is ${rate2-rate1} percentage points. [Reveal the denominator.] With a pooled p of ${f(s.pooled)} and ${n1} visits per group, the standard error is about ${f(s.se,4)}. [Reveal the substitution.] We use the whole expression before rounding. That puts z at about ${f(s.stat,3)}, using the formula on p.147.`,{theme:'w11-work'}),
      slide('z-decision',`${f(s.stat,3)} は境界の外？`,'Use the z table, then decide','147–148・202',
        `<div class="w11-lookup-layout">${curve({stat:s.stat,lookup:true})}${reveal(1,zExcerpt())}</div>${reveal(1,note('上側面積0.02500 → 行 1.9 と列 .06 → 1.96。'))}${reveal(2,finding(`${f(s.stat,3)} > 1.96`,'両側5%で帰無仮説を棄却。この仮想例では、20分以内に座れる割合が時間帯によって異なるという証拠がある。'))}`,
        `[Reveal the table excerpt.] Look inside the z table on p.202 for 0.02500. Row 1.9 and column .06 give 1.96, the same cutoff as Figure 4 on p.147. [Reveal the decision.] Our z of ${f(s.stat,3)} crosses that boundary. The simulated data support a difference, but ${n2-x2} of the ${n2} afternoon visits still missed the deadline.`),
      slide('z-challenge','少ないデータでも、差は見える？','Challenge 2','145–148・202',
        clock(2,8)+proportionValues(pilotVisits)+given('別の練習用データ。時間帯ごとに、異なる日から独立に抽出した'+hn1+'回。20分以内に着席した母比率の差を両側5%で検定。')+
        tasks('仮説を立て、臨界値を読む。','p₁、p₂、全体のpを求め、zを計算する。','20分以内に座れる割合について結論を書く。')+hint(zFormula,poolFormula)+link(zTable,'標準正規分布表を開く'),
        "Here’s a smaller set of visits. Give yourself eight minutes and work on your own. Test whether the rates differ at the 5% level. Show the two rates, the pooled rate, and z, then write what the result says about getting seated within 20 minutes. [Start the timer. Keep the hint closed unless needed.]",{challenge:true,theme:'w11-challenge',mount:timerMount}),
      slide('z-challenge-work','2つの割合から z へ','Challenge 2 · Worked solution','147–148',
        given(`昼 ${hx1} / ${hn1}、夕方 ${hx2} / ${hn2}。両側5%。`)+math(zFormula,'w11-original')+
        reveal(1,zHypotheses()+note('上側0.02500 → 行1.9、列.06。臨界値は ±1.96。'))+
        reveal(2,math(T`p_1=\frac{${hx1}}{${hn1}}=${f(h.p1)},\qquad p_2=\frac{${hx2}}{${hn2}}=${f(h.p2)}`))+
        reveal(3,math(poolFormula,'w11-original')+math(T`p=\frac{${hx1}+${hx2}}{${hn1}+${hn2}}=${f(h.pooled)}`))+
        reveal(4,math(T`z=\frac{${f(h.p2)}-${f(h.p1)}}{\sqrt{${f(h.pooled)}(1-${f(h.pooled)})(1/${hn1}+1/${hn2})}}\approx${f(h.stat,3)}`,'w11-substitution')),
        `[Reveal the setup.] We’re still looking for a difference in either direction, so the cutoffs are unchanged. [Reveal the rates.] ${hx1}/${hn1} is still ${rate1}%. ${hx2}/${hn2} is still ${rate2}%. [Reveal pooling.] Combine both counts to get ${f(h.pooled)}. [Reveal z.] With fewer visits, the standard error grows to ${f(h.se,3)}. The same gap of ${rate2-rate1} percentage points gives a smaller z.`,
        {theme:'w11-paced'}),
      slide('z-challenge-decision',`${f(h.stat,3)} は境界の内側`,'Challenge 2 · Decision','148・202',
        `<div class="w11-large-plot">${curve({stat:h.stat})}</div>${reveal(1,finding(`|${f(h.stat,3)}| < 1.96`,'5%では棄却できない。このデータだけでは、20分以内に座れる割合に差があるとは結論づけられない。'))}`,
        `Put ${f(h.stat)} on the curve. [Reveal the decision.] It’s inside the two cutoffs, the same kind of decision as the book’s company example on p.148. There’s not enough evidence of a difference. That doesn’t prove the two time windows are equally good.`),
      slide('size-and-p',`差はずっと${rate2-rate1}ポイント`,'Same gap, different sample sizes','149–150',
        `<div class="w11-rate-contrast"><b>${rate1}<small>%</small></b><span>→</span><b>${rate2}<small>%</small></b></div>
        <p class="w11-question-line">各50回 → 各200回。何が変わる？</p>`+
        labLink('proportions','割合を固定して、来店回数を変える'),
        "Open the third exploration. Start with 50 visits per window and switch to 200. The proportions stay at 42% and 58%. Students can track how the denominator, z, and the shaded tails change. Table 5 and p.150 make the same point: the p-value can get smaller even though the difference we observed hasn’t grown.")
    );
  }
  function lecture(){
    const sections = [story(),tBlock(),proportionsBlock(),
      section('クイズとAL',
        slide('decision-recap','どこで、何を決めた？','From setup to decision','138–142・145・147・148–150',
          `<dl class="w11-recap"><div><dt>手順</dt><dd>検定方式・仮説・有意水準から判断まで（pp.139–142）</dd></div>
          <div><dt>母平均の検定</dt><dd>待ち時間と20分。教科書ではポテトの重量（pp.143–145）</dd></div>
          <div><dt>母比率の差の検定</dt><dd>昼と夕方に間に合う割合。教科書では2社の満足度（pp.145–148）</dd></div>
          <div><dt>p値と判断</dt><dd>棄却域に入るか、p値が有意水準を下回るか（pp.148–150）</dd></div></dl>${link('../textbook-guide.html?p#week-11','教科書ページ対応表')}`,
          "The tea gave us the decision rule. At the ramen shop, average waits used the same t test as the fries example. Getting seated in time used the same z test as the company survey. The numbers and settings change. For the quiz and AL, start by finding the matching textbook example, then follow its steps and write what the result means in the new setting."),
        slide('exam-style-quiz','期末試験形式クイズ','Three questions · 20 minutes','',
          clock(null,20)+`<p class="w11-say">3問・20分</p>${note('教科書・ノート・分布表を使ってよい。答えだけでなく、途中の計算と判断を書く。')}${link('../week11/quiz.html?p','クイズを開く')}`,
          "You have 20 minutes for three exam-style questions. Work on your own. You can use your textbook, notes, and tables. Show how you got there, and write the decision in the words of the problem. [Open the quiz in a new tab and start the timer. Keep the answers closed while students work.]",{theme:'w11-challenge',mount:timerMount}),
        slide('al','AL（提出課題）','Excel worksheet · UNIPA','143–150',
          `<div class="w11-two-statements"><div><small>母平均の検定</small><b>ポテトの重量</b></div><div><small>母比率の差の検定</small><b>2社の満足度</b></div></div>
          <p class="w11-say">Excelで計算。UNIPAに提出。</p>${link('../../../agenda.html?p&activity=w11-al#week-11','Week 11 のワークシート')}`,
          "The homework uses those same two decisions with new data. One sheet asks about an average potato weight. The other compares the proportions of satisfied people at two companies. Use the blank worksheet, show your work in Excel, and submit through UNIPA.")
      )
    ];
    const earlierTeaOrder = {'tea-conclusion':'tea-odds','tea-odds':'tea-conclusion'};
    return {title:'統計的仮説検定',challenges:[],
      legacyPageAnchors:sections.flatMap(group=>group.items.map(item=>earlierTeaOrder[item.anchor]||item.anchor))
        .filter(anchor=>anchor!=='tea-all-combinations'),
      sections:[downtownOpening(),...sections]};
  }
  window.StatsWeek11 = {lecture,math,tracked,values,teaBars,tailsFrom,teaTotal,sample,variableWaits,waitLimit,ramenVisits,ruby,tFormula,zFormula,sampleFormula,poolFormula,oneT,twoZ,curve,tExcerpt,zExcerpt,deviations,quizT,quizZ,f};
})();
