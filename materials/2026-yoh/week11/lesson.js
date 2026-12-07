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
  const math = (formula,cls='') => `<div class="w11-math ${cls}">\\[${formula}\\]</div>`;
  const tracked = (symbol,num,den,equals='') => T`\class{w11-eq-symbol}{${symbol}=}\frac{\class{w11-eq-num}{${num}}}{\class{w11-eq-den}{${den}}}${equals}`;
  const link = (href,label) => `<a class="w11-link" href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const note = content => `<p class="w11-small">${ruby(content)}</p>`;
  const heading = (ja,en='') => `<header class="w11-heading"><h2>${ruby(ja)}</h2>${en?`<p class="english">${esc(en)}</p>`:''}</header>`;
  const reveal = (i,html,cls='') => `<div class="reveal w11-reveal ${cls}" data-step="${i}">${html}</div>`;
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
  const ramenVisits = [20,50,30,50];
  const pilotVisits = [8,20,12,20];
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
  const chanceScores=[0,2,4,6,8];
  const counts=[1,16,36,16,1];
  const tailsFrom = threshold => counts.reduce((sum,count,i)=>sum+(chanceScores[i]>=threshold?count:0),0);
  function teaBars(threshold){
    const pending=threshold===null;
    const label=pending?'偶然で当てた数の分布。ボタンを選ぶと組合せ数が表示されます。':'偶然で当てた数と組合せ数。0杯は1通り、2杯は16通り、4杯は36通り、6杯は16通り、8杯は1通り。';
    return `<div class="w11-tea-bars" role="img" aria-label="${label}">
      ${counts.map((n,i)=>`<div class="${!pending&&chanceScores[i]>=threshold?'tail':''}"><b>${pending?'&nbsp;':n}</b><span style="--bar-height:${n/36*100}%"></span><small>${chanceScores[i]}杯</small></div>`).join('')}</div>`;
  }
  function teaMount(el){
    const cups=[...el.querySelectorAll('[data-cup]')],out=el.querySelector('[data-tea-result]'), check=el.querySelector('[data-check-tea]');
    let picked=new Set(), actual=new Set(), done=false;
    const randomFour=()=>new Set([0,1,2,3,4,5,6,7].reduce((a,_,i)=>{
      const j=i+Math.floor(Math.random()*(8-i));[a[i],a[j]]=[a[j],a[i]];return a;
    },[0,1,2,3,4,5,6,7]).slice(0,4));
    function draw(){
      cups.forEach((b,i)=>{
        const selected=picked.has(i);
        b.setAttribute('aria-pressed',String(selected));
        b.setAttribute('aria-disabled',String(done||(!selected&&picked.size===4)));
        b.classList.toggle('milk',done&&actual.has(i));
        b.querySelector('small').textContent=done?(actual.has(i)?'ミルク先':'紅茶先'):'';
      });
      check.disabled=done||picked.size!==4;
      if(!done)out.textContent=`${picked.size} / 4 杯を選択`;
    }
    function reset(){done=false;actual=randomFour();picked.clear();draw();}
    cups.forEach((b,i)=>b.onclick=()=>{if(done)return;if(picked.has(i))picked.delete(i);else if(picked.size<4)picked.add(i);draw();});
    check.onclick=()=>{
      if(picked.size!==4||done)return;
      done=true;
      const hits=2*[...picked].filter(i=>actual.has(i)).length;
      out.textContent=`${hits} / 8 杯正解`;draw();
    };
    el.querySelector('[data-reset-tea]').onclick=reset;
    reset();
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
  function story(){
    return section('紅茶8杯',
      photoBeat('tea-photo','ミルクが先だと、味は変わる？',{
        scene:'w11-shot-pour',file:'tea-pour.webp',next:'rothamsted-postcard.webp',alt:'紅茶のカップにミルクが注がれ、白く広がる。参考写真。',
        lines:['ミルクが先だと、','味は変わる？'],detail:'紅茶を先に入れたときと、飲んで区別できる？',
        credits:[['https://commons.wikimedia.org/wiki/File:Milk_in_Irish_Breakfast_tea.jpg','参考写真：Lexane Sirac（部分表示）'],['https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0']]
      },'Start with the picture. Ask what went into this cup first, and how they know. Then ask what happens if they do not see it being made. Take a quick vote: can you tell by taste? The photograph is modern and illustrative.'),
      photoBeat('tea-rothamsted','1920年代の英国、研究所の午後',{
        scene:'w11-shot-place',file:'rothamsted-postcard.webp',next:'bristol-algae-1920.webp',alt:'英国ハーペンデンにあるロザムステッド農業試験場の建物を写した古い絵はがき。',
        lines:['研究所の午後'],detail:'1920年代の英国、ロザムステッド農業試験場',
        credits:[['https://commons.wikimedia.org/wiki/File:ROTHAMSTED_EXPERIMENTAL_STATION,HARPENDEN,vintage_postcard_(50560352176).jpg','試験場の絵はがき（撮影年不詳）']]
      },'Set the scene: early 1920s, the Rothamsted Experimental Station in Harpenden, England. Afternoon tea was a routine break there. In Joan Fisher Box’s account, Fisher offered a colleague a cup and she turned it down; she preferred milk poured first. Let the refusal sit for a beat. The postcard shows the research station but is undated; it does not document the tea break. Historical account: '+historyBristol),
      photoBeat('tea-bristol','ミュリエル・ブリストル',{
        scene:'w11-shot-bristol',file:'bristol-algae-1920.webp',next:'tea-tasting-table.webp',alt:'ミュリエル・ブリストルが1920年の論文に描いた土壌藻類の細胞と枝分かれの図。',
        lines:['ミュリエル・','ブリストル'],detail:'土の中の藻類を研究した科学者。',
        credits:[['https://archive.org/details/annalsofbotany341920balf/page/n109/mode/1up','本人の図版：Annals of Botany, 1920']]
      },'The colleague was Dr. Muriel Bristol. She earned a doctorate in science in 1919 and studied algae that live in soil. This is her own illustration of a species she described, not a reconstruction. Give students a moment to look at what she drew. She maintained she could tell which came first; Fisher doubted that pouring order could matter. An often-reproduced portrait of Bristol came from a group photo taken after she left Rothamsted and is almost certainly misidentified. Historical account: '+historyBristol),
      photoBeat('tea-challenge','味だけで4杯を選べる？',{
        scene:'w11-shot-cups',file:'tea-tasting-table.webp',alt:'番号を付けた白い試飲用の器が並ぶ、現代の茶の試飲台。参考写真。',
        lines:['味だけで、','4杯を選べる？'],detail:'順番がわかるというブリストル。フィッシャーは疑った。',
        credits:[['https://commons.wikimedia.org/wiki/File:Tea_tasting_set.jpg','参考写真：Marcangela（部分表示）'],['https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0'],[bookFisher,'Fisherの原典（1935）']]
      },'According to Box’s account, their colleague William Roach suggested putting the claim to a test. Pause and ask students how to stop the person pouring from giving the answer away. Fisher’s published design mixes four milk-first and four tea-first cups in random order, without telling Bristol which is which. Ask: how many right would persuade you? No odds yet. The photograph shows a modern tasting setup, not the historical experiment; the exact historical score is disputed.'),
      slide('tea-pick','8杯から4杯を選ぶ','A blind tasting','119',given('ミルクが先：4杯。紅茶が先：4杯。順番は無作為。')+
        `<div class="w11-cups" aria-label="ミルクを先に入れたと思う4杯を選ぶ">${Array.from({length:8},(_,i)=>`<button type="button" data-cup aria-label="カップ ${i+1}" aria-pressed="false"><b>${i+1}</b><small></small></button>`).join('')}</div>
        <p class="w11-tea-result" data-tea-result role="status"></p><div class="w11-switches"><button type="button" data-check-tea disabled>答えを開く</button><button type="button" data-reset-tea>混ぜ直す</button></div>`,
        'Choose four cups yourself so the demo does not depend on students calling out answers. This screen has no tasting cues: it models pure guessing. Reveal the score and count correct classifications out of eight, not just milk-first selections. Six correct can look impressive; leave the odds until the next slide.',{mount:teaMount,theme:'w11-tea'}),
      slide('tea-odds','偶然なら、6杯でも珍しい？','A result under the null','119・148–149',
        `<div data-tea-bars></div>${chips(['6杯以上','8杯すべて'],-1)}<output class="w11-hero-number" data-tail-out></output>${note('4杯の選び方は70通り。ヒントがなければ、どの選び方も同じ確率。')}`,
        'Show six or more first: 17 times in 70, almost one in four. Then show all eight: once in 70. The bars count possible selections, not people. These are results under guessing, not a report of Bristol’s score. Bring that same question to lunch: how unusual is our data if the average really is 20 minutes?',
        {mount:el=>choices(el,i=>{const q=i<0?null:[6,8][i];el.querySelector('[data-tea-bars]').innerHTML=teaBars(q);const n=q===null?0:tailsFrom(q);el.querySelector('[data-tail-out]').textContent=q===null?'':`${n} / 70 ≈ ${f(100*n/70,2)}%`;},-1)}),
      slide('hypothesis','仮説検定','Hypothesis testing','138–139',`<p class="w11-say">その仮説が正しいなら、<br>この結果はどれくらい珍しい？</p>${note('先週：母平均はどの範囲？　今週：ある値を仮定すると、データと合う？')}`,
        'Contrast last week’s plausible range with this week’s question about a specific claim. Statistical testing asks whether the evidence is unusually far from what that claim predicts.',{theme:'w11-night'})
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
      },'Bring back the actual Kashiwa queue photograph from Week 5. Take the decision yourself: “I can spare 20 minutes waiting to be seated. I can count the people ahead of me, but I don’t yet know how fast the line moves.” The shop and the photograph are real; none of the timings or counts that follow were measured there.'),
      slide('ramen-speed','前に10人。何分かかる？','Same line length, different pace','',
        `<div class="w11-line-people" role="img" aria-label="前に10人">${'<i></i>'.repeat(peopleAhead)}</div>
          <p class="w11-question-line">5分で何人が席へ進んだ？</p>
          ${chips(['2人','5人'],-1)}
          <div class="w11-queue-reveal" aria-live="polite"><output class="w11-hero-number w11-queue-estimate"></output><small class="w11-queue-decision"></small></div>`+
          note('20分だけ待てるとしたら？ 数字は授業用の例。王道家の実測ではない。'),
        'Select two people yourself: roughly 25 minutes for the ten ahead to be seated, before your own seat. Switch to five: roughly ten minutes for the same ten people ahead. The pace can change or people can be seated in batches. This is a mental estimate for the people ahead, not a promise about your own wait.',
        {mount:el=>choices(el,i=>{
          el.querySelector('.w11-queue-estimate').textContent=i<0?'':'前の10人で 約 '+peopleAhead*5/[2,5][i]+' 分';
          el.querySelector('.w11-queue-decision').textContent=['このペースなら、20分以内は厳しそう。','このペースなら、並ぶ余地はありそう。'][i]||'';
        },-1)}),
      slide('methods','何を測った？ 何を比べる？','Choose the test','139–140',
        `<table class="w11-methods"><thead><tr><th></th><th scope="col">1群と基準値</th><th scope="col">独立な2群</th></tr></thead>
        <tbody><tr><th scope="row">数値</th><td><b>1群のt検定</b><small>平均待ち時間と20分</small></td><td>2群のt検定<small>2つの時間帯の平均待ち時間</small></td></tr>
        <tr><th scope="row">はい／いいえ</th><td>母比率の検定<small>コインの表と50%</small></td><td><b>母比率の差の検定</b><small>20分以内に座れた割合</small></td></tr></tbody></table>`,
        'Show the two questions we are actually going to answer. First, use minutes to test a mean against 20. Then, use yes or no to compare the chances of getting seated within 20 at two times.'),
      slide('workflow','検定の7つの手順','Seven steps','138–142',`<div class="w11-road"><ol><li>検定方式を選ぶ</li><li>仮説を設定する</li><li>有意水準を決める</li></ol>
        ${reveal(1,'<ol start="4"><li>データを集める</li><li>臨界値を表から読む</li><li>検定統計量を計算する</li><li>判断する</li></ol>')}</div>`,
        'Steps one through three are decisions before looking at outcomes. Discuss why more data do not fix a biased sample. Say that we’ll run these same seven steps twice, and then hand students a similar workflow in Excel.'),
      slide('bottle-claim','待てるのは20分','One-sample t test','143–145',
        `<div class="w11-stamp"><b>${waitLimit}</b><span>分</span></div><p class="w11-say">前に10人いるとき、<br>平均の待ち時間は20分と違う？</p>${note(observationNote+' 授業用の仮想データ。待ち時間は正規分布に従うと仮定し、母分散は未知。')}`,
        'Twenty minutes is your own waiting budget; leave separate time for eating and getting to your next stop. It is not a claim made by the shop. Start the watch at the end of the line and stop upon seating, including indoor waiting. To compare like with like, this example models independent visits on different Tuesdays through Fridays during the 16:00 hour, with ten people ahead. Use the stated normal model and a two-sided 5% test.',{theme:'w11-bottle'}),
      slide('hypotheses','帰無仮説と対立仮説','Null and alternative hypotheses','139–141',
        `<div class="w11-two-statements"><div><small>帰無仮説 · Null hypothesis</small>${math(T`H_0:\ \mu=${waitLimit}`)}<p>平均20分</p></div>
        ${reveal(1,`<small>対立仮説 · Alternative hypothesis</small>${math(T`H_1:\ \mu\ne${waitLimit}`)}<p>平均20分と異なる</p>`)}</div>${note('μ（ミュー）は、この条件で並ぶときの母平均。今回の5回だけの平均とは別。')}`,
        'H₀ is the starting assumption for comparable visits with ten people ahead. H₁ covers both shorter and longer averages. μ is the population average; the sample mean comes later.'),
      slide('tails','片側か、両側か','One-sided and two-sided tests','140–142',
        `<div class="w11-question-line" data-tail-question></div><div data-plot></div>${chips(['20分と違う？','20分より長い？'])}
        ${note('有意水準 α＝0.05 は先に設定する。データを見てから片側と両側を変えない。')}`,
        'Compare “different from 20” and “longer than 20.” The first splits 5% across the tails; the second puts all 5% on the right. Return to the first option for the worked example. Choose the question before seeing the waits.',
        {mount:el=>choices(el,i=>{el.querySelector('[data-plot]').innerHTML=curve({df:4,side:i?'right':'two'});el.querySelector('[data-tail-question]').textContent=i?'H₁：μ > 20｜右に5%':'H₁：μ ≠ 20｜左右に2.5%ずつ';})}),
      slide('drink-data','5回の待ち時間','Five independent waits','132・144',values(sample,'分')+
        reveal(1,`<div class="w11-prep-split">${deviations(sample,s,'分')}<div>${math(T`\bar{x}=${s.mean*s.n}/${s.n}=${s.mean}\ \text{分}`)}${math(sampleFormula)}${math(T`\widehat{\sigma_x^2}=${s.ss}/(${s.n}-1)=${s.s2}\ \text{分}^2`)}</div></div>`),
        'Read the five simulated waits, then reveal the table. The sample mean is 24. The deviations are measured from 24, not the benchmark of 20. The sum of squared deviations is 26, and dividing by four gives 6.5.'),
      slide('t-cutoff','臨界値は表から決める','Critical values and rejection region','142・144–145・203',
        given('両側5% → 上側0.025。自由度：5 − 1 ＝ 4。')+`<div class="w11-lookup-layout">${curve({df:4,lookup:true})}${reveal(1,tExcerpt(4))}</div>`+
        reveal(2,finding('−2.7764 / +2.7764','左右の端が棄却域。どちらかに入ったら帰無仮説を棄却する。')),
        'Use the t table, not a z table. Align row 4 with upper-tail 0.025; the table gives +2.7764. Reflect it on the left for −2.7764. No observed t yet: this is the rule before we compare.'),
      slide('t-formula','検定統計量 t','One-sample t statistic','145',math(tFormula,'hero')+note('母分散は未知。標本不偏分散を使うので、t 分布で判断する。'),
        'Point to the top and bottom: four minutes above the benchmark is the raw difference. The denominator tells us how big four minutes is relative to the uncertainty in the sample mean. As on p.145, μ is the value assumed under H₀.',{theme:'w11-formula'}),
      slide('t-insert','24分と20分を、どこへ入れる？','From sample to test statistic','145',
        given(`標本平均 ${s.mean} 分 ／ 基準 ${s.mu} 分 ／ 標本不偏分散 ${s.s2} 分² ／ n＝${s.n}`)+
        `<div class="w11-original"><span>公式</span>${math(tracked('t',T`\bar{x}-\mu`,T`\sqrt{\widehat{\sigma_x^2}/n}`))}</div><div class="w11-reveal-grid">
        ${reveal(1,`<div><b>分子｜標本平均 − 基準</b>${math(T`\bar{x}-\mu=${s.mean}-${s.mu}=${s.mean-s.mu}`)}</div>`)}
        ${reveal(2,`<div><b>分母｜標準誤差</b>${math(T`\sqrt{\widehat{\sigma_x^2}/n}=\sqrt{${s.s2}/${s.n}}\approx${f(s.se,3)}`)}</div>`)}</div>
        ${reveal(3,`<div class="w11-substitution"><span>代入</span>${math(tracked('t',`${s.mean}-${s.mu}`,T`\sqrt{${s.s2}/${s.n}}`,T`\approx ${f(s.stat,3)}`))}</div>`)}`,
        'Reveal the numerator, the denominator, then the whole substitution. The sample mean is about 3.51 standard errors above the benchmark. This statistic does not have minutes as its unit.',{theme:'w11-work'}),
      slide('t-decision',`${f(s.stat,3)} は境界の外？`,'Use the rejection rule','142・145',
        `<div class="w11-large-plot">${curve({df:s.df,stat:s.stat})}</div>${reveal(1,finding(`${f(s.stat,3)} > ${f(s.crit,4)}`,'5%で帰無仮説を棄却。この条件では母平均が20分と異なる証拠があり、標本平均は20分より長かった。'))}`,
        'Point to the critical value and then to t farther to the right. We have evidence that the average differs from 20, and the observed average is over budget. This still does not tell you the chance of making it to a seat within 20 minutes on your next visit.'),
      slide('p-value','同じ図で、p値を読む','P-value versus significance level','148–150',
        `<div class="w11-question-line" data-area-title></div><div data-area-chart></div>${chips(['α：先に決めた面積','p値：観測値より外側'])}
        ${note('両側検定なので、観測値とその鏡像の外側を足す。p値は「帰無仮説が正しい確率」ではない。')}`,
        `Toggle on the same axes. α is the preset rule. Under H₀, p is the total probability of a t statistic at least this extreme in either direction. Here ${f(s.p,4)} < 0.05, so we reach the same decision. This is not the chance you will wait more than 20 minutes, nor the probability that H₀ is true.`,
        {mount:el=>choices(el,i=>{el.querySelector('[data-area-chart]').innerHTML=curve({df:s.df,stat:s.stat,mode:i?'p':'critical'});el.querySelector('[data-area-title]').textContent=i?'p ≈ '+f(s.p,4)+'　観測値を基準にする':'α = 0.05　臨界値を基準にする';})}),
      slide('ci-bridge','先週の信頼区間に戻る','The matching 95% confidence interval','133・144–145',
        `<svg class="w11-curve" viewBox="0 0 800 172" role="img" aria-label="95%信頼区間は${f(low)}〜${f(high)}分。基準20分は外側。">
        <path d="M58 114H750" stroke="#899d9d"/><path d="M${at(low)} 80H${at(high)}" stroke="#97b9ae" stroke-width="8"/><path d="M${at(low)} 66V94 M${at(high)} 66V94" stroke="#20645d" stroke-width="4"/>
        <circle cx="${at(s.mean)}" cy="80" r="6" fill="#314c6a"/><path d="M${at(waitLimit)} 53V117" stroke="#a34a22" stroke-width="2" stroke-dasharray="5 4"/>
        <g font-size="18" text-anchor="middle"><text x="${at(low)}" y="143" fill="#20645d">${f(low)}</text><text x="${at(s.mean)}" y="62">${s.mean}</text><text x="${at(high)}" y="143" fill="#20645d">${f(high)}</text><text x="${at(waitLimit)}" y="42" fill="#a34a22">20分</text></g></svg>${note('同じt法：20分が母平均の95%信頼区間の外なら、両側5%で棄却。')}`,
        `Use the same five waits and the same model. The interval for the mean is ${f(low)}–${f(high)} minutes, not a range for the next visit. Twenty is outside, so the matching two-sided test rejects at 5%.`),
      slide('t-challenge','前に10人。平均は20分と違う？','Challenge 1','143–145・203',
        clock(1,8)+values(variableWaits,'分')+given(observationNote+' 別の練習用データ。独立な正規標本、母分散は未知。両側5%。')+
        tasks('仮説、自由度、臨界値を書く。','標本平均・標本不偏分散を求め、tを計算する。','平均の待ち時間について結論を書く。')+hint(tFormula,sampleFormula)+link(tTable,'t分布表を開く'),
        'Give eight minutes to work individually. This separate practice dataset models the same conditions and is not pooled with the worked example. Keep the hint closed unless asked. Students should write a conclusion in minutes.',{challenge:true,theme:'w11-challenge',mount:timerMount}),
      slide('t-challenge-work','今回も、標本平均は24分','Challenge 1 · Worked solution','132・145',
        given('5回の待ち時間：12、18、25、30、35分。基準は20分。')+
        `<div class="w11-prep-split w11-short-work">${deviations(variableWaits,h,'分')}<div><div class="w11-original">${math(tFormula)}</div>
        ${reveal(1,math(T`\begin{aligned}\bar{x}&=${h.mean*h.n}/${h.n}=${h.mean}\\ \widehat{\sigma_x^2}&=${h.ss}/(${h.n}-1)=${h.s2}\end{aligned}`))}
        ${reveal(2,math(T`t=\frac{${h.mean}-${h.mu}}{\sqrt{${h.s2}/${h.n}}}\approx${f(h.stat,3)}`,'w11-substitution'))}</div></div>`,
        'The squared deviations are 144, 36, 1, 36, and 121. The average still exceeds 20 by four minutes; only the denominator has changed.'),
      slide('t-challenge-decision','境界の内側なら？','Challenge 1 · Decision','142・145・203',
        `<div class="w11-large-plot">${curve({df:h.df,stat:h.stat})}</div>${reveal(1,finding(`|${f(h.stat,3)}| < ${f(h.crit,4)}`,'5%では棄却できない。母平均が20分と異なると結論づけるには、証拠が足りない。'))}`,
        'Not rejecting does not establish a 20-minute average. Compare this more scattered set with the first one: identical means, but very different standard errors.'),
      slide('ramen-spread','同じ平均24分。違うばらつき。','Same mean, different evidence','145',
        waitComparison()+note('どちらも基準20分との差は4分。ばらつきが大きいと、同じ差でも t は小さくなる。'),
        'Read the two rows yourself. The orange line is the 20-minute budget; the teal line is the common observed mean. The difference between the two conclusions is how tightly the waits are grouped. Now switch from mean waits to the chance of actually getting seated by the deadline.')
    );
  }
  const proportionValues = ([x1,n1,x2,n2]) => `<div class="w11-side-samples"><div><small>1｜12:00–13:00</small><b>${x1}<small> / ${n1}</small></b></div><div><small>2｜16:00–17:00</small><b>${x2}<small> / ${n2}</small></b></div></div>`;
  function proportionsBlock(){
    const s=twoZ(...ramenVisits),h=twoZ(...pilotVisits);
    return section('昼と夕方：母比率の差の検定',
      photoBeat('ramen-bowl','20分しかないなら、いつ行く？',{
        scene:'w11-shot-ramen-bowl',file:bowlPhoto,
        alt:'王道家のラーメンとごはん。黒い器に海苔、肉、卵、ほうれん草が載っている。',
        lines:['並ぶ前に、','何時に行く？'],detail:'昼休みか、授業のあとか。',credits:[[oudouya,'王道家の公式店舗情報']]
      },'Let the food photo breathe. Now we are making a different decision, from campus before seeing the line: go at lunch or after class? The average wait is not the same as the chance of getting seated within the time you can spare.'),
      slide('proportion-question','20分以内に座れた？','Comparing two population proportions','145–146',
        `<p class="w11-say">昼と夕方。<br>間に合う割合は違う？</p>${note('12:00〜13:00 と 16:00〜17:00。火〜金の別々の日から、各時間帯の来店を独立に抽出したと仮定。列の長さは問わない。授業用の仮想データ。')}`,
        'The unit is one visit, independently sampled on a separate comparable Tuesday–Friday date. The clock still stops at seating, not at getting the ramen. Code success as at most 20 minutes. Include all queue lengths here: you cannot see the line when deciding when to leave campus.',{theme:'w11-night'}),
      slide('proportion-givens','20分以内に座れた回数','Two independent samples','146–147',
        proportionValues(ramenVisits)+reveal(1,math(T`H_0:\ \pi_2-\pi_1=0\qquad H_1:\ \pi_2-\pi_1\ne0`))+
        reveal(2,note('両側5%。π（パイ）は母比率、p₁ と p₂ は標本比率。大きさが十分な独立標本として正規近似する。')),
        'Read 20 of 50 lunch visits and 30 of 50 late-afternoon visits. The denominator matters. The hypotheses are about the population proportions π, not the observed p’s. Both samples have enough successes and failures for the normal approximation.'),
      slide('proportion-formula','検定統計量 z','Two-proportion z statistic','147',math(zFormula,'hero wide'),
        'Show the whole textbook formula first. The order is p₂ minus p₁, late afternoon minus lunch. Point to the p with no subscript; the next slide shows where it comes from.',{theme:'w11-formula'}),
      slide('pool','差を測る前に、全体の比率 p','Pooled sample proportion','147–148',
        proportionValues(ramenVisits)+math(poolFormula,'w11-original')+
        reveal(1,math(T`p=\frac{20+30}{50+50}=0.50`,'w11-substitution'))+
        reveal(2,note('帰無仮説では、2つの時間帯の母比率は同じ。両方のデータを合わせて共通の比率を推定する。')),
        'Merge successes and total sample sizes, not the two percentages. Those happen to average to 50% only because the groups are equal here. Pooling makes sense under H₀; the measured difference stays in the numerator.'),
      slide('z-insert','0.20 の差は、標準誤差の何個分？','Work the numerator and denominator','147',
        given('p₁＝0.40 ／ p₂＝0.60 ／ p＝0.50 ／ n₁＝50、n₂＝50')+
        `<div class="w11-original"><span>公式</span>${math(tracked('z','p_2-p_1',T`\sqrt{p(1-p)(1/n_1+1/n_2)}`))}</div><div class="w11-reveal-grid">
        ${reveal(1,`<div><b>分子｜比率の差</b>${math(T`p_2-p_1=0.60-0.40=0.20`)}</div>`)}
        ${reveal(2,`<div><b>分母｜全体の p を使う</b>${math(T`\sqrt{0.50(1-0.50)(1/50+1/50)}=0.10`)}</div>`)}</div>
        ${reveal(3,`<div class="w11-substitution"><span>代入</span>${math(tracked('z','0.60-0.40',T`\sqrt{0.50(1-0.50)(1/50+1/50)}`,'=2.00'))}</div>`)}`,
        'Reveal the numerator, denominator, and final substitution in that order. The gap is 20 percentage points; z=2 means the observed gap is two null standard errors from zero.',{theme:'w11-work'}),
      slide('z-decision','2.00 は境界の外？','Use the z table, then decide','147–148・202',
        `<div class="w11-lookup-layout">${curve({stat:s.stat})}${zExcerpt()}</div>${note('上側面積0.02500 → 行 1.9 と列 .06 → 1.96。')}${reveal(1,finding('2.00 > 1.96','両側5%で帰無仮説を棄却。この仮想例では、20分以内に座れる割合が時間帯によって異なるという証拠がある。'))}`,
        'Read the Z table backwards: find the tail area inside the table and read the row plus the column. Compare 2.00 with 1.96. The late-afternoon sample did better, but 20 of those 50 visits still missed the budget. This is not a real finding about the restaurant.'),
      slide('z-challenge','少ないデータでも、差は見える？','Challenge 2','145–148・202',
        clock(2,8)+proportionValues(pilotVisits)+given('別の練習用データ。時間帯ごとに、異なる日から独立に抽出した20回。20分以内に着席した母比率の差を両側5%で検定。')+
        tasks('仮説を立て、臨界値を読む。','p₁、p₂、全体のpを求め、zを計算する。','20分以内に座れる割合について結論を書く。')+hint(zFormula,poolFormula)+link(zTable,'標準正規分布表を開く'),
        'Give eight minutes to work individually. These are smaller practice samples using the same time windows and the same definition of success. The raw rates happen to match the worked example; students need to check whether the evidence still crosses the cutoff.',{challenge:true,theme:'w11-challenge',mount:timerMount}),
      slide('z-challenge-work','標本比率に差があっても','Challenge 2 · Worked solution','147–148',
        given('昼 8 / 20、夕方 12 / 20。')+`<div class="w11-original">${math(zFormula)}</div>${reveal(1,math(T`p_1=0.40,\quad p_2=0.60,\quad p=\frac{8+12}{20+20}=0.50`))}${reveal(2,math(T`z=\frac{0.60-0.40}{\sqrt{0.50(1-0.50)(1/20+1/20)}}\approx${f(h.stat,3)}`,'w11-substitution'))}`,
        `Reveal the two observed rates, then the pooled rate, then the whole z computation. The gap is still 20 percentage points. The standard error rose from 0.10 to about ${f(h.se,3)} because there are fewer observations.`),
      slide('z-challenge-decision',`${f(h.stat,3)} は境界の内側`,'Challenge 2 · Decision','148・202',
        `<div class="w11-large-plot">${curve({stat:h.stat})}</div>${reveal(1,finding(`|${f(h.stat,3)}| < 1.96`,'5%では棄却できない。このデータだけでは、20分以内に座れる割合に差があるとは結論づけられない。'))}`,
        'There is not enough evidence the rates differ. That does not prove that the time of day makes no difference. Keep the same percentages for the next demonstration.'),
      slide('size-and-p','差はずっと20ポイント','Same gap, different sample sizes','149–150',
        `<div data-size-summary></div><div data-size-plot></div>${chips(['各20回','各50回','各100回'])}
        ${note('昼40%、夕方60%は固定。標本数だけ増えると、標準誤差が小さくなる。')}`,
        'Move from the challenge back to the worked example, then to 100 per group. The wait-budget success rates never move. The p-value gets smaller because precision improves, not because students are any more likely to make it on time.',
        {mount:el=>choices(el,i=>{const n=[20,50,100][i],r=twoZ(.4*n,n,.6*n,n);el.querySelector('[data-size-summary]').innerHTML=`<p class="w11-question-line">昼40% → 夕方60% <small>各 ${n} 回</small></p>`;el.querySelector('[data-size-plot]').innerHTML=curve({stat:r.stat,mode:'p'})+`<output class="w11-hero-number">p ≈ ${f(r.p,4)}</output>`;})})
    );
  }
  function lecture(){
    return {title:'統計的仮説検定',challenges:[],sections:[story(),tBlock(),proportionsBlock(),
      section('クイズとAL',
        slide('decision-recap','どこで、何を決めた？','From setup to decision','138–142・145・147・148–150',
          `<dl class="w11-recap"><div><dt>データを見る前</dt><dd>母数、仮説、片側・両側、α。</dd></div>
          <div><dt>計算する</dt><dd>平均が20分と違う？ → t。20分以内に座れる割合は昼と夕方で違う？ → z。</dd></div>
          <div><dt>判断する</dt><dd>棄却域に入るか、p値がα以下か。</dd></div></dl>${note('棄却できないときは、証拠が足りないと述べる。')}`,
          'Recap without a show of hands: both decisions are about the same restaurant and 20-minute budget, but a mean and a success rate are different parameters. The quiz then asks students to recognize those same two setups in new contexts.'),
        slide('exam-style-quiz','期末試験形式クイズ','Three questions · 20 minutes','',
          clock(null,20)+`<p class="w11-say">3問・20分</p>${note('教科書・ノート・分布表を使ってよい。答えだけでなく、途中の計算と判断を書く。')}${link('../week11/quiz.html?p','クイズを開く')}`,
          'Give 20 minutes open book. One mean test, one two-proportion test, and one short p-value interpretation. Keep the separate answer page behind the classroom reveal word until the class reviews.',{theme:'w11-challenge',mount:timerMount}),
        slide('al','AL（提出課題）','Excel worksheet · UNIPA','143–150',
          `<div class="w11-two-statements"><div><small>母平均の検定</small><b>ポテトの重量</b></div><div><small>母比率の差の検定</small><b>2社の満足度</b></div></div>
          <p class="w11-say">Excelで計算。UNIPAに提出。</p>${link('../../../agenda.html?p&activity=w11-al#week-11','Week 11 のワークシート')}`,
          'Point students to the two blank sheets. In each, write the hypotheses first then identify the two-tailed cutoff, calculate the statistic and give the decision in the problem’s words. The quiz data were separate; do not enter any AL answers in class.')
      )
    ]};
  }
  window.StatsWeek11 = {lecture,ruby,tFormula,zFormula,sampleFormula,poolFormula,oneT,twoZ,curve,tExcerpt,zExcerpt,deviations,quizT,quizZ,f};
})();
