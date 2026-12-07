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
    '紅茶':'こう ちゃ','藻類':'そう るい','満足度':'まん ぞく ど','重量':'じゅう りょう','組合せ':'くみ あわ _'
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
  function photoBeat(anchor, title, {scene,file,next,alt,lines,detail,credits}, notes){
    return slide(anchor,title,'','',`<figure class="w11-story-shot ${scene}">
      <img src="../week11/images/${file}" alt="${esc(alt)}">
      <figcaption>
        <h2>${lines.map(ruby).join('<br>')}</h2>
        <p>${ruby(detail)}</p>
        <small>${credits.map(([href,label])=>photoCredit(href,label)).join(' <span aria-hidden="true">/</span> ')}</small>
      </figcaption>
    </figure>`,notes,{theme:'w11-photo',head:false,mount:next?()=>{
      const following=new Image(); following.src='../week11/images/'+next;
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
  const sample = [180,187,188,194,201];
  const hoops = [26,28,32,33,36];
  const stadium = [20,50,30,50];
  const secondSurvey = [44,80,48,80];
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
        'Take four cup numbers from the room. This screen has no tasting cues: it deliberately models pure guessing. Reveal the class score after they commit, then ask whether a score of six would convince them. Count correct classifications out of eight, not just the milk-first selections. The next slide keeps the odds hidden until you choose a threshold.',{mount:teaMount,theme:'w11-tea'}),
      slide('tea-odds','偶然なら、6杯でも珍しい？','A result under the null','119・148–149',
        `<div data-tea-bars></div>${chips(['6杯以上','8杯すべて'],-1)}<output class="w11-hero-number" data-tail-out></output>${note('4杯の選び方は70通り。ヒントがなければ、どの選び方も同じ確率。')}`,
        'Take a vote before you touch either button. Show six or more first: 17 times in 70, almost one in four. Then show all eight: once in 70. The bars count possible selections, not people. These are results under guessing, not a report of Bristol’s score. That is the leap to hypothesis testing: assess the observation in a world where the claim gives no advantage.',
        {mount:el=>choices(el,i=>{const q=i<0?null:[6,8][i];el.querySelector('[data-tea-bars]').innerHTML=teaBars(q);const n=q===null?0:tailsFrom(q);el.querySelector('[data-tail-out]').textContent=q===null?'':`${n} / 70 ≈ ${f(100*n/70,2)}%`;},-1)}),
      slide('hypothesis','仮説検定','Hypothesis testing','138–139',`<p class="w11-say">その仮説が正しいなら、<br>この結果はどれくらい珍しい？</p>${note('先週：母平均はどの範囲？　今週：ある値を仮定すると、データと合う？')}`,
        'Contrast last week’s plausible range with this week’s question about a specific claim. Statistical testing asks whether the evidence is unusually far from what that claim predicts.',{theme:'w11-night'})
    );
  }
  function tBlock(){
    const s=oneT(sample,200), h=oneT(hoops,30);
    return section('母平均の検定：t',
      slide('methods','何を測った？ 何を比べる？','Choose the test','139–140',
        `<table class="w11-methods"><thead><tr><th></th><th scope="col">1群と基準値</th><th scope="col">独立な2群</th></tr></thead>
        <tbody><tr><th scope="row">数値</th><td><b>1群のt検定</b><small>充填量と表示量</small></td><td>2群のt検定<small>別々の2群の身長</small></td></tr>
        <tr><th scope="row">はい／いいえ</th><td>母比率の検定<small>コインの表と50%</small></td><td><b>母比率の差の検定</b><small>2会場の回答率</small></td></tr></tbody></table>`,
        'Classify before calculating. These are examples of available methods, not the only methods. Here we calculate just the two bold routes. Comparing two means is a different test, not the two-proportion formula.'),
      slide('workflow','検定の7つの手順','Seven steps','138–142',`<div class="w11-road"><ol><li>検定方式を選ぶ</li><li>仮説を設定する</li><li>有意水準を決める</li></ol>
        ${reveal(1,'<ol start="4"><li>データを集める</li><li>臨界値を表から読む</li><li>検定統計量を計算する</li><li>判断する</li></ol>')}</div>`,
        'Steps one through three are decisions before looking at outcomes. Discuss why more data do not fix a biased sample. Say that we’ll run these same seven steps twice, and then hand students a similar workflow in Excel.'),
      slide('bottle-claim','ラベルは200 mL','One-sample t test','143–145',
        `<div class="w11-stamp"><b>200</b><span>mL</span></div><p class="w11-say">表示どおりの量が<br>平均して入っている？</p>${note('架空の飲料。独立に無作為抽出し、充填量は正規分布に従うと仮定。母分散は未知。')}`,
        'State the entire question before any formula: does the population mean differ from the label, in either direction, at 5%? Model a single population of bottles with independent, randomly sampled fill levels and unknown variance.',{theme:'w11-bottle'}),
      slide('hypotheses','帰無仮説と対立仮説','Null and alternative hypotheses','139–141',
        `<div class="w11-two-statements"><div><small>帰無仮説 · Null hypothesis</small>${math(T`H_0:\ \mu=200`)}<p>表示どおり</p></div>
        ${reveal(1,`<small>対立仮説 · Alternative hypothesis</small>${math(T`H_1:\ \mu\ne 200`)}<p>表示と異なる</p>`)}</div>${note('μ（ミュー）は、標本5本の平均ではなく、すべての充填量の母平均。')}`,
        'H₀ is the starting assumption, not a finding. H₁ is the question we are looking for evidence for. Point out that μ is the population parameter and 200 is the null’s benchmark. Ask which hypothesis gives us “both directions.”'),
      slide('tails','片側か、両側か','One-sided and two-sided tests','140–142',
        `<div class="w11-question-line" data-tail-question></div><div data-plot></div>${chips(['表示と異なる？','表示より少ない？'])}
        ${note('有意水準 α＝0.05 は先に設定する。データを見てから片側と両側を変えない。')}`,
        'Use the selector to compare “different” and “underfilled.” Both sides share 5% for the two-sided question; all 5% is in one tail for the lower-sided question. The chart uses t with four degrees of freedom to preview the five-bottle example. At the stated model, the 5% rule limits false rejection when H₀ is true. It is not the probability H₀ is true.',
        {mount:el=>choices(el,i=>{el.querySelector('[data-plot]').innerHTML=curve({df:4,side:i?'left':'two'});el.querySelector('[data-tail-question]').textContent=i?'H₁：μ < 200｜左に5%':'H₁：μ ≠ 200｜左右に2.5%ずつ';})}),
      slide('drink-data','5本の充填量','Random sample','132・144',values(sample,'mL')+
        reveal(1,`<div class="w11-prep-split">${deviations(sample,s,'mL')}<div>${math(T`\bar{x}=950/5=190\ \mathrm{mL}`)}${math(sampleFormula)}${math(T`250/(5-1)=62.5\ \mathrm{mL}^2`)}</div></div>`),
        'Keep the readings visible. Ask students for the sample mean before revealing it. Read the table vertically: deviations are measured from 190, not 200; their squares total 250. This is last week’s unbiased variance: divide by four, not five.'),
      slide('t-cutoff','臨界値は表から決める','Critical values and rejection region','142・144–145・203',
        given('両側5% → 上側0.025。自由度：5 − 1 ＝ 4。')+`<div class="w11-lookup-layout">${curve({df:4,lookup:true})}${reveal(1,tExcerpt(4))}</div>`+
        reveal(2,finding('−2.7764 / +2.7764','左右の端が棄却域。どちらかに入ったら帰無仮説を棄却する。')),
        'Use the t table, not a z table. Align row 4 with upper-tail 0.025; the table gives +2.7764. Reflect it on the left for −2.7764. No observed t yet: this is the rule before we compare.'),
      slide('t-formula','検定統計量 t','One-sample t statistic','145',math(tFormula,'hero')+note('母分散は未知。標本不偏分散を使うので、t 分布で判断する。'),
        'Pause. Ask what the numerator compares and why a gap of 10 mL isn’t enough on its own. As on p.145, μ is the value assumed under H₀.',{theme:'w11-formula'}),
      slide('t-insert','190 と 200 を、どこへ入れる？','From sample to test statistic','145',
        given('標本平均 190 mL ／ 基準 200 mL ／ 標本不偏分散 62.5 mL² ／ n＝5')+
        `<div class="w11-original"><span>公式</span>${math(tracked('t',T`\bar{x}-\mu`,T`\sqrt{\widehat{\sigma_x^2}/n}`))}</div><div class="w11-reveal-grid">
        ${reveal(1,`<div><b>分子｜標本平均 − 基準</b>${math(T`\bar{x}-\mu=190-200=-10`)}</div>`)}
        ${reveal(2,`<div><b>分母｜標準誤差</b>${math(T`\sqrt{\widehat{\sigma_x^2}/n}=\sqrt{62.5/5}\approx3.536`)}</div>`)}</div>
        ${reveal(3,`<div class="w11-substitution"><span>代入</span>${math(tracked('t','190-200',T`\sqrt{62.5/5}`,T`\approx -2.828`))}</div>`)}`,
        'Advance once to substitute the numerator, again for the denominator, and a third time for the full t. −2.828 means the mean is 2.828 standard errors below the claimed mean; t has no mL unit.',{theme:'w11-work'}),
      slide('t-decision','−2.828 は境界の外？','Use the rejection rule','142・145',
        `<div class="w11-large-plot">${curve({df:s.df,stat:s.stat})}</div>${reveal(1,finding('−2.828 < −2.7764','5%で帰無仮説を棄却。母平均が200 mLと異なるという証拠がある。'))}`,
        'Give the class time to point on the chart. Compare signed numbers on the left. Make them say the conclusion about the population mean, not individual bottles or deliberate underfilling.'),
      slide('p-value','同じ図で、p値を読む','P-value versus significance level','148–150',
        `<div class="w11-question-line" data-area-title></div><div data-area-chart></div>${chips(['α：先に決めた面積','p値：観測値より外側'])}
        ${note('両側検定なので、観測値とその鏡像の外側を足す。p値は「帰無仮説が正しい確率」ではない。')}`,
        'Toggle on the same axes. α belongs to the prechosen rule. With H₀ assumed true, p is the total probability of at least as extreme a statistic as the one observed. Here 0.0474 < 0.05, so it gives the same decision. Neither the p-value nor the significance level is the probability that H₀ is true.',
        {mount:el=>choices(el,i=>{el.querySelector('[data-area-chart]').innerHTML=curve({df:s.df,stat:s.stat,mode:i?'p':'critical'});el.querySelector('[data-area-title]').textContent=i?'p ≈ '+f(s.p,4)+'　観測値を基準にする':'α = 0.05　臨界値を基準にする';})}),
      slide('ci-bridge','先週の信頼区間に戻る','The matching 95% confidence interval','133・144–145',
        `<svg class="w11-curve" viewBox="0 0 800 172" role="img" aria-label="95%信頼区間は180.18から199.82 mL。基準200は外側。">
        <path d="M58 114H750" stroke="#899d9d"/><path d="M139 80H659" stroke="#97b9ae" stroke-width="8"/><path d="M139 66V94" stroke="#a34a22" stroke-width="4"/><path d="M659 66V94" stroke="#20645d" stroke-width="4"/>
        <circle cx="399" cy="80" r="6" fill="#314c6a"/><path d="M664 53V117" stroke="#a34a22" stroke-width="2" stroke-dasharray="5 4"/>
        <g font-size="18" text-anchor="middle"><text x="139" y="143" fill="#a34a22">180.18</text><text x="399" y="62">190</text><text x="645" y="143" fill="#20645d">199.82</text><text x="684" y="42" fill="#a34a22">200 mL</text></g></svg>${note('同じt法：200 mLが95%信頼区間の外なら、両側5%で棄却。')}`,
        'Use the same five readings and the same model. Last week gave an interval, 180.18–199.82 mL; this week asks whether 200 is outside it. The decisions agree because the t method and confidence/significance levels match. The two positions are intentionally almost touching; call out the numbers.'),
      slide('t-challenge','練習5回で、平均30点と言える？','Challenge 1','143–145・203',
        clock(1,8)+values(hoops,'点')+given('独立な正規標本。母分散は未知。母平均が30点と異なるか、両側5%で検定。')+
        tasks('仮説、自由度、臨界値を書く。','標本平均・標本不偏分散を求め、tを計算する。','棄却できるか、得点の言葉で答える。')+hint(tFormula,sampleFormula)+link(tTable,'t分布表を開く'),
        'Give eight minutes. Keep the formula hint closed unless asked. These are simulated basketball scores, not a claim about Curry’s real results. Ask for a conclusion, not just the statistic.',{challenge:true,theme:'w11-challenge',mount:timerMount}),
      slide('t-challenge-work','標本平均は31点','Challenge 1 · Worked solution','132・145',
        given('5回の得点：26、28、32、33、36点。基準は30点。')+
        `<div class="w11-prep-split w11-short-work">${deviations(hoops,h,'点')}<div><div class="w11-original">${math(tFormula)}</div>
        ${reveal(1,math(T`\begin{aligned}\bar{x}&=155/5=31\\ \widehat{\sigma_x^2}&=64/4=16\end{aligned}`))}
        ${reveal(2,math(T`t=\frac{31-30}{\sqrt{16/5}}\approx0.559`,'w11-substitution'))}</div></div>`,
        'Ask where the 64 comes from. The five squared deviations are 25, 9, 1, 4, and 25. Then point to 31, 30, 16 and 5 in the symbolic formula.'),
      slide('t-challenge-decision','境界の内側なら？','Challenge 1 · Decision','142・145・203',
        `<div class="w11-large-plot">${curve({df:h.df,stat:h.stat})}</div>${reveal(1,finding('|0.559| < 2.7764','母平均が30点と異なるとは言えない。30点だと証明したわけではない。'))}`,
        'Ask the class to read the t table row and column again if needed. The visible difference is one point, but our evidence is not strong enough to reject. Never say we proved exactly 30.')
    );
  }
  const proportionValues = ([x1,n1,x2,n2]) => `<div class="w11-side-samples"><div><small>1｜会場A</small><b>${x1}<small> / ${n1}</small></b></div><div><small>2｜会場B</small><b>${x2}<small> / ${n2}</small></b></div></div>`;
  function proportionsBlock(){
    const s=twoZ(...stadium),h=twoZ(...secondSurvey);
    return section('母比率の差：z',
      slide('proportion-question','また観に来たい？','Comparing two population proportions','145–146',
        `<p class="w11-say">同じ大学バスケ。<br>会場AとBで、答えは違う？</p>${note('観客を会場ごとに独立に無作為抽出。「また観たい」と答えた割合を比べる。授業用の架空データ。')}`,
        'You are no longer averaging measurements in mL or points. Each observation is a yes/no response. The question is whether the yes rates differ across the two attendee populations, not whether one venue caused a difference.',{theme:'w11-night'}),
      slide('proportion-givens','20人と30人','Two independent samples','146–147',
        proportionValues(stadium)+reveal(1,math(T`H_0:\ \pi_2-\pi_1=0\qquad H_1:\ \pi_2-\pi_1\ne0`))+
        reveal(2,note('両側5%。π（パイ）は母比率、p₁ と p₂ は標本比率。大きさが十分な独立標本として正規近似する。')),
        'Have students say 20 out of 50 and 30 out of 50: the denominator matters. Compare population rates π, not the observed p’s. These are independent groups with enough yes and no responses for the textbook normal approximation.'),
      slide('proportion-formula','検定統計量 z','Two-proportion z statistic','147',math(zFormula,'hero wide'),
        'Show the whole textbook formula first. The order is p₂ minus p₁, venue B minus venue A. Ask why p appears with no subscript.',{theme:'w11-formula'}),
      slide('pool','差を測る前に、全体の比率 p','Pooled sample proportion','147–148',
        proportionValues(stadium)+math(poolFormula,'w11-original')+
        reveal(1,math(T`p=\frac{20+30}{50+50}=0.50`,'w11-substitution'))+
        reveal(2,note('帰無仮説では、2会場の本当の比率は同じ。その共通の比率を、2会場を合わせて推定する。')),
        'Merge successes and total sample sizes, not the two percentages. Those happen to average to 50% only because the groups are equal here. Pooling makes sense under H₀; the measured difference stays in the numerator.'),
      slide('z-insert','0.20 の差は、標準誤差の何個分？','Work the numerator and denominator','147',
        given('p₁＝0.40 ／ p₂＝0.60 ／ p＝0.50 ／ n₁＝50、n₂＝50')+
        `<div class="w11-original"><span>公式</span>${math(tracked('z','p_2-p_1',T`\sqrt{p(1-p)(1/n_1+1/n_2)}`))}</div><div class="w11-reveal-grid">
        ${reveal(1,`<div><b>分子｜比率の差</b>${math(T`p_2-p_1=0.60-0.40=0.20`)}</div>`)}
        ${reveal(2,`<div><b>分母｜全体の p を使う</b>${math(T`\sqrt{0.50(1-0.50)(1/50+1/50)}=0.10`)}</div>`)}</div>
        ${reveal(3,`<div class="w11-substitution"><span>代入</span>${math(tracked('z','0.60-0.40',T`\sqrt{0.50(1-0.50)(1/50+1/50)}`,'=2.00'))}</div>`)}`,
        'Reveal the numerator, denominator, and final substitution in that order. The gap is 20 percentage points; z=2 means the observed gap is two null standard errors from zero.',{theme:'w11-work'}),
      slide('z-decision','2.00 は境界の外？','Use the z table, then decide','147–148・202',
        `<div class="w11-lookup-layout">${curve({stat:s.stat})}${zExcerpt()}</div>${note('上側面積0.02500 → 行 1.9 と列 .06 → 1.96。')}${reveal(1,finding('2.00 > 1.96','両側5%で帰無仮説を棄却。2会場の母比率に差があるという証拠がある。'))}`,
        'Read the Z table backwards: find the tail area inside the table and read the row plus the column. Compare 2.00 with 1.96. With observational attendee samples, do not claim that the venue caused the difference.'),
      slide('z-challenge','別の日も、差があるといえる？','Challenge 2','145–148・202',
        clock(2,8)+proportionValues(secondSurvey)+given('会場ごとに独立な無作為標本。「また観たい」の母比率の差を両側5%で検定。')+
        tasks('仮説を立て、臨界値を読む。','p₁、p₂、全体のpを求め、zを計算する。','棄却できるか、回答率の言葉で答える。')+hint(zFormula,poolFormula)+link(zTable,'標準正規分布表を開く'),
        'Give eight minutes. The two sample proportions differ. Ask them to decide whether the difference is large relative to its noise rather than guessing from the counts.',{challenge:true,theme:'w11-challenge',mount:timerMount}),
      slide('z-challenge-work','標本比率に差があっても','Challenge 2 · Worked solution','147–148',
        given('会場A 44 / 80、会場B 48 / 80。')+`<div class="w11-original">${math(zFormula)}</div>${reveal(1,math(T`p_1=0.55,\quad p_2=0.60,\quad p=\frac{92}{160}=0.575`))}${reveal(2,math(T`z=\frac{0.60-0.55}{\sqrt{0.575(1-0.575)(1/80+1/80)}}\approx0.640`,'w11-substitution'))}`,
        'Isolate the two observed rates, then the single pooled rate, then the z formula. The standard error is about 0.0782. Keep p unrounded until the final calculation.'),
      slide('z-challenge-decision','0.640 は境界の内側','Challenge 2 · Decision','148・202',
        `<div class="w11-large-plot">${curve({stat:h.stat})}</div>${reveal(1,finding('|0.640| < 1.96','5%で棄却できない。会場間で差がないと証明したわけではない。'))}`,
        'Put the answer in the attendance setting: there is not enough statistical evidence that the rates differ. Five percentage points were observed; equality was not established.'),
      slide('size-and-p','差はずっと4ポイント','Same gap, different sample sizes','149–150',
        `<div data-size-summary></div><div data-size-plot></div>${chips(['各100人','各400人','各2,500人'])}
        ${note('48% と 52% は固定。標本数だけ増えると、標準誤差が小さくなる。')}`,
        'Ask for a prediction before moving from 100 to 2,500 per group. Both observed percentages stay fixed. The same four-point difference crosses the decision boundary when evidence is more precise. This is why a tiny p-value is not a measure of practical importance.',
        {mount:el=>choices(el,i=>{const n=[100,400,2500][i],r=twoZ(.48*n,n,.52*n,n);el.querySelector('[data-size-summary]').innerHTML=`<p class="w11-question-line">48% と 52% <small>各 ${n.toLocaleString('ja-JP')} 人</small></p>`;el.querySelector('[data-size-plot]').innerHTML=curve({stat:r.stat,mode:'p'})+`<output class="w11-hero-number">p ≈ ${f(r.p,4)}</output>`;})})
    );
  }
  function lecture(){
    return {title:'統計的仮説検定',challenges:[],sections:[story(),tBlock(),proportionsBlock(),
      section('クイズとAL',
        slide('decision-recap','どこで、何を決めた？','From setup to decision','138–142・145・147・148–150',
          `<dl class="w11-recap"><div><dt>データを見る前</dt><dd>母数、仮説、片側・両側、α。</dd></div>
          <div><dt>計算する</dt><dd>1群の数値なら t。独立な2群の比率なら z。</dd></div>
          <div><dt>判断する</dt><dd>棄却域に入るか、p値がα以下か。</dd></div></dl>${note('棄却できないときは、証拠が足りないと述べる。')}`,
          'Before the quiz, ask students to name the parameter and its notation, the lookup column, and one sentence they would write if they did not reject. The tests today use unknown-variance t and a two-proportion normal approximation under the stated conditions.'),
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
