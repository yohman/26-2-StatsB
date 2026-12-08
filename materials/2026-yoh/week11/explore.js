(() => {
  'use strict';
  const root = document.querySelector('#w11-explore');
  const W = window.StatsWeek11;
  const {math,tracked,ruby:r,curve,f,values,teaBars,tailsFrom,teaTotal,waitLimit,sample,variableWaits,ramenVisits} = W;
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
    let score=6, trials=0, matches=0, index=0, timer=0;
    const outcomes=[0,2,4,6,8].flatMap((s,i)=>Array([1,16,36,16,1][i]).fill(s));
    const counts=Array(5).fill(0);
    layout('6杯正解は、どれくらい珍しい？','What guessing looks like',
      '8杯から4杯を無作為に選ぶ。帰無仮説は「味で区別できない」。片側5%。',
      buttons(['6杯以上','8杯すべて']),
      '<div data-tea-exact></div><div class="w11-switches"><button type="button" data-draw="1">偶然で1回</button><button type="button" data-draw="70">偶然で70回</button><button type="button" data-reset aria-label="記録をリセット">↺</button></div><p class="w11-run-note" data-tea-status role="status"></p>',
      row('偶然の確率',math(T`p=\frac{\text{同じかそれ以上の正解数を出す選び方}}{\text{すべての選び方}}`,'w11-original')),
      '教科書 pp.119・148–150');
    function chart(){
      const hits = tailsFrom(score);
      find('[data-tea-exact]').innerHTML=teaBars(score);
      root.querySelectorAll('[data-score]').forEach((col,i)=>{
        col.insertAdjacentHTML('beforeend',`<small class="w11-draw-count" aria-label="試行の回数">${counts[i]||'–'}</small>`);
        if (trials && i===index) col.classList.add('w11-last-draw');
      });
      find('[data-tea-status]').textContent=trials
        ? `最後は${2*index}杯正解。試行で${score}杯以上は ${matches} / ${trials}回。`
        : '上の棒は全70通り。各棒の下段に、試行で出た回数がたまる。';
      return hits;
    }
    pick(i=>{score=[6,8][i];matches=counts.slice(score/2).reduce((sum,n)=>sum+n,0);chart();show();});
    const show=staged(()=>{
      const hits=tailsFrom(score), p=hits/teaTotal;
      return [row('色のついた棒を足す',math(T`p=\frac{${score===6?'16+1':'1'}}{${teaTotal}}\approx${f(p*100,2)}\%`,'w11-substitution')),
        row('5%と比べる',decision(p,score===6?'6杯以上は偶然でもよく出る。':'8杯正解は、順番を味で見分けられたという証拠になる。'))];
    },['組合せ数を代入','5%と比較']);
    function run(n){
      const draw = ()=>{
        index=outcomes[Math.floor(Math.random()*teaTotal)]/2;
        counts[index]++;trials++;matches+=Number(2*index>=score);
      };
      if (n===1){draw();chart();return;}
      root.querySelectorAll('[data-draw]').forEach(button=>button.disabled=true);
      timer=window.setInterval(()=>{
        for(let i=0;i<5;i++) draw();
        chart();
        if((n-=5)===0) stop();
      },65);
    }
    function stop(){
      clearInterval(timer);timer=0;
      root.querySelectorAll('[data-draw]').forEach(button=>button.disabled=false);
    }
    root.querySelectorAll('[data-draw]').forEach(button=>button.addEventListener('click',()=>run(Number(button.dataset.draw))));
    find('[data-reset]').addEventListener('click',()=>{stop();counts.fill(0);trials=matches=0;chart();});
    chart();
  }
  function waitPlot(data){
    const x=v=>32+(v-10)*20.5;
    return `<svg viewBox="0 0 600 100" class="w11-wait-dots" role="img" aria-label="待ち時間 ${data.join('、')} 分。基準20分、標本平均24分。">
      <path d="M32 53H565" stroke="#9caeb3"/><path d="M${x(20)} 27V61" stroke="#a34a22" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M${x(24)} 27V61" stroke="#20645d" stroke-width="2"/>
      ${data.map(v=>`<circle cx="${x(v)}" cy="53" r="6" fill="#314c6a"><title>${v}分</title></circle>`).join('')}
      <g text-anchor="middle" font-size="16"><text x="${x(20)-5}" y="20" text-anchor="end" fill="#a34a22">基準20分</text>
      <text x="${x(24)+5}" y="20" text-anchor="start" fill="#20645d">平均24分</text>
      ${[10,15,20,25,30,35].map(v=>`<text x="${x(v)}" y="81" fill="#516662">${v}</text>`).join('')}</g>
    </svg>`;
  }
  function spread(){
    let data=[...sample], s=W.oneT(data,waitLimit);
    layout('平均24分のまま、ばらつきを変える','Same mean, different t',
      '王道家の待ち時間を想定した授業用データ。平均20分との差を両側5%で検定する。',
      '<label for="w11-spread">待ち時間のばらつき</label><button type="button" data-endpoint="0">小</button><input id="w11-spread" type="range" min="0" max="4" step="1" value="0"><button type="button" data-endpoint="4">大</button>',
      '<div data-values></div><div data-wait-dots></div><div data-graph></div><div class="w11-switches">'+buttons(['棄却域 α','p値の面積'])+'</div>',
      row('母分散は未知 → t',math(tracked('t',T`\bar{x}-\mu`,T`\sqrt{\widehat{\sigma_x^2}/n}`),'w11-original')),
      '教科書 pp.143–145・148–150');
    let showP=false;
    function graph(){find('[data-graph]').innerHTML=curve({df:s.df,stat:s.stat,mode:showP?'p':'critical',max:4.5});}
    const show=staged(()=>[
      row('分子｜平均と基準との差',math(T`\bar{x}-\mu=${s.mean}-${waitLimit}=4`)),
      row('分母｜標本不偏分散から標準誤差へ',
        math(W.sampleFormula)+math(T`\widehat{\sigma_x^2}=\frac{${f(s.ss,2)}}{${s.n}-1}=\frac{${f(s.ss,2)}}{4}`)+
        math(T`\sqrt{\frac{\widehat{\sigma_x^2}}{n}}=\sqrt{\frac{${f(s.s2,4)}}{5}}\approx${f(s.se,3)}`)),
      row('t に代入して判断',math(tracked('t',`${s.mean}-${waitLimit}`,T`\sqrt{${f(s.s2,4)}/5}`,T`\approx${f(s.stat,3)}`),'w11-substitution')+
        decision(s.p,'分子はいつも4分。ばらつきが大きいほど標準誤差が大きくなり、tは0に近づく。'))
    ],['分子を計算','分母を計算','t に代入']);
    function draw(){
      const amount=Number(find('#w11-spread').value)/4;
      data=sample.map((value,i)=>value+(variableWaits[i]-value)*amount);
      s=W.oneT(data,waitLimit);
      find('[data-values]').innerHTML=values(data,'分');
      find('[data-wait-dots]').innerHTML=waitPlot(data);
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
    const sizes=[50,100,200];
    const [lunch,ln,evening,en]=ramenVisits;
    let n=sizes[0];
    const rate1=lunch/ln,rate2=evening/en;
    const get=()=>W.twoZ(Math.round(rate1*n),n,Math.round(rate2*n),n);
    layout('割合はそのまま、来店回数を増やす','Same gap, different evidence',
      '20分以内に座れた割合を昼と夕方で比べる。両側5%。各群は独立した授業用の仮想標本。',
      buttons(sizes.map(size=>`各${size}回`)),
      '<div class="w11-rate-bars" data-rates></div><div data-graph></div>',
      row('2群の母比率 → z',math(tracked('z','p_2-p_1',T`\sqrt{p(1-p)(1/n_1+1/n_2)}`),'w11-original')),
      '教科書 pp.145–150');
    const show=staged(()=>{
      const s=get(), a=Math.round(rate1*n), b=Math.round(rate2*n);
      return [
        row('分子｜差は16ポイント',math(T`p_2-p_1=\frac{${b}}{${n}}-\frac{${a}}{${n}}=0.58-0.42=0.16`)),
        row('分母｜全体の比率と標準誤差',math(W.poolFormula)+math(T`p=\frac{${a}+${b}}{${n}+${n}}=0.50`)+math(T`\sqrt{0.50(1-0.50)(1/${n}+1/${n})}\approx${f(s.se,4)}`)),
        row('z に代入して判断',math(tracked('z','0.58-0.42',T`\sqrt{0.50(1-0.50)(1/${n}+1/${n})}`,T`\approx${f(s.stat,3)}`),'w11-substitution')+
          decision(s.p,'16ポイントの差は同じ。各時間帯の回数が増えると、偶然のばらつきは小さくなる。'))
      ];
    },['分子を計算','分母を計算','z に代入']);
    function draw(){
      find('[data-rates]').innerHTML=[[rate1,'昼'],[rate2,'夕方']].map(([rate,label])=>
        `<div><span>${label} <b>${Math.round(rate*100)}%</b></span><span class="w11-rate-track"><i style="--rate:${rate*100}%"></i></span><small>${Math.round(rate*n)} / ${n}</small></div>`).join('');
      find('[data-graph]').innerHTML=curve({stat:get().stat,mode:'p',max:4.5});
      show();
    }
    pick(i=>{n=sizes[i];draw();});
    draw();
  }
  ({test:spread,proportions}[mode] || tea)();
  if (window.parent!==window) new ResizeObserver(()=>{
    parent.postMessage({type:'statsb-future-lab-height',height:Math.ceil(root.getBoundingClientRect().height)+16},location.origin);
  }).observe(root);
})();
