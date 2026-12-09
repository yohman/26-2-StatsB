(() => {
  'use strict';
  const root = document.querySelector('#w11-explore');
  const W = window.StatsWeek11;
  const {varianceEstimate,math,tracked,ruby:r,curve,f,values,teaBars,tailsFrom,teaTotal,friesTarget,friesSample,friesPractice,weightPlot,survey,surveySizes,surveyBars} = W;
  const T = String.raw;
  const mode = new URLSearchParams(location.search).get('mode');
  const find = selector => root.querySelector(selector);
  const percent = p => f(p*100,2)+'%';
  const decision = (p,reason) => `<div class="w11-finding"><b>p ≈ ${percent(p)} ／ ${r(p<=.05?'棄却':'棄却できない')}</b><p>${r(reason)}</p></div>`;
  const row = (label,body) => `<section class="w11-lab-beat"><h3>${r(label)}</h3>${body}</section>`;
  const buttons = (labels,initial=0) => labels.map((label,i)=>`<button type="button" data-option="${i}" aria-pressed="${i===initial}">${label}</button>`).join('');
  function layout(title,english,prompt,controls,chart,steps,footer){
    document.title = 'Week 11 · '+title;
    root.innerHTML = `<header><h1>${r(title)}</h1><p class="w11-lab-en">${english}</p></header>
      <p class="w11-lab-prompt">${r(prompt)}</p>
      <div class="w11-lab-layout"><section class="w11-lab-visual">
        <div class="w11-switches w11-lab-controls">${controls}</div>${chart}
      </section><section class="w11-lab-work" data-lab-work>${steps}</section></div>
      <footer>${footer}</footer>`;
  }
  function pick(callback){
    const options = [...root.querySelectorAll('[data-option]')];
    options.forEach(button=>button.addEventListener('click',()=>{
      options.forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
      callback(Number(button.dataset.option));
    }));
  }
  function staged(template,labels){
    const work = find('[data-lab-work]');
    let stage=0;
    work.innerHTML += `<div data-progress></div><button type="button" data-more class="w11-advance"></button>`;
    const more = find('[data-more]');
    const draw = ()=>{
      work.dataset.focus=['','num','den',''][stage] ?? '';
      find('[data-progress]').innerHTML = template().slice(0,stage).join('');
      more.hidden=stage===labels.length;
      if (!more.hidden) more.textContent=labels[stage]+' →';
    };
    more.addEventListener('click',()=>{
      stage++;
      draw();
      const focus = more.hidden ? find('[data-progress]').lastElementChild : more;
      if (more.hidden) focus.setAttribute('tabindex','-1');
      focus.focus({preventScroll:true});
      focus.scrollIntoView({block:'nearest'});
    });
    draw();
    return draw;
  }
  function tea(){
    const {teaCups,teaPicks,cupMark}=W;
    const counts=Array(5).fill(0);
    let threshold=6,trials=0,latest=[],milkHits=0,timer=0;
    layout('偶然で、何杯正解できる？','What guessing looks like',
      '8杯のうち4杯を「ミルク先」と答える。残り4杯は「紅茶先」。帰無仮説は「味で区別できない」。片側5%。',
      buttons(['6杯以上','8杯すべて']),
      `<div data-tea-exact></div>
      <div class="w11-switches"><button type="button" data-draw="1">偶然で1回</button><button type="button" data-draw="70">偶然で70回</button><button type="button" data-reset aria-label="記録をリセット">↺</button></div>
      <div class="w11-tea-live-frequency" data-tea-frequency></div>
      <p class="w11-run-note" data-tea-status role="status"></p>`,
      `<section class="w11-lab-beat w11-tea-live-draw" aria-label="最後の試行">
        <h3>最後の試行</h3><div data-tea-draw></div>
      </section>
      <h3 class="w11-tea-theory-heading" data-tea-theory></h3>
      `+math(T`p=\frac{\text{同じかそれ以上の正解数を出す選び方}}{\text{すべての選び方}}`,'w11-original'),
      '教科書 pp.119・148–150');

    function drawWork(){
      const work=find('[data-tea-draw]');
      if(!trials){
        work.innerHTML='<p>1回試すと、選んだ4杯と答え合わせがここに出ます。</p>';
        return;
      }
      const teaGuess=teaCups.filter(cup=>!latest.includes(cup));
      const teaHits=teaGuess.filter(cup=>cup.startsWith('T')).length;
      const scoreRow=(cups,group,label,hits)=>`<div class="w11-tea-live-row">
        <span>${label}と回答</span>
        <div class="w11-tea-live-cups">${cups.map(([actual,id])=>{
          const correct=actual===group;
          return `<span class="w11-tea-live-cup" aria-label="${actual}${id}、${correct?'正解':'不正解'}">
            ${cupMark(actual,id)}<b class="${correct?'right':'wrong'}" aria-hidden="true">${correct?'✓':'×'}</b>
          </span>`;
        }).join('')}</div>
        <b>${hits}杯正解</b>
      </div>`;
      work.innerHTML=`<p class="w11-score-legend"><b class="w11-milk-text">M：実際にミルク先</b>
        <b class="w11-tea-text">T：実際に紅茶先</b></p>
        ${scoreRow(latest,'M','ミルク先',milkHits)}
        ${scoreRow(teaGuess,'T','紅茶先',teaHits)}
        ${math(T`${milkHits} + ${teaHits} = ${milkHits+teaHits}\ \text{杯正解（全8杯）}`,'w11-tea-live-score')}`;
    }
    function chart(){
      find('[data-tea-exact]').innerHTML=teaBars(threshold);
      find('.w11-tea-axis').textContent='正解した杯数 · 下段はシミュレーションで出た回数';
      root.querySelectorAll('[data-score]').forEach((col,i)=>{
        col.insertAdjacentHTML('beforeend',`<small class="w11-draw-count" aria-label="試行の回数">${counts[i]}</small>`);
        if(trials && i===milkHits) col.classList.add('w11-last-draw');
      });
      const terms=counts.slice(threshold/2);
      const matches=terms.reduce((sum,n)=>sum+n,0);
      find('[data-tea-frequency]').innerHTML=trials
        ? `<span>${threshold}杯以上の割合（シミュレーション）</span>`+
          math(T`\frac{${terms.join('+')}}{${trials}}\approx${f(matches/trials*100,2)}\%`)
        : '';
      find('[data-tea-status]').textContent=trials
        ? `最後は${2*milkHits}杯正解。累計${trials}試行。`
        : '';
      find('[data-tea-theory]').textContent=`${threshold}杯以上の確率（理論値）`;
      drawWork();
    }
    pick(i=>{threshold=[6,8][i];chart();show();});
    const show=staged(()=>{
      const hits=tailsFrom(threshold),p=hits/teaTotal;
      return [row('色のついた棒を足す',math(T`p=\frac{${threshold===6?'16+1':'1'}}{${teaTotal}}\approx${f(p*100,2)}\%`,'w11-substitution')),
        row('5%と比べる',decision(p,threshold===6?'6杯以上は偶然でもよく出る。':'8杯正解は、順番を味で見分けられたという証拠になる。'))];
    },['組合せ数を代入','5%と比較']);
    const runButtons=[...root.querySelectorAll('[data-draw]')];
    function draw(){
      latest=teaPicks[Math.floor(Math.random()*teaPicks.length)];
      milkHits=latest.filter(cup=>cup.startsWith('M')).length;
      counts[milkHits]++;
      trials++;
    }
    function stop(){
      clearInterval(timer);
      timer=0;
      runButtons.forEach(button=>button.disabled=false);
    }
    function run(n){
      if(n===1){draw();chart();return;}
      runButtons.forEach(button=>button.disabled=true);
      timer=window.setInterval(()=>{
        for(let i=0;i<5;i++) draw();
        chart();
        if((n-=5)===0) stop();
      },65);
    }
    runButtons.forEach(button=>button.addEventListener('click',()=>run(Number(button.dataset.draw))));
    find('[data-reset]').addEventListener('click',()=>{stop();counts.fill(0);trials=0;chart();});
    chart();
  }
  function coin(){
    const {coinTosses:tosses,coinCutoff:cutoff,coinProbabilities:probabilities,coinTail:tail}=W;
    const counts=Array(tosses+1).fill(0);
    const number=new Intl.NumberFormat('ja-JP',{maximumFractionDigits:1});
    const countText=n=>number.format(n);
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let trials=0,hits=0,timer=0;
    document.body.classList.add('w11-coin-lab');
    document.title='Week 11 · 公平なコインを100回投げる';
    root.innerHTML=`<header>
        <h1>公平なコインで、表が${cutoff}回以下？</h1>
        <p class="w11-lab-en">How rare are 35 heads or fewer?</p>
      </header>
      <p class="w11-coin-instructions"><b>1試行＝${tosses}回投げる</b><span>1回ごとに表が出る確率は50%</span></p>
      <div class="w11-switches w11-coin-controls" aria-label="コイン投げの操作">
        <button type="button" data-coin-run="1">100回投げる</button>
        <button type="button" data-coin-run="100">100試行</button>
        <button type="button" data-coin-run="10000">10,000試行</button>
        <button type="button" data-coin-reset>記録を消す</button>
      </div>
      <div class="w11-coin-lab-grid">
        <section class="w11-coin-sample" aria-label="最後の100回のコイン投げ">
          <p class="w11-coin-lab-label">最後の試行</p>
          <p class="w11-coin-sample-count"><b data-coin-heads>—</b><span> / ${tosses}回が表</span></p>
          <div class="w11-coin-faces" data-coin-faces role="img" aria-label="まだコインを投げていません">
            ${Array.from({length:tosses},()=>'<span aria-hidden="true"></span>').join('')}
          </div>
          <div class="w11-coin-legend"><span><i class="heads"></i>表</span><span><i class="tails"></i>裏</span></div>
        </section>
        <section class="w11-coin-lab-chart" aria-label="100回投げたときの表の回数の分布">
          <div data-coin-histogram></div>
          <div class="w11-coin-legend">
            <span><i class="simulated"></i>シミュレーション</span>
            <span><i class="theory"></i>二項分布</span>
            <span><i class="threshold"></i>表${cutoff}回以下</span>
          </div>
          <dl class="w11-coin-summary">
            <div><dt>シミュレーションで${cutoff}回以下</dt>
              <dd><b data-coin-empirical>—</b><small data-coin-frequency>0 / 0試行</small></dd></div>
            <div><dt>公平なコインで${cutoff}回以下</dt>
              <dd><b>${percent(tail)}</b><small>1万試行で平均約${Math.round(tail*10000)}回</small></dd></div>
          </dl>
        </section>
      </div>
      <p class="w11-run-note" data-coin-status role="status"></p>
      <details class="w11-coin-details"><summary>二項分布の計算を見る</summary>
        ${math(T`\Pr(X\leq ${cutoff}\mid H_0)=\sum_{k=0}^{${cutoff}}\binom{${tosses}}{k}(0.5)^{${tosses}}\approx ${f(tail*100,4)}\%`)}
        <p>公平なコインを${tosses}回投げたとき、表が${cutoff}回以下になる確率。</p>
        <footer>教科書 pp.118・138–142</footer>
      </details>`;
    const runButtons=[...root.querySelectorAll('[data-coin-run]')];
    const faces=find('[data-coin-faces]'),dots=[...faces.children];
    const status=find('[data-coin-status]');
    const sample=()=>Array.from({length:tosses},()=>Math.random()<.5);
    const headsIn=flips=>flips.reduce((sum,heads)=>sum+Number(heads),0);
    function showSample(flips,n=flips.length){
      let heads=0;
      dots.forEach((dot,i)=>{
        dot.className=i<n?(flips[i]?'heads':'tails'):'';
        if(i<n&&flips[i])heads++;
      });
      find('[data-coin-heads]').textContent=n===0?'—':heads;
      faces.setAttribute('aria-label',n?`${n}回中、表${heads}回、裏${n-heads}回`:'まだコインを投げていません');
    }
    function record(flips){
      const heads=headsIn(flips);
      counts[heads]++;
      trials++;
      if(heads<=cutoff)hits++;
    }
    function drawChart(){
      const rate=counts.map(n=>trials?n/trials:0);
      const first=counts.findIndex(n=>n>0),last=counts.findLastIndex(n=>n>0);
      const min=first<0?20:Math.max(0,Math.min(20,first-2));
      const max=Math.min(tosses,Math.max(80,last+2));
      const step=(652-53)/(max-min+1),base=220;
      const ceiling=Math.ceil(Math.max(...rate,...probabilities)*20)/20;
      const x=k=>53+(k-min+.5)*step;
      const y=p=>base-p/ceiling*184;
      const values=Array.from({length:max-min+1},(_,i)=>min+i);
      const ticks=[min,30,cutoff,50,60,70,max];
      find('[data-coin-histogram]').innerHTML=`<svg viewBox="0 0 676 267" role="img"
        aria-label="公平なコインを${tosses}回投げる試行を${trials}回。表${cutoff}回以下は${hits}試行。曲線は二項分布。">
        <rect x="53" y="36" width="${x(cutoff)+step/2-53}" height="184" class="w11-coin-tail-area"/>
        ${[0,.5,1].map(r=>`<path d="M53 ${y(r*ceiling)}H652" class="w11-coin-chart-grid"/>
          <text x="45" y="${y(r*ceiling)+4}" text-anchor="end">${countText(r*ceiling*100)}%</text>`).join('')}
        ${values.filter(k=>counts[k]).map(k=>`<rect x="${x(k)-step*.4}" y="${y(rate[k])}"
          width="${step*.8}" height="${base-y(rate[k])}" class="w11-coin-bin${k<=cutoff?' in-tail':''}">
          <title>表${k}回：${countText(counts[k])}試行（${percent(rate[k])}）</title></rect>`).join('')}
        <polyline class="w11-coin-theory" points="${values.map(k=>`${x(k)},${y(probabilities[k])}`).join(' ')}"/>
        <path d="M${x(cutoff)+step/2} 36V220" class="w11-coin-tail-line"/>
        ${ticks.map(k=>`<text x="${x(k)}" y="238" text-anchor="middle"${k===cutoff?' class="w11-coin-cutoff"':''}>${k}</text>`).join('')}
        <text x="53" y="22">試行の割合</text>
        <text x="652" y="258" text-anchor="end">表の回数（1試行あたり）</text>
      </svg>`;
      find('[data-coin-empirical]').textContent=trials?percent(hits/trials):'—';
      find('[data-coin-frequency]').textContent=`${countText(hits)} / ${countText(trials)}試行`;
    }
    function stop(){
      clearTimeout(timer);
      timer=0;
      runButtons.forEach(button=>button.disabled=false);
    }
    function run(amount){
      if(timer)return;
      runButtons.forEach(button=>button.disabled=true);
      status.textContent=amount===1?`${tosses}回投げています…`:`${countText(amount)}試行を追加しています…`;
      if(amount===1){
        const flips=sample();
        let shown=0;
        function tick(){
          shown=motion.matches?tosses:Math.min(shown+10,tosses);
          showSample(flips,shown);
          if(shown<tosses){timer=setTimeout(tick,135);return;}
          record(flips);
          drawChart();
          status.textContent=`表は${headsIn(flips)}回。ヒストグラムに1試行を追加しました。`;
          stop();
        }
        tick();
        return;
      }
      let remaining=amount;
      const chunk=motion.matches?amount:Math.ceil(amount/25);
      function tick(){
        const n=Math.min(chunk,remaining);
        let flips;
        for(let i=0;i<n;i++){
          flips=sample();
          record(flips);
        }
        remaining-=n;
        showSample(flips);
        drawChart();
        if(remaining){timer=setTimeout(tick,48);return;}
        status.textContent=`${countText(amount)}試行を追加しました。表が${cutoff}回以下は累計${countText(hits)}試行。`;
        stop();
      }
      tick();
    }
    runButtons.forEach(button=>button.addEventListener('click',()=>run(Number(button.dataset.coinRun))));
    find('[data-coin-reset]').addEventListener('click',()=>{
      stop();counts.fill(0);trials=0;hits=0;showSample([]);drawChart();
      status.textContent='記録を消しました。';
    });
    drawChart();
  }
  function spread(){
    let data=[...friesSample], s=W.oneT(data,friesTarget);
    layout('平均144 gのまま、ばらつきを変える','Same mean, different t',
      '表示は平均150 g。ポテトの重さのばらつきだけを変えて、両側5%の検定を比べる。',
      '<label for="w11-spread">重量のばらつき</label><button type="button" data-endpoint="0">小</button><input id="w11-spread" type="range" min="0" max="4" step="1" value="0"><button type="button" data-endpoint="4">大</button>',
      '<div data-values></div><div data-weight-dots></div><div data-graph></div><div class="w11-switches">'+buttons(['棄却域 α','p値の面積'])+'</div>',
      row('母分散は未知 → t',math(tracked('t',T`\bar{x}-\mu`,T`\sqrt{${varianceEstimate}/n}`),'w11-original')),
      '教科書 pp.143–145・148–150');
    let showP=false;
    function graph(){find('[data-graph]').innerHTML=curve({df:s.df,stat:s.stat,mode:showP?'p':'critical',max:4.5});}
    const show=staged(()=>[
      row('分子｜平均と表示との差',math(T`\bar{x}-\mu=${s.mean}-${friesTarget}=${s.mean-friesTarget}`)),
      row('分母｜標本不偏分散から標準誤差へ',
        math(W.sampleFormula)+math(T`${varianceEstimate}=\frac{${f(s.ss,2)}}{${s.n}-1}\approx${f(s.s2,4)}`)+
        math(T`\sqrt{\frac{${varianceEstimate}}{n}}\approx\sqrt{\frac{${f(s.s2,4)}}{${s.n}}}\approx${f(s.se,3)}`)),
      row('t に代入して判断',math(tracked('t',`${s.mean}-${friesTarget}`,T`\sqrt{${f(s.s2,4)}/${s.n}}`,T`\approx${f(s.stat,3)}`),'w11-substitution')+
        decision(s.p,'差はいつも −6 g。ばらつきが大きくなると標準誤差が大きくなり、t は0に近づく。'))
    ],['分子を計算','分母を計算','t に代入']);
    function draw(){
      const amount=Number(find('#w11-spread').value)/4;
      data=friesSample.map((value,i)=>value+(friesPractice[i]-value)*amount);
      s=W.oneT(data,friesTarget);
      find('[data-values]').innerHTML=values(data,'g');
      find('[data-weight-dots]').innerHTML=weightPlot([{label:'標本',data}]);
      graph();show();
    }
    find('#w11-spread').addEventListener('input',draw);
    root.querySelectorAll('[data-endpoint]').forEach(button=>button.addEventListener('click',()=>{
      find('#w11-spread').value=button.dataset.endpoint;draw();
    }));
    pick(i=>{showP=Boolean(i);graph();});
    draw();
  }
  function proportions(){
    const [x1,n1,x2,n2]=survey;
    let n=surveySizes[0];
    const rate1=x1/n1,rate2=x2/n2,gap=f(rate2-rate1);
    const sample=()=>[Math.round(rate1*n),n,Math.round(rate2*n),n];
    layout('同じ満足率、違う回答者数','Same gap, different evidence',
      '仮想調査でマック82%、モス74%。ポテトの満足率は固定し、各社の回答者数を変える。両側5%。',
      buttons(surveySizes.map(size=>`各${size}人`)),
      '<div data-rates></div><div data-graph></div>',
      row('2群の母比率 → z',math(tracked('z','p_2-p_1',T`\sqrt{p(1-p)(1/n_1+1/n_2)}`),'w11-original')),
      '教科書 pp.145–150');
    const show=staged(()=>{
      const data=sample(), s=W.twoZ(...data), [a,,b]=data, p=f(s.pooled);
      return [
        row('分子｜比率の差',math(T`p_2-p_1=\frac{${b}}{${n}}-\frac{${a}}{${n}}=${f(rate2)}-${f(rate1)}=${gap}`)),
        row('分母｜全体の比率と標準誤差',math(W.poolFormula)+math(T`p=\frac{${a}+${b}}{${n}+${n}}=${p}`)+
          math(T`\sqrt{${p}(1-${p})(1/${n}+1/${n})}\approx${f(s.se,4)}`)),
        row('z に代入して判断',math(tracked('z',`${f(rate2)}-${f(rate1)}`,T`\sqrt{${p}(1-${p})(1/${n}+1/${n})}`,T`\approx${f(s.stat,3)}`),'w11-substitution')+
          decision(s.p,'差は8ポイントのまま。人数が増えると、差の標準誤差は小さくなる。'))
      ];
    },['分子を計算','分母を計算','z に代入']);
    function draw(){
      const data=sample();
      find('[data-rates]').innerHTML=surveyBars(data);
      find('[data-graph]').innerHTML=curve({stat:W.twoZ(...data).stat,mode:'p',max:4.5});
      show();
    }
    pick(i=>{n=surveySizes[i];draw();});
    draw();
  }
  ({coin,test:spread,proportions}[mode] || tea)();
  if (window.parent!==window) new ResizeObserver(()=>{
    parent.postMessage({type:'statsb-future-lab-height',height:Math.ceil(root.getBoundingClientRect().height)+16},location.origin);
  }).observe(root);
})();
