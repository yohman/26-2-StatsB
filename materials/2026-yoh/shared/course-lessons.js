(() => {
  'use strict';

  const M = window.FutureStats;
  const tex = String.raw;
  const step = (number, html) => `<div class="reveal" data-step="${number}">${html}</div>`;
  const math = line => `<div class="lesson-math">\\[${line}\\]</div>`;
  const plot = '<div class="lesson-graph"></div>';
  const result = '<p class="lesson-result" aria-live="polite"></p>';
  const note = text => `<p class="secondary">${text}</p>`;
  const action = caption => `<button data-action>${caption}</button>`;
  const controls = html => `<div class="lesson-controls">${html}</div>`;
  const slider = (label,min,max,initial,increment=1) =>
    controls(`<label>${label} <input type="range" min="${min}" max="${max}" step="${increment}" value="${initial}"> <output>${initial}</output></label>`);
  const options = labels => controls(labels.map((label,i)=>`<button data-choice="${i}" aria-pressed="false">${label}</button>`).join(''));
  const section = (title,...items) => ({title,items});
  const deck = (title,challenges,...sections) => ({title,challenges,sections});
  const renderResult = (body,text) => { body.querySelector('.lesson-result').textContent = text; };

  const rubyTerms = {
    '区間推定':'く かん すい てい', '母平均':'ぼ へい きん', '母分散':'ぼ ぶん さん',
    '条件付き確率':'じょう けん _ _ かく りつ', '期待値':'き たい ち',
    '標準化':'ひょう じゅん か', '標本平均':'ひょう ほん へい きん',
    '不偏分散':'ふ へん ぶん さん', '自由度':'じ ゆう ど',
    '中心極限定理':'ちゅう しん きょく げん てい り', '有意水準':'ゆう い すい じゅん',
    '一致性':'いっ ち せい', '不偏性':'ふ へん せい', '回帰直線':'かい き ちょく せん',
    '残差':'ざん さ', '変動係数':'へん どう けい すう', '棄却':'き きゃく',
    '信頼区間':'しん らい く かん', '二項分布':'に こう ぶん ぷ', '確率':'かく りつ',
    '既知':'き ち', '未知':'み ち', '無作為':'む さく い',
    '母標準偏差':'ぼ ひょう じゅん へん さ', '標準偏差':'ひょう じゅん へん さ',
    '標準誤差':'ひょう じゅん ご さ', '誤差':'ご さ', '分布表':'ぶん ぷ ひょう',
    '標準正規分布表':'ひょう じゅん せい き ぶん ぷ ひょう',
    '標本':'ひょう ほん', '平均':'へい きん', '分散':'ぶん さん', '区間':'く かん',
    '推定':'すい てい', '下限':'か げん', '上限':'じょう げん', '二乗和':'に じょう わ'
  };
  const week10Readings = {
    '割る':'わ _', '割り':'わ _', '割っ':'わ _',
    '偏差二乗和':'へん さ に じょう わ',
    '左右対称':'さ ゆう たい しょう', '上側確率':'うわ がわ かく りつ',
    '信頼係数':'しん らい けい すう', '母集団':'ぼ しゅう だん',
    '境界':'きょう かい', '仮定':'か てい', '応答':'おう とう',
    '分子':'ぶん し', '分母':'ぶん ぼ'
  };
  const rubyPattern = new RegExp(Object.keys(rubyTerms).sort((a,b)=>b.length-a.length).join('|'),'g');
  const week10ReadingPattern = new RegExp(Object.keys(week10Readings).sort((a,b)=>b.length-a.length).join('|'),'g');
  // This helper takes plain text. Already annotated slide HTML is kept intact.
  function ruby(text, pattern = rubyPattern, terms = rubyTerms) {
    return text.replace(pattern,term => [...term].map((character,i) => {
      const reading = terms[term].split(' ')[i];
      return reading && reading !== '_' ? `<ruby>${character}<rt>${reading}</rt></ruby>` : character;
    }).join(''));
  }
  window.CourseRuby = ruby;
  window.addWeek10Readings = root => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement?.closest('ruby, pre, code, samp, script, style, svg, math, mjx-container, .source-equation, .source-inline-math, .lesson-math')) {
        nodes.push(node);
      }
    }
    for (const node of nodes) {
      const matches = [...node.data.matchAll(week10ReadingPattern)];
      if (!matches.length) continue;
      const fragment = document.createDocumentFragment();
      const template = document.createElement('template');
      let end = 0;
      for (const { 0: term, index } of matches) {
        fragment.append(node.data.slice(end,index));
        template.innerHTML = ruby(term,week10ReadingPattern,week10Readings);
        fragment.append(template.content);
        end = index + term.length;
      }
      fragment.append(node.data.slice(end));
      node.replaceWith(fragment);
    }
  };
  const art = {
    fish: choice => [
      choice===1?'':'A       ><> ><> ><> ><> ><>',
      choice===0?'':'B  ><>       ><>  ><>  ><>       ><>'
    ].join('\n'),
    robot: ['  .------.',' [| o  o |]','  |  --  |',"  '------'"].join('\n'),
    hoop: ['   .-----+','   | [ ] |',"   '==o=='",'     \\_/'].join('\n'),
    tuna: ['      __',"  ___/  \\__   /|",' <_ o     _>-< |',"   '-----'    \\|"].join('\n'),
    chargers: n => ['.--------------------.',...Array.from({length:5},(_,i)=>{
      const filled=Math.max(0,Math.min(20,n-i*20));
      return '|'+ '+'.repeat(filled)+'.'.repeat(20-filled)+'|';
    }),"'--------------------'"].join('\n'),
    scores: values => [' .----------------.', ' | '+values.join(' ')+' |', " '----------------'", '       \\___/'].join('\n'),
    clock: ['      _|_','     /   \\','    |  /  |','     \\___/'].join('\n'),
    set(body,text) { const image=body.querySelector('[data-study-art]'); if(image)image.textContent=text; }
  };
  function slide(title, english, book, html, notes, mount, theme, picture) {
    const heading=`<h2>${ruby(title)}</h2><p class="english">${english}</p>`;
    const header=picture? '<header class="w10-study-head"><div>'+heading+'</div><pre data-study-art aria-hidden="true">'+
      picture.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></header>':heading;
    return {title,book,notes,mount,theme,html:header+html};
  }
  const link = (href,label) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
  function chart(body,svg,label,viewBox='0 0 900 218') {
    body.querySelector('.lesson-graph').innerHTML =
      `<svg viewBox="${viewBox}" role="img" aria-label="${label}">${svg}</svg>`;
  }
  function bars(body,values,{highlight=()=>false,max=Math.max(...values),labels=values.map((_,i)=>i),label}={}) {
    const width=800/values.length;
    const baseline=177;
    const rects=values.map((value,i)=>{
      const height=max ? value/max*145 : 0;
      const x=50+i*width;
      return `<rect x="${x+width*.09}" y="${baseline-height}" width="${width*.82}" height="${height}" fill="${highlight(i)?'#d57a3e':'#68a49c'}"><title>${labels[i]} · ${value.toFixed(3)}</title></rect>` +
        (labels[i] !== '' && (values.length<=16 || i%4===0) ? `<text x="${x+width*.5}" y="206" text-anchor="middle">${labels[i]}</text>` : '');
    }).join('');
    chart(body,rects+`<path d="M48 ${baseline}H854" stroke="#627980"/>`,label || '棒グラフ');
  }
  function curve(body,{pdf,min=-4,max=4,height=.42,shade=()=>false,marks=[],label}) {
    const x=v=>50+(v-min)/(max-min)*800;
    const y=v=>176-v/height*145;
    const values=Array.from({length:241},(_,i)=>min+(max-min)*i/240);
    const points=values.map(v=>`${x(v)},${y(pdf(v))}`).join(' ');
    const area=values.slice(0,-1).map((v,i)=>{
      const next=values[i+1];
      return shade((v+next)/2) ? `M${x(v)},176 L${x(v)},${y(pdf(v))} L${x(next)},${y(pdf(next))} L${x(next)},176Z` : '';
    }).join(' ');
    chart(body,`<path d="${area}" fill="#e5a16d"/><path d="M50 176H850" stroke="#788d8f"/><polyline points="${points}" fill="none" stroke="#254f56" stroke-width="3"/>`+
      marks.map(([v,t])=>`<path d="M${x(v)} 176V${y(pdf(v))}" stroke="#5b7778" stroke-dasharray="4 4"/><text x="${x(v)}" y="205" text-anchor="middle">${t}</text>`).join(''),label);
  }
  function bindSlider(body,draw) {
    const input=body.querySelector('input[type=range]');
    const update=()=>{
      const value=Number(input.value);
      body.querySelector('output').textContent=value;
      draw(value);
    };
    input.oninput=update;
    update();
  }
  function choices(body,draw,initial=null) {
    const buttons=[...body.querySelectorAll('[data-choice]')];
    const select=which=>{
      buttons.forEach((button,i)=>{
        button.classList.toggle('selected',i===which);
        button.setAttribute('aria-pressed',String(i===which));
      });
      draw(which);
    };
    buttons.forEach((button,i)=>button.onclick=()=>select(i));
    if (initial!==null) select(initial);
  }

  const charger = {n:25, mean:100, sd:10, z:1.96};
  const intervalWidth=slide('標本を増やすと、幅は？','Sample size and margin of error','134 脚注1',
    note('チャレンジ1の充電器。'+ruby('標本平均')+` ${charger.mean}分、`+ruby('母標準偏差')+` ${charger.sd}分（`+ruby('既知')+'）。'+ruby('信頼区間')+'は95%。')+
    '<div class="w10-interval-equations"><div class="w10-symbolic-interval">'+
    tex`\(\bar X\pm1.96\sqrt{\frac{\sigma_x^2}{n}}\)`+
    `</div><math class="w10-live-interval" display="block"><mrow><mn>${charger.mean}</mn><mo>±</mo><mn>${charger.z}</mn><msqrt><mfrac><msup><mn>${charger.sd}</mn><mn>2</mn></msup><mn data-sample-size>${charger.n}</mn></mfrac></msqrt><mo data-live-equals>=</mo><mn>${charger.mean}</mn><mo>±</mo><mn data-live-margin>3.92</mn></mrow></math></div>`+
    plot+slider(ruby('標本')+'の大きさ n（台）',16,100,charger.n)+result,
    'Start with the challenge: 25 chargers, a mean of 100 minutes and a known population SD of 10 minutes. The 95% interval is 96.08–103.92. Ask students to predict what happens when n quadruples to 100. Only the sample size changes; the margin and total width halve.',
    body=>{
      const sampleSize=body.querySelector('[data-sample-size]');
      const liveMargin=body.querySelector('[data-live-margin]');
      const equals=body.querySelector('[data-live-equals]');
      const {mean,sd,z}=charger;
      const x=v=>450+(v-mean)*60;
      bindSlider(body,n=>{
        art.set(body,art.chargers(n));
        const margin=z*sd/Math.sqrt(n);
        const low=(mean-margin).toFixed(2), high=(mean+margin).toFixed(2);
        sampleSize.textContent=n;
        liveMargin.textContent=margin.toFixed(2);
        equals.textContent=Math.abs(margin-Number(liveMargin.textContent))<1e-9?'=':'≈';
        const left=x(mean-margin),right=x(mean+margin);
        chart(body,`<line x1="60" x2="840" y1="134" y2="134" stroke="#899d9d"/><path d="M${left} 98H${right}" stroke="#93b5ad" stroke-width="8"/><path d="M${left} 84v28" stroke="#a34a22" stroke-width="5"/><path d="M${right} 84v28" stroke="#20645d" stroke-width="5"/><circle cx="450" cy="98" r="9" fill="#203b43"/><text x="450" y="61" text-anchor="middle">${mean}分</text><text x="${left}" y="168" text-anchor="middle" fill="#a34a22" font-weight="700">${low}</text><text x="${right}" y="168" text-anchor="middle" fill="#20645d" font-weight="700">${high}</text>`,`95%信頼区間：${low}〜${high}分`,'0 35 900 150');
        const width=(2*margin).toFixed(2);
        renderResult(body,`幅 ${Math.abs(2*margin-Number(width))<1e-9?'':'約'}${width} 分`);
      });
    },undefined,art.chargers(charger.n));

  const testing=slide('境界と、観測した値を比べる','Two-sided t test','141–145',
    plot+slider('標本平均 (mL)',185,215,190,.5)+
    note('架空の飲料：基準200 mL・n = 5・標本不偏分散62.5 mL²・両側5%')+
    step(1,result),
    'Start at 190 mL. Ask where the statistic lands relative to the two critical values before revealing the decision. Reset the comparison at 200, then move to 210.',
    body=>{bindSlider(body,mean=>{
      const t=(mean-200)/Math.sqrt(62.5/5), boundary=M.tq(.025,4);
      curve(body,{pdf:x=>M.tPdf(x,4),min:-5,max:5,shade:x=>Math.abs(x)>=boundary,
        marks:[[-boundary,'−2.7764'],[boundary,'2.7764'],[t,'T='+t.toFixed(2)]],label:'両側5%の棄却域と観測したT'});
      renderResult(body,`p ≈ ${(2*(1-M.tCdf(Math.abs(t),4))).toFixed(4)} · ${Math.abs(t)>boundary?'棄却する':'棄却できない'}`);
    });});

  const regression=slide('残差を二乗すると、どの直線？','Least squares','193–194',
    plot+slider('傾き b',0,1.2,.30,.01)+result+
    step(1,note('傾きを動かすたび、切片は平均点を通る位置に合わせる。直線の左と右で、ずれがどう変わるか見よう。')),
    'Ask students to minimize the squared residuals by dragging. The intercept is adjusted to pass through the centroid at every slope. These are synthetic practice observations.',
    body=>{const points=[[10,7],[15,13],[20,13],[25,21],[30,22],[35,25]], fit=M.regression(points);
      bindSlider(body,b=>{
        const a=fit.ym-b*fit.xm,x=v=>70+21*v,y=v=>180-4.4*v;
        const ss=points.reduce((sum,[px,py])=>sum+(py-a-b*px)**2,0);
        chart(body,`<path d="M70 15V180H845" fill="none" stroke="#829797"/><path d="M${x(10)} ${y(a+10*b)}L${x(35)} ${y(a+35*b)}" stroke="#163d49" stroke-width="3"/>`+
          points.map(([px,py])=>`<path d="M${x(px)} ${y(py)}V${y(a+b*px)}" stroke="#d48843" stroke-width="3"/><circle cx="${x(px)}" cy="${y(py)}" r="6" fill="#16786f"/>`).join('')+
          '<text x="69" y="15">得点</text><text x="810" y="210">出場分</text>','出場時間と得点の散布図、回帰直線、残差');
        renderResult(body,`残差二乗和 ${ss.toFixed(2)} 点²`);
      });
    });

  const relativeSpread=slide('同じ標準偏差、違う変動係数','Coefficient of variation','189–190',
    note('架空の魚の重さ。標準偏差は、どちらも10 kg。')+
    math(tex`CV=\frac{\sigma}{\mu}`)+plot+slider('Bの平均 (kg)',30,100,100,5)+
    step(1,result),
    'Fish group A has mean 50 kg. Ask whether the same absolute variation is large relative to the weight. Move B toward 50 kg and compare the ratios.',
    body=>{bindSlider(body,mean=>{
      bars(body,[100*10/50,100*10/mean],{labels:['A · 50 kg',`B · ${mean} kg`],max:36,highlight:i=>i===1,label:'相対的なばらつき'});
      renderResult(body,`A 20.0%　／　B ${(1000/mean).toFixed(1)}%`);
    });});

  const conditional=slide('条件付き確率：偶数と分かったら？','Conditional probability','113–115',
    '<p>公平なサイコロ。出た目が偶数だと分かった。</p><p>その目が「2」である確率は？</p>'+
    plot+controls(action('偶数だけ表示'))+
    step(1,math(tex`\Pr(2\mid\text{偶数})=\frac{1/6}{3/6}=\frac13`)),
    'First view all outcomes. Click the filter to reduce the sample space to the even faces. The numerator is one eligible face out of three.',
    body=>{let filtered=false;const draw=()=>bars(body,Array.from({length:6},(_,i)=>!filtered||i%2?1:0),{labels:[1,2,3,4,5,6],highlight:i=>i===1,label:filtered?'偶数2・4・6':'サイコロの6つの目'});body.querySelector('[data-action]').onclick=e=>{filtered=!filtered;e.target.textContent=filtered?'全部の目を表示':'偶数だけ表示';draw();};draw();},'cream');

  const lottery=slide('100円のくじ、平均でいくら戻る？','Expected value','117',
    note('授業用のくじ。10枚中、500円が1枚、100円が2枚、0円が7枚。')+
    plot+step(1,math(tex`E[X]=500\cdot0.1+100\cdot0.2+0\cdot0.7=70\ \text{円}`))+
    step(2,'<p class="lesson-result">賞金の平均70円 − 代金100円 ＝ 平均30円の赤字</p>'),
    'Ask students for the payoff times the probability of each bar. Compare expected payout and expected profit. The chance of any prize is a different question.',
    body=>{bars(body,[.7,.2,.1],{labels:['0円 · 70%','100円 · 20%','500円 · 10%'],max:1,label:'賞金ごとの確率分布'});});

  function counts(poisson, bears=false, companions=false) {
    const n=companions?6:5, target=n-1, initial=companions?75:60;
    return slide(poisson?(bears?'クマが現れる日：0日を引く':'0件を引くと、1件以上'):(companions?'6人のAI利用経験：5人か、5人以上か？':'5本。ちょうど？ それ以上？'),
      poisson?'Poisson and the complement':'Binomial probability',poisson?'120・204':'118–120',
      note(poisson?(bears?'100日間。各日の出現確率を1〜5%と仮定。λ = 100π。':'10分間の到着。平均件数 λ を動かそう。'):(companions?'授業用の6人のモデル。各人を独立、利用経験率を同じと仮定。':'5本のフリースロー。各回独立。成功確率 π を動かそう。'))+
      plot+slider(poisson?'λ':'π (%)',poisson?1:10,poisson?5:90,poisson?2:initial,poisson?.25:5)+
      (poisson?'':options(['ちょうど'+target+(companions?'人':'本'), target+(companions?'人':'本')+'以上']))+step(1,result),
      poisson?'Start with the zero bar. Ask which outcomes enter “at least one.” The last bar aggregates x ≥ 12.':
        'Hold the number of trials fixed. Ask students to identify the outcome bars for the exact count and then the upper tail before revealing the probability.',
      body=>{
        let tail=false,value=poisson?2:initial;
        const draw=()=>{
          let values,labels;
          if (poisson) {
            values=[Math.exp(-value)];
            for(let i=1;i<12;i++) values.push(values.at(-1)*value/i);
            values.push(Math.max(0,1-values.reduce((a,b)=>a+b,0)));
            labels=values.map((_,i)=>i===12?'12+':i);
          } else {
            const p=value/100;
            values=Array.from({length:n+1},(_,i)=>M.choose(n,i)*p**i*(1-p)**(n-i));
          }
          bars(body,values,{max:1,labels,highlight:i=>poisson?i>=1:i===target||i===n&&tail,label:'確率質量関数。オレンジが求める確率。'});
          const probability=poisson?1-values[0]:values[target]+(tail?values[n]:0);
          renderResult(body,poisson?`P(X ≥ 1) = 1 − P(X = 0) = ${(100*probability).toFixed(2)}%`:
            `P(X ${tail?'≥':'='} ${target}) = ${(100*probability).toFixed(2)}%`);
        };
        bindSlider(body,v=>{value=v;draw();});
        if(!poisson) choices(body,i=>{tail=!!i;draw();},0);
      });
  }

  const zArea=slide('境界を動かすと、右側確率は？','Standard normal upper tail','123–125・202',
    note('ロボットの身長。母平均160 cm、母標準偏差5 cmの正規モデル。')+
    plot+slider('身長 (cm)',150,175,169.8,.1)+
    step(1,result)+link('../week05/normal-upper-tail-table.html?p','標準正規分布表'),
    'Ask what the table entry measures. Start at 169.8 cm, so z = 1.96. Click reveal to see the numerical translation and tail probability. Move through 160 cm to read both signs.',
    body=>{bindSlider(body,height=>{
      const z=(height-160)/5;
      curve(body,{pdf:M.normalPdf,min:-4,max:4,shade:x=>x>=z,marks:[[z,z.toFixed(2)]],label:'標準正規分布の上側確率'});
      renderResult(body,`z = (${height} − 160) / 5 = ${z.toFixed(2)}　／　右側 ${(100*(1-M.normalCdf(z))).toFixed(2)}%`);
    });});

  const diceMeans=slide('1組のサイコロ、1つの標本平均','Sampling distribution of the mean','122–123',
    options(['4回で1組','25回で1組'])+
    '<div class="dice-sample-grids" aria-label="直近3組の出目"></div>'+plot+
    controls(action('1組を振る')+'<button data-run>100組 ▶</button><button data-reset aria-label="リセット">↺</button>')+
    '<p data-dice class="secondary" aria-live="polite"></p>'+
    step(1,note('どちらも中心は3.5。1組の試行を増やすと、標本平均のばらつきが小さくなる。')),
    'Add one group, then show how its mean lands in the histogram. Compare four rolls with 25 on the same axes. Each group contributes one mean. The columns count equal-width ranges, while four dice can produce exact means only at quarter steps.',
    body=>{
      const counts=Array(21).fill(0);
      let n=4,timer=null,trials=0;
      const latest=[];
      const single=body.querySelector('[data-action]');
      const run=body.querySelector('[data-run]');
      const status=body.querySelector('[data-dice]');
      const grid=body.querySelector('.dice-sample-grids');
      const draw=()=>{
        bars(body,counts,{max:Math.max(30,...counts),labels:counts.map((_,i)=>1+i/4),
          label:'標本平均のヒストグラム、横軸1〜6、刻み0.25'});
        grid.innerHTML=latest.map(({dice,mean})=>`<div class="dice-sample"><b>平均 ${mean.toFixed(2)}</b><div class="die-grid" aria-label="出目 ${dice.join('、')}">${dice.map(face=>`<span>${'⚀⚁⚂⚃⚄⚅'[face-1]}</span>`).join('')}</div></div>`).join('');
        status.textContent=trials ? `${trials}組　·　直近の平均：${latest[0].mean.toFixed(2)}` : '1組 → 平均1個 → 棒を1つ足す';
      };
      const stop=()=>{clearInterval(timer);timer=null;run.disabled=single.disabled=false;};
      const reset=()=>{stop();counts.fill(0);trials=0;latest.length=0;draw();};
      const sample=()=>{
        const dice=Array.from({length:n},()=>1+Math.floor(Math.random()*6));
        const mean=M.mean(dice);
        counts[Math.round((mean-1)*4)]++;
        trials++;
        latest.unshift({dice,mean});
        latest.length=Math.min(3,latest.length);
        draw();
      };
      choices(body,i=>{n=i?25:4;reset();},0);
      single.onclick=sample;
      run.onclick=()=>{
        const target=trials+100;
        run.disabled=single.disabled=true;
        timer=setInterval(()=>{sample();if(trials===target) stop();},40);
      };
      body.querySelector('[data-reset]').onclick=reset;
      return stop;
    });

  const tShape=slide('自由度が増えると、tの形は？','Student’s t · Degrees of freedom','125–127・203',
    note('両側に2.5%ずつ。オレンジの領域は、合わせて5%。')+
    plot+slider('自由度 ν',2,40,4)+step(1,result)+link('../week06/t-table.html?p','t分布表'),
    'Hold the two tail probabilities fixed. Small df needs wider cutoffs. Use the df = 4 row first, then move the slider up and compare with normal ±1.96.',
    body=>{bindSlider(body,df=>{
      const q=M.tq(.025,df);
      curve(body,{pdf:x=>M.tPdf(x,df),min:-6,max:6,shade:x=>Math.abs(x)>=q,marks:[[-q,(-q).toFixed(3)],[q,q.toFixed(3)]],label:'t分布の中央95%と両端'});
      renderResult(body,`中央95%の境界 ±${q.toFixed(4)}　／　標準正規なら ±1.9600`);
    });});

  const standardize=slide('同じ162 cm、分母を選ぶ','Individual Z, sample-mean Z, and Student’s t','123–126',
    note('基準は160cm。個体または5体の平均を比較する。既知ならσ = 5 cm。未知なら不偏分散10 cm²。')+
    options(['1体の Z','5体の平均の Z','5体の平均の T'])+
    '<div class="lesson-math" data-score></div>'+plot+step(1,result),
    'The numerator stays at two centimeters. Ask students what changes: the random variable and its scale. Read the right-tail area using the distribution selected by the model.',
    body=>{
      choices(body,i=>{
        const scale=[5,5/Math.sqrt(5),Math.sqrt(10/5)][i],z=2/scale;
        const score=body.querySelector('[data-score]');
        const words=['(162 − 160) ÷ 5','(162 − 160) ÷ (5 / √5)','(162 − 160) ÷ √(10 / 5)'];
        score.textContent=words[i];
        curve(body,{pdf:i===2?x=>M.tPdf(x,4):M.normalPdf,shade:x=>x>=z,marks:[[z,z.toFixed(2)]],label:'選んだ標準化と右側の面積'});
        const tail=1-(i===2?M.tCdf(z,4):M.normalCdf(z));
        renderResult(body,`${i===2?'T':'Z'} = ${z.toFixed(4)}　／　右側 ≈ ${(100*tail).toFixed(2)}%${i===2?'（自由度4）':''}`);
      },1);
    });

  const bias=slide('大きい魚だけ測ると？','Selection bias and consistency','131–132',
    note('授業用モデル。200匹全体の平均は50kg。上位50匹だけを選ぶ方法と比べる。')+
    options(['全体から無作為','上位50匹から無作為'])+plot+slider('標本数 n',5,50,5,5)+
    step(1,result),
    'Ask whether larger samples fix the selection rule. Both sampling distributions narrow, but their centers differ. The draw is without replacement from the displayed eligible group.',
    body=>{
      const all=Array.from({length:200},(_,i)=>30+40*i/199);
      let selected=all,n=5;
      const r=()=>{const bins=Array(18).fill(0);const mean=M.mean(selected);for(let i=0;i<300;i++){const pool=[...selected];let sum=0;for(let j=0;j<n;j++){const k=j+Math.floor(Math.random()*(pool.length-j));[pool[j],pool[k]]=[pool[k],pool[j]];sum+=pool[j];}bins[Math.max(0,Math.min(17,Math.floor((sum/n-34)/2)))]++;}bars(body,bins,{max:300,labels:bins.map((_,i)=>i%2?'':34+2*i),highlight:i=>i===8,label:'標本平均の分布。基準50 kgはオレンジ。'});renderResult(body,`選べる魚の平均 ${mean.toFixed(1)} kg　／　母集団全体 50.0 kg`);};
      bindSlider(body,v=>{n=v;r();});
      choices(body,i=>{selected=i?all.slice(-50):all;r();},0);
    });

  const examReview = slide('どの道具を使う？','Choose the statistical tool','118–150',
    '<p class="lesson-story">同じ確率で独立に、6本のシュート。<br>成功がちょうど4本の確率を求めたい。</p>'+
    options(['二項分布','t分布','回帰分析'])+result+
    step(1,math(tex`\Pr(X=4)=\binom64\pi^4(1-\pi)^2`)),
    'Ask students to identify the quantity and the model before revealing the formula.',
    body=>{choices(body,i=>renderResult(body,['二項分布：独立で成功確率が同じ6回の成功数。','t分布：例えば、母分散が未知のときの標本平均の推測。','回帰分析：説明変数と目的変数の関係を調べる。'][i]));});


  const meanFormula = tex`\bar X=\frac{1}{n}\sum_{i=1}^{n}X_i`;
  const varianceFormula = tex`\widehat{\sigma_x^2}=\frac{1}{n-1}\sum_{i=1}^{n}(X_i-\bar X)^2`;
  const individualZ = tex`Z=\frac{X-\mu_x}{\sigma_x}`;
  const averageZ = tex`Z=\frac{\bar X-\mu_x}{\sqrt{\sigma_x^2/n}}`;
  const tStatistic = tex`T=\frac{\bar X-\mu_x}{\sqrt{\widehat{\sigma_x^2}/n}}`;
  const binomial = tex`\Pr(X=x)={}_nC_x\,\pi^{x}(1-\pi)^{n-x}`;
  const poissonFormula = tex`\Pr(X=x)=\frac{e^{-\lambda}\lambda^x}{x!}`;
  const regressionModel = tex`y_i=a+bx_i+u_i`;

  window.CourseLessons = {
    ...window.buildAdvancedLessons({
      M,tex,step,math,plot,result,note,action,controls,slider,options,section,deck,slide,link,
      chart,bars,curve,bindSlider,choices,renderResult,intervalWidth,testing,regression,art,
      relativeSpread,varianceFormula,individualZ,binomial,regressionModel
    }),
    ...window.buildFoundationLessons({
      M,tex,step,math,plot,result,note,action,controls,slider,options,section,deck,slide,link,
      chart,bars,curve,bindSlider,choices,renderResult,counts,zArea,diceMeans,tShape,standardize,bias,
      binomial,poissonFormula,individualZ,averageZ,tStatistic,varianceFormula,meanFormula,lottery,conditional
    }),
    14:deck('期末試験',[],
      section('試験当日',
        slide('期末試験','Final examination','', '<p class="lesson-story">2027年1月13日（水）<br>10:40–12:20</p>'+note('範囲・形式・持ち込みはUNIPAの最新案内を確認。'),
          'Use the official UNIPA announcement for the examination rules. The practice material is for preparation.',undefined,'dark')),
      section('直前の確認',examReview,
        slide('使う道具を、問いから選ぶ','Review by topic','',
          '<p>確率 → 数える対象と条件を確認</p><p>推定・検定 → 母数と仮定を確認</p><p>回帰 → 係数と単位を読む</p>'+
          link('course-slides.html?week=13&p','第13週の総合復習')+'<br>'+link('../textbook-guide.html?p#week-14','教科書ページ対応表'),
          'Direct students to the course review and textbook guide.')))
  };
})();
