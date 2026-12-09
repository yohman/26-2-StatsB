(() => {
  const list = rows => rows.map(([mode,en,ja,src]) => ({mode,en,ja,src}));
  const weeks = {
    1:list([
      ['monty','Monty Hall','モンティ・ホール'],['coin','Coin toss','コイン投げ'],
      ['events','Event grid','事象のマス目'],['test','Disease test','病気の検査']
    ]),
    2:list([
      ['examples','Lottery & dice','くじ・サイコロ'],['roulette','Roulette','ルーレット'],
      ['discrete','Discrete vs continuous','離散と連続'],
      ['al-discrete','Weighted average practice','期待値の練習'],['al-continuous','Two integrals','2つの積分']
    ]),
    3:list([
      ['nba','NBA free throws','NBAフリースロー'],['combinations','Lineup combinations','ロボットの並び'],
      ['batting','Batting average','打率'],['costco','Costco arrivals','コストコの到着人数'],
      ['probability','Probability models','確率分布']
    ]),
    4:[],
    5:list([
      ['stopwatch','Stop at 1 second','1秒で止めよう'],['normal','SD & z-scores','標準偏差とzスコア'],
      ['table','Normal table & areas','正規分布表と面積']
    ]),
    6:list([
      ['sampling','Samples & averages','標本と平均'],['board','Galton board','ガルトンのボード'],
      ['z','Individual vs mean Z','1人と平均のZ'],['variance','Unbiased variance','不偏分散'],
      ['t','Basketball & t','バスケとt'],['table','t table & intervals','t表と中央の範囲']
    ])
  };
  Object.assign(weeks, {"7":[{"mode":"live","ja":"1秒で止める。5人を選ぶ。平均を予想する。","en":"Our class first","page":2},{"mode":"spread","ja":"5つの値を変え、中心と散らばりを見る","en":"Five values, two summaries","page":26},{"mode":"tails","ja":"境界を動かして、面積と表をつなぐ","en":"Read the right-tail table","page":51}],"8":[{"mode":"estimators","ja":"無作為 vs 大きい魚だけ","en":"Can more fish fix a biased sample?","page":38}],"9":[{"mode":"curry","ja":"Lukaの5試合：平均と信頼区間","en":"Luka Dončić: five games, one interval"},{"mode":"coverage","ja":"100本の信頼区間","en":"Repeated intervals","page":18},{"mode":"mean-ci","ja":"信頼係数と区間の幅","en":"Confidence and width","page":19},{"mode":"size","ja":"標本数と区間の幅","en":"Sample size and width","page":25},{"mode":"variance-ci","ja":"母分散の上下限","en":"Variance bounds","page":30}],"10":[{"mode":"choose","ja":"条件カードから、使う分布を選ぶ","en":"Choose Z, t or chi-square","page":12},{"mode":"mean-ci","ja":"自分の数字で、条件から区間まで","en":"Work through a mean interval","page":20},{"mode":"variance-ci","ja":"上下の境界を、色で確認する","en":"Divide by the correct chi-square boundary","page":27}],"11":[{"mode":"tea","ja":"紅茶8杯：偶然なら何杯当たる？","en":"Guessing and rare scores"},{"mode":"coin","ja":"コイン100回：表が35回以下？","en":"How rare are 35 heads or fewer?"},{"mode":"test","ja":"同じ平均、違うばらつき","en":"What changes the t statistic?"},{"mode":"proportions","ja":"同じ満足率、違う回答者数","en":"What changes the evidence?"}],"12":[{"mode":"line","ja":"直線を動かし、残差の二乗和を見る","en":"Move the line, inspect the residuals","page":13},{"mode":"output","ja":"点を変えると、Excel形式の出力も動く","en":"Read the regression output","page":27},{"mode":"pairs","ja":"匿名のペアデータを、点と直線にする","en":"Class scatterplot","page":31}],"13":[{"mode":"interpret","ja":"結論を選び、どこが言い過ぎか確かめる","en":"Interpretation check","page":18},{"mode":"review","ja":"数値を変え、どの道具が必要かを選ぶ","en":"Mixed review with fresh numbers","page":40}]});
  const deckDemos = {
    1:[[1,"扉を変える？"],[2,"扉を変えると、いつ当たる？"],[3,"この5人で、全員を説明できる？"],[5,"どの目を数える？"],[9,"条件付き確率：偶数と分かったら？"],[10,"公平なコインでも、途中は揺れる"]],
    2:[[2,"賞金と、手元に残る額"],[4,"100円のくじ、いくらなら得？"],[6,"一度も出ない3.5が、平均？"],[7,"当たりやすさと、平均収益"],[8,"数える量？ 測る量？"],[10,"100円を払う価値はある？"],[11,"確率で重みをつける"]],
    3:[[3,"失敗の場所を1つ選ぶ"],[7,"5本。ちょうど？ それ以上？"],[9,"5打席を、試合ごとに数える"],[14,"0件を引くと、1件以上"],[18,"問題の条件から、分布を選ぶ"]],
    4:[[4,"6人のAI利用経験：5人か、5人以上か？"],[6,"当たりの数は、どのくらい揺れる？"],[10,"クマが現れる日：0日を引く"],[11,"問題の条件から、分布を選ぶ"]],
    5:[[3,"ぴったり1.000000秒に止める"],[5,"何分待つ？ 高さより面積"],[7,"同じ身長モデルを、二つの図で見る"],[10,"平均を固定して、山を広げる"],[12,"177cmを、標準偏差で測る"],[13,"境界を動かすと、右側確率は？"],[14,"表は右側。欲しい面積は？"]],
    6:[[2,"落ちる球を、1つずつ追う"],[3,"1組のサイコロ、1つの標本平均"],[14,"自由度が増えると、tの形は？"],[17,"χ²は、ゼロより右にある"]],
    7:[[2,"5人を選んで、クラスを推定"],[6,"ロボット5体で列を作る"],[14,"表は右側。欲しい面積は？"],[13,"同じ162 cm、分母を選ぶ"]],
    8:[[2,"低下したのは、何の割合？"],[6,"測れた5匹から、何を答える？"],[12,"平均は同じでも、推定の揺れが違う"],[13,"大きい魚だけ測ると？"],[15,"マグロ5匹の偏差と二乗"]],
    10:[[2,"先に、何の区間かを決める"],[5,"標本を増やすと、幅は？"],[16,"マグロの区間：どちらが下限？"]],
    12:[[2,"出場時間と得点、どちらを予測する？"],[6,"残差を二乗すると、どの直線？"],[7,"直線は、何点と予測する？"],[10,"Excelで、どちらをYに入れる？"],[11,"1試合が、回帰の結果を動かす"]],
    13:[[3,"同じ標準偏差、違う変動係数"],[4,"この出力から、何が言える？"],[5,"出場時間と得点、どちらを予測する？"],[6,"変数を増やすと、当てはまりは？"],[7,"勝ち・負けを直線で予測すると？"],[8,"アイスが売れると、熱中症が増える？"],[11,"先に、何の区間かを決める"]]
  };
  for (const [week,items] of Object.entries(deckDemos)) {
    weeks[week].push(...items.map(([demo,title])=>({mode:`demo-${demo}`,en:title,ja:title,demo})));
  }
  const aliases = {
    monty:[1,'monty'],coin:[1,'coin'],events:[1,'events'],test:[1,'test'],
    examples:[2,'examples'],lottery:[2,'examples'],dice:[2,'examples'],roulette:[2,'roulette'],discrete:[2,'discrete'],continuous:[2,'discrete'],
    'al-discrete':[2,'al-discrete'],'al-continuous':[2,'al-continuous'],
    combinations:[3,'combinations'],batting:[3,'batting'],nba:[3,'nba'],costco:[3,'costco'],probability:[3,'probability'],
    normal:[5,'normal'],'w5-area':[5,'stopwatch'],'w5-cdf':[5,'table'],'w5-moments':[5,'normal'],
    delivery:[6,'sampling'],'class-pairs':[6,'sampling'],'normal-w2':[6,'sampling'],
    't-w2':[6,'t'],t:[6,'t'],chi:[6,'demo-17'],'chi-w2':[6,'demo-17'],'w6-chi':[6,'demo-17']
  };
  const activity = value => {
    if (Object.hasOwn(aliases,value)) return aliases[value];
    const match = /^w(\d{1,2})-([\w-]+)$/.exec(value || '');
    return match && weeks[+match[1]]?.some(item=>item.mode===match[2]) ? [+match[1],match[2]] : null;
  };
  const route = url => {
    const mode = url.searchParams.get('mode');
    if (url.pathname.endsWith('/agenda.html')) return activity(url.searchParams.get('activity'));
    const match = /\/week(\d{2})\/(?:curry-)?explore\.html$/.exec(url.pathname);
    const week = match ? +match[1] : url.pathname.endsWith('/shared/explore.html') ? +url.searchParams.get('week') : 0;
    return weeks[week]?.some(item=>item.mode===mode) ? [week,mode] : null;
  };
  const href = (root,week,mode,from) => {
    const url = new URL('explorations.html',root);
    url.searchParams.set('week',week);
    url.searchParams.set('mode',mode);
    if (from) {
      if (from.searchParams.has('p')) url.searchParams.set('p','');
      if (from.searchParams.get('preview')==='all') url.searchParams.set('preview','all');
      const activity = from.searchParams.get('activity');
      if (['continuous','dice','lottery'].includes(activity)) url.searchParams.set('part',activity);
    }
    return url.href;
  };
  window.StatsExplorations={weeks,activity,route,href};
  const script = document.currentScript;
  if (script?.hasAttribute('data-exploration-redirect') && window.top === window) {
    const current = new URL(location.href);
    const destination = route(current);
    if (destination) location.replace(href(new URL('../',script.src),...destination,current));
  }
})();
