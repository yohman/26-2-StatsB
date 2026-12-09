document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const W = window.StatsWeek11;
  const {varianceEstimate,ruby:r,oneT,twoZ,tFormula,zFormula,sampleFormula,poolFormula,curve,tExcerpt,zExcerpt,deviations,quizT,quizZ,f,math,tracked} = W;
  const T = String.raw;
  const t = oneT(quizT,250), z = twoZ(...quizZ), [x1,n1,x2,n2] = quizZ;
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
  const step=(label,markup,focus='')=>({label,markup,focus});
  const walk = stages => `<div class="w11-walk">
    ${stages.map(({label,markup,focus},i)=>`<section class="w11-quiz-beat" data-beat="${i}" data-focus="${focus}" data-label="${label}"${i?' hidden':''}>
      <h3 class="w11-result-label"><span>${i+1}</span>${r(label)}</h3>${markup}</section>`).join('')}
    <button type="button" class="w11-advance" data-advance>${r(stages[1].label)} →</button>
  </div>`;
  function jumpToQuestion(){
    const hash=location.hash.slice(1);
    if(/^[aq][1-3]$/.test(hash)) document.getElementById(hash)?.scrollIntoView({block:'start'});
  }
  const view=document.body.dataset.quizView;
  if(view==='questions'){
    const target=document.querySelector('#w11-questions');
    target.innerHTML=prompts.map(([title,given,items,formulas,pages],i)=>
      section(i+1,title,given,card('求めること',ordered(items),'w11-task')+book(pages),false,formulas.length?hint(formulas):'')).join('');
    jumpToQuestion();
    return;
  }
  const form=document.querySelector('#w11-answer-gate'), target=document.querySelector('#w11-answers');
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(form.querySelector('input').value.trim().toLowerCase()!=='stats'){
      form.querySelector('[role="status"]').textContent='合言葉を確認してください。';return;
    }
    target.innerHTML =
      section(1,prompts[0][0],tGiven,walk([
        step('仮説を立てる', math(T`H_0:\mu=250,\qquad H_1:\mu\ne250`)),
        step('両側5%の臨界値を読む',
          `<div class="w11-lookup-layout">${paragraph('自由度6 − 1＝5。上側0.025の列と自由度5の行。左の境界は符号を反転。')}${tExcerpt(t.df)}</div>`+
          math(T`-2.5706,\qquad +2.5706`)),
        step('標本平均を計算', math(T`\bar{x}=\frac{242+246+247+248+251+254}{6}=248`), 'num'),
        step('標本不偏分散を計算',
          deviations(quizT,t,'g')+math(T`${varianceEstimate}=\frac{86}{6-1}=17.2`,'w11-substitution'),'den'),
        step('t に代入', math(tracked('t','248-250',T`\sqrt{17.2/6}`,T`\approx${f(t.stat,3)}`),'w11-substitution')),
        step('棄却域と比べる',curve({df:t.df,stat:t.stat})+
          result('|t| = '+f(Math.abs(t.stat),3)+' < '+f(t.crit,4),'5%で棄却できない。母平均が250 gと異なると判断するには証拠が足りない。')+book('143〜145・203'))
      ]),true,card('公式',math(tracked('t',T`\bar{x}-\mu`,T`\sqrt{${varianceEstimate}/n}`))+math(sampleFormula),'w11-original'))+
      section(2,prompts[1][0],zGiven,walk([
        step('仮説を立てる', math(T`H_0:\pi_2-\pi_1=0,\qquad H_1:\pi_2-\pi_1\ne0`)),
        step('両側5%の臨界値を読む',
          `<div class="w11-lookup-layout">${paragraph('上側0.02500を探す。行1.9と列.06から1.96。両側の境界は−1.96と＋1.96。')}${zExcerpt()}</div>`),
        step('各売店の標本比率を計算',
          math(T`p_1=\frac{55}{90}\approx0.6111,\qquad p_2=\frac{75}{96}=0.78125`),'num'),
        step('全体の比率を計算',math(T`p=\frac{55+75}{90+96}=\frac{130}{186}\approx0.6989`),'den'),
        step('z に代入',math(tracked('z',T`\frac{75}{96}-\frac{55}{90}`,T`\sqrt{\frac{130}{186}(1-\frac{130}{186})(1/90+1/96)}`,T`\approx${f(z.stat,3)}`),'w11-substitution')),
        step('棄却域と比べる',curve({stat:z.stat})+
          result('z = '+f(z.stat,3)+' > '+f(z.crit,2),'5%で棄却する。2つの売店の再利用意向の母比率に差があるという証拠がある。')+book('145〜148・202'))
      ]),true,card('公式',math(tracked('z','p_2-p_1',T`\sqrt{p(1-p)(1/n_1+1/n_2)}`))+math(poolFormula),'w11-original'))+
      section(3,prompts[2][0],pGiven,walk([
        step('比較する有意水準を確認',math(T`\alpha=0.05\quad\text{or}\quad\alpha=0.01`)),
        step('p値をそれぞれと比べる',`
          <svg class="w11-curve" viewBox="0 0 800 180" role="img" aria-label="0.01より0.018が大きく、0.05より小さい。">
            <path d="M70 101H737" stroke="#7e928e" stroke-width="2"/>
            <path d="M181 84v34M626 84v34" stroke="#20645d" stroke-width="3"/>
            <circle cx="270" cy="101" r="8" fill="#a34a22"/>
            <g font-size="22" text-anchor="middle"><text x="181" y="148" fill="#20645d">α = 0.01</text><text x="270" y="69" fill="#a34a22">p = 0.018</text><text x="626" y="148" fill="#20645d">α = 0.05</text></g>
          </svg>`+result('5%：棄却 ／ 1%：棄却できない','0.018は0.05以下、0.01より大きい。')),
        step('0.018の意味を読む',paragraph('母平均の差が0だと仮定したとき、観測結果と同じかそれ以上に極端な検定統計量が得られる確率が1.8%。')),
        step('実際の待ち時間の差を考える',paragraph('差は0.4分（24秒）。受付の運営を変える価値があるかは、差そのものや推定の精度、混雑などを考えて判断する。')+book('148〜150'))
      ]),true);
    for (const work of target.querySelectorAll('.worked')) {
      const beats=[...work.querySelectorAll('[data-beat]')];
      const next=work.querySelector('[data-advance]');
      let shown=0;
      next.addEventListener('click',()=>{
        const beat=beats[++shown];
        beat.hidden=false;
        work.dataset.focus=beat.dataset.focus;
        if (shown===beats.length-1) next.hidden=true;
        else next.textContent=beats[shown+1].dataset.label+' →';
        beat.setAttribute('tabindex','-1');
        beat.focus({preventScroll:true});
        beat.scrollIntoView({block:'nearest'});
      });
    }
    form.hidden=true;
    document.querySelector('#w11-answer-nav').hidden=false;
    jumpToQuestion();
  });
});
