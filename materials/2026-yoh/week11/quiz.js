document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const W = window.StatsWeek11;
  const {ruby:r,oneT,twoZ,tFormula,zFormula,sampleFormula,poolFormula,curve,tExcerpt,zExcerpt,deviations,quizT,quizZ,f} = W;
  const T = String.raw;
  const t = oneT(quizT,250), z = twoZ(...quizZ), [x1,n1,x2,n2] = quizZ;
  const math = value => `<div class="w11-math">\\[${value}\\]</div>`;
  const heading = (num,title) => `<h2><span>問${num}</span>${r(title)}</h2>`;
  const card = (title,body,cls='w11-data') => `<div class="${cls}"><h3>${r(title)}</h3>${body}</div>`;
  const paragraph = s => `<p>${r(s)}</p>`;
  const ordered = items => `<ol class="w11-tasks">${items.map(x=>`<li>${r(x)}</li>`).join('')}</ol>`;
  const hint = lines => `<details class="formula"><summary>参考公式</summary>${lines.map(math).join('')}</details>`;
  const raw = `<p class="w11-values">${quizT.map(v=>`<b>${v}</b>`).join('')}<small>g</small></p>`;
  const votes = `<div class="w11-side-samples"><div><small>売店A</small><b>${x1}<small> / ${n1}</small></b></div><div><small>売店B</small><b>${x2}<small> / ${n2}</small></b></div></div>`;
  const waiting = '<p class="w11-values"><b>0.4</b><small>分差</small><b>0.018</b><small>p値</small></p>';
  const tGiven = raw+paragraph('食品工房の冷凍うどん。表示は250 g。独立な無作為標本で、重量は正規分布に従い、母分散は未知とする。両側5%。');
  const zGiven = votes+paragraph('学園祭の売店で「また利用したい」と回答した人数。独立な無作為標本で、正規近似を使う。両側5%。');
  const pGiven = waiting+paragraph('2つの受付方式の平均待ち時間を比べる両側検定。帰無仮説は「母平均の差は0」。');
  const prompts = [
    ['冷凍うどんの表示重量',tGiven,[
      '帰無仮説・対立仮説、自由度、表で読んだ二つの臨界値を書く。',
      '標本平均と標本不偏分散を求め、tを計算する。',
      '5%で棄却できるかを判断し、重量の言葉で答える。'
    ],[tFormula,sampleFormula],'143〜145・203'],
    ['学園祭の売店の再利用率',zGiven,[
      '帰無仮説・対立仮説と、Z表で使う上側確率を書く。',
      'p₁、p₂、全体のpを求め、zを計算する。',
      '5%で棄却できるかを判断し、再利用率の言葉で答える。'
    ],[zFormula,poolFormula],'145〜148・202'],
    ['受付の待ち時間とp値',pGiven,[
      '有意水準5%と1%で、それぞれ棄却できるかを答える。',
      'p＝0.018の意味を、帰無仮説を使って説明する。',
      'p値だけで待ち時間の差が実用上大きいと言えるか、理由を一文で書く。'
    ],[],'148〜150']
  ];
  const section = (num,title,given,work,isAnswer=false,side='') =>
    `<section class="${isAnswer?'worked':'question'}" id="${isAnswer?'a':'q'}${num}">${heading(num,title)}
      <div class="w11-quiz-layout"><aside>${card('与えられた条件',given)}${side}</aside><div>${work}</div></div></section>`;
  const book=pages=>`<p class="w11-small">教科書 p.${pages}</p>`;
  const result=(main,text)=>`<div class="w11-finding"><b>${main}</b>${paragraph(text)}</div>`;
  async function mathReady(target){
    try{await window.MathJax?.startup?.promise;await window.MathJax?.typesetPromise?.([target]);}
    catch(error){console.error('Week 11 math:',error);}
    const hash=location.hash.slice(1);
    if(/^[aq][1-3]$/.test(hash))document.getElementById(hash)?.scrollIntoView({block:'start'});
  }
  const view=document.body.dataset.quizView;
  if(view==='questions'){
    const target=document.querySelector('#w11-questions');
    target.innerHTML=prompts.map(([title,given,items,formulas,pages],i)=>
      section(i+1,title,given,card('求めること',ordered(items),'w11-task')+(formulas.length?hint(formulas):'')+book(pages))).join('');
    mathReady(target);
    return;
  }
  const form=document.querySelector('#w11-answer-gate'), target=document.querySelector('#w11-answers');
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(form.querySelector('input').value.trim().toLowerCase()!=='stats'){
      form.querySelector('[role="status"]').textContent='合言葉を確認してください。';return;
    }
    target.innerHTML =
      section(1,prompts[0][0],tGiven,
        `<h3 class="w11-result-label">1. 仮説と、t分布表で決める境界</h3>
        ${math(T`H_0:\mu=250,\qquad H_1:\mu\ne250`)}
        <div class="w11-lookup-layout">${paragraph('自由度6 − 1＝5。両側5%なので、上側0.025の列と自由度5の行を読む。左の境界は符号を反転。')}${tExcerpt(t.df)}</div>
        <h3 class="w11-result-label">2. 測定値を並べて t に代入</h3>
        ${deviations(quizT,t,'g')}
        ${math(T`\bar{x}=1488/6=248,\quad \widehat{\sigma_x^2}=86/(6-1)=17.2`)}
        <div class="w11-substitution">${math(T`t=\frac{248-250}{\sqrt{17.2/6}}\approx ${f(t.stat,3)}`)}</div>
        <h3 class="w11-result-label">3. 境界と観測した t を比較</h3>
        ${curve({df:t.df,stat:t.stat})}
        ${result('|t| = '+f(Math.abs(t.stat),3)+' < '+f(t.crit,4),'5%で棄却できない。母平均が250 gと異なると判断するには証拠が足りない。')}${book('143〜145・203')}`,
        true,card('公式',math(tFormula)+math(sampleFormula),'w11-original'))+
      section(2,prompts[1][0],zGiven,
        `<h3 class="w11-result-label">1. 仮説と、Z表で決める境界</h3>
        ${math(T`H_0:\pi_2-\pi_1=0,\qquad H_1:\pi_2-\pi_1\ne0`)}
        <div class="w11-lookup-layout">${paragraph('上側0.02500を表の中から探し、行1.9＋列.06で1.96。両側の境界は−1.96と＋1.96。')}${zExcerpt()}</div>
        <h3 class="w11-result-label">2. 各売店の比率と、全体の比率</h3>
        ${math(T`p_1=\frac{55}{90}\approx0.6111,\quad p_2=\frac{75}{96}=0.78125`)}
        ${math(T`p=\frac{55+75}{90+96}=\frac{130}{186}\approx0.6989`)}
        ${paragraph('丸める前の比率を使い、分子に p₂−p₁、分母に全体のpを入れる。')}
        <div class="w11-substitution">${math(T`z=\frac{75/96-55/90}{\sqrt{(130/186)(1-130/186)(1/90+1/96)}}\approx ${f(z.stat,3)}`)}</div>
        <h3 class="w11-result-label">3. 判断</h3>${curve({stat:z.stat})}
        ${result('z = '+f(z.stat,3)+' > '+f(z.crit,2),'5%で棄却する。2つの売店の再利用意向の母比率に差があるという証拠がある。')}${book('145〜148・202')}`,
        true,card('公式',math(zFormula)+math(poolFormula),'w11-original'))+
      section(3,prompts[2][0],pGiven,`
        <h3 class="w11-result-label">1. p値と有意水準を比較</h3>
        <svg class="w11-curve" viewBox="0 0 800 180" role="img" aria-label="0.01より0.018が大きく、0.05より小さい。">
          <path d="M70 101H737" stroke="#7e928e" stroke-width="2"/>
          <path d="M181 84v34M626 84v34" stroke="#20645d" stroke-width="3"/>
          <circle cx="270" cy="101" r="8" fill="#a34a22"/>
          <g font-size="22" text-anchor="middle"><text x="181" y="148" fill="#20645d">α = 0.01</text><text x="270" y="69" fill="#a34a22">p = 0.018</text><text x="626" y="148" fill="#20645d">α = 0.05</text></g>
        </svg>
        ${result('5%：棄却 ／ 1%：棄却できない','0.018は0.05以下、0.01より大きい。')}
        <h3 class="w11-result-label">2. 0.018 の意味</h3>
        ${paragraph('母平均の差が0だと仮定したとき、観測結果と同じかそれ以上に極端な検定統計量が得られる確率が1.8%。帰無仮説が正しい確率ではない。')}
        <h3 class="w11-result-label">3. 差の大きさとは別</h3>
        ${paragraph('p値だけでは判断できない。待ち時間の差0.4分（24秒）が利用者にとって意味があるかは、差そのものや精度、運用上の基準で考える。')}${book('148〜150')}`,true);
    form.hidden=true;
    document.querySelector('#w11-answer-nav').hidden=false;
    mathReady(target);
  });
});
