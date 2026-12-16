(() => {
  'use strict';
  const view = document.body.dataset.view;
  const answers = view === 'a';
  // Match the snapshot used in the Excel lab. The first data row is row 8.
  const rows = window.StatsBNbaSeason.league.filter((_,i)=>i>=30 && (i-30)%40===0);
  const {regression,tCdf} = window.FutureStats;
  const fit = col => regression(rows.map(row=>[row[col],row[2]]));
  const minutes = fit(0), points = fit(1);
  const interceptSE = minutes.se*Math.sqrt(rows.reduce((sum,row)=>sum+row[0]**2,0)/rows.length);
  const interceptP = 2*tCdf(-Math.abs(minutes.a/interceptSE),minutes.df);
  const f = x => x.toFixed(4);
  const percent = x => (x*100).toFixed(1);
  const math = tex => '<div class="eq">'+temml.renderToString(tex,{displayMode:true,throwOnError:true})+'</div>';
  const readings = {
    '説明変数':'せつ めい へん すう','目的変数':'もく てき へん すう','補正':'ほ せい',
    '決定係数':'けっ てい けい すう','切片':'せっ ぺん','傾き':'かたむ _',
    '帰無仮説':'き む か せつ','有意水準':'ゆう い すい じゅん','棄却':'き きゃく','二乗和':'に じょう わ'
  };
  const ruby = text => text.replace(new RegExp(Object.keys(readings).join('|'),'g'),word=>
    [...word].map((kanji,i)=>{
      const reading=readings[word].split(' ')[i];
      return reading==='_' ? kanji : '<ruby>'+kanji+'<rt>'+reading+'</rt></ruby>';
    }).join(''));
  const line = String.raw`\widehat{y}=a+bx`;
  const r2 = String.raw`R^2=1-\frac{\sum(y_i-\widehat{y}_i)^2}{\sum(y_i-\bar{y})^2}`;
  const equation = math(String.raw`\widehat{y}=${f(minutes.a)}+${f(minutes.b)}x`);
  const estimate = (+f(minutes.a)+25*+f(minutes.b)).toFixed(2);

  function plot() {
    const x = v=>48+v*12, y = v=>211-v*36;
    return `<svg viewBox="0 0 505 265" role="img" aria-label="12選手の散布図。出場時間25分での予測は${estimate}本。">
      <g font-size="15" fill="#566969">
        <text x="10" y="17">アシスト（本）</text>
        ${[0,1,2,3,4,5].map(v=>`<path d="M48 ${y(v)}H468" stroke="#cadbd5"/><text x="25" y="${y(v)+5}">${v}</text>`).join('')}
        ${[0,10,20,30,35].map(v=>`<text x="${x(v)}" y="232" text-anchor="middle">${v}</text>`).join('')}
        <text x="468" y="256" text-anchor="end">出場時間（分）</text>
      </g>
      ${rows.map(([m,,a])=>`<circle cx="${x(m)}" cy="${y(a)}" r="5" fill="#477185" />`).join('')}
      <path d="M48 ${y(minutes.a)} L468 ${y(minutes.a+35*minutes.b)}" stroke="#11675e" stroke-width="3"/>
      <g fill="#a44621" font-size="17" font-weight="600">
        <path d="M48 ${y(estimate)}H348V211" stroke="currentColor" color="#a44621" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/>
        <circle cx="348" cy="${y(estimate)}" r="7" stroke="white" stroke-width="2"/>
        <text x="348" y="232" text-anchor="middle">25</text><text x="357" y="${y(estimate)+15}">${estimate} 本</text>
      </g></svg>`;
  }
  const bar = (label,model,cls='') => `<div class="compare"><span>${label}</span><div class="track ${cls}"><i style="width:${percent(model.r2)}%"></i></div><b>${percent(model.r2)}%</b></div>`;
  const data = [
    {
      title:'25分出場すると、何アシスト？',
      given:`<p>NBAの12選手の平均出場時間から、1試合の平均アシスト数を予測した。</p>
        <table aria-label="回帰統計"><tbody>
          <tr><th scope="row">重決定 R²</th><td>${f(minutes.r2)}</td></tr>
          <tr><th scope="row">補正 R²</th><td class="fit">${f(minutes.adjusted)}</td></tr>
          <tr><th scope="row">観測数</th><td>${minutes.n}</td></tr>
        </tbody></table>
        <table aria-label="係数表"><thead><tr><th>項目</th><th>係数</th><th>P-値</th></tr></thead><tbody>
          <tr><th scope="row">切片</th><td class="coeff">${f(minutes.a)}</td><td>${f(interceptP)}</td></tr>
          <tr><th scope="row">出場時間（分）</th><td class="coeff slope">${f(minutes.b)}</td><td class="test">${f(minutes.p)}</td></tr>
        </tbody></table>`,
      tasks:[
        ['目的変数 Y、説明変数 X、補正 R² を書こう。','Outcome · Predictor · Adjusted R²'],
        ['切片 a と傾き b を使って予測式を書き、25分での予測値を小数第2位まで求めよう。','Intercept · Slope · Prediction'],
        ['帰無仮説「母集団での傾きは 0」を有意水準 5％ の両側検定で棄却できるか。使った P値も書こう。','Null hypothesis · Significance level · p-value'],
        ['出場時間が1分長いと、予測値はどう変わるか。単位をつけて答えよう。','Interpretation']
      ],
      hint:math(line)+math(String.raw`H_0:\beta=0,\qquad H_1:\beta\ne 0`)+ '<small>傾きの P値と有意水準 α を比べる。p ≤ α なら棄却。</small>',
      book:'148〜150・190〜193',
      steps:[
        ['変数と補正 R²','fit',`<p>X は出場時間（分）、Y はアシスト数（本）。</p><p>「重決定 R²」の一つ下にある「補正 R²」を読む。自由度修正済み決定係数は <strong>${f(minutes.adjusted)}</strong>。</p>`],
        ['係数を式に入れる','coeff',math(line)+equation+math(String.raw`${f(minutes.a)}+${f(minutes.b)}\times25\approx ${estimate}`)+plot()+`<p>平均25分出場する選手の予測は、1試合あたり <strong>${estimate} 本</strong>。オレンジの点は直線上の予測値。</p>`],
        ['傾きの P値で判断する','test',math(String.raw`H_0:\beta=0,\qquad H_1:\beta\ne 0`)+`<p>「出場時間」の行を右にたどる。切片の P値は使わない。</p>`+math(String.raw`p=${f(minutes.p)}<\alpha=0.05`)+`<p>回帰モデルの仮定のもとで、傾きが 0 という帰無仮説を <strong>棄却する</strong>。</p>`],
        ['1分あたりの変化を読む','slope',math(String.raw`\Delta\widehat{y}=b\,\Delta x=${f(minutes.b)}\times1`)+`<p>平均出場時間が1分長い選手は、1試合の予測アシスト数が <strong>${f(minutes.b)} 本</strong> 多い。</p><small>同じ選手を1分長く起用したときの効果まではわからない。</small>`]
      ]
    },
    {
      title:'出場時間と得点、どちらがよく当てはまる？',
      given:`<p>同じ12人のアシスト数を、今度は得点から予測する。表は12人分のずれの二乗和。</p>
        <table aria-label="ずれの二乗和"><tbody>
          <tr><th scope="row">平均だけで予測</th><td class="mean">${f(points.sst)}</td></tr>
          <tr><th scope="row">得点の直線で予測</th><td class="sse">${f(points.sse)}</td></tr>
        </tbody></table>
        <p>出場時間の直線　重決定 R² ＝ <b>${f(minutes.r2)}</b></p>`,
      tasks:[
        ['得点を使った直線の決定係数 R² を求め、％で小数第1位まで書こう。','Coefficient of determination'],
        ['出場時間と得点のどちらが、この12人のアシスト数によく当てはまるか。R² の差を何ポイントか示して答えよう。','Compare the two fits']
      ],
      hint:math(r2)+'<small>分子は直線で予測したとき、分母は平均だけで予測したときのずれの二乗和。</small>',
      book:'192〜194',
      steps:[
        ['平均を基準にする','mean',math(r2)+`<p>分母は平均だけで予測したときの <strong>${f(points.sst)}</strong>。アシスト数を予測する点は、どちらの直線でも同じ。</p>`],
        ['直線で残ったずれを入れる','sse',math(String.raw`R^2=1-\frac{${f(points.sse)}}{${f(points.sst)}}\approx ${f(points.r2)}`)+`<p>得点を使うと、平均だけで予測したときより、ずれの二乗和が <strong>${percent(points.r2)}％</strong> 減った。</p>`],
        ['同じ尺度で比べる','',math(String.raw`${percent(minutes.r2)}-${percent(points.r2)}=${percent(minutes.r2-points.r2)}`)+bar('出場時間',minutes)+bar('得点',points,'second')+`<p>この12人では、<strong>出場時間</strong> のほうがアシスト数によく当てはまる。R² は ${percent(minutes.r2-points.r2)} ポイント高い。</p>`]
      ]
    }
  ];
  const main = document.querySelector('#questions');
  data.forEach((q,i)=>{
    const article = document.createElement('article');
    article.id=view+(i+1);
    article.innerHTML = `<h2><span>問${i+1}</span>${q.title}</h2>
      <div class="layout"><aside><div class="given">${q.given}</div>
      ${answers?'':`<details class="formula"><summary>参考公式</summary>${q.hint}</details>`}
      <p class="book">教科書 p.${q.book}</p></aside>
      <div class="work">${answers ? '<button type="button">解説を始める →</button>' :
        '<ol>'+q.tasks.map(([ja,en])=>`<li>${ruby(ja)}<small>${en}</small></li>`).join('')+'</ol>'}</div></div>`;
    main.append(article);
    if (!answers) {
      const hint=article.querySelector('details');
      hint.addEventListener('toggle',()=>{
        if (hint.open && innerWidth>=840) article.scrollIntoView({block:'start'});
      });
      return;
    }
    const button=article.querySelector('button');
    let index=0;
    button.addEventListener('click',()=>{
      const [label,focus,body]=q.steps[index++];
      article.dataset.focus=focus;
      const section=document.createElement('section');
      section.className='step';
      section.tabIndex=-1;
      section.innerHTML=`<h3>${index}　${ruby(label)}</h3>${body}`;
      button.before(section);
      button.textContent=index<q.steps.length ? q.steps[index][0]+' →' : '';
      button.disabled=index===q.steps.length;
      section.focus({preventScroll:true});
      if (section.getBoundingClientRect().bottom>innerHeight-65) section.scrollIntoView({block:'start'});
    });
  });
  if (/^#[aq][12]$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
