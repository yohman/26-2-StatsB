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
      [1,'マグロの重さ：平均とばらつき',[1,2,3,4]],
      [8,'電池の平均寿命：Z',[8,7,9,10,11]],
      [13,'練習の平均得点：t',[13,15,14,6,17,16,18,19,20]],
      [21,'マグロの重さの分散：χ²',[21,22,23,24,25,26,27]],
      [5,'Z・t・χ²の使い分け',[5,12,28,31]],
      [29,'ALとUNIPA',[29,30]]
    ],
    challenges:[10,18,25], demos:[[2,1],[5,2],[11,5],[19,11],[26,16]]
  },
  11: {
    total:38, sections:[[1,'紅茶と仮説検定'],[8,'仮説・有意水準・棄却域'],[15,'母平均の検定'],[20,'p値と信頼区間'],[27,'母比率の差とAL']],
    challenges:[24,33], demos:[[2,1],[14,3],[19,6],[22,7],[31,11]]
  },
  12: {
    total:35, sections:[[1,'Galton・NBAの散布図'],[7,'回帰式・最小二乗法'],[14,'得点の予測'],[19,'Excel出力'],[30,'自分のデータとAL']],
    challenges:[17,28], demos:[[6,2],[12,6],[15,7],[21,10],[26,11]]
  },
  13: {
    total:43, sections:[[1,'結果の解釈'],[5,'単位・係数・モデルの選択'],[15,'疑似相関と母集団'],[23,'総合復習と練習問題'],[42,'期末試験']],
    challenges:[27,32,38], demos:[[8,3],[10,4],[12,5],[13,6],[14,7],[17,8],[24,13],[35,11]]
  }
};

window.completeLecture = (week, review) => {
  const plan = window.fullLecturePlans[week];
  if (!plan) return review;
  const nativeSlides = review.sections.flatMap(section => section.items);
  const insertions = new Map();
  for (const [page, demo] of plan.demos) {
    const items = insertions.get(page) || [];
    items.push(nativeSlides[demo - 1]);
    insertions.set(page, items);
  }
  const sequences = new Map((plan.reveals || []).map(sequence => [parseInt(sequence, 10), sequence]));
  const sections = plan.sections.map(([first, title, order], i) => {
    const end = (plan.sections[i+1]?.[0] || plan.total + 1) - 1;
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
    const furigana = s => s.replace(/既知|未知|無作為/g,w=>({
      既知:'<ruby>既<rt>き</rt></ruby><ruby>知<rt>ち</rt></ruby>',
      未知:'<ruby>未<rt>み</rt></ruby><ruby>知<rt>ち</rt></ruby>',
      無作為:'<ruby>無<rt>む</rt></ruby><ruby>作<rt>さく</rt></ruby><ruby>為<rt>い</rt></ruby>'
    })[w]);
    const commuteArt = "          ________________________\n      ___/_______________________/|\n     |    MINAMI-KASHIWA STA.   | |\n ____|==========================|_|\n |JR | []  []  []  []  []  []   | |\n |___|====+==========+===========|/\n     |    | EAST EXIT|    _______|\n ____|____|__________|___/__/__/___\n\n  [ 1 ]\n    |      ________________________\n    |    _/ TOBU BUS  /  REITAKU  |\n    |   /_[][]_[][]__[][]___/_____|\n    |   |       ||        |   o  ||\n    |   |=======||========|======||\n    |   |____@__||________@______|/\n ___|________@____________@________";
    const mean = String.raw`\bar X`;
    const beats = ({source, title, context, pieces, book, follow}) => {
      const group = sections.find(section => section.items.some(item => item.pages?.[0] === source));
      const i = group.items.findIndex(item => item.pages?.[0] === source);
      const render = focus => '<div class="w10-formula-beats"><p class="w10-formula-case">'+furigana(context)+'</p><h2>'+furigana(title)+'</h2>'+
        '<div class="w10-equation-line '+(focus<0?'whole':'focused')+'" role="group" aria-label="公式">' +
        pieces.map(([tex, label],row) => '<div class="w10-equation-part'+(row===focus?' in-focus':'')+'">'+
          '<div class="w10-math-term">\\('+tex+'\\)</div><div class="w10-pointer"'+(row!==focus?' hidden':'')+'>'+furigana(label)+'</div></div>').join('') +
        '</div></div>';
      group.items.splice(i,1,...[-1,...follow].map(focus => ({
        ...(focus<0?{sourcePage:source}:{}), title:focus<0?title:title+'：'+pieces[focus][1], book,
        html:render(focus),
        notes:focus<0?'Read the whole formula in the context of the example. Advance to isolate one part at a time.':pieces[focus][2]
      })));
    };
    beats({
      source:7, title:'母平均の95%信頼区間：Z', context:'ロボット電池：16個の平均は200時間。母標準偏差は8時間と既知。',
      book:'134 脚注1・202', follow:[0,2],
      pieces:[
        [mean,'区間の中心：標本平均','The center comes from the 16 sampled batteries: 200 hours. It is a point estimate of the population mean.'],
        [String.raw`\pm`,'',''],
        [String.raw`1.96\sqrt{\frac{\sigma_x^2}{n}}`,'誤差の幅：既知のσを使う','The critical value is Z = 1.96 for the central 95%. Use the given population SD, 8 hours, divided by √16. No unbiased sample variance is needed.']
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
      book:'135〜136', follow:[1,3],
      pieces:[
        [String.raw`[`,'',''],
        [String.raw`\frac{\sum(X_i-\bar X)^2}{\chi^2_{0.025}(n-1)}`,'下限：大きいχ²値で割る','The five fish give a squared-deviation sum of 20. The right chi-square cutoff is larger, so dividing by it gives the smaller variance bound.'],
        [String.raw`,`,'',''],
        [String.raw`\frac{\sum(X_i-\bar X)^2}{\chi^2_{0.975}(n-1)}`,'上限：小さいχ²値で割る','Use the same numerator. The left chi-square cutoff is smaller, so dividing by it gives the larger variance bound. The two bounds are not symmetric.'],
        [String.raw`]`,'','']
      ]
    });
    const variance = sections.find(section => section.items[0]?.pages[0] === 21);
    variance.items.splice(variance.items.findIndex(item => item.pages?.[0] === 24),0,{
      title:'χ²分布表：売場Aの二つの境界', anchor:'variance-lookup',
      html:'<h2>χ²分布表：売場Aの二つの境界</h2><p class="secondary">5尾なので自由度4。中央95%の外に、左右2.5%ずつ。</p>' +
        '<table><thead><tr><th scope="col">表の上側確率</th><th scope="col">χ²値</th><th scope="col">この値で割ると</th></tr></thead>' +
        '<tbody><tr><td>0.025（右の境界）</td><td><strong>11.1433</strong></td><td>分散の下限</td></tr>' +
        '<tr><td>0.975（左の境界）</td><td><strong>0.4844</strong></td><td>分散の上限</td></tr></tbody></table>' +
        '<div class="lesson-controls"><a href="../shared/chi-table.html?p" target="_blank" rel="noopener">χ²分布表を開く</a></div>',
      notes:'The table always reads area to the right. The left cutoff therefore has 0.975 to its right; the right cutoff has 0.025. Ask which denominator makes the smaller variance bound before showing the substitution.'
    });
    sections.splice(-1,0,{
      title:'20分クイズ',
      items:[{
        title:'期末試験形式クイズ', anchor:'exam-style-quiz',
        html:'<h2>期末試験形式クイズ</h2><p class="lesson-story">3問・20分</p>' +
          '<p class="secondary">問1・2：これまでの復習　　問3：今日の区間推定</p>' +
          '<div class="lesson-controls"><a href="../week10/quiz.html?p" target="_blank" rel="noopener">クイズを開く</a></div>',
        notes:'Give students 20 minutes, open book: binomial probability, individual versus sample-mean Z, then the variance interval. Keep the worked solutions closed while students calculate. After the quiz, distinguish this practice from the four AL tasks submitted through UNIPA.'
      }]
    });
    sections.unshift({
      title:'授業のはじめ：REITAKU RUN',
      items:[{
        title:'REITAKU RUN', anchor:'reitaku-run', theme:'w10-run-cover',
        html:'<div class="w10-run-grid"><div class="w10-run-intro"><h2>REITAKU<br>RUN</h2><p class="lesson-story">5人の得点から、<br>クラスの平均はどこまで分かる？</p>' +
          '<p class="secondary"><ruby>信<rt>しん</rt></ruby><ruby>頼<rt>らい</rt></ruby><ruby>区<rt>く</rt></ruby><ruby>間<rt>かん</rt></ruby> <span class="english">Confidence interval</span></p>' +
          '<p class="secondary">合言葉で参加。下の名前で本番は1人1回。</p>' +
          '<div class="lesson-controls"><a href="'+game+'?view=teacher" target="_blank" rel="noopener">クラスを開始</a><a href="'+game+'" target="_blank" rel="noopener">参加・練習</a></div></div>' +
          '<pre class="w10-ascii w10-run-art" aria-hidden="true">'+commuteArt+'</pre></div>',
        notes:'Open the dashboard, create a class, and project the short join word. Have students open Reitaku Run, enter the word, and use only their first name. After one official run each, draw five and let students work with those scores. Reveal the 95% t interval, then compare it with the mean of all submissions. Now ask: if two classes had the same mean score, would their scores have to be equally close together? Carry that question into the fish photo.'
      }]
    });
  }
  return {...review, sections, challenges:plan.challenges || []};
};
