(() => {
'use strict';
const $=s=>document.querySelector(s);
const math=s=>temml.renderToString(s,{displayMode:true,throwOnError:true});
const f=(s,c='')=>'<div class="eq '+c+'">'+math(s)+'</div>';
const rub=(w,rs)=>[...w].map((c,i)=>'<ruby>'+c+'<rt>'+rs.split(' ')[i]+'</rt></ruby>').join('');
const terms={
 割合:'わり あい',二項分布:'に こう ぶん ぷ',分散:'ぶん さん',期待値:'き たい ち',余事象:'よ じ しょう',条件付き確率:'じょう けん つ き かく りつ',和事象:'わ じ しょう',積事象:'せき じ しょう',標準化:'ひょう じゅん か',標本平均:'ひょう ほん へい きん',標準誤差:'ひょう じゅん ご さ',不偏分散:'ふ へん ぶん さん',自由度:'じ ゆう ど',信頼区間:'しん らい く かん',母平均:'ぼ へい きん',母分散:'ぼ ぶん さん',帰無仮説:'き む か せつ',対立仮説:'たい りつ か せつ',検定:'けん てい',棄却:'き きゃく',回帰式:'かい き しき',決定係数:'けっ てい けい すう',切片:'せっ ぺん',係数:'けい すう',点推定:'てん すい てい',有意水準:'ゆう い すい じゅん',無作為:'む さく い',未知:'み ち',既知:'き ち',偏差平方和:'へん さ へい ほう わ'};
const ja=s=>s.replace(new RegExp(Object.keys(terms).join('|')+'|傾|割','g'),w=>w==='条件付き確率'?rub('条件','じょう けん')+'付き'+rub('確率','かく りつ'):rub(w,terms[w]||({傾:'かたむ',割:'わ'})[w]));
const title=(j,e)=>'<h1>'+ja(j)+'</h1><small lang="en">'+e+'</small>';
const note=s=>'<p>'+s+'</p>', given=s=>'<p class="given">'+s+'</p>', takeaway=s=>'<div class="answer">'+s+'</div>';
const reveal=(k,x)=>'<div data-k="'+k+'">'+x+'</div>';
const split=(a,b)=>'<div class="split"><div>'+a+'</div><div>'+b+'</div></div>';
const tag=(s,c='')=>'<span class="tag '+c+'">'+s+'</span>';
const table=(head,body)=>'<div class="scroll"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map((v,i)=>i?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
const mark=(s,c='')=>'<b class="mark '+c+'">'+s+'</b>';
const exam=(id,min,g,qs,hint='')=>'<div class="work"><div class="task"><span>個人演習 '+id+'</span><button class="timer" data-min="'+min+'" title="開始・一時停止">▷ '+min+':00</button><button class="reset" aria-label="タイマーをリセット">↺</button></div>'+given(g)+'<ol>'+qs.map(q=>'<li>'+q+'</li>').join('')+'</ol>'+(hint?'<details><summary>公式を確認する</summary>'+hint+'</details>':'')+'</div>';
const green='#00796a',orange='#c4521b',ink='#16373b',gray='#dfe8e7';
const svg=(w,h,s,alt)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+alt+'">'+s+'</svg>';
const line=(a,b,c,d,color=ink,width=2,dash='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const txt=(x,y,s,c=ink,z=19)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${z}">${s}</text>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,fill,stroke='none',w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
function bars(ps,active,mean,labels){
 const step=500/ps.length,mx=Math.max(...ps),x=i=>45+(i+.5)*step;
 let g=line(42,199,550,199);
 ps.forEach((v,i)=>{const h=136*v/mx,col=active.includes(i)?green:gray;
 g+=`<rect x="${x(i)-step*.345}" y="${198-h}" width="${step*.69}" height="${h}" fill="${col}"/>`+txt(x(i),224,labels?.[i]??i)+txt(x(i),187-h,v.toFixed(labels?3:4),active.includes(i)?green:'#657676',16)});
 return svg(588,239,g+line(x(mean),mean===1?62:31,x(mean),202,orange,2,'4 4')+txt(x(mean),22,'平均 '+mean,orange,18),'確率分布。緑は求める範囲、縦線は平均');
}
function curve(type,a,b,spot=null){
 const chi=type==='chi',t=type==='t',lo=chi?0:-4,hi=chi?18:4;
 const df=t&&b===2.7764?4:5;
 const X=x=>42+500*(x-lo)/(hi-lo), Y=x=>194-147*(chi?Math.pow(x/3,1.5)*Math.exp((3-x)/2):t?(1+x*x/df)**(-(df+1)/2):Math.exp(-x*x/2));
 const d=(l,r)=>Array.from({length:181},(_,i)=>{const x=l+(r-l)*i/180;return X(x)+','+Y(x)}).join(' L');
 const fill=(l,r,c)=>path('M'+X(l)+',194 L'+d(l,r)+' L'+X(r)+',194Z',c);
 let g=chi||t?fill(lo,a,chi?'#8ad3c3':'#efac83')+fill(b,hi,'#efac83'):fill(a,b,'#a6e1d7');
 g+=line(40,194,545,194)+path('M'+d(lo,hi),'none',ink,3);
 if(!chi)g+=txt(X(0),220,0);
 for(const u of [a,b])if(u!==lo&&u!==hi){
 const c=chi&&u===a?green:t||chi?orange:green;
 g+=line(X(u),Y(u),X(u),200,c,2)+txt(X(u),220,u,c,18);
 }
 if(t||chi)g+=line(66,105,(X(a)+42)/2,186,chi?green:orange)+txt(66,96,'2.5%',chi?green:orange)+line(498,105,X(b)+20,189,orange)+txt(498,96,'2.5%',orange);
 if(spot!==null)g+=line(X(spot),64,X(spot),194,green,3)+dot(X(spot),194,6,green)+txt(X(spot),50,'t = '+spot,green,22);
 return svg(590,239,g,chi?'自由度5のカイ二乗分布の両端':t?'両側の棄却域と検定統計量':'標準正規分布で求める面積');
}
function wings(claim){
 const x=v=>40+36*(v-138);
 let g=line(42,128,551,128,'#cbd7d5');
 for(let j=138;j<=152;j+=2)g+=txt(x(j),155,j,'#546a68',15);
 g+=line(x(140.8588),92,x(151.1412),92,orange,5);
 for(const j of [140.8588,151.1412])g+=line(x(j),78,x(j),106,orange,4)+txt(x(j),62,j.toFixed(2),orange,22);
 g+=dot(x(146),92,11,orange)+txt(x(146),62,'146 g',ink,24);
 if(claim)g+=line(x(claim),73,x(claim),173,green,2,'5 4')+txt(x(claim),195,'基準 '+claim+' g',green);
 return svg(590,205,g,'母平均の95%信頼区間');
}
const bin=[.32768,.4096,.2048,.0512,.0064,.00032];
const poisson=[.22313,.334695,.251021,.12551,.047067,.018576];
const bean=()=>'<div class="throws">'+[0,1,2,3,4].map((_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>';
const joint=(mode='')=>{
 const a=(n,s)=>mode.includes(s)?mark(n):n;
 return table(['チーム','練習あり A','練習なし','合計'],[['予選通過 B',a(18,'i'),12,a(30,'b')],['敗退',42,128,170],['合計',a(60,'a'),140,a(200,'n')]]);
};
const ztbl=row=>{
 const pick=(i,v)=>row===i?mark(v):v;
 return table(['z',pick(2,'.00'),'.01',pick(1,'.05')],[[pick(1,'1.2'),'.11507','.11314',pick(1,'.10565')],[pick(2,'1.5'),pick(2,'.06681'),'.06552','.06057']]);
};
const ttable=()=>table(['ν ／ 上側','0.050',mark('0.025'),'0.010'],[[4,'2.1318','2.7764','3.7469'],[mark(5),'2.0150',mark('2.5706'),'3.3649'],[6,'1.9432','2.4469','3.1427']]);
const chiTable=()=>table(['ν ／ 上側',mark('0.975'),'0.050',mark('0.025','warm')],[[4,'0.4844','9.4877','11.1433'],[mark(5),mark('0.8312'),'11.0705',mark('12.8325','warm')],[6,'1.2373','12.5916','14.4494']]);
const fries=[139,141,147,148,150,151];
const weights=()=>'<div class="weights">'+fries.map(n=>tag(n+' g')).join('')+'</div>';
const bench=()=>given('6袋　　平均 146 g　　偏差平方和 120 g²　　自由度 5　　SE ＝ 2 g');
const F={
 bin:String.raw`P(X=k)=\binom nk p^k(1-p)^{n-k}`,
 pois:String.raw`P(X=k)=e^{-\mu}\frac{\mu^k}{k!}`,
 std:String.raw`z=\frac{x-\mu}{\sigma}`,
 avg:String.raw`z=\frac{\bar x-\mu}{\sigma/\sqrt n}`,
 var:String.raw`\hat{\sigma}^{2}=\frac{\sum(x_i-\bar x)^2}{n-1}`,
 mean:String.raw`\bar x\pm t_{\alpha/2,\nu}\frac{\hat{\sigma}}{\sqrt n}`,
 chi:String.raw`\left(\frac{S}{\chi^2_{0.025,\nu}},\ \frac{S}{\chi^2_{0.975,\nu}}\right)`,
 test:String.raw`t=\frac{\bar x-\mu_0}{\hat{\sigma}/\sqrt n}`
};
const slides=[];
let chapter,ref;
const section=(name,pages)=>{chapter=name;ref=pages};
const add=(name,english,body,notes,style='')=>slides.push({chapter,ref,name,english,body,notes,style});

section('フリースロー','W03–04　教科書 pp.112, 118–120');
add('5本とも、入る？','Five free throws',note('1本の成功率は 80%。5本すべて成功する確率を紙に書こう。')+reveal(1,f('0.8^5=0.32768')+takeaway('全部入るのは、約3回に1回。'))+'<small>授業用の仮定・各試行は独立　｜　映像素材　Ari Fararooy</small>',
'Remember the Week 3 Curry clip? Imagine a different player at our campus tournament. Give students ten seconds to write an estimate. We are assuming independent free throws at 80%, not using Curry’s actual percentage. Five in a row already changes the question.','court');
add('「成功」と「失敗」を入れ替える','Binomial distribution · 二項分布',
bean()+given('5本のフリースロー。今度は「外した本数」を X とする。')+
reveal(1,f('n=5,\\quad p=1-0.8=0.2')+note('p に入れるのは、X が数えている出来事の確率。'))+
reveal(2,f(F.bin)+note('並び方の数 × 外す確率の積 × 入る確率の積')),
'Switch the definition of X. Show all five shots and ask everyone to write p. The probability in the formula belongs to the event we count. Here a “success” in the binomial model is a missed shot.');
add('外す本数を求めよ','Binomial distribution',exam('01',4,'各投球は独立で、成功率は毎回 80%。5本中、外す本数を X とする。',[
'X の期待値と分散を求めよ。','ちょうど1本外す確率を求めよ。','2本以上外す確率を求めよ。途中式を示し、確率は小数第4位まで答えよ。'],f(F.bin)+f('E(X)=np,\\quad V(X)=np(1-p)')),
'Four minutes, individually. Write the count underneath X first. Have them put the exact expression on paper even if the calculator is slow. Keep the hint closed at first.');
add('「2本以上」の反対は？','Complement · 余事象',
given('X ＝ 外す本数　　n ＝ 5　　p ＝ 0.2')+
split(reveal(1,bars(bin,[2,3,4,5],1)+note('緑は 2, 3, 4, 5 本。棒の表示は小数第4位まで。')),
f('E(X)=np=5(0.2)=1')+f('V(X)=np(1-p)=5(0.2)(0.8)=0.8')+
reveal(1,f('P(X=0)=0.8^5=0.32768')+f('P(X=1)=5(0.2)(0.8)^4=0.4096')))+
reveal(2,f('P(X\\ge2)=1-P(X=0)-P(X=1)')+takeaway('1 − 0.32768 − 0.4096 ＝ 0.26272 ≈ 0.2627')),
'Start with the expected number of misses. Reveal the bars and locate the orange mean marker. The five possible positions for one miss give the factor five. Keep all digits until the very end. Now move from five attempts to many rare events.');
section('受付の読み取りエラー','W03–04　教科書 pp.120, 204');
add('受付で、何回エラーが出る？','Poisson approximation',
exam('02',3,'学園祭の入場券を1,500枚読み取る。各回の読み取りは独立で、エラーの確率は毎回 0.001。エラー回数 X をポアソン分布で近似する。',['平均 μ と分散を求めよ。','エラーが1回以下で済む確率を、下表を使って小数第3位まで求めよ。'],f('E(X)=V(X)=\\mu=np')+f(F.pois))+
table(['x ／ μ','1.0','1.5','2.0'],[['0','.368','.223','.135'],['1','.368','.335','.271'],['2','.184','.251','.271']]),
'The table is available during the work time. It gives exact counts, not running totals. This is a model for many independent opportunities and a small event probability. For a Poisson approximation we use the variance of the approximating model.');
add('「以下」には 0 回も含む','Poisson probability',
given('1,500 枚 × 0.001　　近似モデルの平均と分散はともに μ')+
f('E(X)=V(X)=\\mu=np=1.5')+
split(bars(poisson,[0,1],1.5,['0','1','2','3','4','5+'])+note('最後の棒は 5 回以上。表示は小数第3位まで。'),
table(['x ／ μ','1.0',mark('1.5'),'2.0'],[['0','.368',mark('.223'),'.135'],['1','.368',mark('.335'),'.271'],['2','.184','.251','.271']])+note('表の1マスは「ちょうど x 回」。'))+
reveal(1,f('P(X\\le1)=P(X=0)+P(X=1)')+takeaway('0.223 ＋ 0.335 ＝ 0.558')),
'Slide down the 1.5 column. Add just two cells. The Poisson formula is on the study sheet for reference. Blank table cells should never be taken to mean exactly zero.');
section('予選の通過率','W01　教科書 pp.106–115');
add('「30%」と「60%」が両方正しい？','Conditional probability',
given('過去の大会の延べ200チーム。A は事前練習に参加、B は予選通過。')+
joint()+split(reveal(1,note('練習したチームのうち、予選を通った割合')+f('P(B\\mid A)=\\frac{P(A\\cap B)}{P(A)}=\\frac{18}{60}=0.30')),
reveal(2,note('予選を通ったチームのうち、練習した割合')+f('P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}=\\frac{18}{30}=0.60')))+reveal(2,takeaway('「〜のうち」が分母。共通する18チームは同じ。')),
'Go back to Week 1. Cover everything outside the practice column with your hand, then do the same with the qualifiers row. Both numbers are correct. They describe different groups.');
add('分母を決めてから計算せよ','Events and conditional probability',
exam('03',4,'200チームから無作為に1チームを選ぶ。A は練習参加、B は予選通過。',['A、B、両方、少なくとも一方の確率を求めよ。','練習しなかったチームのうち、予選を通った割合を求めよ。','予選通過チームのうち、練習しなかった割合を求めよ。'],f('P(B\\mid A)=P(A\\cap B)/P(A)'))+joint(),
'No group discussion. Have everyone circle the conditioning group on their paper before they divide. This time it is the no-practice group. The previous two percentages cannot simply be copied.');
add('「または」は重複を一度引く','Union and intersection',
split(joint('iabn'),f('P(A)=60/200=0.3000')+f('P(B)=30/200=0.1500')+f('P(A\\cap B)=18/200=0.0900'))+
reveal(1,f('P(A\\cup B)=P(A)+P(B)-P(A\\cap B)')+takeaway('（60 ＋ 30 − 18）÷ 200 ＝ 0.3600'))+
reveal(2,split(f('P(B\\mid A^c)=12/140\\approx0.0857'),f('P(A^c\\mid B)=12/30=0.4000'))),
'Read the three totals and the overlap first. For the last two, point to the 12 and trace to 140 and 30. We have changed the reference group. The next problem changes what counts as one observation.');
section('ロボットの電池','W05–07・10　教科書 pp.122–125, 202');
const bot=svg(600,128,[0,1,2,3,4].map(i=>`<g transform="translate(${45+i*108},12)"><rect x="0" y="23" width="80" height="59" rx="18" fill="${i?gray:green}"/><rect x="11" y="34" width="58" height="29" rx="10" fill="${ink}"/>${dot(28,49,5,'white')+dot(51,49,5,'white')+line(40,11,40,25)+dot(40,9,6,orange)+line(16,92,64,92,ink,8)}</g>`).join(''),'ロボット1台と複数台');
const zg=given('電池の持続時間 X は正規分布に従う。母平均 120 分、母標準偏差 8 分。');
add('1台と、25台の平均','Individual value and sample mean',bot+zg+
split(f(F.std)+note('1台なら、分母は母標準偏差 σ。'),reveal(1,f(F.avg)+note('独立な n 台の平均なら、分母は標準誤差。')))+
reveal(2,f('E(\\bar X)=\\mu,\\quad V(\\bar X)=\\frac{\\sigma^2}{n},\\quad SE=\\frac{\\sigma}{\\sqrt n}')+takeaway('25台の平均の標準誤差は 8 ÷ 5 ＝ 1.6 分。')),
'This is the dice lesson again. The center stays put when we average. The spread of the average shrinks. A variance is in minutes squared. Its square root, the denominator of z, is in minutes.');
add('どちらの分布で面積を求めるか','Normal distribution',
exam('04',5,'電池の持続時間は平均 120 分、標準偏差 8 分の正規分布に従う。25台を独立に測定する。',['1台の持続時間が 110 分以上 130 分以下になる確率を、両端の z 値を示して求めよ。','25台の標本平均の期待値と分散を求めよ。','標本平均が 117.6 分を下回る確率を、z 値を示して求めよ。'],f(F.std)+f(F.avg))+
note('標準正規分布表の抜粋　各セルは右側の確率。')+table(['z','.00','.01','.05'],[['1.2','.11507','.11314','.10565'],['1.5','.06681','.06552','.06057']]),
'Five minutes. Have students draw a tiny bell curve for each question before touching the calculator. Encourage them to write X or X-bar above each sketch.');
add('1台の持続時間は、中央の面積','Standard normal · Central area',zg+
f('z=\\frac{x-120}{8}\\quad\\Rightarrow\\quad \\frac{110-120}{8}=-1.25,\\quad\\frac{130-120}{8}=1.25')+
reveal(1,split(curve('z',-1.25,1.25),ztbl(1)+note('1.2 行と .05 列。右の端だけで 0.10565。')))+
reveal(2,f('P(-1.25\\le Z\\le1.25)=1-2(0.10565)')+takeaway('中央に入る確率は 0.7887。')),
'Cover the green center and point out the two equal unshaded tails. The table contains one of them. Do not double the center. We will use the same table for a very different question.');
add('25台の平均は、左の片側','Sampling distribution · Left tail',zg+
f('E(\\bar X)=120,\\quad V(\\bar X)=8^2/25=2.56,\\quad SE=\\sqrt{2.56}=1.6')+
reveal(1,f('z=\\frac{\\bar x-\\mu}{\\sigma/\\sqrt n}=\\frac{117.6-120}{1.6}=-1.50'))+
reveal(2,split(curve('z',-4,-1.5),ztbl(2)+note('−1.50 より左は、＋1.50 より右と同じ。'))+
takeaway('P（平均が 117.6 分未満）＝ 0.06681 ≈ 0.0668')),
'The threshold is below the mean, so the answer should be smaller than half. Use symmetry, not one minus the small tail. Now take away the known population standard deviation.');

section('ポテトの重量','W07–11　教科書 pp.125–128, 132–136, 143–145, 203');
add('平均 142 g。確かめられる？','One sample, three decisions',note('学園祭の模擬店。ポテトを6袋買った。')+
reveal(1,weights()+note('母分散は未知。推定するのは、店全体の平均とばらつき。'))+'<small>授業用の架空データ</small>',
'Remember the fries from Week 11. This time we have six bags from a fictional stall. The sign claims a mean, not a guaranteed minimum. Assume a random independent sample from a normal population. Keep the same numbers on paper for the whole sequence.','fries');
add('推定の準備をせよ','Point estimation',
exam('05 A',3,'重量は正規分布に従い、母分散は未知。無作為に独立に選んだ6袋について、偏差平方和 S ＝ 120 g² が与えられている。',['母平均と母分散の点推定値を求めよ。母分散には不偏分散を用いよ。','標本平均の標準誤差の推定値と自由度を求めよ。'],f(F.var)+f('SE=\\hat\\sigma/\\sqrt n'))+weights()+note('S は二乗した差の合計。この後も使うので残しておく。'),
'Have students draw a line across the top of their scratch paper and reserve it for the reusable quantities. When the sum of squares is given, use it. The next table is a check, not extra work to do every time.');
add('同じ6袋から、次の計算に使う値を作る','Mean, unbiased variance and standard error',
split(table(['重量 g','平均との差','偏差²'],[...fries.map(x=>[x,x-146,(x-146)**2]),['合計 876','0',mark('120')]]),
f('\\bar x=\\frac{\\sum x_i}{n}=\\frac{876}{6}=146')+
reveal(1,f(F.var)+f('=\\frac{120}{6-1}=24\\ \\mathrm{g}^2'))+
reveal(2,f('SE=\\sqrt{\\frac{\\hat\\sigma^2}{n}}=\\sqrt{\\frac{24}{6}}=2\\ \\mathrm{g}')))+
reveal(2,bench()),'Read the three columns vertically. The centered differences sum to zero. Divide the squared total by five to estimate population variance. For the mean take the square root of 24 divided by six. Mark 146, 120, 5 and 2 on your paper.');
add('2種類の95%信頼区間を求めよ','Confidence intervals',
exam('05 B',6,'同じ6袋のデータを用いる。標本平均 146 g、不偏分散 24 g²、偏差平方和 120 g²。',['自由度と正の t 境界値を示し、母平均の区間を求めよ。','χ² の境界値を2つ示し、母分散の区間を求めよ。上下限は小数第2位までとし、単位も書け。'],f(F.mean)+f(F.chi))+
note('表は t、χ² の順。列見出しはすべて上側確率。')+
split(table(['ν','.050','.025'],[[4,'2.1318','2.7764'],[5,'2.0150','2.5706'],[6,'1.9432','2.4469']]),table(['ν','.975','.025'],[[4,'.4844','11.1433'],[5,'.8312','12.8325'],[6,'1.2373','14.4494']])),
'Six minutes. Write the target in the margin first. If it is the mean, use t because sigma is unknown. If it is variance, divide the squared total by two chi-square critical values. Use the row for degrees of freedom, not sample size.');
add('平均には t の境界を1つ使う','Mean confidence interval',bench()+f(F.mean)+
reveal(1,split(curve('t',-2.5706,2.5706),ttable()+note('両側 0.05 ÷ 2 ＝ 上側 0.025。自由度 5 の行。')))+
reveal(2,f('146\\pm 2.5706\\times2=146\\pm5.1412')+takeaway('母平均の95%信頼区間は 140.86 〜 151.14 g。')),
'The t table may have two headings. One tail .025 and two tails .05 identify the same column. Keep the margin unrounded until you have both endpoints. This estimates the mean of all bags, not where 95 percent of individual bags fall.');
add('分散には χ² の境界が2つ必要','Variance confidence interval',
given('自由度 5　　S ＝ Σ(xᵢ − x̄)² ＝ 120 g²　　列は上側確率')+
f(F.chi)+
reveal(1,split(curve('chi',.8312,12.8325),chiTable()+note('左端の右には 97.5%。右端の右には 2.5%。')))+
reveal(2,split('<div class="warm">'+f('120/12.8325\\approx9.35')+'</div>','<div class="cool">'+f('120/0.8312\\approx144.37')+'</div>')+
takeaway('大きい数で割ると下限。母分散の95%信頼区間は 9.35 〜 144.37 g²。')),
'Use the right-tail column labels. At the left cutoff 97.5 percent is to its right. The large orange cutoff gives the small lower bound because it divides the same 120. Compare the units with the previous slide.');
add('店の表示と異なると言えるか','Two-sided one-sample t test',
exam('05 C',4,'店は「母平均は 142 g」と表示している。正規母集団から独立に選んだ6袋の平均は146 g、不偏分散は24 g²。',['有意水準 5% の両側検定を行う。帰無仮説と対立仮説を記せ。','検定統計量を求め、臨界値と比較せよ。','帰無仮説を棄却できるか。店の表示に触れて一文で結論を書け。'],f(F.test))+ttable(),
'Insist on a sentence after the arithmetic. The wording “different” tells us to look at both ends, even though the observed mean happens to be higher. No claim about a shop’s motives follows from this test.');
add('4 g の差は、標準誤差の何倍？','Decision at the 5% level',bench()+
given(ja('帰無仮説')+' H₀　μ ＝ 142　　 '+ja('対立仮説')+' H₁　μ ≠ 142')+
split(f(F.test)+reveal(1,f('=\\frac{146-142}{\\sqrt{24/6}}=2'))+reveal(2,f('|2|<2.5706')),reveal(2,curve('t',-2.5706,2.5706,2)))+
reveal(3,takeaway('5%水準で H₀ は棄却できない。母平均が表示の 142 g と異なるとは言えない。')+note('142 g と証明されたわけではない。')),
'The mean is two standard errors above the sign. Two is still inside the cutoff of 2.5706, so the evidence is insufficient. Do not say we proved the claim. Keep the data fixed and change only the number on the sign.');
add('もし表示が 140 g だったら？','Same sample, different null hypothesis',
bench()+wings(140)+reveal(1,f('H_0:\\mu=140,\\quad H_1:\\mu\\ne140,\\qquad t=\\frac{146-140}{2}=3'))+
reveal(2,takeaway('｜3｜＞ 2.5706。5%水準で H₀ を棄却する。母平均は 140 g と異なる。')+
note('同じ両側検定なら、95%信頼区間の外にある値は 5% 水準で棄却される。')),
'The data have not moved. The claim has. The mean interval contains 142 but misses 140, exactly matching both decisions. This cross-check is for the matching two-sided test and interval, using unrounded bounds.');
section('回帰表の読み方','W12–13　教科書 pp.148–150, 190–195');
const reg=(h='')=>table(['14試合','係数','標準誤差','t','P値'],[['切片',h==='b'?mark(90):90,'3.404','26.44','<0.0001'],['ロス回数',h==='b'?mark('−1.00'):'−1.00','0.303','−3.305',h==='p'?mark('0.0063'):'0.0063']]);
const scatter=()=>{let g=line(50,16,50,245)+line(50,245,515,245);const x=n=>50+n*24.5,y=n=>245-(n-60)*6.8;
 [0,4,8,12,16].forEach(n=>g+=txt(x(n),268,n));[60,70,80,90].forEach(n=>g+=txt(26,y(n)+5,n));
 [-3,4,-7,5,1,-4,3,3,-4,1,5,-7,4,-3].forEach((r,i)=>{const v=4+i;g+=dot(x(v),y(90-v+r),6,green)});
 return svg(548,307,g+line(x(0),y(90),x(18),y(72),orange,3)+txt(285,299,'ボールロス（回）')+txt(110,23,'得点（点）'),'ボールロスと得点の負の傾き');};
add('出場時間が増えると、得点は？','From the NBA lab to printed output',
given('Week 12　講義で選んだ6選手。X は平均出場時間、Y は平均得点または平均アシスト数。')+
split(table(['出場時間の行','傾き b','P値','R²'],[['得点','0.5794','0.5843','8.1%'],['アシスト','0.6304','0.0406','69.0%']]),reveal(1,f('0.5843>0.05')+note('得点の傾きは5%水準で有意とは言えない。')+f('0.0406<0.05')+note('アシストの傾きは5%水準で有意。')))+
reveal(2,takeaway('予測は係数、当てはまりは R²、傾きの検定は説明変数の行の P値。'))+
note('NBA.com　2026–27シーズン・12月14日時点。選んだ6人での練習。'),
'This is the exact six-player comparison from Week 12. A positive slope alone is insufficient. A p-value assumes a zero population slope. It does not give the probability of that hypothesis. Now read a new table with a negative coefficient, without opening Excel.');

add('回帰表から予測と判断を行え','Reading regression output',
exam('06',5,'架空のチームの14試合。X はボールロスの回数、Y は得点。決定係数 0.4764、自由度修正済み決定係数 0.4328。',[
'切片と傾きを示し、推定回帰式を書け。','ロスが12回のときの予測得点と、ロスが3回増えたときの予測得点の変化を求めよ。','決定係数の意味を説明し、傾きが5%水準で有意か理由とともに答えよ。'],f('\\hat y=a+bx,\\quad \\Delta\\hat y=b\\Delta x'))+reg(),
'Five minutes. Read from the printed output. The unit of the change is points, not percent. Tell students to underline the exact table cell supporting each sentence.');
add('「何点か」と「何点変わるか」','Prediction and change',
reg('b')+split(scatter(),f('\\hat y=a+bx')+reveal(1,f('\\hat y=90-1.00x')+note('切片 90 点、傾き −1.00 点／回。'))+reveal(2,f('\\hat y(12)=90-12=78')+note('12回なら予測は 78 点。')))+
reveal(3,f('\\Delta\\hat y=b\\Delta x=(-1)\\times3=-3')+takeaway('ロスが3回多いと、予測得点は3点低い。')),
'Read down the coefficient column. Point to the predicted height on the line, then move three units to the right. The intercept cancels when subtracting two fitted values. We are comparing predictions, not establishing a cause.');
add('当てはまりと有意性を分けて書く','R-squared and the slope test',
given('得点 Y とボールロス X　　R² ＝ 0.4764　　補正 R² ＝ 0.4328')+
reg('p')+
reveal(1,f('R^2=0.4764\\ \\longrightarrow\\ 47.64\\%')+note('14試合の得点のばらつきの約48%を、ロス回数を使った回帰式で説明できる。'))+
reveal(2,f('p=0.0063<0.05')+takeaway('母回帰係数が 0 という帰無仮説を棄却する。傾きは5%水準で有意。')+note('ロスが得点低下の原因だとは、この表だけでは断定できない。')),
'Use ordinary R Square when asked for the coefficient of determination. It is not a success probability. Read the p-value from the predictor row, not the intercept. A small p-value need not mean a large effect. Now remove the topic labels for a timed check.');
section('公式選び','W01–13　個人演習　・　学園祭の架空データ');
const cases=[
 {
  prompt:'来場者300人。*バス利用者80人のうち*32人がライブを見た。バス利用者の観覧率は？',
  name:'条件付き確率',en:'Conditional probability',
  formula:'P(B\\mid A)=\\frac{P(A\\cap B)}{P(A)}',
  setup:'\\frac{32/300}{80/300}=\\frac{32}{80}',
  why:'A はバス利用、B はライブ観覧。「のうち」で対象が80人に絞られる。',
  script:'Cover everyone who did not come by bus. Among the remaining 80, how many saw the show? The word “among” chooses the denominator.'
 },{
  prompt:'くじは毎回独立。当選率20%。*5回のうちちょうど2回*当たる確率は？',
  name:'二項分布',en:'Binomial distribution',
  formula:F.bin,setup:'\\binom{5}{2}(0.2)^2(0.8)^3',
  why:'回数も当選率も一定。どの2回で当たるか、すべての組み合わせを数える。',
  script:'A win on the first two draws is only one arrangement. The combination counts all possible positions of the two wins. Exactly two needs one probability.'
 },{
  prompt:'スープの量は平均200 mL、母標準偏差8 mLの正規分布。独立に選んだ*16杯の平均*が197 mLのときの z 値は？',
  name:'標本平均の標準化',en:'Z-score of a sample mean',
  formula:F.avg,setup:'z=\\frac{197-200}{8/\\sqrt{16}}',
  why:'1杯なら分母は8。16杯の平均なので、分母は標準誤差になる。',
  script:'Point to sixteen cups. The spread of a single serving is eight, but an average moves less. The population standard deviation is known, so use z.'
 },{
  prompt:'入場券を独立に3,000回読み取る。*エラー率は毎回0.001*。エラーが0回の確率を近似せよ。',
  name:'ポアソン近似',en:'Poisson approximation',
  formula:'\\mu=np,\\quad P(X=0)=e^{-\\mu}',setup:'e^{-3000\\times0.001}',
  why:'回数が多く、エラーはまれ。平均回数を求め、表の0回の行を読む。',
  script:'This is also a binomial count. Many attempts, a tiny probability and the request for an approximation point to Poisson. Look up row zero in the column for np. The exact binomial expression is a useful comparison.'
 },{
  prompt:'待ち時間 x 分と満足度の回帰式で、切片は90、傾きは−1.5。待ち時間が4分増えると、予測値は*何点変わる*？',
  name:'回帰式と予測値の変化',en:'Change in a prediction',
  formula:'\\Delta\\hat y=b\\,\\Delta x',setup:'\\Delta\\hat y=(-1.5)\\times4',
  why:'2つの予測値を引くと切片は消える。傾きのマイナスは残す。',
  script:'Ask them to cross out 90 on their paper. Both predictions contain the same intercept. We need the change, so keep the negative sign and multiply the slope by four.'
 },{
  prompt:'たこ焼きの重さは正規分布に従い、母分散は未知。独立な9個の平均は24 g、不偏分散は4 g²。*母平均の95%信頼区間*は？',
  name:'母平均の信頼区間',en:'Student’s t interval for a mean',
  formula:F.mean,setup:'24\\pm t_{0.025,8}\\sqrt{\\frac{4}{9}}',
  why:'母分散が未知なので t を使う。自由度は8。両側の5%を半分ずつに分ける。',
  script:'The variance in the question was estimated from the sample. The target is the mean, so use t rather than chi-square. Find eight degrees of freedom and a right tail of .025. Now put the formulas away and solve the mixed challenge.'
 }
];
const prompts=cases.map(({prompt},i)=>'<li><span>'+ja(prompt).replace(/\*([^*]+)\*/,'<mark>$1</mark>')+'</span></li>').join('');
const choiceIntro='<div class="choice-start"><strong>最初の式だけ、紙に書こう。</strong>'+note('1問30秒。計算は不要。')+
 '<div class="task"><button class="timer" data-min="3" title="開始・一時停止">▷ 3:00</button><button class="reset" aria-label="タイマーをリセット">↺</button></div></div>';
const choices=cases.map(({name,en,formula,setup,why},i)=>reveal(i+1,
 '<h2>'+ja(name)+'</h2><small lang="en">'+en+'</small>'+f(formula)+f(setup,'cool')+note(why))).join('');
add('学園祭の6問、どの公式を使う？','Choose the formula',
 '<div class="choice-grid"><ol>'+prompts+'</ol><div class="choice-focus" aria-live="polite">'+choiceIntro+choices+'</div></div>',
 'Three minutes. Close the sheet. For each problem, write just the first equation and circle the words that made you choose it. No arithmetic. Then advance one at a time.','choice');
function focusChoice(){
 const card=stage.querySelector('.choice-focus');
 if(!card)return;
 const items=stage.querySelectorAll('li');
 card.querySelector('.choice-start').hidden=step!==0;
 if(step)pauseTimer?.();
 items.forEach((el,i)=>el.classList.toggle('current',i===step-1));
 card.querySelectorAll('[data-k]').forEach(el=>{
   el.hidden=+el.dataset.k!==step;
   el.setAttribute('aria-hidden',el.hidden);
 });
 if(step&&innerWidth<=800){
   items[step-1].append(card);
   items[step-1].scrollIntoView({block:"start"});
 }
 else if(card.parentNode!==stage.querySelector('.choice-grid'))stage.querySelector('.choice-grid').append(card);
}

section('総合演習','W01–13　独自の練習問題');
add('10分間、公式を見ずに解く','Mixed practice · Calculator and paper',
exam('07',10,'途中式も残す。各問は独立。解きやすいものから始めよう。',[
'抽選に独立に3回参加する。当選確率は毎回 0.4。少なくとも1回当たる確率を小数第4位まで求めよ。',
'正規母集団から独立に抽出した5匹の魚。平均 52 kg、偏差平方和 80 kg²、母分散は未知。母平均の95%信頼区間を求め、母平均 47 kg という仮説を両側5%で検定せよ。上側 2.5% の t 値は自由度4で 2.7764、自由度5で 2.5706。',
'学習時間（時間）から得点を予測した。切片 48、傾き 2.5、R² ＝ 0.36、傾きの P値 0.08。8時間の予測得点と、傾きの5%水準での有意性を答えよ。']),
'Ten uninterrupted minutes. No formula sheet. Leave each person to choose the method. With one minute left, ask them to check the signs, units and written conclusions, then continue to the three short debriefs.');
add('抽選で1回以上当たる確率','Complement',
given('独立な3回の抽選。1回の当選確率は 0.4。')+
split(bars([.216,.432,.288,.064],[1,2,3],1.2),f('P(X\\ge1)=1-P(X=0)')+reveal(1,f('=1-(1-0.4)^3')+takeaway('1 − 0.216 ＝ 0.7840')))+note('「少なくとも1回」の反対は、3回とも外れること。'),
'One subtraction is enough. The three green bars give the same result as one minus the gray bar. Keep the trailing zero when four places are requested.');
add('5匹から母平均を推定する','Mean interval and test',
given('n ＝ 5　　標本平均 52 kg　　偏差平方和 80 kg²　　H₀　μ ＝ 47　　H₁　μ ≠ 47')+
split(f('SE=\\sqrt{\\frac{S}{(n-1)n}}=\\sqrt{\\frac{80}{4\\times5}}=2'),
reveal(1,f('\\bar x\\pm t_{0.025,4}\\,SE=52\\pm2.7764(2)')+takeaway('母平均の95%信頼区間は 46.45 〜 57.55 kg。')))+
reveal(2,split(curve('t',-2.7764,2.7764,2.5),f('t=\\frac{52-47}{2}=2.5')+note('｜2.5｜＜ 2.7764'))+takeaway('5%水準で棄却できない。母平均が47 kgと異なるとは言えない。')),
'The fish from Week 8 are back. First divide 80 by four, then divide 20 by five, then take the square root. The claimed mean falls inside the interval. Two and a half sounds large, but with four degrees of freedom it is not outside the boundary.');
add('8時間なら何点？　傾きは有意？','Prediction and significance',
given('切片 48　　傾き 2.5 点／時間　　R² ＝ 0.36　　傾きの P値 0.08')+
split(reveal(1,svg(440,240,line(45,14,45,190)+line(45,190,416,190)+line(45,164,390,26,green,4)+line(295,64,295,190,orange,2,'4 4')+dot(295,64,7,orange)+txt(22,168,'48')+txt(295,215,'8 時間')+txt(282,43,'68 点',orange),'学習時間と得点の予測線')),
f('\\hat y=a+bx')+reveal(1,f('=48+2.5(8)=68')))+
reveal(2,f('0.08>0.05')+takeaway('傾きが 0 という帰無仮説は棄却できない。学習時間と得点に有意な直線関係があるとは言えない。')),
'A fitted line can still give a numerical prediction when its slope is not significant. That is why the two answers can coexist. Do not convert failure to reject into proof of no effect.');
add('最後の1分に見直すこと','Final check',
'<ol class="last"><li>「〜のうち」の集団を分母にしたか。</li><li>1個の値と標本平均で、分母を変えたか。</li><li>分散の単位は二乗か。区間の下限は上限より小さいか。</li><li>検定は比較式と、問題の言葉に戻した結論を書いたか。</li></ol>'+
note('練習は、まず公式シートを閉じて。迷ったところだけ開いて、もう一度解こう。')+
'<a class="sheet" href="review.pdf" target="_blank" rel="noopener">復習用の公式シートを開く ↗</a>',
'Give everyone one minute to identify one error and rewrite the answer. For study, fold the sheet over the examples and rebuild the formulas from memory. Confirm final instructions in UNIPA. The study sheet stays outside the examination room.');
const stage=$('#stage'),box=$('#drawer');
let page=0,step=0,limit=0,clock,pauseTimer;
function draw(){
 const s=slides[page];
 document.title='総合復習 '+(page+1)+' · '+s.name;
 $('#chapter').textContent=s.chapter;
 stage.className=s.style;
 stage.innerHTML='<section>'+title(s.name,s.english)+'<div class="body">'+s.body+'</div><div class="ref">'+s.ref+'</div></section>';
 stage.querySelectorAll('li,.given,.answer,.body p:not(.given)').forEach(el=>{
   if(!el.querySelector('ruby,math,a,svg,span,b'))el.innerHTML=ja(el.textContent);
 });
 limit=Math.max(0,...Array.from(stage.querySelectorAll('[data-k]'),el=>+el.dataset.k));
 $('#number').textContent=(page+1)+' / '+slides.length;
 history.replaceState(null,'','#'+(page+1));
 stage.scrollTop=0;
 clearInterval(clock);
 pauseTimer=null;
 const button=stage.querySelector('.timer');
 if(button){
  let left,until=0;
  const paint=()=>{button.textContent=(until?'Ⅱ ':'▷ ')+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');button.style.setProperty('--done',(left/(button.dataset.min*60)*360)+'deg')};
  const reset=()=>{left=+button.dataset.min*60;until=0;clearInterval(clock);paint()};
  pauseTimer=()=>{if(until){until=0;clearInterval(clock);paint()}};
  reset();stage.querySelector('.reset').onclick=reset;
  button.onclick=()=>{if(until||!left){if(!left)reset();clearInterval(clock);until=0;paint();return}
   until=Date.now()+left*1000;paint();clock=setInterval(()=>{left=Math.max(0,Math.ceil((until-Date.now())/1000));if(!left){until=0;clearInterval(clock)}paint()},250)};
 }
}
function update(){
 step=Math.min(step,limit);
 stage.querySelectorAll('[data-k]').forEach(el=>{el.classList.toggle('waiting',+el.dataset.k>step);el.setAttribute('aria-hidden',+el.dataset.k>step)});
 focusChoice();
 $('#dots').innerHTML=Array.from({length:limit},(_,i)=>'<i class="'+(i<step?'done':'')+'"></i>').join('');
 $('#back').disabled=!page&&!step;
 $('#next').disabled=page===slides.length-1&&step===limit;
 if(step>0){const el=stage.querySelector('[data-k="'+step+'"]');if(el&&el.getBoundingClientRect().bottom>stage.getBoundingClientRect().bottom)el.scrollIntoView({block:'nearest'})}
 else stage.scrollTop=0;
}
function fit(){
 stage.classList.remove("compact","dense");
 const eqs=stage.querySelectorAll('.eq');
 eqs.forEach(eq=>eq.style.removeProperty('font-size'));
 if(innerWidth<=800){
   eqs.forEach(eq=>{
     if(eq.clientWidth&&eq.scrollWidth>eq.clientWidth)
       eq.style.fontSize=Math.max(14,parseFloat(getComputedStyle(eq).fontSize)*eq.clientWidth/eq.scrollWidth*.98)+'px';
   });
   return;
 }
 for(const c of ["compact","dense"]){
   if(stage.scrollHeight<=stage.clientHeight+1)break;
   stage.classList.add(c);
 }
}
stage.addEventListener("toggle",()=>{if(innerWidth<=800)fit()},true);
window.addEventListener('resize',()=>{focusChoice();fit()});
document.fonts.ready.then(fit);
function goto(i,k=0){page=Math.max(0,Math.min(slides.length-1,i));step=k;draw();fit();update()}
function move(delta){if(step+delta>=0&&step+delta<=limit){step+=delta;update()}else if(slides[page+delta])goto(page+delta,delta>0?0:Infinity)}
$('#back').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
$('#first').onclick=()=>goto(0);$('#end').onclick=()=>goto(slides.length-1);
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
$('#drawer .close').onclick=()=>box.close();
$('#toc').onclick=()=>{
 const d=box.querySelector('div');
 d.innerHTML='<h2>総合復習</h2>'+slides.map((s,i)=>(s.chapter!==slides[i-1]?.chapter?'<h3>'+s.chapter+'</h3>':'')+'<button data-go="'+i+'" class="'+(page===i?'here':'')+'">'+String(i+1).padStart(2,'0')+'　'+s.name+'</button>').join('');
 d.querySelectorAll('button').forEach(b=>b.onclick=()=>{box.close();goto(+b.dataset.go)});
 box.showModal();d.querySelector('.here').scrollIntoView({block:'nearest'});
};
$('#n').onclick=()=>{box.querySelector('div').innerHTML='<h2>'+slides[page].name+'</h2><p lang="en">'+(stage.classList.contains('choice')&&step?cases[step-1].script:slides[page].notes)+'</p>';box.showModal()};
document.addEventListener('keydown',e=>{
 if(box.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowRight'||(e.key===' '&&!e.target.closest('button,summary,a'))){e.preventDefault();move(1)}
 if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}
 if(e.key==='Home')goto(0);
 if(e.key==='End')goto(slides.length-1);
});
let finger;
stage.addEventListener('touchstart',e=>{finger=e.touches.length===1&&!e.target.closest('button,summary,a,.scroll')?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{if(!finger||e.touches.length)return;const p=e.changedTouches[0],dx=finger.clientX-p.clientX,dy=finger.clientY-p.clientY;finger=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))move(Math.sign(dx))},{passive:true});
const openHash=()=>goto((parseInt(location.hash.slice(1),10)||1)-1);
window.addEventListener('hashchange',openHash);openHash();
})();
