(() => {
'use strict';
const {league,players,source,season,accessed} = window.StatsBNbaSeason;
const $ = id => document.getElementById(id);
const en = text => '<small lang="en">'+text+'</small>';
const ruby = (word,sounds) => [...word].map((c,i)=>'<ruby>'+c+'<rt>'+sounds[i]+'</rt></ruby>').join('');
const regression = ruby('回帰分析',['かい','き','ぶん','せき']);
const scatter = ruby('散布図',['さん','ぷ','ず']);
const intercept = ruby('切片',['せっ','ぺん']);
const coefficient = ruby('係数',['けい','すう']);
const slope = ruby('傾',['かたむ'])+'き';
const flow = (jp,eng) => '<p class="route">'+jp+en(eng)+'</p>';
const copy = value => '<button class="copy" type="button" data-copy="'+value+'" aria-label="'+value+' をコピー"><code>'+value+'</code><span>コピー</span></button>';

function sheet(cols) {
  const labels = ['選手','出場時間（分）','得点（点）','アシスト（本）'];
  const letters = 'BCDE'.split('');
  const row = (n,values) => '<tr><th>'+n+'</th>'+values.map((v,i)=>{
    const sel = cols.includes(letters[i]) ? (letters[i]==='C'?'minutes':'target') : '';
    return '<td class="'+sel+'">'+v+'</td>';
  }).join('')+'</tr>';
  const player = i => row(i+8,[players[i]?.name || 'Rocco Zikarsky', ...league[i].map(x=>x.toFixed(1))]);
  return '<div class="sheet"><table><thead>'+row('',letters)+'</thead><tbody>'+row(7,labels)+
    [0,1,2,3,4,5].slice(0,cols?3:6).map(player).join('')+row('⋮',['⋮','⋮','⋮','⋮'])+
    player(league.length-1)+'</tbody></table><div class="tabs"><b>NBA</b></div></div>';
}

function plot(line) {
  const x = m => 42+12*m, y = p => 274-6.3*p;
  const ticks = [0,10,20,30,40].map(t=>`<path d="M42 ${y(t)}h480" stroke="#e1e8e6"/><text x="30" y="${y(t)+5}" text-anchor="end">${t}</text><text x="${x(t)}" y="295" text-anchor="middle">${t}</text>`).join('');
  const dots=league.map(([m,p])=>`<circle cx="${x(m)}" cy="${y(p)}" r="3.2" fill="#087268" opacity=".52"><title>${m}分　${p}点</title></circle>`).join('');
  const fit = line ? `<path d="M${x(2.89235/.61354)} 274 L${x(40)} ${y(.61354*40-2.89235)}" stroke="#c24d14" stroke-width="3"/><g fill="#a54419" font-size="17"><text x="54" y="50">y = 0.61354x − 2.89235</text><text x="54" y="74">R² = 0.78087</text></g>` : '';
  return `<svg class="plot" viewBox="0 0 545 330" role="img" aria-label="495人の出場時間と得点の散布図${line?'と線形近似曲線':''}"><g fill="#576865" font-size="14">${ticks}<text x="42" y="14">得点（点）</text><text x="282" y="320" text-anchor="middle">出場時間（分）</text></g>${dots}${fit}</svg>`;
}

function run(assist) {
  const name = assist?'アシスト':'得点', col = assist?'E':'D';
  return `<p>${assist?'「NBA」シートに戻る。入力範囲のうち、変えるのは <b class="orange">Y</b> だけ。':'「NBA」シートで、予測したい <b class="orange">得点</b> を Y に、<b class="green">出場時間</b> を X にする。'}</p>
    ${flow('データ → データ分析 → 回帰分析 → OK','Data → Data Analysis → Regression → OK')}
    <div class="dialog">
      <div><span>入力 Y 範囲${en('Input Y Range')}</span>${copy(col+'7:'+col+'502')}<b class="orange">${name}</b></div>
      <div><span>入力 X 範囲${en('Input X Range')}</span>${copy('C7:C502')}<b class="green">出場時間</b></div>
      <div class="checks"><span>☑ ラベル${en('Labels')}</span><span>☐ 定数に 0 を使用${en('Constant is Zero')}</span></div>
      <div><span>◉ 新規ワークシート${en('New Worksheet Ply')}</span><strong>${name}</strong><span>→ OK</span></div>
    </div>
    <p>7行目の見出しを含むので「ラベル」はオン。切片も求めるので、定数は 0 に固定しない。</p>
    <p class="check">「${name}」の回帰統計で <b>観測数 495</b> を確認する。${en('Regression Statistics → Observations = 495')}</p>
    <details><summary>列の位置を確認する</summary>${sheet('C'+col)}</details>`;
}

const fields = [
  ['観測数','Observations','回帰統計','Regression Statistics'],
  [intercept+' a','Intercept','切片の行 → 係数','Intercept → Coefficients'],
  ['出場時間の'+coefficient+' b','Slope','出場時間（分）の行 → 係数','Minutes → Coefficients'],
  ['重決定 R²','R Square','回帰統計 → 重決定 R²','Regression Statistics → R Square'],
  ['出場時間の t 値','t Stat','出場時間（分）の行 → t','Minutes → t Stat'],
  ['出場時間の P-値','P-value','出場時間（分）の行 → P-値','Minutes → P-value']
];
function transfer() {
  return `<p>「得点」の出力は <b class="orange">J 列</b>、「アシスト」は <b class="green">K 列</b> へ。下の行を選ぶと、出力のどこを見るかがわかる。</p>
    <div class="map"><div class="cells"><div><span>I　記録する項目</span><span>得点</span><span>アシスト</span></div>
    ${fields.map(([key],i)=>`<button data-field="${i}" aria-pressed="${i===0}"><span>${key}</span><span>J${i+8}</span><span>K${i+8}</span></button>`).join('')}</div>
    <div class="source" aria-live="polite" id="field"></div></div>
    <p>丸めずに、コピーして「値」で貼り付ける。得点の「補正 R²」は別にノートに記録する。${en('Paste Special → Values　·　Adjusted R Square')}</p>`;
}
function setField(i) {
  const [key,eng,src,path] = fields[i];
  document.querySelectorAll('[data-field]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.field)===i));
  $('field').innerHTML=`<div>${src}${en(path)}</div><strong>${key}${en(eng)}</strong><div>NBA → <b class="orange">J${8+i}</b> ・ <b class="green">K${8+i}</b></div>`;
}

const steps = [
  ['open','ファイルを開く','495人のデータを開く','Open the NBA workbook',()=>`
    <p>出場時間から、得点とアシストのどちらを予測しやすい？　6人で試した分析を、今度は495人で行う。</p>
    <a class="primary" href="../../../weeks/12-regression-analysis/NBA-regression.xlsx" download>NBA 演習ファイルをダウンロード ↓</a>
    <p>デスクトップ版 Excel で「NBA」シートを開く。7行目は見出し。8〜502行目は1行につき1選手の、1試合あたりの平均。</p>
    ${sheet('')}<small><a href="${source}" target="_blank" rel="noopener">NBA.com ↗</a>　${season}　·　${accessed} 取得</small>`],
  ['setup','分析ツール','「データ分析」を探す','Find Data Analysis',()=>`
    <p>Excel の上部で「データ」を開く。「データ分析」があれば、次の手順へ。</p>
    ${flow('データ　→　データ分析','Data → Data Analysis')}
    <h2>見つからないとき</h2>
    <p>デスクトップ版で「分析ツール」を有効にする。<span lang="en">Analysis ToolPak</span></p>
    <div class="systems"><section><b>Mac</b><p>ツール → Excel アドイン → 分析ツールにチェック → OK。Excel を再起動。</p>${en('Tools → Excel Add-ins → Analysis ToolPak → OK → Restart Excel')}</section>
    <section><b>Windows</b><p>ファイル → オプション → アドイン → 管理で Excel アドイン → 設定 → 分析ツールにチェック → OK。</p>${en('File → Options → Add-ins → Manage Excel Add-ins → Go → Analysis ToolPak → OK')}</section></div>
    <p><a href="https://support.microsoft.com/ja-jp/excel/load-the-analysis-toolpak-in-excel" target="_blank" rel="noopener">Microsoft の手順 ↗</a>　　 <a href="https://support.microsoft.com/en-us/excel/load-the-analysis-toolpak-in-excel" target="_blank" rel="noopener">English ↗</a></p>`],
  ['scatter','散布図','出場時間と得点を点で見る','Insert a scatter chart',()=>`
    <p>「NBA」シートで数式バーの左にある名前ボックスに次の範囲を入力し、Enter を押す。</p>
    <div class="namebox"><span>名前ボックス${en('Name Box')}</span>${copy('C7:D502')}<i>ƒx</i></div>
    ${sheet('CD')}
    ${flow('挿入 → '+scatter+' → マーカーのみ','Insert → Scatter → Scatter with only Markers')}
    <p>横軸 X は <b class="green">C 列の出場時間</b>、縦軸 Y は <b class="orange">D 列の得点</b>。1つの点が1選手。</p>`],
  ['trend','近似曲線','直線と R² を表示する','Add a linear trendline',()=>`
    ${flow('点を右クリック → 近似曲線の追加 → 線形','Right-click a marker → Add Trendline → Linear')}
    <p>右側の設定で、次の2項目をオンにする。</p>
    <div class="trend"><div><p>☑ グラフに数式を表示する${en('Display Equation on chart')}</p><p>☑ グラフに R² 値を表示する${en('Display R-squared value on chart')}</p><button id="fit" aria-pressed="false">直線を重ねて確認</button></div><div id="plot">${plot(false)}</div></div>
    <p>式が y = bx + a の順でも、x の前の数が${slope} b、定数が${intercept} a。</p>`],
  ['points','回帰分析　得点','得点を予測する','Regression 1 · Points',()=>run(false)],
  ['assists','回帰分析　アシスト','Y をアシストに替える','Regression 2 · Assists',()=>run(true)],
  ['record','結果の転記','出力を NBA シートに写す','Record both regressions',transfer],
  ['compare','30分の予測と比較','30分出場したら？','Predict and compare',()=>`
    <p>「NBA」シートで、${intercept} a に <b>${slope} b × 30</b> を足す。${en('Predicted value = Intercept + Slope × 30')}</p>
    <div class="predict"><div>J14　得点 ${copy('=J9+J10*30')}</div><span>→</span><div>K14　アシスト ${copy('=K9+K10*30')}</div></div>
    <p>J14 を右にコピーすると、K14 の参照先も K 列に変わる。</p>
    <h2>6人のときと比べる</h2>
    <p>6人では得点の R² は 8.1%、アシストは 69.0%。495人ではどちらの直線がよく合う？</p>
    <div class="check"><b>I18</b>　得点（J11）とアシスト（K11）の R² を両方使い、6人のときとの違いを一文で書く。</div>
    <p>最後に、得点の出場時間の P-値（J13）を 0.05 と比べ、傾きが 5% 水準で有意かノートに書く。ブックを保存する。</p>`]
];

$('steps').innerHTML=steps.map(([id,label],i)=>`<a href="#${id}"><span>0${i+1}</span>${label}</a>`).join('');
const toggleMenu = open => {
  $('steps').classList.toggle('open',open);
  $('menu').setAttribute('aria-expanded',open);
};
$('menu').onclick=()=>toggleMenu(!$('steps').classList.contains('open'));
$('steps').onclick=()=>toggleMenu(false);

function render() {
  const i=Math.max(0,steps.findIndex(s=>'#'+s[0]===location.hash));
  const [key,label,title,subtitle,content]=steps[i];
  const last=i===steps.length-1;
  document.title=label+' · NBA × Excel · Week 12';
  [...$('steps').children].forEach((a,n)=>a.setAttribute('aria-current',n===i?'step':'false'));
  $('step').innerHTML=`<h1 tabindex="-1">${title}${en(subtitle)}</h1>${content()}`;
  $('prev').hidden=i===0;
  if(i) $('prev').href='#'+steps[i-1][0];
  $('next').href=last?'../../../agenda.html?activity=w12-nba#week-12':'#'+steps[i+1][0];
  $('next').textContent=last?'授業に戻る →':'次へ →';
  $('progress').textContent=(i+1)+' / '+steps.length;
  if(key==='record') setField(0);
  if(key==='trend') $('fit').onclick=()=>{
    const show=$('fit').getAttribute('aria-pressed')==='false';
    $('plot').innerHTML=plot(show);
    $('fit').setAttribute('aria-pressed',show);
    $('fit').textContent=show?'点だけに戻す':'直線を重ねて確認';
  };
  if(location.hash) $('step').querySelector('h1').focus({preventScroll:true});
  window.scrollTo(0,0);
}
$('step').addEventListener('click',async e=>{
  const btn=e.target.closest('button');
  if(!btn) return;
  if(btn.hasAttribute('data-field')) setField(Number(btn.dataset.field));
  if(btn.dataset.copy) {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.querySelector('span').textContent='済 ✓';
      setTimeout(()=>btn.querySelector('span').textContent='コピー',1800);
    } catch {
      const range=document.createRange();
      range.selectNodeContents(btn.querySelector('code'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      btn.querySelector('span').textContent='⌘/Ctrl+C';
    }
  }
});
window.addEventListener('hashchange',render);
render();
})();
