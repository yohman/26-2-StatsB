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
    '顧客':'こ きゃく','正味':'しょう み','二項分布':'に こう ぶん ぷ'
  };
  const pattern = new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join('|'),'g');
  const ruby = str => esc(str).replace(pattern,word=>[...word].map((c,i)=>{
    const reading=readings[word].split(' ')[i];
    return reading==='_'?c:`<ruby>${c}<rt>${reading}</rt></ruby>`;
  }).join(''));
  const math = (formula,cls='') => {
    const markup = window.temml.renderToString(formula,{
      displayMode:true,
      trust:context=>context.command==='\\class' && /^w11-eq-(num|den|symbol|pool|sizes|result|company-one|company-two)$/.test(context.class)
    });
    return `<div class="w11-math ${cls}">${markup}</div>`;
  };
  const keyFormula = (formula,variant='') => math(formula,`w11-key-formula ${variant}`.trim());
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
  const photoPath = file => /^(https:\/\/|\.\.\/)/.test(file) ? file : '../week11/images/'+file;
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
  const friesTarget = 150;
  const friesSample = [136,140,141,143,145,147,149,151];
  const friesPractice = [127,133,137,140,149,153,156,157];
  const surveyLabels = ['マクドナルド','モスバーガー'];
  const surveyFries = [
    ['https://www.mcdonalds.co.jp/product_images/2841/2050.m.webp?20261208105416','https://www.mcdonalds.co.jp/products/2050/'],
    ['https://www.mos.jp/img/menu/P00015/P00015_4.jpg','https://www.mos.jp/menu/detail/?menu_id=P00015&c_id=7']
  ];
  const survey = [82,100,74,100];
  const surveyPractice = [205,250,185,250];
  const surveySizes = [survey[1],surveyPractice[1],500];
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
  function curve({stat=null,df=null,alpha=.05,side='two',mode='critical',max=4.4,lookup=false,tailProbability=null,comparison=[]}={}){
    const density=df?x=>M.tPdf(x,df):M.normalPdf;
    const inv=df?a=>M.tq(a,df):M.zq;
    const threshold=inv(side==='two'?alpha/2:alpha);
    max=Math.max(max,Math.ceil(threshold+.35),stat===null?0:Math.ceil(Math.abs(stat)+.35),
      ...comparison.map(({value})=>Math.ceil(Math.abs(value)+.35)));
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
    function marker({value,label,step,align='middle'}){
      const point=x(value), text=`${label} = ${pm(value)}`;
      const labelX=align==='middle'?Math.max(52,Math.min(744,point)):point+(align==='start'?22:-22);
      const gate=step?` class="reveal" data-step="${step}" role="img" aria-label="${esc(text)}"`:'';
      const leader=align==='middle'?'':`<path d="M${point} 156L${labelX} 169V195" fill="none" stroke="${ranges.observed}" stroke-width="1.3"/>`;
      return `<g fill="${ranges.observed}"${gate}>
        <path d="M${point} ${y(value)}V156" stroke="${ranges.observed}" stroke-width="2.4"/>
        <circle cx="${point}" cy="${y(value)}" r="4.5"/>${leader}
        <text x="${labelX}" y="207" text-anchor="${align}" font-weight="750">${text}</text></g>`;
    }
    const statLabel = stat===null?'':marker({value:stat,label:df?'t':'z'});
    const comparisonLabels = comparison.map(marker).join('');
    const tailText=(v,text)=>`<text x="${(x(v)+x(v<0?-max:max))/2}" y="124" text-anchor="middle" fill="${ranges.observed}">${text}</text>`;
    const tails=red?'':(side!=='right'?tailText(-threshold,f(alpha*100/(side==='two'?2:1),1)+'%'):'')+
       (side!=='left'?tailText(threshold,f(alpha*100/(side==='two'?2:1),1)+'%'):'');
    const alt=(df?'自由度'+df+'のt分布':'標準正規分布')+'。'+(red?'観測値以上に極端な両端を着色。':'棄却域を着色。')+(stat===null?'':'観測値 '+pm(stat));
    const mirror=red&&side==='two'&&stat!==0?`<path d="M${x(-stat)} ${y(-stat)}V158" stroke="${ranges.formula}" stroke-width="2" stroke-dasharray="5 3"/>`:'';
    const tailLabels=red&&tailProbability!==null?[1,-1].map(sign=>{
      const stop=sign*Math.abs(stat);
      const labelX=x(stop)-sign*44;
      return `<path d="M${labelX} 117L${x(stop)} ${y(stop)-4}" fill="none" stroke="${ranges.formula}"/>
        <text x="${labelX}" y="110" text-anchor="middle" fill="${ranges.formula}">${f(tailProbability,6)}</text>`;
    }).join(''):'';
    return `<svg class="w11-curve" viewBox="0 0 800 220" role="${comparison.length?'group':'img'}" aria-label="${esc(alt)}">
      ${fill}<path d="M55 153H745" stroke="#819196"/><polyline points="${samples(-max,max)}" fill="none" stroke="#203d41" stroke-width="2.1"/>
      <g font-size="16" font-family="system-ui, sans-serif">${side!=='right'?critLabel(-threshold,'middle'):''}${side!=='left'?critLabel(threshold,'middle'):''}
      <text x="400" y="179" text-anchor="middle" fill="#54676a">0</text>${tails}${mirror}${tailLabels}${statLabel}${comparisonLabels}</g></svg>`;
  }
  function comparisonDecision(test){
    const reject=Math.abs(test.stat)>test.crit;
    const decision=reject?'帰無仮説を棄却':'帰無仮説を棄却できない';
    const location=reject?(test.stat<0?'左の棄却域に入る':'右の棄却域に入る'):'左右の臨界値の間に入る';
    return reveal(3,`<p class="w11-spread-decision${reject?' rejects':''}"><strong>${ruby(decision)}</strong>
      <small>${ruby(location)}</small></p>`);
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
  function teaVerdict(){
    const cases=[...teaCases].reverse();
    return cases.map(({score,count},i)=>{
      const tail=tailsFrom(score);
      const first=tail-count;
      const groups=Array.from({length:teaTotal},(_,j)=>{
        const color=j<first?'higher':j<tail?'exact':'';
        return `<i${color?` class="${color}"`:''}></i>`;
      }).join('');
      const perfect=i===0;
      const gridLabel=`70通り。金色の${count}通りは${score}杯正解。`+(perfect?'':`淡い金色の${first}通りはそれより多く正解。`);
      const grid=`<div class="w11-perfect-grid" role="img" aria-label="${gridLabel}">${groups}</div>
        <p><b>${teaTotal}通りのうち${count}通り</b><small>${perfect?'偶然で8杯すべて正解':
          '<span class="w11-tea-swatch exact"></span>'+score+'杯ちょうど　<span class="w11-tea-swatch higher"></span>それより多く正解'}</small></p>`;
      const probability=tail===teaTotal?'100':f(100*tail/teaTotal,2);
      const comparison=`<div class="w11-tea-verdict-compare">
        <div><b>${probability}%</b><small>${tail} ÷ ${teaTotal}（偶然で${perfect?'全問正解':score+'杯以上正解'}）</small></div>
        <span aria-label="${perfect?'より小さい':'より大きい'}">${perfect?'&lt;':'&gt;'}</span>
        <div><b>5%</b><small>${ruby('先に決めた有意水準')}</small></div>
      </div>`;
      const decision=`<p class="w11-tea-verdict-call">${ruby(perfect?'帰無仮説 H₀ を棄却':'帰無仮説 H₀ は棄却できない')}</p>`;
      const finale=`<div class="w11-tea-finale">
        <div class="w11-perfect-score"><b>${score}<small> / 8</small></b><span>正解</span></div>
        ${perfect?reveal(1,grid,'w11-perfect-grid-block'):`<div class="w11-perfect-grid-block">${grid}</div>`}
      </div>`;
      if(perfect){
        return reveal(0,heading('ブリストル、8杯すべて正解','The perfect-score account')+finale+
          reveal(2,comparison)+reveal(3,decision+note('「偶然で振り分けた」を棄却。味で見分けられたという証拠。'))+
          note('全問正解と伝える証言に沿った例。'),'w11-tea-scenario');
      }
      return reveal(i+3,heading('もし、この結果だったら？','What if she got fewer right?')+
        finale+comparison+decision+note(`${score}杯ちょうどの${count}通り ＋ それより多く正解する${first}通り ＝ ${tail}通り。`),'w11-tea-scenario');
    }).join('');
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
  function sixCorrectGrid(){
    function outcome(missedMilk,missedTea){
      const milkGuess=teaIds.filter(i=>i!==missedMilk).map(i=>cupMark('M',i)).join('')+
        cupMark('T',missedTea,'misplaced');
      const teaGuess=cupMark('M',missedMilk,'misplaced')+
        teaIds.filter(i=>i!==missedTea).map(i=>cupMark('T',i)).join('');
      const label=`M${missedMilk}とT${missedTea}が逆の組。残り6杯は正解。`;
      return `<td><div class="w11-six-case" role="img" aria-label="${label}">
        <div class="w11-six-pile milk" aria-hidden="true">${milkGuess}</div>
        <div class="w11-six-pile tea" aria-hidden="true">${teaGuess}</div>
      </div></td>`;
    }
    return `<p class="w11-tea-mini-legend">
      <span class="w11-milk-text">上段：ミルク先と回答</span>
      <span class="w11-tea-text">${ruby('下段：紅茶先と回答')}</span>
      <span>×：反対の組に入れた杯</span>
    </p>
    <table class="w11-six-grid" aria-label="6杯正解になる組合せ。1マスに8杯すべての回答を表示。">
      <thead>
        <tr><th scope="col" rowspan="2">ミルク先なのに<br>${ruby('紅茶先と回答')}</th>
          <th scope="colgroup" colspan="4">${ruby('紅茶先なのにミルク先と回答')}</th></tr>
        <tr>${teaIds.map(i=>`<th scope="col">${cupMark('T',i)}</th>`).join('')}</tr>
      </thead>
      <tbody>${teaIds.map(missedMilk=>`
        <tr${missedMilk===1?'':` class="reveal" data-step="${missedMilk-1}"`}>
          <th scope="row">${cupMark('M',missedMilk)}</th>
          ${teaIds.map(missedTea=>outcome(missedMilk,missedTea)).join('')}
        </tr>`).join('')}</tbody>
    </table>`;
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
    const status=el.querySelector('[data-tea-result]');
    const action=el.querySelector('[data-tea-action]');
    const key=el.querySelector('[data-cup-key]');
    const unsorted=tray.querySelector('[data-unsorted]');
    const groups=tray.querySelector('[data-sorted]');
    const milkGroup=tray.querySelector('[data-sort-milk]');
    const teaGroup=tray.querySelector('[data-sort-tea]');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const actions={
      pick:'例で4杯を選ぶ', sort:'選んだ4杯を手前へ', milk:'ミルク先の組を答え合わせ',
      tea:'紅茶先の組を答え合わせ', done:'もう一度'
    };
    const picked=new Set();
    let phase='pick', actual, working='', timer=0;
    const randomFour=()=>{
      const indices=cups.map((_,i)=>i);
      for(let i=0;i<4;i++){
        const j=i+Math.floor(Math.random()*(indices.length-i));
        [indices[i],indices[j]]=[indices[j],indices[i]];
      }
      return new Set(indices.slice(0,4));
    };
    const later=(callback,delay)=>{timer=setTimeout(callback,delay);};
    function finish(){
      working='';
      draw();
    }
    function draw(){
      const sorted=unsorted.hidden;
      const showMilk=phase==='tea'||phase==='done';
      const showTea=phase==='done';
      let milkHits=0,teaHits=0;
      key.hidden=!(showMilk||showTea);
      cups.forEach((button,i)=>{
        const selected=picked.has(i);
        const milkFirst=actual.has(i);
        const correct=selected===milkFirst;
        const show=selected?showMilk:showTea;
        const order=milkFirst?'ミルク先':'紅茶先';
        const verdict=correct?'正解':'不正解';
        const disabled=sorted||!!working||(!selected&&picked.size===4);
        if(correct){
          if(selected) milkHits++;
          else teaHits++;
        }
        button.setAttribute('aria-pressed',String(selected));
        button.setAttribute('aria-disabled',String(disabled));
        const answer=selected?'ミルク先と回答':sorted?'紅茶先と回答':'未分類';
        button.setAttribute('aria-label',`カップ ${i+1}。${answer}。${show?` 実際は${order}。${verdict}。`:''}`);
        button.dataset.order=show?(milkFirst?'milk':'tea'):'';
        button.dataset.verdict=show?(correct?'correct':'wrong'):'';
        const orderLabel=button.querySelector('.w11-cup-order');
        orderLabel.hidden=!show;
        orderLabel.textContent=order;
        const verdictLabel=button.querySelector('.w11-cup-verdict');
        verdictLabel.hidden=!show;
        verdictLabel.querySelector('b').textContent=correct?'✓':'×';
        verdictLabel.querySelector('span').textContent=verdict;
      });
      const messages={
        pick:picked.size?`ミルク先：${picked.size} / 4杯`:'カップを押して、自分で選ぶこともできます。',
        sort:'選んだ4杯を手前へ。残った4杯は「紅茶先」と回答。',
        milk:'8杯すべての回答がそろった。まず手前の4杯を確認する。',
        tea:`ミルク先と答えた4杯のうち、${milkHits}杯正解。次は奥の4杯。`,
        done:`ミルク先の組で${milkHits}杯 ＋ 紅茶先の組で${teaHits}杯 ＝ ${milkHits+teaHits}杯正解（全8杯）`
      };
      action.textContent=working?'進行中…':actions[phase];
      action.setAttribute('aria-disabled',String(!!working));
      status.textContent=working||messages[phase];
    }
    function reset(){
      clearTimeout(timer);
      picked.clear();
      actual=randomFour();
      phase='pick';
      working='';
      unsorted.hidden=false;
      groups.hidden=true;
      unsorted.append(...cups);
      draw();
    }
    function pickExample(){
      picked.clear();
      actual=new Set([0,1,2,3]);
      const example=[1,2,3,4];
      if(motion.matches){
        example.forEach(i=>picked.add(i));
        phase='sort';
        draw();
        return;
      }
      function nextPick(){
        const cup=example[picked.size];
        picked.add(cup);
        working=`${cup+1}番を選んだ。ミルク先：${picked.size} / 4杯`;
        draw();
        if(picked.size<4) later(nextPick,820);
        else later(()=>{phase='sort';finish();},780);
      }
      nextPick();
    }
    function sortCups(){
      const before=motion.matches?null:cups.map(cup=>cup.getBoundingClientRect());
      const milk=cups.filter((_,i)=>picked.has(i)), tea=cups.filter((_,i)=>!picked.has(i));
      phase='milk';
      unsorted.hidden=true;
      groups.hidden=false;
      milkGroup.append(...milk);
      teaGroup.append(...tea);
      [milk,tea].forEach(group=>group.forEach((cup,i)=>cup.style.setProperty('--reveal-index',i)));
      if(before) working='選んだ4杯を手前へ。残った4杯は奥の組へ。';
      draw();
      if(!before) return;
      cups.forEach((cup,i)=>{
        const after=cup.getBoundingClientRect();
        cup.animate([
          {transform:`translate(${before[i].left-after.left}px,${before[i].top-after.top}px)`},
          {transform:'translate(0,0)'}
        ],{duration:1080,delay:picked.has(i)?milk.indexOf(cup)*125:0,fill:'backwards',easing:'cubic-bezier(.22,.65,.28,1)'});
      });
      later(finish,1455);
    }
    function revealGroup(next,message){
      phase=next;
      if(!motion.matches){
        working=message;
        later(finish,1250);
      }
      draw();
    }
    cups.forEach((button,i)=>button.onclick=()=>{
      if(working||unsorted.hidden)return;
      if(picked.has(i)) picked.delete(i);
      else if(picked.size<4) picked.add(i);
      phase=picked.size===4?'sort':'pick';
      draw();
    });
    action.onclick=()=>{
      if(working)return;
      switch(phase){
        case 'pick': pickExample(); break;
        case 'sort': sortCups(); break;
        case 'milk': revealGroup('tea','手前の4杯の、実際の順番を開く。'); break;
        case 'tea': revealGroup('done','奥の4杯の、実際の順番を開く。'); break;
        case 'done': reset(); break;
      }
    };
    reset();
    return ()=>clearTimeout(timer);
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
    const bars=probabilities.map((p,k)=>`<rect x="${x(k)-2.4}" y="${floor-height(p)}" width="4.8" height="${height(p)}" class="${k===heads?'edge':k<heads?'lower':''}"/>`).join('');
    const chart=`<figure class="w11-coin-plot"><figcaption>公平なコインを100回投げたとき</figcaption>
      <svg viewBox="0 0 600 217" role="img" aria-label="公平なコインを100回投げた場合の表の回数の分布。中心は50回。35回を境界として表示。">
        <path d="M24 ${floor}H576" stroke="#819196"/>${bars}
        <g font-family="system-ui,sans-serif" font-size="16" text-anchor="middle" fill="var(--w11-muted)">
          ${[0,25,75,100].map(k=>`<text x="${x(k)}" y="184">${k}</text>`).join('')}
          <path d="M${x(heads)} 122V${floor}" stroke="var(--w11-warm)" stroke-width="1.7"/>
          <text x="${x(heads)-7}" y="116" fill="var(--w11-warm)" font-weight="750" text-anchor="end"><tspan class="w11-coin-tail-label">35回以下</tspan><tspan class="w11-coin-exact-label">35回ちょうど</tspan></text>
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
        ${reveal(3,`<p class="w11-coin-math-label">${ruby('二項分布')} <span>Binomial distribution · p.118</span></p>`+
          math(T`\Pr(X=${heads}\mid H_0)=\binom{${tosses}}{${heads}}(0.5)^{${heads}}(0.5)^{${tosses-heads}}\approx${f(probabilities[heads]*100,4)}\%`,'w11-coin-prob'),'w11-coin-exact')}
        ${reveal(4,`<p class="w11-coin-math-label">${heads}回以下の棒を足す</p>`+
          math(T`\Pr(X\leq ${heads}\mid H_0)=\sum_{k=0}^{${heads}}\binom{${tosses}}{k}(0.5)^{${tosses}}`,'w11-coin-prob')+
          math(T`=0.00175882\ldots\approx${f(tail*100)}\%`,'w11-coin-total'),'w11-coin-sum')}
      </div>
    </div>`;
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
      slide('tea-pick','8杯を、4杯ずつに分ける','Sort all eight cups','',given('「ミルク先」だと思う4杯を選ぶ。残りの4杯は「紅茶先」。')+
        `<div class="w11-tea-controls">
          <button type="button" data-tea-action>例で4杯を選ぶ</button>
          <p class="w11-tea-result" data-tea-result role="status" aria-atomic="true"></p>
        </div>
        <div class="w11-cups" role="group" aria-label="8杯をミルク先4杯と紅茶先4杯に分ける">
        <div class="w11-cup-grid" data-unsorted>${Array.from({length:8},(_,i)=>`<button type="button" data-cup aria-label="カップ ${i+1}" aria-pressed="false">
          <span class="w11-cup-picture" aria-hidden="true"><b>${i+1}</b></span>
          <strong class="w11-cup-order" hidden></strong>
          <span class="w11-cup-verdict" hidden><b aria-hidden="true"></b><span></span></span>
        </button>`).join('')}</div>
        <div class="w11-sorted-cups" data-sorted hidden>
          <div class="w11-sort-bin tea"><h3>紅茶先と回答<small>奥に残った4杯</small></h3><div class="w11-cup-grid" data-sort-tea></div></div>
          <div class="w11-sort-bin milk"><h3>ミルク先と回答<small>手前に出した4杯</small></h3><div class="w11-cup-grid" data-sort-milk></div></div>
        </div></div>
        <p class="w11-small" data-cup-key hidden>カップの下の層が、実際に先に入れたもの。</p>`,
        "Bristol tasted all eight cups. [Start the example, or tap four cups yourself.] The highlighted cups are our four milk-first guesses. [Move the cups.] Those four move to the front. The other four go in the tea-first row, so we’ve answered for all eight. [Check the front row.] The bottom layer shows what went in first. Count the check marks in that row. [Check the back row.] Now add the two subtotals. In the example, three are correct in each row, for six out of eight. Next we’ll count how many ways there are to choose the four cups.",{mount:teaMount,theme:'w11-tea w11-tea-pick'}),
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
      slide('tea-six-grid','6杯正解は、何通り？','Exactly six correct','119',
        sixCorrectGrid()+
        reveal(3,math(T`4\times4=16\ \text{通り}`,'w11-swap-count')+note('4行 × 各4通り。どのマスも8杯の回答で、正解は6杯。')),
        'Read the top-left outcome first. M1 is a real milk-first cup assigned to tea-first, and T1 is a real tea-first cup assigned to milk-first. The two crosses mark those mistakes. Each mini diagram shows all eight answers, four in each group. Across the first row only the mistaken tea-first cup changes. [Reveal one row at a time.] Now the mistaken milk-first cup changes too. Four rows of four gives sixteen ways to get exactly six right.',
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
        teaVerdict(),
        'In the account we’re following, Bristol got all eight right. [Reveal the grid.] There are 70 complete ways to sort the cups at random. Just one gives this result. [Reveal the comparison.] Under H₀, the chance of doing this well is 1 in 70, about 1.43%. That falls below the 5% cutoff we chose before the tasting. [Reveal the conclusion.] We reject H₀, that she was sorting at random. The result is evidence she could taste the difference. Historical accounts disagree about the exact score. [Advance through four imagined results.] Each time, the bright gold represents exactly this score. The light gold represents higher scores. Count both to get the chance of doing at least this well by guessing. At six correct, it’s 17 out of 70. At four, 53. At two, 69. At zero, all 70. Only a perfect score clears the 5% rule. On the next slide, try entering one wrong and see why we skipped it. Original experiment design: '+bookFisher+' · Accounts of the result: '+historyBristol,
        {theme:'w11-tea-verdict',head:false}),
      slide('tea-odds','もし、全問正解でなかったら？','What if she missed a cup?','119・148–150',
        `<div class="w11-tea-what-controls"><p>間違えた杯数</p>${chips(Array.from({length:9},(_,i)=>i+'杯'),1)}</div>
        <div class="w11-tea-what-layout"><div data-what-if-chart></div><div data-what-if-result aria-live="polite"></div></div>`+
        labLink('tea','偶然の70通りを試す'),
        'Start with one wrong. Both piles have to contain four cups. If she sends one actual milk-first cup to the tea-first pile, a tea-first cup has to go the other way. That makes two mistakes at once. [Select two wrong.] Six correct means we count six or better under guessing: 16 ways to get six plus one way to get eight, 17 out of 70, about 24.29%. Since that’s above 5%, we fail to reject guessing. Try four or more wrong. Less accuracy makes the observed result easier for guessing to match or beat.',
        {theme:'w11-tea-what-if',mount:teaWhatIfMount}),
      slide('hypothesis','表が35回。少なすぎる？','Could a fair coin do this?','118・138–139',
        coinExample(),
        'Bristol’s result mattered because we knew how often random sorting could match it. The textbook opens Chapter 2, Section 4 with the same question in a new setting. Picture a friend who flips a coin a hundred times and gets 35 heads. The dots group what we actually saw. [Reveal H₀.] Start by assuming independent tosses of a fair coin. We’d average 50 heads. [Reveal the distribution.] Each bar is the chance of that many heads if we ran the full 100 tosses again. Here we are asking whether heads came up too rarely, so take 35 and every count below it. [Reveal the single bar.] Use the binomial formula from p.118. Choose which 35 of the 100 tosses came up heads, then multiply by 0.5 for each of those 35 heads and each of the 65 tails. This gives about 0.0864% for exactly 35 heads. [Reveal the sum.] Use that same calculation for each count from zero through 35 and add those bars. Every term has 100 factors of 0.5. The total is 0.00175882 as a probability, or about 0.18%. In Excel, BINOM.DIST(35,100,0.5,TRUE) calculates that same sum. In tea, unusual meant unusually many correct. Here it means unusually few heads. The book later shows how to look in both directions. Now take that question to the McDonald’s by Minami-Kashiwa Station. Imagine the menu claims that a small fries averages 150 grams.',
        {theme:'w11-coin-slide'}),
    );
  }
  function weightPlot(groups){
    const x=v=>96+(v-125)*17.3, rows=groups.length, axis=69+50*(rows-1);
    const mean=M.mean(groups[0].data);
    const row=({label,data},i)=>{
      const y=57+50*i;
      return `<text x="84" y="${y+5}" text-anchor="end">${label}</text><path d="M${x(125)} ${y}H${x(162)}" stroke="#ccd8d5"/>
        ${data.map(v=>`<circle cx="${x(v)}" cy="${y}" r="5.5" fill="#314c6a"><title>${v} g</title></circle>`).join('')}`;
    };
    return `<svg class="w11-curve w11-weight-plot" viewBox="0 0 760 ${axis+45}" role="img" aria-label="基準 ${friesTarget} g、標本平均 ${mean} g。 ${groups.map(({label,data})=>label+' '+data.join('、')+' g').join('。')}">
      <g font-size="16" font-family="system-ui,sans-serif" fill="#213b39">
        <text x="${x(mean)-6}" y="23" text-anchor="end" fill="#20645d">平均 ${mean} g</text>
        <text x="${x(friesTarget)+6}" y="23" fill="#a34a22">表示 ${friesTarget} g</text>
        <path d="M${x(friesTarget)} 30V${axis}" stroke="#a34a22" stroke-width="2" stroke-dasharray="4 4"/>
        <path d="M${x(mean)} 30V${axis}" stroke="#20645d" stroke-width="2"/>
        ${groups.map(row).join('')}
        ${[125,130,135,140,145,150,155,160].map(v=>`<text x="${x(v)}" y="${axis+22}" text-anchor="middle" fill="#516662">${v}</text>`).join('')}
        <text x="743" y="${axis+22}">g</text>
      </g></svg>`;
  }
  const testPhases = [
    ['検定方式の決定','方式','1店舗の平均と150 gを比べる。'],
    ['帰無仮説と対立仮説の設定','仮説','平均150 gか、異なるか。'],
    ['有意水準の設定','有意水準','両側5%と決める。'],
    ['データの収集','データ','無作為に8食を選んで量る。'],
    ['棄却域の計算','棄却域','t分布表で境界を決める。'],
    ['検定統計量の計算','統計量','8食の重さからtを計算。'],
    ['判断','判断','tが棄却域に入るかを見る。']
  ];
  const phaseNumber = number => `<b class="w11-phase-number" aria-hidden="true">${number}</b>`;
  function phaseRail(active){
    return `<ol class="w11-phase-rail" aria-label="仮説検定の手順">${testPhases.map(([full,short],i)=>
      `<li aria-label="${i+1} ${full}"${active===i+1?' aria-current="step"':i+1>active?' class="w11-phase-upcoming"':''}>
        ${phaseNumber(i+1)}<span>${ruby(short)}</span></li>`).join('')}</ol>`;
  }
  const worked = (phase,anchor,title,en,book,html,notes,{theme='',...options}={}) =>
    slide(anchor,title,en,book,phaseRail(phase)+heading(title,en)+html,notes,
      {...options,theme:'w11-test-flow '+theme,head:false});
  const phaseScene = (step,phase,title,en,html) =>
    reveal(step,phaseRail(phase)+heading(title,en)+html,'w11-phase-scene');
  const phaseDeck = (anchor,title,book,html,notes,theme='') =>
    slide(anchor,title,'',book,html,notes,{head:false,theme:'w11-test-flow '+theme});
  const scaleReadout = grams => `<div class="w11-scale-display"><b>${grams}</b><span> g</span></div>`;
  const weighIns = sample =>
    `<ol class="w11-weigh-ins" aria-label="ポテト1食ずつの重量">${sample.map((value,i)=>
      `<li><small>${i+1}食目</small>${scaleReadout(value)}</li>`).join('')}</ol>`;
  const statFacts = facts => `<dl class="w11-stat-facts">${facts.map(([label,value,unit,focus=''])=>
    `<div data-fact="${focus}"><dt>${ruby(label)}</dt><dd>${value} <small>${unit}</small></dd></div>`).join('')}</dl>`;
  const statEquation = (label,formula) => `<div class="w11-stat-equation"><span>${label}</span>${math(formula)}</div>`;
  function statWork(facts,formula,steps,start=0){
    return `<div class="w11-derivation w11-stat-work">
      <div class="w11-derivation-symbol">${keyFormula(formula)}</div>
      <div class="w11-source-rail">${statFacts(facts)}</div>
      <div class="w11-stat-replace">${steps.map(([focus,filled,caption],i)=>
        reveal(start+i+1,`<div data-focus="${focus}">${statEquation(focus==='result'?'計算':'代入',filled)}<p>${caption}</p></div>`,
          'w11-stat-calc')).join('')}</div>
    </div>`;
  }
  function tSubstitution(s,start=0){
    const num=T`\bar{x}-\mu`, den=T`\sqrt{\widehat{\sigma_x^2}/n}`, gap=s.mean-s.mu;
    const weights=`${s.mean}-${s.mu}`, se=T`\sqrt{${f(s.s2,4)}/${s.n}}`;
    return statWork([
      ['標本平均',s.mean,'g','num'],['表示の平均',s.mu,'g','num'],
      ['標本不偏分散','約 '+f(s.s2,4),'g²','den'],['標本数',s.n,'食','den']
    ],tracked('t',num,den),[
      ['num',tracked('t',weights,den),`標本平均と表示の差は <b>${f(gap,0)} g</b>。`],
      ['den',tracked('t',weights,se),`${ruby('標準誤差')}は <b>約 ${f(s.se,4)} g</b>。`],
      ['result',T`t\approx \frac{${gap}}{${f(s.se,4)}}\approx ${f(s.stat,3)}`,'平均との差を、標準誤差で割る。']
    ],start);
  }
  function weightStats(sample,s,start=0){
    return weighIns(sample)+`<div class="w11-prep-split w11-prep-stack">
      ${reveal(start+2,deviations(sample,s,'g'))}<div>
      ${reveal(start+1,math(T`\bar{x}=\frac{${s.mean*s.n}}{${s.n}}=${s.mean}\;\mathrm{g}`))}
      ${reveal(start+2,keyFormula(sampleFormula,'w11-key-inline'))}
      ${reveal(start+3,math(T`\widehat{\sigma_x^2}=\frac{${s.ss}}{${s.n}-1}\approx${f(s.s2,4)}\;\mathrm{g}^2`,'w11-substitution'))}
      </div></div>`;
  }
  const verdict = (title,body) => `<div class="w11-test-verdict"><strong>${ruby(title)}</strong><p>${ruby(body)}</p></div>`;
  function tailCalculation(s){
    const tail=f(s.p/2,6), stat=f(Math.abs(s.stat),3);
    return `<div class="w11-tail-math"><p>${ruby(`自由度 ${s.n} − 1 ＝ ${s.df} のt分布。紫の左右は同じ面積。`)}</p>
      ${math(T`p=\Pr(T_{${s.df}}\leq -${stat})+\Pr(T_{${s.df}}\geq ${stat})`)}
      ${math(T`\approx ${tail}+${tail}\approx\class{w11-eq-result}{${f(s.p,4)}}`)}
      <p><code>=T.DIST.2T(${stat},${s.df})</code></p>
    </div>`;
  }
  function intervalWork(s){
    const margin=s.crit*s.se, low=s.mean-margin, high=s.mean+margin, at=x=>70+(x-135)*36;
    const m=f(margin,4), a=f(low), b=f(high);
    return statFacts([
      ['標本平均',s.mean,'g'],['t分布表',f(s.crit,4),''],['標準誤差','約 '+f(s.se,4),'g']
    ])+keyFormula(T`\bar{x}\pm t_{0.025}(n-1)\sqrt{\widehat{\sigma_x^2}/n}`,'w11-key-inline')+
      reveal(1,math(T`t_{0.025}(${s.df})\times \mathrm{SE}\approx ${f(s.crit,4)}\times ${f(s.se,4)}\approx ${m}\;\mathrm{g}`,'w11-ci-margin'))+
      reveal(2,`<div class="w11-ci-bounds">${[-1,1].map((side,i)=>`<div><small>${i?'上限':'下限'}</small>
        ${math(T`${s.mean}${side<0?'-':'+'}${m}\approx${i?b:a}\;\mathrm{g}`)}</div>`).join('')}</div>`)+
      reveal(3,`<svg class="w11-ci-result" viewBox="0 0 800 122" role="img" aria-label="95%信頼区間は${a}〜${b} g。表示150 gは外側。">
        <path d="M58 84H750" stroke="#899d9d"/>
        <path d="M${at(low)} 56H${at(high)}" stroke="#97b9ae" stroke-width="8"/>
        <path d="M${at(low)} 44V68 M${at(high)} 44V68" stroke="#20645d" stroke-width="4"/>
        <path d="M${at(s.mu)} 31V87" stroke="#a34a22" stroke-width="2" stroke-dasharray="5 4"/>
        <circle cx="${at(s.mean)}" cy="56" r="6" fill="#314c6a"/>
        <g font-size="20" text-anchor="middle"><text x="${at(low)}" y="107" fill="#20645d">${a}</text>
        <text x="${at(s.mean)}" y="39">${s.mean}</text><text x="${at(high)}" y="107" fill="#20645d">${b}</text>
        <text x="${at(s.mu)}" y="22" fill="#a34a22">${s.mu} g</text></g>
        </svg>${note('表示の150 gは、母平均の95%信頼区間の外。両側5%で棄却。')}`,'w11-ci-finish');
  }
  function tBlock(){
    const s=oneT(friesSample,friesTarget), h=oneT(friesPractice,friesTarget);
    const cutoff=f(s.crit,4);
    return section('ポテト150 g：母平均の検定',
      photoBeat('ramen-queue','南柏駅前のマクドナルドで',{
        scene:'w11-shot-mcdonalds',
        file:'https://kashiwa.goguynet.jp/wp-content/uploads/sites/80/2026/08/macminamikashiwahiru.jpg',
        alt:'マクドナルド南柏駅前店の外観。改装時の写真。',
        lines:['南柏駅前の','マクドナルド'],detail:'ここを舞台にした架空の調査。広告・購入・測定値は授業用の設定。',
        credits:[['https://kashiwa.goguynet.jp/2026/08/04/macminamikashiwaware/','外観写真：号外NET 柏市（改装時）'],
          ['https://map.mcdonalds.co.jp/map/12636','店舗情報']]
      },"On the way to campus, you pass the McDonald’s by Minami-Kashiwa Station. Picture a new line on the menu: small fries, 150 grams on average. That claim and every measurement in this investigation are fictional. If the carton looks half empty, are you getting a light serving by chance, or is the shop giving customers less than it promises? Before you accuse anyone, go and weigh the fries."),
      slide('ramen-speed','ポテトS、平均150 g？','One small order on the scale','',
        `<div class="w11-scale"><p>架空の広告 <b>ポテトS　平均 ${friesTarget} g</b></p>${reveal(1,scaleReadout(145))}</div>`+
        reveal(2,note('1食では判断できない。別々の機会にポテトSを8食買い、袋を除いて1食ずつ量る。')),
        "[Reveal the scale.] Imagine that we take a small fries out of the bag and the scale reads 145 grams. Is that normal variation, or are paying customers regularly getting less than the claim? [Reveal the plan.] Buy eight small orders over separate visits and weigh the fries without the packaging. The mean of those orders gives us something we can test.",
        {theme:'w11-scale-slide'}),
      slide('methods','重さ？ 割合？ 何と比べる？','Choose the test','139–140',
        `<table class="w11-methods"><thead><tr><th></th><th scope="col">1群と基準値</th><th scope="col">独立な2群</th></tr></thead>
        <tbody><tr><th scope="row">数値<small>重さを量る</small></th>
        <td class="w11-method-pick"><b>1店舗 ↔ 150 g</b><small>ポテトの平均重量は、表示と違う？</small>${reveal(1,'1群のt検定','w11-method-name')}</td>
        <td><b>A店 ↔ B店</b><small>同じサイズのポテト。2店の平均重量は違う？</small>${reveal(1,'2群のt検定','w11-method-name')}</td></tr>
        <tr><th scope="row">はい・いいえ<small>該当する数を数える</small></th>
        <td><b>表の割合 ↔ 50%</b><small>100回のうち何回が表？ 公平なら50%。</small>${reveal(1,ruby('母比率の検定'),'w11-method-name')}</td>
        <td><b>マック ↔ モス</b><small>ポテトに満足した客の割合は違う？</small>${reveal(1,ruby('母比率の差の検定'),'w11-method-name')}</td></tr></tbody></table>`+
        reveal(1,note('今回は重さ（g）。1店舗の平均を、表示の150 gと比べる。')),
        "The 145-gram weigh-in tells us where to start in Table 1 on p.140. Across the top is what we compare. Down the side is what we record. If we weigh fries, we can compare one shop with its 150-gram claim or compare two shops with each other. If each entry is yes or no, we can compare heads with 50%, like the coin, or compare the share of satisfied customers at two companies. [Reveal the test names.] Follow the top-left cell today. That’s the one-sample t test when the population variance is unknown.",
        {theme:'w11-methods-slide'}),
      slide('workflow','150 gの表示を、どう確かめる？','Seven steps for a hypothesis test','139–142',
        `<div class="w11-road">${[[0,3],[3,7]].map(([start,end],group)=>{
          const list=`<ol start="${start+1}">${testPhases.slice(start,end).map(([full,,example],i)=>
            `<li>${phaseNumber(start+i+1)}<div><strong>${ruby(full)}</strong><small>${ruby(example)}</small></div></li>`).join('')}</ol>`;
          return group?reveal(1,list):list;
        }).join('')}</div>`,
        "We’ve chosen which question to ask. Here’s the route for the 150-gram claim. First pick the test, state what’s being compared, and fix the 5% rule. [Reveal steps four through seven.] Then weigh eight servings, set the cutoffs, compute t, and make the call. Track the highlighted number along the top as we go through the actual example.",
        {theme:'w11-road-slide'}),
      worked(1,'bottle-claim','なぜ、この検定は t？','Why a one-sample t test?','143–145',
        `<div class="w11-fries-question"><div class="w11-stamp"><b>${friesTarget}</b><span>g</span></div>
          <p>${ruby('ポテトの母平均は表示と異なる？')}</p></div>`+
        given('架空の調査。ポテトSを別々の機会に8食購入。独立な正規標本を仮定。両側5%。')+
        reveal(1,`<div class="w11-test-reason">
          <div><small>${ruby('母分散')}</small><b>σ² は未知</b></div><span aria-hidden="true">→</span>
          <div><small>${ruby('8食からばらつきを推定')}</small><b>${ruby('標本不偏分散')}</b></div><span aria-hidden="true">→</span>
          <div><small>1店舗と150 g</small><b>1群の <em>t</em> 検定</b></div>
        </div>`),
        "Our question is about one shop’s mean portion weight against 150 grams. We have eight independent weights, modeled as normal. [Reveal why t.] The shop’s population variance is unknown. We use the eight weights to estimate the variance and, from that, the standard error. That brings in the t distribution with seven degrees of freedom. We’ll check for a difference in either direction at 5%.",
        {theme:'w11-test-reason-slide'}),
      worked(2,'hypotheses','帰無仮説と対立仮説','Null and alternative hypotheses','139–141',
        hypothesisPair(math(T`\mu=${friesTarget}`)+`<p>${ruby('母平均は150 g')}</p>`,
          math(T`\mu\ne${friesTarget}`)+`<p>${ruby('母平均は150 gと異なる')}</p>`)+
        note('μ（ミュー）は、店が出すポテト1食分の母平均。'),
        "H₀ is the claim we start with: the shop’s average is 150 grams. [Reveal H₁.] H₁ says the average differs from 150, either lighter or heavier. μ, pronounced “mu,” is the true average across servings."),
      worked(3,'tails','片側か、両側か','One-sided and two-sided tests','140–142',
        `<div class="w11-question-line" data-tail-question></div><div data-plot></div>${chips(['150 gと違う？','150 gより軽い？'])}
        ${note('有意水準 α＝0.05 は先に設定する。データを見てから片側と両側を変えない。')}`,
        "If we’re checking for any difference, both tails count, at 2.5% each. [Click the second question.] A short-weight investigation could ask only whether the servings are lighter. Then all 5% would go on the left, just like counting too few heads in the coin example. [Return to the first question.] Today’s test is the two-sided claim check we set before seeing the sample.",
        {mount:el=>choices(el,i=>{
          el.querySelector('[data-plot]').innerHTML=curve({df:s.df,side:i?'left':'two',lookup:true});
          el.querySelector('[data-tail-question]').textContent=i?'H₁：μ < 150｜左に5%':'H₁：μ ≠ 150｜左右に2.5%ずつ';
        })}),
      phaseDeck('t-cutoff','8食から、臨界値へ','142・144–145・203',
        phaseScene(0,4,'ポテトSを8食、別々に買って量る','Record the weights',
          `<div class="w11-stamp"><b>${s.n}</b><span>食</span></div>`+
          note('袋の重さを除く。1食ずつ記録したら、まず標本数から自由度を決める。'))+
        phaseScene(1,5,'臨界値は表から決める','Critical values and rejection region',
          given(`両側5% → 上側0.025。自由度：${s.n} − 1 ＝ ${s.df}。`)+
          `<div class="w11-lookup-layout">${curve({df:s.df,lookup:true})}${reveal(2,tExcerpt(s.df))}</div>`+
          reveal(3,finding(`−${cutoff} と +${cutoff}`,'左右の端が棄却域。どちらかに入ったら帰無仮説を棄却する。'))),
        `In our fictional investigation we bought eight small orders at separate visits and weighed the fries without the packaging. We treat the orders as an independent random sample. [Advance to step 5.] We need only the count to set the cutoffs. Eight gives seven degrees of freedom. Split 5% into 2.5% on each side. [Reveal the table.] Follow row ${s.df} to column 0.025. [Reveal the cutoffs.] They are minus and plus ${cutoff}. Now we can bring out the eight weights and calculate t.`),
      worked(6,'drink-data','8食分の重量','From weights to sample statistics','132・144',
        weightStats(friesSample,s),
        `[Reveal the mean.] Add the eight weights and divide by eight. The average is ${s.mean} grams. [Reveal the table.] Subtract ${s.mean} from each weight, square the differences, and add them. [Reveal the variance.] Divide ${s.ss} by seven, giving about ${f(s.s2,2)} grams squared.`,
        {theme:'w11-weight-table'}),
      worked(6,'t-formula','検定統計量 t','One-sample t statistic','145',
        keyFormula(tFormula,'w11-key-intro')+note('母分散は未知。標本不偏分散を使い、t 分布で判断する。'),
        "The numerator is our sample average minus the claimed average. The denominator puts the gap in standard-error units. We estimate the standard error from these eight weights because the population variance is unknown.",{theme:'w11-formula'}),
      worked(6,'t-insert',`${s.mean} g と ${s.mu} g を、t に入れる`,'From sample to test statistic','145',
        tSubstitution(s),
        `The four values from our claim and our weigh-ins sit beside the formula. [Reveal the first substitution.] 144 grams minus the claimed 150 gives −6 grams. [Reveal the second substitution.] The square root of the sample variance divided by eight is about ${f(s.se,4)} grams. [Reveal t.] Divide the gap by that standard error. t is about ${f(s.stat,3)}. Now we know where to put it on the curve.`,
        {theme:'w11-stat-slide'}),
      worked(7,'t-decision',`t = ${f(s.stat,3)} は、どこに落ちる？`,'Decision at the 5% level','142・145',
        `<div class="w11-large-plot">${curve({df:s.df,stat:s.stat})}</div>`+
        reveal(1,verdict('架空の調査では、表示より軽い。',
          `仮想データ8食の標本平均は ${s.mean} g。t = ${f(s.stat,3)} は左の臨界値 −${cutoff} を下回り、5%の棄却域に入った。よって「母平均は150 g」という帰無仮説を棄却する。このデータは、店のポテトが表示より平均で軽いことを示す。`)),
        `Our eight portions averaged ${s.mean} grams. Their t of ${f(s.stat,3)} falls to the left of −${cutoff}, in the rejection region. [Reveal the finding.] At 5% we reject the shop’s 150-gram claim. The data point to lighter portions on average. The customer’s line is, “Hang on, are we getting shorted?” In this fictional story the evidence is about the weight claim. To determine whether the shop cut portions to save money, we would need evidence about its decisions.`,
        {theme:'w11-fries-decision'}),
      worked(7,'p-value','紫の面積は、どう計算する？','Two-tail probability','148–150',
        chips(['有意水準 α','p値を計算'])+
        `<div class="w11-tail-panel" data-tail-panel="0">
          ${curve({df:s.df,stat:s.stat})}
          ${math(T`\alpha=0.025+0.025=0.05`)}
          ${note('オレンジは、観測値を見る前に決めた左右の棄却域。')}
        </div><div class="w11-tail-panel" data-tail-panel="1" hidden>
          ${curve({df:s.df,stat:s.stat,mode:'p',tailProbability:s.p/2})}
          ${tailCalculation(s)}
        </div>`,
        `[Click p-value.] Start at the observed t of ${f(s.stat,3)} and mark its mirror image. Under the 150-gram claim, the t distribution with seven degrees of freedom gives ${f(s.p/2,6)} below the observed value. Symmetry gives the same area above the positive value. Add the two purple tails to get ${f(s.p,4)}, or about ${f(s.p*100)}%. Excel’s T.DIST.2T evaluates those two tails using the magnitude of t and seven degrees of freedom. The area is below the 5% we chose in advance.`,
        {theme:'w11-tail-slide',mount:el=>choices(el,i=>{
          el.querySelectorAll('[data-tail-panel]').forEach((panel,j)=>{panel.hidden=i!==j;});
        })}),
      worked(7,'ci-bridge','144 gから、95%信頼区間へ','The matching 95% confidence interval','133–135・203',
        intervalWork(s),
        `Start at our sample mean of ${s.mean} grams. The table gave us ${cutoff} in the upper 0.025 column with seven degrees of freedom. Our estimated standard error was about ${f(s.se,4)} grams. [Reveal the margin.] Multiply them. [Reveal the bounds.] Subtract this margin for the lower endpoint and add it for the upper endpoint. [Reveal the interval.] The claimed 150 grams sits outside these bounds, which gives the same decision as the two-sided 5% test.`,
        {theme:'w11-ci-slide'}),
      worked(4,'t-challenge','別の8食。表示どおりの平均？','Challenge 1','143–145・203',
        clock(1,8)+weighIns(friesPractice)+given('平均重量の表示は150 g。独立な正規標本、母分散は未知。両側5%。')+
        tasks('仮説、自由度、臨界値を書く。','標本平均・標本不偏分散を求め、tを計算する。','平均150 gという表示について結論を書く。')+
        hint(tFormula,sampleFormula)+link(tTable,'t分布表を開く'),
        "Give students eight minutes to work individually on the new sample. Read the 150-gram claim, write both hypotheses, look up the cutoff, and show the two parts of t. Finish with what the evidence says about the label. [Start the timer.]",
        {challenge:true,theme:'w11-challenge w11-phased-challenge',mount:timerMount}),
      phaseDeck('t-challenge-work','8食分の重量から t へ','132・145・203',
        phaseScene(0,2,'どの仮説を比べる？','Challenge 1 · Hypotheses',
          hypothesisPair(math(T`\mu=${h.mu}`)+note('母平均は150 g'),math(T`\mu\ne${h.mu}`)+note('母平均は150 gと異なる')))+
        phaseScene(2,5,'前と同じ境界を使う','Challenge 1 · Critical value',
          given(`両側5%。標本数${h.n} → 自由度${h.df}。上側0.025。`)+
          `<div class="w11-lookup-layout">${curve({df:h.df})}${tExcerpt(h.df)}</div>`+
          finding(`−${cutoff} と +${cutoff}`,'同じ自由度と有意水準なので、臨界値は最初の例と同じ。'))+
        phaseScene(3,6,'8食を量った結果から、平均と分散へ','Challenge 1 · Sample statistics',weightStats(friesPractice,h,3))+
        phaseScene(7,6,'求めた値を t に入れる','Challenge 1 · Substitution',tSubstitution(h,7)),
        `Reveal the alternative, then the cutoffs. Same claim, the same number of portions, and the same 5% rule. Reveal the mean, the squared deviations, and the variance. The mean is again ${h.mean} grams, but the squared deviations now sum to ${h.ss}. On the next reveal carry those numbers into the same formula. The −6 gram difference stays put. The standard error grows to ${f(h.se,4)} grams and t moves towards zero.`,'w11-weight-table w11-stat-slide'),
      worked(7,'t-challenge-decision',`t = ${f(h.stat,3)} は、どこに落ちる？`,'Challenge 1 · Decision','142・145・203',
        `<div class="w11-large-plot">${curve({df:h.df,stat:h.stat})}</div>`+
        reveal(1,verdict('今回は、表示と違うと言い切れない。',
          `8食の標本平均は ${h.mean} g。t = ${f(h.stat,3)} は ±${cutoff} の間にあるため、両側5%では「母平均は150 g」という帰無仮説を棄却できない。この標本では、平均重量が表示と異なるという証拠が足りない。`)),
        `This t of ${f(h.stat,3)} lies inside the cutoffs. At 5% the wider variation leaves insufficient evidence that the shop’s mean differs from 150 grams. Both samples averaged ${h.mean} grams. The spread changed what a six-gram gap could tell us.`),
      worked(7,'ramen-spread',`平均はどちらも${s.mean} g。判断も同じ？`,'Same mean, different decision','145',
        `<div class="w11-spread-charts">
          <div class="w11-spread-weights">
            ${weightPlot([{label:'最初の例',data:friesSample},{label:'チャレンジ',data:friesPractice}])}
            ${note(`どちらも8食。表示${s.mu} gとの差は ${f(s.mean-s.mu,0)} g。`)}
          </div>
          <div class="w11-spread-plot">${curve({df:s.df,comparison:[
            {value:s.stat,label:'t₁',step:1},{value:h.stat,label:'t₂',step:2}
          ]})}</div>
        </div>
        <div class="w11-spread-compare">${[[s,'最初の例','ばらつき 小'],[h,'チャレンジ','ばらつき 大']].map(([test,label,spread],i)=>
          reveal(i+1,`<h3>${label} <small>${spread}</small></h3>
            <p>${ruby('標準誤差')} ${f(test.se,4)} g</p>
            ${math(T`t_${i+1}\approx\frac{${test.mean-test.mu}}{${f(test.se,4)}}\approx${f(test.stat,3)}`)}
            ${comparisonDecision(test)}`)).join('')}</div>`+
        reveal(3,`<div class="w11-spread-close">${note(`同じ両側5%の臨界値 ±${cutoff}。ばらつきが大きいと、同じ差でも t は0に近づく。`)}
          ${labLink('test','平均を固定して、ばらつきを動かす')}</div>`),
        `Start with the two dot rows and the empty t curve. Both samples average ${s.mean} grams, six below the label. [Reveal t₁.] In the tighter sample that gap is about ${f(Math.abs(s.stat),2)} standard errors. Point to its marker. [Reveal t₂.] In the wider sample the same gap is only ${f(Math.abs(h.stat),2)} standard errors. Point to the second marker. [Reveal the decisions.] The first t falls below −${cutoff}, so we reject the 150-gram claim. The second falls between the cutoffs, so we fail to reject it.`,
        {theme:'w11-spread-slide'})
    );
  }
  function proportionValues([x1,n1,x2,n2]){
    return `<div class="w11-survey-data">${[[x1,n1],[x2,n2]].map(([count,n],i)=>
      `<div><b>${surveyLabels[i]}</b><div class="w11-scale-display"><b>${count}</b><span> 人が満足</span></div>
        <small>回答者 ${n} 人</small></div>`).join('')}</div>`;
  }
  function surveyBars([x1,n1,x2,n2]){
    return `<div class="w11-rate-bars">${[[x1,n1],[x2,n2]].map(([count,n],i)=>
      `<div><span>${surveyLabels[i]} <b>${f(count/n*100,0)}%</b></span><span class="w11-rate-track" aria-hidden="true"><i style="--rate:${count/n*100}%"></i></span><small>${count} / ${n}人</small></div>`).join('')}</div>`;
  }
  function surveySetup(){
    return hypothesisPair(math(T`\pi_2-\pi_1=0`)+note('マックとモスのポテトの満足率は等しい。'),
      math(T`\pi_2-\pi_1\ne0`)+note('マックとモスのポテトの満足率は異なる。'))+
      note(`π₁（パイ1）は${surveyLabels[0]}、π₂（パイ2）は${surveyLabels[1]}の母比率。`);
  }
  function zCutoffs(step){
    return given('両側5% → 上側0.02500を探す。')+
      `<div class="w11-lookup-layout">${curve({lookup:true})}${reveal(step,zExcerpt())}</div>`+
      reveal(step,finding('−1.96 と +1.96','表の0.02500は行 1.9、列 .06。左右に2.5%ずつ。'));
  }
  function zPrep(data,s,start=0){
    const [x1,n1,x2,n2]=data;
    const first=term=>T`\class{w11-eq-company-one}{${term}}`;
    const second=term=>T`\class{w11-eq-company-two}{${term}}`;
    const pooled=(left,right,a,b)=>T`p=\frac{${first(left)}+${second(right)}}{${first(a)}+${second(b)}}`;
    return `<div class="w11-derivation w11-pool-work">
      <div class="w11-derivation-symbol">
        ${keyFormula(pooled('n_1p_1','n_2p_2','n_1','n_2'))}
        ${note('帰無仮説のもとでは、2社に共通する比率 p を使う。')}
      </div>
      <div class="w11-source-rail w11-pool-sources">
        ${[[x1,n1,s.p1,'one'],[x2,n2,s.p2,'two']].map(([yes,n,rate,company],i)=>
          `<section class="w11-pool-source">
            <h3 class="w11-eq-company-${company}">${surveyLabels[i]}</h3>
            <div class="w11-pool-source-slot">
              <p class="w11-pool-count"><b>${yes}</b> / ${n} <small>人が満足</small></p>
              ${reveal(start+1,math(T`p_${i+1}=\frac{${yes}}{${n}}=${f(rate)}`))}
            </div>
          </section>`).join('')}
      </div>
      <div class="w11-stat-replace">
        ${reveal(start+2,statEquation('代入',pooled(T`${n1}\times${f(s.p1)}`,T`${n2}\times${f(s.p2)}`,n1,n2)),'w11-stat-calc')}
        ${reveal(start+3,statEquation('計算',T`${pooled(x1,x2,n1,n2)}=\frac{${x1+x2}}{${n1+n2}}=\class{w11-eq-result}{${f(s.pooled)}}`),'w11-stat-calc')}
      </div>
    </div>`;
  }
  function zSubstitution(data,s,start=0){
    const [,n1,,n2]=data, num='p_2-p_1', rates=f(s.p2)+'-'+f(s.p1), p=f(s.pooled), gap=f(s.p2-s.p1);
    const den=(pool,sizes)=>T`\sqrt{\class{w11-eq-pool}{${pool}}\class{w11-eq-sizes}{${sizes}}}`;
    const pool='p(1-p)', filledPool=`${p}(1-${p})`, sizes='(1/n_1+1/n_2)', filledSizes=`(1/${n1}+1/${n2})`;
    return statWork([
      [`${surveyLabels[0]} p₁`,f(s.p1),'','num'],[`${surveyLabels[1]} p₂`,f(s.p2),'','num'],
      ['全体 p',p,'','pool'],[`${surveyLabels[0]} n₁`,n1,'人','sizes'],[`${surveyLabels[1]} n₂`,n2,'人','sizes']
    ],tracked('z',num,den(pool,sizes)),[
      ['num',tracked('z',rates,den(pool,sizes)),`比率の差は <b>${gap}</b>。モスの満足率からマックの満足率を引く。`],
      ['pool',tracked('z',rates,den(filledPool,sizes)),`2社を合わせた <b>p = ${p}</b> を入れる。`],
      ['sizes',tracked('z',rates,den(filledPool,filledSizes)),`2社の人数を入れると、標準誤差は <b>約 ${f(s.se,6)}</b>。`],
      ['result',T`z\approx\frac{${gap}}{${f(s.se,6)}}\approx${f(s.stat,3)}`,'比率の差を、標準誤差で割る。']
    ],start);
  }
  function zFinding(s){
    const reject=Math.abs(s.stat)>s.crit;
    const gap=Math.round(Math.abs(s.p1-s.p2)*100);
    const lead=`この仮想調査では、マック${f(s.p1*100,0)}%、モス${f(s.p2*100,0)}%。標本では${gap}ポイント差。`;
    return reject
      ? verdict('ポテトの満足率に差がある。',
        `${lead} z = ${f(s.stat,3)} は左の臨界値 −1.96 を下回る。両側5%で「マックとモスのポテトの満足率は等しい」という帰無仮説を棄却する。この仮想データからは、マックとモスのポテトの満足率が異なると判断する。`)
      : verdict(`${gap}ポイント差。判断はまだ保留。`,
        `${lead} z = ${f(s.stat,3)} は −1.96 と +1.96 の間にある。両側5%では「マックとモスのポテトの満足率は等しい」という帰無仮説を棄却できない。この仮想データでは、マックとモスのポテトの満足率が異なると判断するには証拠が足りない。`);
  }
  function proportionsBlock(){
    const s=twoZ(...survey),h=twoZ(...surveyPractice);
    const [x1,n1,x2,n2]=survey,[hx1,hn1,hx2,hn2]=surveyPractice;
    const gapPoints=Math.round(Math.abs(s.p2-s.p1)*100);
    const rate1=f(s.p1*100,0),rate2=f(s.p2*100,0);
    return section('マックとモス：ポテトの満足率',
      slide('ramen-bowl','次は、食べた人に聞く。','McDonald’s vs. MOS Burger','',
        `<div class="w11-survey-photos">${surveyFries.map(([src,href],i)=>`
          <figure><a href="${esc(href)}" target="_blank" rel="noopener">
            <img src="${esc(src)}" alt="${surveyLabels[i]}のフライドポテト">
          </a><figcaption><b>${surveyLabels[i]}</b><small>${photoCredit(href,'公式メニュー写真')}</small></figcaption></figure>`).join('')}</div>`+
        reveal(1,`<div class="w11-survey-prompt"><b>「このポテトに満足しましたか？」</b>
          <small>はい ／ いいえ　・　授業用の仮想調査</small></div>`),
        'We just weighed eight orders at McDonald’s. Now imagine asking people who actually ate fries at McDonald’s or MOS Burger. [Reveal the question.] Each customer rates the fries they bought from one shop. We ask the same yes-or-no question in both shops. The survey and its results are fictional.',
        {theme:'w11-survey-slide'}),
      worked(1,'proportion-question','なぜ、この検定は z？','Why a two-proportion z test?','145–147',
        `<div class="w11-survey-groups"><b>${surveyLabels[0]}</b><span>と</span><b>${surveyLabels[1]}</b></div>
          <p class="w11-question-line">ポテトに「満足した」人の割合は違う？</p>`+
        note('授業用の仮想調査。ポテトを買った客から各社100人を独立に無作為抽出。')+
        reveal(1,`<div class="w11-test-reason">
          <div><small>はい・いいえ</small><b>2社の割合</b></div><span aria-hidden="true">→</span>
          <div><small>標本数が十分</small><b>${ruby('正規分布で近似')}</b></div><span aria-hidden="true">→</span>
          <div><small>2つの母比率の差</small><b><em>z</em> 検定</b></div>
        </div>`),
        "Ask McDonald’s and MOS Burger customers the same question about the fries they bought. Picture two independent random samples of a hundred customers each. The proportions are away from zero and one, which gives enough yes and no responses to approximate the distribution of the difference by a normal curve. That’s why we use a two-proportion z test. See p.147, footnote 1. We still follow the same seven steps.",
        {theme:'w11-why-z-slide'}),
      phaseDeck('proportion-givens','仮説を決めて、回答を開く','146–147',
        phaseScene(0,2,'マックとモスの満足率は、同じか？','Null and alternative hypotheses',surveySetup())+
        phaseScene(2,3,'差があるか。両側で見る。','Set the significance level',
          math(T`\alpha=0.05=0.025+0.025`,'hero')+note('差の向きは決めない。左右に同じ面積をとる。'))+
        phaseScene(3,4,'「満足」と答えた人数','Two independent samples',
          proportionValues(survey)+note('同じ質問への「はい」を数える。次に、判定の境界を決める。')),
        `π₁ is the true share of McDonald’s fries customers who are satisfied. π₂ is the equivalent share at MOS Burger. [Reveal both hypotheses.] H₀ sets the difference at zero and H₁ allows it in either direction. [Set alpha.] Both tails count, 2.5% each. [Reveal the survey counts.] We observed ${x1} yes responses out of ${n1} at McDonald’s and ${x2} out of ${n2} at MOS Burger.`),
      worked(5,'proportion-formula','z の臨界値を表で探す','Critical values and rejection region','147–148・202',
        zCutoffs(1),
        "Find 0.02500 inside the standard normal table. Row 1.9 and column .06 give 1.96. Because we’re testing for a difference in either direction, the two cutoffs are −1.96 and +1.96. [Reveal the table and cutoffs.] Now we can compute the observed z for the survey."),
      worked(6,'pool','2社を合わせた比率 p','Pooled proportion','147–148',
        zPrep(survey,s),
        `Start with the formula for the pooled proportion. The blue terms belong to McDonald’s and the violet terms to MOS Burger. Under H₀ we estimate one common satisfaction rate. [Reveal the separate rates.] We use these two rates separately when we take the difference. [Reveal the substitution.] In the pooled formula, multiplying each rate by its sample size gives its yes count. [Reveal the result.] Combine ${x1+x2} yes answers across ${n1+n2} customers. The pooled p of ${f(s.pooled)} goes in the denominator of z on the next slide.`),
      worked(6,'z-insert','検定統計量 z','Two-proportion z statistic','147',
        zSubstitution(survey,s),
        `Start with the whole formula. The top is the observed gap and the square root below is its standard error under H₀. [Reveal the top.] Subtract McDonald’s ${rate1}% from MOS Burger’s ${rate2}%. [Reveal the pooled rate.] Replace both occurrences of p in p times one minus p. [Reveal the sample sizes.] Now replace the two n’s. The full square root is the standard error. [Reveal z.] We divide the eight-point difference by that error and get ${f(s.stat,3)}.`,
        {theme:'w11-stat-slide w11-z-insert'}),
      worked(7,'z-decision',`z = ${f(s.stat,3)} は、どこに落ちる？`,'Decision at the 5% level','147–148・202',
        `<div class="w11-large-plot">${curve({stat:s.stat})}</div>`+
        reveal(1,zFinding(s)),
        `In the fictional survey, McDonald’s had ${rate1}% satisfied and MOS Burger had ${rate2}%. Put z of ${f(s.stat,3)} on the curve. It sits inside −1.96 and +1.96. We fail to reject equal population proportions at 5%. These respondents show an eight-point gap, and we lack enough evidence to conclude the true fries satisfaction rates at McDonald’s and MOS Burger differ.`),
      worked(4,'z-challenge','新しい調査で、差は見える？','Challenge 2','145–148・202',
        clock(2,8)+proportionValues(surveyPractice)+given(`新しい仮想調査。各社 ${hn1} 人を独立に無作為抽出。満足率の差を両側5%で検定。`)+
        tasks('仮説を書き、分布表で臨界値を読む。','p₁、p₂、全体のpを求め、zを計算する。','マックとモスのポテトの満足率について結論を書く。')+
        hint(zFormula,poolFormula)+link(zTable,'標準正規分布表を開く'),
        "Give students eight minutes on a new set of customers. The question still asks whether fries satisfaction differs between McDonald’s and MOS Burger at 5%. They should show the two rates, the pooled rate, their z calculation, and the conclusion. [Start the timer.]",
        {challenge:true,theme:'w11-challenge w11-phased-challenge',mount:timerMount}),
      phaseDeck('z-challenge-work','2社の回答から z へ','147–148・202',
        phaseScene(0,2,'新しい標本でも、仮説は同じ','Challenge 2 · Hypotheses',surveySetup())+
        phaseScene(2,5,'同じ z の境界を使う','Challenge 2 · Critical values',
          given('両側5%。各端に0.025。')+
          `<div class="w11-lookup-layout">${curve()}${zExcerpt()}</div>`)+
        phaseScene(3,6,'2社を合わせた比率 p','Challenge 2 · Pooled proportion',zPrep(surveyPractice,h,3))+
        phaseScene(7,6,'検定統計量 z','Challenge 2 · Two-proportion z statistic',zSubstitution(surveyPractice,h,7)),
        `Follow the same sequence. [Reveal the rates and pooling.] The rates and the pooled estimate are identical to the previous sample. [Reveal the substitutions.] The counts of ${hx1} and ${hx2} produced the same gap but the denominator uses ${hn1} and ${hn2}. The larger sizes make the standard error smaller, so the same difference produces a larger |z|.`,
        'w11-stat-slide w11-z-insert'),
      worked(7,'z-challenge-decision',`z = ${f(h.stat,3)} は、どこに落ちる？`,'Challenge 2 · Decision','148・202',
        `<div class="w11-large-plot">${curve({stat:h.stat})}</div>`+
        reveal(1,zFinding(h)),
        `Here z is ${f(h.stat,3)}, beyond the left cutoff. [Reveal the decision.] In the fictional follow-up, we have evidence at 5% that satisfaction with the fries differs between McDonald’s and MOS Burger. The observed gap is still eight percentage points. What changed was the amount of data behind it.`),
      worked(7,'size-and-p',`同じ${gapPoints}ポイント差。判断は？`,'Same gap, different sample sizes','149–150',
        `<div class="w11-spread-charts">
          <div class="w11-spread-weights">
            <div class="w11-rate-contrast"><div><span>${surveyLabels[0]}</span><b>${rate1}<small>%</small></b></div><div><span>${surveyLabels[1]}</span><b>${rate2}<small>%</small></b></div></div>
            ${note('ポテトの満足率（仮想調査）')}
          </div>
          <div class="w11-spread-plot">${curve({comparison:[
            {value:s.stat,label:'z₁',step:1,align:'start'},{value:h.stat,label:'z₂',step:2,align:'end'}
          ]})}</div>
        </div>
        <div class="w11-spread-compare">${[[s,n1],[h,hn1]].map(([test,n],i)=>
          reveal(i+1,`<h3>各社 ${n} 人</h3>
            <p>${ruby('標準誤差')} ${f(test.se,5)}</p>
            ${math(T`z_${i+1}\approx\frac{${f(test.p2-test.p1)}}{${f(test.se,5)}}\approx${f(test.stat,3)}`)}
            ${comparisonDecision(test)}`)).join('')}</div>`+
        reveal(3,`<div class="w11-spread-close">${note('回答者が増えると標準誤差が小さくなり、同じ8ポイント差でも |z| は大きくなる。')}
          ${labLink('proportions','割合を固定して、回答者数を変える')}</div>`),
        `Both fictional surveys show ${rate1}% satisfaction at McDonald’s and ${rate2}% at MOS Burger. [Reveal z₁.] With ${n1} customers per shop, z is ${pm(s.stat)}, between the cutoffs. [Reveal z₂.] With ${hn1} per shop, the same eight-point gap is divided by a smaller standard error. Point to z of ${pm(h.stat)}, now below −1.96. [Reveal the decisions.] Only the larger sample gives evidence of a difference at the 5% level. Open the exploration to try more sample sizes.`,
        {theme:'w11-spread-slide'})
    );
  }
  function lecture(){
    const sections = [story(),tBlock(),proportionsBlock(),
      section('クイズとAL',
        slide('decision-recap','どこで、何を決めた？','From setup to decision','138–142・145・147・148–150',
          `<dl class="w11-recap"><div><dt>手順</dt><dd>検定方式・仮説・有意水準から判断まで（pp.139–142）</dd></div>
          <div><dt>母平均の検定</dt><dd>ポテトの平均重量と150 g（pp.143–145）</dd></div>
          <div><dt>母比率の差の検定</dt><dd>マックとモスのポテトの満足率（pp.145–148）</dd></div>
          <div><dt>p値と判断</dt><dd>棄却域に入るか、p値が有意水準を下回るか（pp.148–150）</dd></div></dl>${link('../textbook-guide.html?p#week-11','教科書ページ対応表')}`,
          "The tea asked whether chance could explain the result. We used the same reasoning to check a 150-gram claim with t and compare fries satisfaction at McDonald’s and MOS Burger with z. In the quiz, decide which question you are looking at before reaching for the formula. The AL gives you fresh data for the two textbook tests."),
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
  window.StatsWeek11 = {lecture,math,tracked,values,teaBars,tailsFrom,teaTotal,friesTarget,friesSample,friesPractice,weightPlot,survey,surveySizes,surveyBars,ruby,tFormula,zFormula,sampleFormula,poolFormula,oneT,twoZ,curve,tExcerpt,zExcerpt,deviations,quizT,quizZ,f};
})();
