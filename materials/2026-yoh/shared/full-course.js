// Preserve the lecture's original order. [page, demo] makes the corresponding
// interactive review exercise available on that original lecture scene.
window.fullLecturePlans = {
  1: {
    total:58, sections:[[1,'モンティ・ホール'],[11,'推測統計・無作為抽出'],[25,'事象と確率'],[43,'確率の公理と加法'],[49,'条件付き確率と独立']],
    reveals:['2>3>4','12>13>14>15>16>17>18>19>20>21','27>28>29>30','38>39>40>41>42'],
    demos:[[5,1],[5,2],[21,3],[36,5],[55,9],[58,10],[58,12]]
  },
  2: {
    total:30, sections:[[1,'くじ・確率変数'],[10,'期待値'],[15,'ルーレット'],[19,'確率分布・AL']],
    demos:[[4,2],[11,4],[13,6],[18,7],[25,8],[30,10],[30,11]]
  },
  3: {
    total:38, sections:[[1,'NBA・成功の回数'],[7,'組合せと二項分布'],[23,'到着とポアソン分布'],[38,'AL']],
    challenges:[10,21,36],
    demos:[[8,3],[16,7],[20,9],[31,14],[35,18]]
  },
  4: {
    total:47, sections:[[1,'AIコンパニオン'],[9,'二項分布・復習'],[20,'クマの出現日とポアソン近似'],[33,'配送・ガチャ・検品'],[42,'ALと追加演習']],
    challenges:[3,6,16,22,25,33,36,39],
    demos:[[5,4],[8,6],[27,10],[32,11]]
  },
  5: {
    total:75, sections:[[1,'写真判定と1秒'],[9,'確率密度と面積'],[25,'正規分布と標準化'],[43,'上側確率表'],[60,'試験形式とAL']],
    challenges:[34,36,49,52,55,58,60,62],
    reveals:['37>38>39>40>41>42','45>46>47>48','63>64>65>66>67>68','69>70>71>72>73>74'],
    demos:[[4,3],[19,5],[24,7],[28,10],[42,12],[48,13],[57,14]]
  },
  6: {
    total:76, sections:[[1,'ガルトンボードと中心極限定理'],[19,'標本平均の標準化'],[34,'Curry・不偏分散・t'],[62,'t分布表'],[70,'χ²とAL']],
    challenges:[32,51,56,68], reveals:['8>9>10>11>12>13','52>53>54>55','57>58>59'],
    demos:[[1,2],[13,3],[63,14],[74,17]]
  },
  7: {
    total:82, sections:[[1,'1秒チャレンジ'],[7,'標本平均と不偏分散'],[31,'正規分布表'],[52,'3つの標準化'],[70,'AL'],[73,'任意：反応速度ゲーム']],
    challenges:[21,47,75], reveals:['15>16>17>18','22>23>24>25','48>49>50','54>55>56>57>58','61>62>63>64','65>66>67>68','76>77>78>79>80>81>82'],
    demos:[[2,2],[18,6],[51,14],[69,13]]
  },
  8: {
    total:55, sections:[[1,'ニュース：世界から日本へ'],[11,'前回の復習とマグロ'],[25,'不偏性・有効性・一致性'],[40,'母平均と母分散の点推定'],[52,'20分クイズとAL']],
    challenges:[23,48,52], reveals:['26>27>28>29','35>36>37','43>44>45>46','49>50'],
    demos:[[3,2],[18,6],[37,12],[39,13],[46,15]]
  },
  10: {
    total:31, sections:[
      [4,'区間推定',[4]],
      [8,'電池の平均寿命：Z',[8,7,9,10,11]],
      [13,'練習の平均得点：t',[13,15,14,6,17,16,18,19,20]],
      [21,'マグロの重さの分散：χ²',[21,22,23,24,25,26]],
      [28,'Z・t・χ²の使い分け',[28,5,31]],
      [29,'ALとUNIPA',[29,30]]
    ],
    challenges:[10,18,25], demos:[[5,2],[11,5],[24,16]]
  },
  11: {
    total:38, sections:[[1,'紅茶と仮説検定'],[8,'仮説・有意水準・棄却域'],[15,'母平均の検定'],[20,'p値と信頼区間'],[27,'母比率の差とAL']],
    challenges:[24,33], demos:[[2,1],[14,3],[19,6],[22,7],[31,11]]
  },
  12: {
    total:57, coreReveals:['23>25'],
    shortcuts:{
      12:'残差と最小二乗法',17:'チャレンジ 1　予測式',18:'解説　5分の差',
      20:'R² の計算',26:'実験　変数を替える',28:'チャレンジ 2　当てはまり',29:'解説　2本の比較',
      57:'得点とアシストの P値',53:'t 分布で確かめる',
      33:'Excel の入力範囲',34:'チャレンジ 3　回帰分析',35:'解説　出力の読み方',38:'6人と495人の比較',
      43:'AL　気温とアイスの支出',55:'係数と P値の転記先'
    },
    core:[
      [1,'6選手と回帰直線',[1,2,54,8,12,14,15,17,18]],
      [19,'当てはまりと R²',[19,20,23,26,27,28,29]],
      [52,'傾きの検定と P値',[52,57,53]],
      [30,'Excel 実習 · 495人',[30,32,33,34,35,36,37,38]],
      [56,'期末試験形式クイズ・AL',[56,43,55]]
    ],
    sections:[[1,'出場時間と得点',[1,2,3,47,5,6,54]],[7,'回帰式・最小二乗法'],[14,'得点の予測',[14,15,16,17,18]],[19,'平均と直線・決定係数'],[23,'得点からアシストへ'],[27,'R² を計算して比べる',[27,28,29]],[51,'Excelと傾きの検定',[51,52,57,53]],[30,'Excel 演習・NBA 495人'],[35,'回帰出力と答え合わせ'],[39,'自分のデータ'],[43,'期末対策とAL',[45,46,56,43,55,44]]],
    challenges:[17,28,34,45], demos:[[6,2],[12,6],[21,10],[26,11]]
  },
  13: {
    total:43, sections:[[1,'結果の解釈'],[5,'単位・係数・モデルの選択'],[15,'疑似相関と母集団'],[23,'総合復習と練習問題'],[42,'期末試験']],
    challenges:[27,32,38], demos:[[8,3],[10,4],[12,5],[13,6],[14,7],[17,8],[24,13],[35,11]]
  }
};

window.completeLecture = (week, review) => {
  if (week === 11 && window.StatsWeek11) return window.StatsWeek11.lecture();
  const plan = window.fullLecturePlans[week];
  if (!plan) return review;
  const nativeSlides = review.sections.flatMap(section => section.items);
  const insertions = new Map();
  for (const [page, demo] of plan.demos) {
    const items = insertions.get(page) || [];
    items.push({...nativeSlides[demo - 1],catalogMode:`demo-${demo}`});
    insertions.set(page, items);
  }
  const route = plan.core && !new URLSearchParams(location.search).has("extended") ? plan.core : plan.sections;
  const reveals = route === plan.core ? plan.coreReveals : plan.reveals;
  const sequences = new Map((reveals || []).map(sequence => [parseInt(sequence, 10), sequence]));
  const sections = route.map(([first, title, order], i) => {
    const end = (route[i+1]?.[0] || plan.total + 1) - 1;
    const items = [];
    const grouped = new Set();
    for (const page of order || Array.from({length:end-first+1},(_,j)=>first+j)) {
      if (grouped.has(page)) continue;
      const pages = (sequences.get(page) || String(page)).split('>').map(Number);
      const exercises = pages.flatMap(original => insertions.get(original) || []);
      const worked = Boolean(plan.challenges?.includes(page - 1));
      items.push({pages,exercises,worked});
      pages.forEach(original => grouped.add(original));
    }
    return {title, items};
  });
  if (week === 10) {
    const game = 'https://statsb-live-stopwatch.ykawano421126.chatgpt.site/runner';
    const furigana = window.CourseRuby;
    const commuteArt = "          ________________________\n      ___/_______________________/|\n     |    MINAMI-KASHIWA STA.   | |\n ____|==========================|_|\n |JR | []  []  []  []  []  []   | |\n |___|====+==========+===========|/\n     |    | EAST EXIT|    _______|\n ____|____|__________|___/__/__/___\n\n  [ 1 ]\n    |      ________________________\n    |    _/ TOBU BUS  /  REITAKU  |\n    |   /_[][]_[][]__[][]___/_____|\n    |   |       ||        |   o  ||\n    |   |=======||========|======||\n    |   |____@__||________@______|/\n ___|________@____________@________";
    const mean = String.raw`\bar X`;
    const lowerColor = '#a34a22', upperColor = '#20645d';
    const chiCurve = () => {
      const {chiPdf,chiq} = window.FutureStats;
      const df = 4, left = chiq(.975,df), right = chiq(.025,df), end = 24;
      const axis = 126;
      const x = v => 95 + v*25;
      const y = v => axis - 570*chiPdf(v,df);
      const points = (start,stop) => Array.from({length:81},(_,i) => {
        const v = start+(stop-start)*i/80;
        return x(v).toFixed(2)+','+y(v).toFixed(2);
      }).join(' ');
      const area = (start,stop,color) =>
        '<polygon points="'+x(start)+','+axis+' '+points(start,stop)+' '+x(stop)+','+axis+'" fill="'+color+'"/>';
      const boundary = (value,color,subscript) => '<g fill="'+color+'">'+
        '<path d="M'+x(value)+' '+y(value)+'V'+(axis+5)+'" stroke="'+color+'" stroke-width="2"/>'+
        '<text x="'+x(value)+'" y="151" font-size="19" font-weight="750">'+value.toFixed(4)+'</text>'+
        '<text x="'+x(value)+'" y="174" font-size="17">χ²<tspan dy="5" font-size="12">'+subscript+'</tspan><tspan dy="-5">(4)</tspan></text></g>';
      return '<figure class="w10-chi-curve"><svg viewBox="0 0 720 183" role="img" '+
        'aria-label="自由度4のカイ二乗分布。左2.5%は青緑で境界0.4844、右2.5%はオレンジで境界11.1433。中央は95%。">'+
        area(0,left,'#83b8ae')+area(left,right,'#e4eae7')+area(right,end,'#e6a776')+
        '<path d="M95 126H705l-7 -4m7 4l-7 4" stroke="#697f81" fill="none"/>'+
        '<polyline points="'+points(0,end)+'" fill="none" stroke="#224249" stroke-width="2.2"/>'+
        '<g text-anchor="middle" font-size="18" fill="#224249"><text x="220" y="102" font-weight="750" font-size="27">95%</text>'+
        '<text x="93" y="117" text-anchor="end" font-size="14">0</text><text x="703" y="151">χ²</text>'+
        '<g fill="'+upperColor+'"><text x="39" y="55" font-weight="750">2.5%</text>'+
        '<path d="M57 63L79 63L102 119" fill="none" stroke="'+upperColor+'" stroke-width="1.5"/></g>'+
        '<g fill="'+lowerColor+'"><text x="451" y="92" font-weight="750">2.5%</text>'+
        '<path d="M448 99L425 121" fill="none" stroke="'+lowerColor+'" stroke-width="1.5"/></g>'+
        boundary(left,upperColor,'0.975')+boundary(right,lowerColor,'0.025')+'</g></svg></figure>';
    };
    const zLookup = () => {
      const {normalPdf,normalCdf} = window.FutureStats;
      const cutoff = 1.96;
      const baseline = 93;
      const x = z => 240 + z * 61;
      const y = z => baseline - 195 * normalPdf(z);
      const points = (a,b) => Array.from({length:49},(_,i)=>{
        const z = a+(b-a)*i/48;
        return x(z).toFixed(2)+','+y(z).toFixed(2);
      }).join(' ');
      const area = (a,b,fill) => '<polygon points="'+x(a)+','+baseline+' '+points(a,b)+' '+x(b)+','+baseline+'" fill="'+fill+'"/>';
      const tick = (z,label) => '<path d="M'+x(z)+' '+y(z)+'V'+(baseline+5)+'" stroke="currentColor"/>'+
        '<text x="'+x(z)+'" y="118">'+label+'</text>';
      return '<div class="w10-z-proof">'+
        '<svg viewBox="0 0 480 124" role="img" aria-label="標準正規分布。−1.96と1.96の間は95%。外側は左右それぞれ2.5%。">'+
        area(-3.7,-cutoff,'#e8b386')+area(-cutoff,cutoff,'#e8f0e9')+area(cutoff,3.7,'#e8b386')+
        '<polyline points="'+points(-3.7,3.7)+'" fill="none" stroke="currentColor" stroke-width="2"/>'+
        '<path d="M12 93H468" stroke="currentColor"/>'+
        '<g text-anchor="middle" font-size="17">'+tick(-cutoff,'−1.96')+tick(cutoff,'1.96')+
        '<text x="240" y="68" font-size="25" font-weight="700">95%</text>'+
        '<g fill="#a65226"><path d="M63 76l27 12M417 76l-27 12" stroke="#a65226" fill="none"/>'+
        '<text x="58" y="70">2.5%</text><text x="422" y="70">2.5%</text></g></g></svg>'+
        '<div class="w10-z-lookup"><p class="w10-z-tail">(100% − 95%) ÷ 2 = <strong>2.5%</strong></p>'+
        '<a href="../week05/normal-upper-tail-table.html?p" target="_blank" rel="noopener">'+furigana('標準正規分布表')+' <small>Right-tail Z table ↗</small></a>'+
        '<table aria-label="標準正規分布表の抜粋"><thead><tr><th scope="col">z</th>'+
        [0.05,0.06,0.07].map(col=>'<th scope="col"'+(col===0.06?' class="w10-z-column"':'')+'>'+col.toFixed(2)+'</th>').join('')+
        '</tr></thead><tbody><tr><th scope="row" class="w10-z-row">1.9</th>'+
        [1.95,cutoff,1.97].map(z=>'<td'+(z===cutoff?' class="w10-z-cell"':'')+'>'+(1-normalCdf(z)).toFixed(5)+'</td>').join('')+
        '</tr></tbody></table><p>行 1.9 ＋ 列 0.06 ＝ <strong>1.96</strong></p></div></div>';
    };
    const beats = ({source, title, context, pieces, book, follow, explanation={}}) => {
      const group = sections.find(section => section.items.some(item => item.pages?.[0] === source));
      const i = group.items.findIndex(item => item.pages?.[0] === source);
      const render = focus => '<div class="w10-formula-beats"><p class="w10-formula-case">'+furigana(context)+'</p><h2>'+furigana(title)+'</h2>'+
        '<div class="w10-equation-line '+(focus<0?'whole':'focused')+'" role="group" aria-label="公式">' +
        pieces.map(([tex, label,,color],row) => '<div class="w10-equation-part'+(row===focus?' in-focus':'')+'"'+
          (color?' style="--w10-formula-part:'+color+'"':'')+'>'+
          '<div class="w10-math-term">\\('+tex+'\\)</div><div class="w10-pointer"'+(row!==focus?' hidden':'')+'><span class="w10-pointer-label">'+furigana(label)+'</span></div></div>').join('') +
        '</div>'+(explanation[focus]?.() || '')+'</div>';
      group.items.splice(i,1,...[-1,...follow].map(focus => ({
        ...(focus<0?{sourcePage:source}:{}), title:focus<0?title:title+'：'+pieces[focus][1], book, theme:'w10-cumulative',
        html:render(focus),
        notes:focus<0?'Read the whole formula in the context of the example. Advance to isolate one part at a time.':pieces[focus][2]
      })));
    };
    beats({
      source:7, title:'母平均の95%信頼区間：Z', context:'ロボット電池：16個の平均は200時間。母標準偏差は8時間と既知。',
      book:'134 脚注1・202', follow:[0,2], explanation:{2:zLookup},
      pieces:[
        [mean,'区間の中心：標本平均','The center comes from the 16 sampled batteries: 200 hours. It is a point estimate of the population mean.'],
        [String.raw`\pm`,'',''],
        [String.raw`1.96\sqrt{\frac{\sigma_x^2}{n}}`,'誤差の幅：既知のσを使う','Point to the middle 95% of the standard normal curve. The other 5% splits equally: 2.5% on each side. In the right-tail Z table, find 0.02500 in the body and read back to row 1.9 and column 0.06. That gives +1.96 on the right and, by symmetry, −1.96 on the left. The 1.96 comes from the requested confidence level, not from the battery data. Multiply it by the standard error, 8/√16 hours.']
      ]
    });
    beats({
      source:14, title:'母平均の95%信頼区間：t', context:'シュート練習：18、19、20、21、22点。母分散は未知。',
      book:'133〜134', follow:[2,3],
      pieces:[
        [mean,'',''],
        [String.raw`\pm`,'',''],
        [String.raw`t_{0.025}(n-1)`,'t分布表から読む値','Instead of 1.96, use the t cutoff for four degrees of freedom and a right tail of 0.025.'],
        [String.raw`\sqrt{\frac{\widehat{\sigma_x^2}}{n}}`,'標準誤差：帽子は標本からの推定','The unknown population variance is replaced by the unbiased estimate from these five scores. Point to the hat; now calculate this part.']
      ]
    });
    beats({
      source:23, title:'母分散の95%信頼区間：χ²', context:'マグロ売場A：5尾。平均との差の二乗和は20 kg²。',
      book:'135〜136', follow:[1,3], explanation:{3:chiCurve},
      pieces:[
        [String.raw`[`,'',''],
        [String.raw`\frac{\sum(X_i-\bar X)^2}{{\color{${lowerColor}}\chi^2_{0.025}(n-1)}}`,'下限：大きいχ²値で割る','The five fish give a squared-deviation sum of 20. The right chi-square cutoff is larger, so dividing by it gives the smaller variance bound.',lowerColor],
        [String.raw`,`,'',''],
        [String.raw`\frac{\sum(X_i-\bar X)^2}{{\color{${upperColor}}\chi^2_{0.975}(n-1)}}`,'上限：小さいχ²値で割る','The blue-green denominator is the cutoff on the left of the χ² curve. The orange denominator is the cutoff on the right. Both tails have area 2.5%. The table subscripts count to the right of each cutoff, so the left cutoff has 97.5% to its right.',upperColor],
        [String.raw`]`,'','']
      ]
    });
    const chiExcerpt = ({kind,bound,tail,columns,explanation}) =>
      '<figure class="w10-chi-excerpt '+kind+'"><figcaption><b>'+furigana(bound)+'</b><small>'+explanation+'</small></figcaption>'+
      '<table aria-label="'+bound+'に使うカイ二乗分布表の抜粋"><thead><tr><th scope="col">'+furigana('自由度')+'</th>'+
      columns.map(a=>'<th scope="col"'+(a===tail?' class="w10-chi-col"':'')+'>'+a+'</th>').join('')+
      '</tr></thead><tbody>'+[3,4,5].map(df=>'<tr'+(df===4?' class="w10-chi-row"':'')+'><th scope="row">'+df+'</th>'+
        columns.map(a=>'<td'+(a===tail?' class="w10-chi-col"':'')+'>'+window.FutureStats.chiq(a,df).toFixed(4)+'</td>').join('')+'</tr>').join('')+
      '</tbody></table></figure>';
    const variance = sections.find(section => section.items[0]?.pages[0] === 21);
    variance.items.splice(variance.items.findIndex(item => item.pages?.[0] === 24),0,{
      title:'面積は同じ。横の長さは違う。', anchor:'variance-tail-shape', theme:'w10-chi-tail-story',
      html:'<h2>面積は同じ。横の長さは違う。</h2>'+chiCurve()+
        '<p class="w10-chi-tail-caption">χ²は二乗を足した値。<b>0</b> より左には行かず、右には長くのびる。</p>'+
        '<p class="w10-chi-tail-caption">端から <b>2.5%</b> の面積をとる。右のすそは低いので、同じ面積に横の長さが必要。</p>',
      notes:'Ask: If I cut 2.5% of the area off each end, must the two cuts land the same distance from the peak? Point to zero: a sum of squares cannot be negative. The right end is a long, low tail. A long, thin sliver can have the same area as a much shorter slice on the left. We match areas, not horizontal distances. Now read the two cuts from the right-tail table.'
    },{
      title:'χ²分布表：売場Aの二つの境界', anchor:'variance-lookup', theme:'w10-chi-lookup',
      html:'<h2>'+furigana('χ²分布表')+'</h2><p class="english">Right-tail chi-square table</p>'+
        '<p class="w10-chi-context">マグロ5尾で、'+furigana('自由度')+'は <b>5 − 1 = 4</b>。中央95%の外側は、左右2.5%ずつ。</p>'+
        '<div class="w10-chi-excerpts">'+
        chiExcerpt({kind:'w10-chi-lower',bound:'分散の下限',tail:.025,columns:[.05,.025,.01],explanation:'右の境界：右側に 0.025'})+
        chiExcerpt({kind:'w10-chi-upper',bound:'分散の上限',tail:.975,columns:[.99,.975,.95],explanation:'左の境界：右側に 1 − 0.025 = 0.975'})+
        '</div><p class="w10-chi-note">列は右側の面積。次に、二乗和 <b>20</b> を、各交点の値で割る。</p>'+
        '<a class="w10-chi-link" href="../shared/chi-table.html?p" target="_blank" rel="noopener">'+furigana('χ²分布表の全体を見る')+' ↗</a>',
      notes:'Use row 4 in both excerpts. The area to the right of the right cutoff is 0.025: row 4 and column 0.025 give 11.1433. The area to the right of the left cutoff is 1−0.025=0.975: row 4 and column 0.975 give 0.4844. Point out that these are denominators: dividing the same 20 by the larger cutoff makes the lower variance bound.'
    });
    const scoreSection = sections.find(section => section.items.some(item=>item.pages?.[0]===20));
    scoreSection.items.splice(scoreSection.items.findIndex(item=>item.pages?.[0]===20),1,{
      ...nativeSlides[10], sourcePage:20
    });
    sections.splice(-1,0,{
      title:'20分クイズ',
      items:[{
        title:'期末試験形式クイズ', anchor:'exam-style-quiz',
        html:'<h2>期末試験形式クイズ</h2><p class="lesson-story">3問・20分</p>' +
          '<p class="secondary">'+furigana('問1・2：母平均の区間　／　問3：母分散の区間')+'</p>' +
          '<div class="lesson-controls"><a href="../week10/quiz.html?p&amp;v=three-questions" target="_blank" rel="noopener">クイズを開く</a></div>',
        notes:'Give students 20 minutes, open book. Question 1 asks for a known-variance mean interval. Questions 2 and 3 share the same six measurements but ask for one interval each, first for the mean and then for the variance. Students may reuse their squared deviations from Question 2. Keep the worked answers closed during the quiz. Afterwards, point to the deviation and squared-deviation columns: they will repeat those steps with different data in the Excel AL and submit through UNIPA.'
      }]
    });
    sections.unshift({
      title:'授業のはじめ：REITAKU RUN',
      items:[{
        title:'REITAKU RUN', anchor:'reitaku-run', theme:'w10-run-cover',
        html:'<div class="w10-run-grid"><div class="w10-run-intro"><h2>REITAKU<br>RUN</h2><p class="lesson-story">5人の得点から、<br>クラスの平均はどこまで分かる？</p>' +
          '<p class="secondary">'+furigana('信頼区間')+' <span class="english">Confidence interval</span></p>' +
          '<p class="secondary">合言葉で参加。下の名前で本番は1人1回。</p>' +
          '<div class="lesson-controls"><a href="'+game+'?view=teacher" target="_blank" rel="noopener">クラスを開始</a><a href="'+game+'" target="_blank" rel="noopener">参加・練習</a></div></div>' +
          '<pre class="w10-ascii w10-run-art" aria-hidden="true">'+commuteArt+'</pre></div>',
        notes:'Open the dashboard, create a class, and project the short join word. Have students open Reitaku Run, enter the word, and use only their first name. After one official run each, draw five and let students work with those scores. Reveal the 95% t interval, then compare it with the mean of all submissions. Now ask: if two classes had the same mean score, would their scores have to be equally close together? Carry that question into the fish photo.'
      }]
    });
  }
  return {...review, sections, challenges:plan.challenges || []};
};
