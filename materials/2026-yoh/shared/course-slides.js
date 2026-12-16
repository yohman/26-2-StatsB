(async () => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const week = Number(params.get('week'));
  const review = window.CourseLessons[week];
  const plan = window.fullLecturePlans[week];
  const reviewMode = params.get('view') === 'review';
  const activityView = params.get('view') === 'exploration';
  const demo = activityView && review?.sections.flatMap(section=>section.items)[Number(params.get('demo'))-1];
  const modern = !params.has('classic');
  const thumbnail = params.get('thumb') === '1';
  const fullViewport = !thumbnail && (modern || week === 11);
  const canOrganize = !!plan && !reviewMode && !activityView && !thumbnail && params.has('p');
  if (thumbnail) document.body.classList.add('slide-thumbnail-document');
  if (fullViewport) document.body.classList.add(week===11 ? 'w11-viewport' : 'course-viewport');
  if (activityView) document.body.classList.add('deck-activity');
  const lesson = activityView ? (demo && {title:review.title, sections:[{title:demo.title,items:[demo]}]}) :
    review && !reviewMode ? window.completeLecture(week,review) : review;
  const stage = $('#stage');
  const stageWrap = $('#stage-wrap');
  if (!lesson) {
    stage.textContent = '授業予定から週を選んでください。';
    $('#agenda').href = '../../../agenda.html';
    return;
  }

  const weekNumber = String(week).padStart(2, '0');
  stage.dataset.courseWeek = week;
  const root = new URL('../../../', location.href);
  const agenda = new URL('agenda.html', root);
  if (params.has('p')) agenda.searchParams.set('p', '');
  agenda.hash = 'week-' + weekNumber;
  $('#agenda').href = agenda.href;
  $('#week-label').textContent = 'W' + weekNumber + ' · ' + lesson.title;

  const slides = [];
  const originalPages = new Map();
  let scenes = [];
  if (plan && !reviewMode && lesson.sections.some(section=>section.items.some(entry=>entry.pages))) {
    try {
      const response = await fetch(`../week${weekNumber}/lecture-scenes.json?v=${week===12?'nba-trace-4':week===10?'20261202-bound-colors':'native-1'}`);
      if (!response.ok) throw new Error('Lecture content unavailable');
      const data = await response.json();
      if (data.pages.length !== plan.total) throw new Error('Unexpected lecture page count');
      scenes = data.pages;
      const styles = document.createElement('style');
      styles.textContent = data.css;
      document.querySelector('link[href^="course-slides.css"]').before(styles);
    } catch (error) {
      stage.textContent = '講義を読み込めませんでした。ページを再読み込みしてください。';
      console.error(error);
      return;
    }
  }
  const notesUrl = '../week' + weekNumber + '/w' + week + '.notes.json' + (week===12?'?v=nba-trace-4':week===10?'?v=20261202-bound-colors':'');
  const notes = (plan && week >= 5 && !reviewMode && !activityView ? fetch(notesUrl) : Promise.resolve(null)).then(response => response?.ok ? response.json() : null)
    .then(data => new Map((data?.slides || []).map(note => [note.page, note])))
    .catch(() => new Map());
  for (const section of lesson.sections) {
    for (const entry of section.items) {
      if (!entry.pages) {
        if (entry.sourcePage) originalPages.set(entry.sourcePage, slides.length);
        slides.push({...entry, section: section.title});
        continue;
      }
      const original = entry.pages[0];
      entry.pages.forEach(page => originalPages.set(page, slides.length));
      slides.push({...entry, original, section:section.title, title:scenes[original - 1].title,
        challenge:lesson.challenges?.includes(original)});
    }
  }
  const baseline = [...slides];
  const IDs = new Map();
  const counts = new Map();
  baseline.forEach((slide,i) => {
    const key = slide.original || slide.sourcePage ? 'page:'+ (slide.original || slide.sourcePage) :
      slide.anchor ? 'anchor:'+slide.anchor : 'slide:'+slide.section+':'+(slide.title || 'untitled');
    const count = (counts.get(key) || 0) + 1;
    counts.set(key,count); IDs.set(slide,{key:key+':'+count,page:i+1});
  });
  const lectureRoute = plan?.core && !reviewMode && !activityView;
  const coreRoute = lectureRoute && !params.has('extended');
  const layoutKey = 'statsb:slide-organizer:v1:'+week+(coreRoute ? ':core' : '');
  function reindex() {
    originalPages.clear();
    slides.forEach((slide,i) => (slide.pages || (slide.sourcePage ? [slide.sourcePage] : [])).forEach(page=>originalPages.set(page,i)));
  }
  if (canOrganize) {
    try {
      const saved = JSON.parse(localStorage.getItem(layoutKey) || 'null');
      if (Array.isArray(saved?.order) && Array.isArray(saved?.known)) {
        const byKey = new Map(baseline.map(slide=>[IDs.get(slide).key,slide]));
        const known = new Set(saved.known);
        const order = new Set(saved.order);
        const retained = saved.known.filter(key=>order.has(key));
        const defaultOrder = retained.length===order.size && retained.every((key,i)=>key===saved.order[i]);
        const next = defaultOrder
          ? baseline.filter(slide=>{const {key}=IDs.get(slide); return order.has(key)||!known.has(key);})
          : [...order].map(key=>byKey.get(key)).filter(Boolean);
        if (!defaultOrder) {
          // Insert new lecture content beside its baseline neighbor without reordering saved slides.
          let previous = null;
          for (let i = 0; i < baseline.length; i++) {
            const slide = baseline[i];
            if (next.includes(slide)) { previous = slide; continue; }
            if (known.has(IDs.get(slide).key)) continue;
            const following = previous ? null : baseline.slice(i+1).find(entry=>next.includes(entry));
            const position = previous ? next.indexOf(previous)+1 : following ? next.indexOf(following) : next.length;
            next.splice(position,0,slide);
            previous = slide;
          }
        }
        if (next.length) slides.splice(0,slides.length,...next);
      }
    } catch {}
    reindex();
  }

  let index = 0;
  let step = 0;
  let stepCount = 0;
  let requestedSource = Number(params.get('source'));
  let revision = 0;
  let dispose = () => {};
  let activeScene;
  let disposeExercise = () => {};
  const figureDialog = $('#figure-dialog');
  const organizer = $('#slide-organizer');
  const toc = $('#toc');
  const guard = $('#answer-check');
  const footer = $('#reveal');
  $('#total').textContent = slides.length;
  $('#page').max = slides.length;

  function updateReveal() {
    stage.querySelectorAll('[data-step]:not(.source-reveal)').forEach(element => {
      const shown = Number(element.dataset.step) <= step;
      element.classList.toggle('shown', shown);
      element.inert = !shown;
    });
    footer.hidden = step >= stepCount;
    $('#next').disabled = index === slides.length - 1 && step >= stepCount;
    $('#steps').textContent = stepCount ? step + ' / ' + stepCount : '';
    footer.textContent = activeScene?.slide.pages.length > 1 ? '次の段階 →' : '続きを表示 ＋';
  }

  function syncMath(element) {
    if (window.MathJax?.typesetPromise) {
      window.MathJax.typesetPromise([element]).catch(console.error);
      return;
    }
    const script = document.querySelector('script[src*="tex-chtml"]');
    script?.addEventListener('load', () => {
      if (element.isConnected) window.MathJax.startup.promise.then(() => syncMath(element));
    }, {once:true});
  }

  function courseLink(raw) {
    const url = new URL(raw, location.href);
    if (url.hostname === 'yohman.github.io' && url.pathname.startsWith('/26-2-StatsB/')) {
      const local = new URL(url.pathname.substring('/26-2-StatsB/'.length), root);
      local.search = url.search;
      local.hash = url.hash;
      return local;
    }
    return url;
  }

  function bindExplorationLink(anchor,url) {
    const catalog = window.StatsExplorations;
    const route = modern && url.origin===root.origin && catalog?.route(url);
    if (!route) {
      anchor.href = url.href;
      return;
    }
    for (const flag of ['p','preview']) {
      if (params.has(flag)) url.searchParams.set(flag,params.get(flag));
      else url.searchParams.delete(flag);
    }
    anchor.href = catalog.href(root,...route,url);
    anchor.classList.add('course-explore-link');
    anchor.target = '_blank';
    anchor.rel = 'noopener';
  }

  function modernizeLaunchLinks(body) {
    if (!modern) return;
    for (const anchor of body.querySelectorAll('a[href]:not([href^="#"])')) {
      const url = courseLink(anchor.href);
      if (params.has('p') && url.origin===root.origin) url.searchParams.set('p','');
      bindExplorationLink(anchor,url);
    }
  }

  function replaceBasketballFigure(scene) {
    // Use the six actual groups of the challenge, in its original A–F order.
    const worksheet = document.createElement('template');
    worksheet.innerHTML = scenes[22].html;
    const samples = Array.from(worksheet.content.querySelectorAll('.cx-score span'), el =>
      el.textContent.trim().split(/\s+/).map(Number));
    const figure = scene.querySelector('img[src*="basketball-true-season"]');
    const explanation = scene.querySelector('.small');
    if (!figure || !explanation || samples.length !== 6) return;
    const board = document.createElement('div');
    board.className = 'sample-comparison';
    const x = score => 80 + (score - 22) * 55;
    board.innerHTML = `<svg viewBox="0 0 830 270" role="img" aria-label="6標本の平均と母平均28点の比較">
        <path d="M${x(28)} 24V229" stroke="#b66330" stroke-width="2.5" stroke-dasharray="5 4"/>
        <text x="${x(28)}" y="16" text-anchor="middle" fill="#9a5228">母平均 28点</text>
        ${Array.from({length:7},(_,i)=>22+2*i).map(tick=>`<text x="${x(tick)}" y="258" text-anchor="middle">${tick}</text>`).join('')}
        ${samples.map((scores,i)=>{
          const mean = scores.reduce((sum,score)=>sum+score,0)/scores.length;
          const row = 48+i*33;
          const delta = mean - 28;
          return `<text x="35" y="${row+6}">${'ABCDEF'[i]}</text><path d="M80 ${row}H740" stroke="#d4ded8"/>
            <g class="sample-dot" data-sample="${i}" visibility="hidden">
              <path d="M${x(28)} ${row}H${x(mean)}" stroke="#599c91" stroke-width="3"/>
              <circle cx="${x(mean)}" cy="${row}" r="7" fill="#1a756a"/>
              <text x="${x(mean)+(delta>=0?12:-12)}" y="${row+6}" text-anchor="${delta>=0?'start':'end'}">${mean.toFixed(1)} (${delta>0?'+':''}${delta.toFixed(1)})</text>
            </g>`;
        }).join('')}
      </svg><div class="lesson-controls">
        ${samples.map((_,i)=>`<button type="button" data-toggle-sample="${i}" aria-label="標本 ${'ABCDEF'[i]}" aria-pressed="false">${'ABCDEF'[i]}</button>`).join('')}
        <button type="button" data-all-samples>すべて表示</button>
      </div>`;
    figure.replaceWith(board);
    explanation.hidden = true;
    const rows = Array.from(board.querySelectorAll('[data-sample]'));
    const buttons = Array.from(board.querySelectorAll('[data-toggle-sample]'));
    const toggle = (index, visible) => {
      rows[index].setAttribute('visibility',visible?'visible':'hidden');
      buttons[index].setAttribute('aria-pressed',String(visible));
      buttons[index].classList.toggle('selected',visible);
      explanation.hidden = !buttons.every(button=>button.classList.contains('selected'));
    };
    buttons.forEach((button,i)=>button.onclick=()=>toggle(i,button.getAttribute('aria-pressed')!=='true'));
    board.querySelector('[data-all-samples]').onclick = () => buttons.forEach((_,i)=>toggle(i,true));
  }

  // Share the opening artwork (including offline initials) across charts.
  // Each copy needs its own crop ID when two plots appear side by side.
  const portraits = new Map();
  let portraitId = 0;
  function playerMark(label, x, y, radius, title = label) {
    if (!portraits.size) {
      const opening = document.createElement('template');
      opening.innerHTML = scenes[0].html;
      for (const group of opening.content.querySelectorAll('.w12-intro-player')) {
        portraits.set(group.dataset.portrait, group);
      }
    }
    const art = portraits.get(label);
    if (!art) return `<circle cx="${x}" cy="${y}" r="6" fill="#17695f"><title>${title}</title></circle>`;
    const id = art.querySelector('clipPath').id;
    return `<g class="player-mark" transform="translate(${x} ${y}) scale(${radius/60})" stroke="none">
      <title>${title}</title><circle r="64" fill="white"/>
      ${art.innerHTML.replaceAll(id, 'nba-crop-' + ++portraitId)}
    </g>`;
  }

  function markObservedPlayers(scene) {
    for (const dot of scene.querySelectorAll('circle[data-observed]')) {
      const name = dot.dataset.observed;
      const title = dot.querySelector('title')?.textContent;
      dot.outerHTML = playerMark(name, dot.getAttribute('cx'), dot.getAttribute('cy'),
        title ? 15 : 17, title ? name + '　' + title : name);
    }
  }

  function buildNbaPlot(plot) {
    const {players} = window.StatsBNbaSeason;
    const mode = plot.dataset.chartMode;
    const switching = mode === 'switch';
    const comparing = mode === 'baseline';
    const assists = mode === 'assists' || mode === 'rui-assists';
    const key = assists ? 'assists' : 'points';
    const fit = stat => window.FutureStats.regression(players.map(p => [p.minutes, p[stat]]));
    const model = fit(key);
    const x = minutes => 66 + (minutes - 26) * 47;
    const y = (value, stat = key) => 329 - 280 * value / (stat === 'assists' ? 10 : 40);
    const graphLine = (stat, fitted, cls) => {
      const end = m => x(m) + ',' + y(fitted.a + fitted.b * m, stat);
      return `<path class="arc-line ${cls}" pathLength="1" d="M${end(27)} L${end(36.5)}"/>`;
    };
    const grid = [0,1,2,3,4,5].map(i =>
      `<path d="M66 ${329-i*56}h564" stroke="#dce5e1"/>`).join('');
    const scale = (stat, cls) => {
      const scoring = stat === 'points';
      const ticks = [0,1,2,3,4,5].filter(i => !comparing || i !== 3).map(i =>
        `<text x="51" y="${335-i*56}" text-anchor="end">${(scoring ? 8 : 2)*i}</text>`).join('');
      return `<g class="${cls}"><text x="66" y="25">${scoring?'平均得点（点／試合）':'平均アシスト（本／試合）'}</text>${ticks}</g>`;
    };
    const labels = [26,28,30,32,34,36,38].map(m =>
      `<text x="${x(m)}" y="355" text-anchor="middle">${m}</text>`).join('');
    const markers = players.map(p => {
      const left = ['Wemby','Jokić'].includes(p.label) || (mode === 'duo' && p.label === 'Luka');
      const closePair = ['Luka','Jokić'].includes(p.label);
      const radius = closePair && mode === 'duo' ? 24 : closePair && (switching || assists) ? 13 : 17;
      const labelY = comparing ? ({Steph:-16, Giannis:41, 'Jokić':18}[p.label] ?? 6) : 6;
      return `<g transform="translate(${x(p.minutes)},0)">
        <g class="w12-moving-dot" data-player="${p.label}" style="--pts:${y(p.points,'points')}px;--ast:${y(p.assists,'assists')}px">
          ${playerMark(p.label, 0, 0, radius, p.name + '　' + p.minutes + '分　' + p.points + '点　' + p.assists + '本')}
          <text x="${(radius+6)*(left?-1:1)}" y="${labelY}" text-anchor="${left?'end':'start'}"
            stroke="white" stroke-width="4" paint-order="stroke" fill="#536662">${p.label}</text>
        </g></g>`;
    }).join('');
    const gaps = cls => {
      const rows = mode.startsWith('rui-') ? players.filter(p => p.label === '八村塁') : players;
      return `<g class="${cls}">${rows.map(p => {
        const prediction = model.a + model.b * p.minutes;
        return `<path d="M${x(p.minutes)} ${y(p[key])}V${y(prediction)}" stroke="#54837c" stroke-width="2.4" stroke-dasharray="4 3"/>`;
      }).join('')}</g>`;
    };
    let lines = '';
    if (mode === 'duo') {
      const luka = players.find(p => p.label === 'Luka');
      const jokic = players.find(p => p.label === 'Jokić');
      lines = `<g class="arc-step-1" stroke="#b15229" fill="none" stroke-width="2">
        <path d="M${x(luka.minutes)+26} ${y(luka.points)}h16V${y(jokic.points)}H${x(jokic.minutes)+26}"/>
      </g>`;
    } else if (comparing) {
      // A line through (mean x, mean y). Shear keeps every prediction at the
      // player's x coordinate while the slope grows from zero to b.
      const meanY = y(model.ym);
      const tilt = Math.atan((y(model.ym + model.b) - meanY) / (x(1) - x(0)));
      const misses = players.map(p => {
        const actual = y(p.points);
        const predicted = y(model.a + model.b * p.minutes);
        return `<g transform="translate(${x(p.minutes)} ${actual})">
          <path class="mean-gap" d="M0 0V1" stroke="#788986" stroke-width="2.5"
            vector-effect="non-scaling-stroke" style="--before:${meanY-actual};--after:${predicted-actual}"/></g>`;
      }).join('');
      lines = `<g class="mean-guide">
          <path d="M66 ${meanY}H630" stroke="#81938e" stroke-width="1.8" stroke-dasharray="5 5"/>
          <text x="60" y="${meanY+6}" font-size="18" text-anchor="end">${model.ym.toFixed(2)}</text>
        </g>
        <g class="arc-step-1">${misses}</g>
        <g class="mean-line" style="transform-origin:${x(model.xm)}px ${meanY}px;--tilt:${tilt}rad">
          <path d="M66 ${meanY}H630" stroke="currentColor" stroke-width="4"/>
          <g class="arc-step-1">${players.map(p=>`<circle cx="${x(p.minutes)}" cy="${meanY}" r="5" fill="white" stroke="currentColor" stroke-width="3"/>`).join('')}</g>
        </g>`;
    } else if (switching) {
      lines = graphLine('points',model,'arc-old') + graphLine('assists',fit('assists'),'arc-step-3');
    } else if (mode !== 'dots') {
      lines = graphLine(key,model,mode === 'draw' ? 'arc-step-1' : '');
      if (mode === 'distances') lines += gaps('arc-step-1');
      if (mode === 'errors') lines += gaps('');
      if (mode.startsWith('rui-')) {
        const rui = players.find(p => p.label === '八村塁');
        const cls = assists ? 'arc-step-3' : '';
        const predicted = y(model.a + model.b * rui.minutes);
        lines += gaps(cls) + `<circle class="${cls}" cx="${x(rui.minutes)}" cy="${predicted}" r="6" fill="white" stroke="#b15229" stroke-width="3"/>`;
      }
    }
    plot.innerHTML = `
      <svg viewBox="0 0 665 400" role="img" aria-label="${plot.getAttribute('aria-label')}" font-size="18" fill="#63726e">
        ${grid}${scale(key,switching?'arc-old':'')}${switching?scale('assists','arc-step-2'):''}${labels}
        <text x="630" y="390" text-anchor="end">平均出場時間（分／試合）</text>
        ${lines}${markers}
      </svg>`;
  }

  // One dated six-player snapshot; no live API dependency during a lecture.
  function buildWeek12FitLab(host) {
    const fields=[["平均出場時間","分／試合"],["平均得点","点／試合"],["平均リバウンド","本／試合"],["平均アシスト","本／試合"],["平均スティール","本／試合"],["平均ブロック","本／試合"],["平均フィールドゴール試投","本／試合"],["3ポイント成功率","%"],["平均フリースロー成功","本／試合"],["平均フリースロー試投","本／試合"],["フリースロー成功率","%"],["平均ターンオーバー","回／試合"]];
    const players=['Luka','Wemby','八村塁','Giannis','Steph','Jokić'];
    const data=[[36.5,35.9,6.8,7.9,1.9,0.6,25.3,35.2,8.3,9.7,86.2,4.9],[31.7,32.2,12.4,3.3,1.5,3.7,22.1,33.8,6.3,8,78.6,2.2],[30.2,14.4,6.3,1.7,0.9,0.3,11.8,41.4,1.5,2.2,68.1,1.3],[32.2,27.9,12.6,5.2,1,1.2,18,26.7,5.7,9.1,62.2,3.2],[27,28.6,3.4,3.8,0.8,0.2,16.3,48,7,7.2,97.8,2],[36.4,23.8,10.7,8.9,1.5,0.8,17.3,31.9,4.1,4.6,89.5,3.6]];
    const picks=[[6,1,"試投 → 得点"],[2,7,"リバウンド → 3P%"],[0,1,"出場時間 → 得点"],[0,3,"出場時間 → アシスト"],[8,1,"FT成功 → 得点"]];
    const opt=fields.map(([label],i)=>'<option value="'+i+'">'+label+'</option>').join('');
    host.innerHTML='<div class="w12-fit-presets" role="group" aria-label="比較例">'+picks.map(([x,y,label],i)=>'<button type="button" data-pick="'+i+'" aria-pressed="false">'+label+'</button>').join('')+'</div>'
      +'<div class="w12-fit-tools"><label>X <select aria-label="横軸">'+opt+'</select></label><label>Y <select aria-label="縦軸">'+opt+'</select></label><button type="button" data-fit-reveal aria-expanded="true">R² を隠す</button></div>'
      +String.raw`<div class="w12-fit-main"><div data-fit-plot></div>
        <div class="w12-fit-readout" aria-live="polite">
          <small>決定係数 R²</small><strong data-fit-value></strong>
          <div class="fit-breakdown">
            <span>\[R^2=1-\frac{\class{w12-b}{\sum(y_i-\widehat y_i)^2}}{\class{w12-a}{\sum(y_i-\bar y)^2}}\]</span>
            <math display="block"><mrow><mo>≈</mo><mn>1</mn><mo>−</mo>
              <mfrac><mn class="w12-b" data-fit-sse></mn><mn class="w12-a" data-fit-sst></mn></mfrac>
            </mrow></math>
          </div>
          <small class="w12-fit-dir" data-fit-dir></small>
        </div></div>`;
    const [sx,sy]=host.querySelectorAll('select');
    const toggle=host.querySelector('[data-fit-reveal]');
    let shown=true, last=[picks[0][0],picks[0][1]];
    sx.value=last[0]; sy.value=last[1];
    function render() {
      const ix=+sx.value,iy=+sy.value;
      const pairs=data.map(r=>[r[ix],r[iy]]);
      const {a,b:slope,sse,sst,r2} = window.FutureStats.regression(pairs);
      const pred=x=>a+slope*x;
      const bounds=(k,extra=[])=>{
        const v=pairs.map(p=>p[k]).concat(extra), lo=Math.min(...v), hi=Math.max(...v);
        const raw=(hi-lo)/4 || 1, base=10**Math.floor(Math.log10(raw));
        const step=([1,2,2.5,5,10].find(n=>n>=raw/base)||10)*base;
        return {lo:Math.floor(lo/step)*step,hi:Math.ceil(hi/step)*step,step};
      };
      const xb=bounds(0), min=Math.min(...pairs.map(p=>p[0])),max=Math.max(...pairs.map(p=>p[0]));
      const yb=bounds(1,[pred(min),pred(max)]);
      const X=v=>73+646*(v-xb.lo)/(xb.hi-xb.lo), Y=v=>295-245*(v-yb.lo)/(yb.hi-yb.lo);
      const ticks=b=>Array.from({length:1+Math.round((b.hi-b.lo)/b.step)},(_,i)=>b.lo+i*b.step);
      const fmt=v=>(+v.toFixed(2)).toString(), tint=slope<0?'#a54d31':'#167165';
      const grid=ticks(yb).map(v=>'<path d="M73 '+Y(v)+'H719" stroke="#e1e9e6"/><text text-anchor="end" x="61" y="'+(Y(v)+5)+'">'+fmt(v)+'</text>').join('')
        +ticks(xb).map(v=>'<text text-anchor="middle" x="'+X(v)+'" y="319">'+fmt(v)+'</text>').join('');
      const points=pairs.map(([x,y],i)=>{
        // Keep close pairs distinct when the axes change.
        const nearest = Math.min(...pairs.map(([u,v],j)=>i===j ? Infinity : Math.hypot(X(x)-X(u),Y(y)-Y(v))));
        const size = Math.max(8, Math.min(16, nearest*.46));
        return `<g tabindex="0" aria-label="${players[i]}: ${x}, ${y}">${playerMark(players[i],X(x),Y(y),size,players[i]+'　'+x+' ／ '+y)}</g>`;
      }).join('');
      host.querySelector('[data-fit-plot]').innerHTML='<svg viewBox="0 0 755 352" role="img" aria-label="'+fields[ix][0]+'と'+fields[iy][0]+'の散布図"><g fill="#53645e" font-size="16">'+grid+'<path d="M73 50V295H719" fill="none" stroke="#93a9a2"/><text x="73" y="23">'+fields[iy][0]+'（'+fields[iy][1]+'）</text><text x="719" y="346" text-anchor="end">'+fields[ix][0]+'（'+fields[ix][1]+'）</text></g><path d="M'+X(min)+' '+Y(pred(min))+'L'+X(max)+' '+Y(pred(max))+'" fill="none" stroke="'+tint+'" stroke-width="3"/>'+points+'</svg>';
      host.querySelector('[data-fit-value]').textContent=shown?(r2*100).toFixed(1)+'%':'—';
      const breakdown=host.querySelector('.fit-breakdown');
      breakdown.hidden=!shown;
      breakdown.querySelector('[data-fit-sse]').textContent=sse.toFixed(3);
      breakdown.querySelector('[data-fit-sst]').textContent=sst.toFixed(3);
      const dir=host.querySelector('[data-fit-dir]');dir.textContent=(slope<0?'↘ 下向き':slope>0?'↗ 上向き':'→ 水平')+' · n = 6';dir.dataset.down=slope<0;
      toggle.textContent=shown?'R² を隠す':'R² を表示';toggle.setAttribute('aria-expanded',shown);
      host.querySelectorAll('[data-pick]').forEach((b,i)=>b.setAttribute('aria-pressed',String(ix===picks[i][0]&&iy===picks[i][1])));
      last=[ix,iy];
    }
    sx.addEventListener('change',()=>{if(sx.value===sy.value) sy.value=last[0];render();});
    sy.addEventListener('change',()=>{if(sx.value===sy.value) sx.value=last[1];render();});
    toggle.addEventListener('click',()=>{shown=!shown;render();});
    host.querySelectorAll('[data-pick]').forEach((b,i)=>b.addEventListener('click',()=>{sx.value=picks[i][0];sy.value=picks[i][1];render();}));
    render();
  }

  function buildLeaguePlot(plot) {
    const {league,players} = window.StatsBNbaSeason;
    const ast = plot.dataset.league === 'ast';
    const assistsX = plot.dataset.league === 'assist-score';
    const pairs = league.map(row => [row[assistsX ? 2 : 0],row[ast ? 2 : 1]]);
    const tickX = assistsX ? 2.5 : 10;
    const x = m => 48+120*m/tickX, y = n => 272-(ast ? 24 : 6)*n;
    const ticks = [0,1,2,3,4].map(i => {
      const h=272-i*60;
      return `<path d="M48 ${h}h480" stroke="#dce6e4"/>
        <text x="37" y="${h+5}" text-anchor="end">${i*(ast ? 2.5 : 10)}</text>
        <text x="${x(i*tickX)}" y="295" text-anchor="middle">${i*tickX}</text>`;
    }).join('');
    const dot = ([m,n],i) => {
      const title = m + (assistsX?'本':'分') + '　' + n + (ast?'本':'点');
      if (i < 6) return playerMark(players[i].label,x(m),y(n),11,players[i].label+'　'+title);
      return `<circle cx="${x(m)}" cy="${y(n)}" r="3.3" fill="#24877c" opacity=".48"><title>${title}</title></circle>`;
    };
    const line = subset => {
      const {a,b}=window.FutureStats.regression(subset);
      const minutes=subset.map(p=>p[0]);
      const at=m=>x(m)+','+y(a+b*m);
      return `<path d="M${at(Math.max(Math.min(...minutes),-a/b))} L${at(Math.max(...minutes))}" pathLength="1" class="arc-line"/>`;
    };
    const expand=plot.hasAttribute('data-expand');
    const others=pairs.slice(6).map((p,i)=>dot(p,i+6)).join('');
    plot.innerHTML=`<svg viewBox="0 0 552 328" role="img" aria-label="${plot.getAttribute('aria-label')}" font-size="16" fill="#596b68">
      <text x="48" y="18">${ast?'アシスト（本）':'得点（点）'}</text>${ticks}
      <text x="528" y="321" text-anchor="end">${assistsX?'アシスト（本）':'出場時間（分）'}</text>
      <g class="${expand?'arc-step-1':''}">${others}</g>
      ${expand?'<g class="xl-old">'+line(pairs.slice(0,6))+'</g>':''}
      <g class="arc-step-2">${line(pairs)}</g>
      ${pairs.slice(0,6).map(dot).join('')}
    </svg>`;
  }

  // Scatter the portraits in screen space. Names and data still use the
  // original SVG coordinates, so the two reveals stay accurate at any size.
  function scatterRoster(board) {
    const players = [...board.querySelectorAll('.w12-intro-player')];
    for (const player of players) {
      const photo = player.querySelector('image');
      photo.addEventListener('load', () => player.querySelector('text').remove(), {once:true});
    }
    for (let i = players.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [players[i], players[j]] = [players[j], players[i]];
    }
    const weights = players.map((_, i) => 1 - .085 * i + .07 * Math.random());
    const view = board.viewBox.baseVal;
    function layout() {
      const {width, height} = board.getBoundingClientRect();
      if (!width || !height) return;
      const unit = Math.min(width / view.width, height / view.height);
      const pad = .025 * Math.min(width, height);
      const size = Math.min(.32 * Math.min(width, height), .178 * Math.sqrt(width * height));
      const placed = [];
      for (const weight of weights) {
        let r = size * weight;
        let best;
        // Place big circles first, then fill the largest remaining gaps.
        do {
          best = null;
          for (let i = 0; i < 100; i++) {
            const x = r + pad + Math.random() * (width - 2 * (r + pad));
            const y = r + pad + Math.random() * (height - 2 * (r + pad));
            const gap = Math.min(...placed.map(p => Math.hypot(x-p.x, y-p.y) - r - p.r));
            const edge = Math.min(x, width-x, y, height-y) - r;
            const score = Math.min(gap, 3 * edge);
            if (!best || score > best.score) best = {x, y, r, score};
            if (!placed.length || score > pad * 4) break;
          }
          r *= .94;
        } while (best.score < pad && r > pad);
        placed.push(best);
      }
      players.forEach((player, i) => {
        const {x, y, r} = placed[i];
        const tx = view.width/2 + (x-width/2)/unit;
        const ty = view.height/2 + (y-height/2)/unit;
        player.style.setProperty('--scatter', 'translate('+tx+'px,'+ty+'px) scale('+r/(60*unit)+')');
      });
    }
    const observer = new ResizeObserver(layout);
    observer.observe(board);
    dispose = () => observer.disconnect();
  }

  function bindScene(s) {
    if (week === 12) markObservedPlayers(s);
    if (week === 12) s.querySelectorAll('.w12-intro-board').forEach(scatterRoster);
    if (week === 12) s.querySelectorAll("[data-league]").forEach(buildLeaguePlot);
    if (week === 12) s.querySelectorAll('[data-chart-mode]').forEach(buildNbaPlot);
    if (week === 12) s.querySelectorAll('[data-w12-fit-lab]').forEach(buildWeek12FitLab);
    if (week === 8 && s.dataset.page === '24') replaceBasketballFigure(s);
    if (week === 10) {
      // Give each worked row a role without changing its position or reveal step.
      const work = s.querySelector('.work-copy');
      let role;
      for (const row of work?.children || []) {
        if (row.matches('.step')) {
          const label = row.textContent;
          role = /Given|Scores/.test(label) ? 'given' :
            /Formula|の公式/.test(label) ? 'formula' :
            /Substitute|代入/.test(label) ? 'substitution' : 'calculation';
        }
        if (role) row.dataset.studyRole = role;
      }
    }
    // Player profile links are native SVG links, not course exploration links.
    for (const anchor of s.querySelectorAll('a[href]')) {
      if (!(anchor instanceof HTMLAnchorElement)) continue;
      const raw = anchor.getAttribute('href');
      if (raw.startsWith('#')) continue;
      const url = courseLink(raw);
      if (url.href.startsWith(root.href) && params.has('p')) url.searchParams.set('p','');
      bindExplorationLink(anchor,url);
    }

    // Table cells remain in place while the row and column are traced.
    for (const table of s.querySelectorAll('.lookup-table')) {
      table.classList.add('trace-table');
      const highlight = cell => {
        table.querySelectorAll('.trace').forEach(el => el.classList.remove('trace'));
        if (!cell) return;
        const row = cell.parentElement;
        Array.from(row.cells).forEach(el => el.classList.add('trace'));
        for (const other of table.rows) other.cells[cell.cellIndex]?.classList.add('trace');
      };
      for (const cell of table.querySelectorAll('td')) {
        cell.tabIndex = 0;
        cell.addEventListener('focus', () => highlight(cell));
        cell.addEventListener('pointerenter', () => highlight(cell));
      }
      table.addEventListener('pointerleave', () => highlight(table.querySelector('td:focus')));
      table.addEventListener('focusout', () => highlight(null));
    }
    for (const img of s.querySelectorAll('img:not(.scene-backdrop)')) {
      if (img.closest('a') || !/chart|graph|figure|distribution|lookup|diagram|グラフ|分布|chart|histogram/i.test(img.alt+' '+img.src)) continue;
      const button = document.createElement('button');
      button.className = 'inspect-figure';
      button.type = 'button';
      button.setAttribute('aria-label', '図を拡大' + (img.alt ? ' · ' + img.alt : ''));
      img.before(button);
      button.append(img);
      button.onclick = () => {
        $('#figure-image').src = img.currentSrc || img.src;
        $('#figure-image').alt = img.alt;
        figureDialog.showModal();
      };
    }
  }

  // These existing elements are the next beats of each explanation. The source
  // markup and original pages are shared with Classic, so edits affect both.
  const additionalBeats = {
    '1:37': [':scope > center:nth-of-type(2)', ':scope > p:last-child'],
    '2:11': [':scope > p:nth-of-type(4)', ':scope > p:nth-of-type(5), :scope > p:nth-of-type(6)'],
    '2:18': [':scope > p:has(.source-equation)'],
    '6:43': [':scope > p:has(.source-equation)'],
    '8:21': ['.estimator-arrow,.estimator-number','.estimator-takeaway'],
    '8:46': [':scope > .estimate-row:nth-of-type(2)'],
    '12:15': ['.w12-predict-step', '.w12-predict-result,.w12-predict-figure'],
    '13:10': [':scope > p:nth-of-type(2)', ':scope > p:nth-of-type(3)']
  };
  function prepareSteps(scene, forceAnswer, page) {
    const mark = (el, step) => {
      el.classList.add('source-reveal');
      el.dataset.step = step;
    };
    if (week === 12 && scene.querySelector('.arc-step-1')) {
      let last = 0;
      while (scene.querySelector('.arc-step-' + (last + 1))) {
        last++;
        scene.querySelectorAll('.arc-step-' + last).forEach(el => mark(el,last));
      }
      return last;
    }
    if (modern) {
      const select = selector => [...scene.querySelectorAll(selector)];
      const configured = additionalBeats[week+':'+page];
      if (configured) {
        const beats = configured.map(select).filter(group=>group.length);
        beats.forEach((group,i)=>group.forEach(el=>mark(el,i+1)));
        return beats.length;
      }
      const columns = scene.querySelector('.worked-answer .worked-columns');
      if (columns?.children.length>1) {
        [...columns.children].forEach((el,i)=>mark(el,i+1));
        select(':scope > .worked-result,:scope > .note').forEach(el=>mark(el,columns.children.length+1));
        return columns.children.length + 1;
      }
    }
    const deviations = scene.querySelector('.deviation-grid');
    if (deviations) {
      deviations.querySelectorAll('td:nth-child(2)').forEach(el=>mark(el,1));
      deviations.querySelectorAll('td:nth-child(3)').forEach(el=>mark(el,2));
      if (deviations.lastElementChild !== deviations.querySelector('table')) mark(deviations.lastElementChild,3);
      scene.querySelectorAll('.substitution,.symbolic,.meaning,.point-word').forEach(el=>mark(el,3));
      return 3;
    }
    if (scene.matches('.vstep-denominator')) {
      scene.querySelectorAll('.substitution').forEach(el=>mark(el,1));
      scene.querySelectorAll('.meaning,.chart').forEach(el=>mark(el,2));
      return 2;
    }

    const challenge = !forceAnswer && scene.matches('.challenge,.challenge-question');
    if (challenge) {
      const references = Array.from(scene.children).filter(el => el.matches('.reference,.hint,.formula-ref,.formula-reference'));
      for (const reference of references) {
        if (reference.textContent.trim().startsWith('教科書')) continue;
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = 'ヒント・公式';
        reference.before(details);
        details.append(summary,reference);
      }
      return 0;
    }
    const ineligible = 'h1,h2,h3,.en,.book,.source,.scene-backdrop,footer,.stat-terms,.badge,.given,.gives,.worksheet-context,aside';
    const copy = scene.querySelector('.work-copy,.worked-copy,.answer-main,.answer-content');
    const groups = Array.from(copy?.children || scene.children)
      .filter(el => !el.matches(ineligible) && (copy || forceAnswer || scene.matches('.worked,.worked-answer,.worksheet-answer')));
    if (groups.length < 2) return 0;
    const labels = modern ? '.step,.worked-label,.step-label,.ed-step,.small:has(+ p > .source-equation)' : '.step,.worked-label,.step-label';
    let number = 0;
    for (const [i, el] of groups.entries()) {
      // Keep the first condition on-screen. A step label and its equation appear together.
      if (i === 0) continue;
      if (!groups[i-1].matches(labels)) number++;
      if (number) mark(el,number);
    }
    // The numbered conclusion and its companion graphic belong to the same last step.
    // Leave standalone diagrams and unnumbered illustrations on their existing timing.
    const result = scene.querySelector(':scope > .result');
    const final = modern && copy
      ? [...scene.querySelectorAll(':scope > :is(.result,.worked-visual,.work-chart,.worked-result)')]
      : copy && /^④/.test(result?.textContent.trim() || '') ? [result, ...scene.querySelectorAll(':scope > .work-chart')] : [];
    if (final.length) {
      number++;
      final.forEach(el=>mark(el,number));
    }
    return number;
  }

  function stateFor(slide, reveal) {
    return slide.progress[reveal];
  }

  function keepHintInView(scene, body) {
    for (const hint of scene.querySelectorAll(':scope > details.w10-hint')) {
      hint.addEventListener('toggle', () => {
        if (!hint.open) return;
        const viewport = body.getBoundingClientRect();
        const bounds = hint.getBoundingClientRect();
        const delta = Math.min(bounds.bottom - viewport.bottom + 12, bounds.top - viewport.top - 10);
        if (delta > 0) body.scrollTop += delta;
      });
    }
  }

  function renderSource() {
    const {slide,scene,body} = activeScene;
    const state = stateFor(slide,step);
    const page = state.page;
    if (scene.dataset.page !== String(page)) {
      const source = scenes[page - 1];
      window.MathJax?.typesetClear?.([scene]);
      scene.className = 'source-scene ' + source.classes;
      scene.innerHTML = source.html;
      if (week === 10) window.addWeek10Readings?.(scene);
      scene.dataset.page = page;
      bindScene(scene);
      if (slide.pages.length === 1 || week === 12 || scene.matches('.vstep')) prepareSteps(scene,slide.worked && !(week === 8 && page === 24),page);
      keepHintInView(scene,body);
      syncMath(scene);
      body.scrollTop = 0;
      if (fullViewport) stageWrap.scrollTop = 0;
    }
    scene.classList.toggle('show-topic',state.local < 0);
    scene.querySelectorAll('.source-reveal').forEach(el => {
      const visible = Number(el.dataset.step) <= state.local;
      el.classList.toggle('shown',visible);
      el.inert = !visible;
    });
    const version = ++revision;
    notes.then(map => {
      if (version !== revision) return;
      const note = map.get(page);
      $('#notes').textContent = note?.en || note?.ja || scenes[page - 1].title || slide.section;
    });
  }

  function openSource(slide) {
    const body = document.createElement('div');
    body.className = 'slide-body source-host';
    body.tabIndex = 0;
    body.setAttribute('aria-label','スライド内容');
    const scene = document.createElement('section');
    scene.dataset.week = week;
    body.append(scene);
    stage.append(body);
    activeScene = {slide,scene,body};
    slide.progress = slide.pages.flatMap(page => {
      const draft = document.createElement('template');
      const source = scenes[page - 1];
      draft.innerHTML = '<section class="' + source.classes + '">' + source.html + '</section>';
      const element = draft.content.firstElementChild;
      // Sequential chart builds already isolate each addition. Preserve those
      // stages, and add column/formula reveals to the calculation frames.
      const staged = slide.pages.length > 1 && week !== 12 && !element.matches('.vstep');
      const steps = staged ? 0 : prepareSteps(element,slide.worked && !(week === 8 && page === 24),page);
      const frames = Array.from({length:steps + 1},(_,local)=>({page, local}));
      // A question before the worked example keeps the chart's own reveal sequence intact.
      if (week === 12 && modern && element.querySelector(':scope > .w12-turn')) frames.unshift({page,local:-1});
      return frames;
    });
    stepCount = slide.progress.length - 1;
    if (requestedSource) {
      step = Math.max(0,slide.progress.findIndex(state=>state.page === requestedSource));
      requestedSource = 0;
    }
    renderSource();

    if (thumbnail || !slide.exercises.length) return;
    const catalog = window.StatsExplorations;
    if (modern && catalog) {
      const launch = document.createElement('div');
      launch.className = 'deck-exploration-links';
      for (const exercise of slide.exercises) {
        if (!catalog.weeks[week]?.some(item=>item.mode===exercise.catalogMode)) continue;
        const link = document.createElement('a');
        link.className = 'course-explore-link';
        link.href = catalog.href(root,week,exercise.catalogMode,new URL(location.href));
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'やってみる · '+exercise.title+' ↗';
        launch.append(link);
      }
      if (launch.childElementCount) stage.append(launch);
      if (slide.exercises.every(exercise=>catalog.weeks[week]?.some(item=>item.mode===exercise.catalogMode))) return;
    }

    const switcher = document.createElement('div');
    switcher.className = 'scene-switcher';
    switcher.setAttribute('role','group');
    switcher.setAttribute('aria-label','スライドの探索 / Slide explorations');
    const launch = document.createElement('div');
    launch.className = 'scene-launch';
    const label = document.createElement('span');
    label.className = 'scene-launch-label';
    label.textContent = '探索 / Explore';
    launch.append(label);
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'scene-back';
    back.textContent = '← スライドに戻る';
    back.hidden = true;
    const exerciseBody = document.createElement('div');
    exerciseBody.className = 'slide-body scene-exercise';
    exerciseBody.id = 'scene-exercise-pane';
    exerciseBody.hidden = true;
    exerciseBody.tabIndex = 0;
    exerciseBody.setAttribute('role','region');
    stage.classList.add('has-scene-explorations');
    stage.prepend(switcher);
    stage.append(exerciseBody);
    switcher.append(launch,back);

    let active = -1;
    const inlineExercises = modern && catalog ? slide.exercises.filter(exercise=>!catalog.weeks[week]?.some(item=>item.mode===exercise.catalogMode)) : slide.exercises;
    const buttons = inlineExercises.map(exercise => {
      const button = document.createElement('button');
      button.textContent = exercise.title + ' ›';
      button.type = 'button';
      button.setAttribute('aria-label','探索を開く：'+exercise.title);
      button.setAttribute('aria-controls',exerciseBody.id);
      launch.append(button);
      return button;
    });
    const select = number => {
      if (number === active) return;
      const departing = active;
      disposeExercise();
      disposeExercise = () => {};
      active = number;
      exerciseStep = 0;
      reveal.hidden = true;
      launch.hidden = number >= 0;
      back.hidden = number < 0;
      body.hidden = number !== -1;
      exerciseBody.hidden = number === -1;
      stage.classList.toggle('showing-exercise',number !== -1);
      footer.hidden = active >= 0 || step >= stepCount;
      window.MathJax?.typesetClear?.([exerciseBody]);
      exerciseBody.replaceChildren();
      if (number < 0) {
        renderSource();
        buttons[departing]?.focus({preventScroll:true});
        return;
      }
      revision++;
      const exercise = inlineExercises[number];
      exerciseBody.setAttribute('aria-label','探索：'+exercise.title);
      exerciseBody.classList.toggle('lab-body',Boolean(exercise.lab));
      exerciseBody.innerHTML = exercise.html;
      if (week === 10) window.addWeek10Readings?.(exerciseBody);
      disposeExercise = exercise.mount?.(exerciseBody) || (()=>{});
      exerciseBody.scrollTop = 0;
      $('#notes').textContent = exercise.notes || '';
      syncMath(exerciseBody);
      updateExercise();
      exerciseBody.focus({preventScroll:true});
    };
    buttons.forEach((button,i)=>button.onclick = () => select(i));
    back.onclick = activeScene.returnToSlide = () => select(-1);

    let exerciseStep = 0;
    const reveal = document.createElement('button');
    reveal.type = 'button';
    reveal.className = 'scene-reveal';
    reveal.textContent = '続きを表示 ＋';
    reveal.hidden = true;
    switcher.append(reveal);
    const updateExercise = () => {
      const elements = Array.from(exerciseBody.querySelectorAll('[data-step]'));
      const maximum = Math.max(0,...elements.map(el=>Number(el.dataset.step)));
      for (const el of elements) {
        const shown = Number(el.dataset.step) <= exerciseStep;
        el.classList.toggle('shown',shown);
        el.inert = !shown;
      }
      reveal.hidden = active < 0 || exerciseStep >= maximum;
    };
    reveal.onclick = () => { exerciseStep++; updateExercise(); };
  }

  function render() {
    const slide = slides[index];
    revision++;
    activeScene = null;
    disposeExercise();
    disposeExercise = () => {};
    dispose();
    dispose = () => {};
    window.MathJax?.typesetClear?.([stage]);
    stage.replaceChildren();
    stage.className = slide.original ? 'native-slide source-slide' : 'native-slide ' + (slide.theme || 'light');
    step = 0;
    stepCount = 0;
    $('#notes').textContent = slide.notes || '';
    if (slide.original) {
      openSource(slide);
    } else {
      const body = document.createElement('div');
      body.className = 'slide-body' + (slide.lab ? ' lab-body' : '');
      body.innerHTML = slide.html;
      modernizeLaunchLinks(body);
      if (week === 10) window.addWeek10Readings?.(body);
      body.tabIndex = 0;
      body.setAttribute('aria-label','スライド内容');
      stage.append(body);
      if (slide.lab) stage.classList.add('lab-slide');
      if (slide.book) {
        const book = document.createElement('span');
        book.className = 'book';
        book.textContent = '教科書 p.' + slide.book;
        stage.append(book);
      }
      dispose = slide.mount?.(body) || (() => {});
      stepCount = Math.max(0,...Array.from(body.querySelectorAll('[data-step]'), el=>Number(el.dataset.step)));
      syncMath(body);
    }
    updateReveal();
    if (fullViewport) stageWrap.scrollTop = 0;
    $('#page').value = index + 1;
    if (lectureRoute) {
      $('#week-label button').textContent = 'W' + weekNumber + '   ·   ' + slide.section + '   ▾';
      updateRouteLink();
    }
    $('#first').disabled = $('#prev').disabled = index === 0;
    $('#last').disabled = index === slides.length - 1;
    $('#next').disabled = index === slides.length - 1 && !stepCount;
    $('#status').textContent = (index + 1) + ' / ' + slides.length + ' · ' + (slide.title || slide.section);
    document.title = 'Week ' + week + ' · ' + (slide.title || slide.section);
    toc.querySelectorAll('[data-page]').forEach(button => button.setAttribute('aria-current',String(+button.dataset.page===index)));
    const url = new URL(location.href);
    url.searchParams.set('page',index + 1);
    url.searchParams.delete('source');
    if (lesson.legacyPageAnchors && slide.anchor) url.hash = slide.anchor;
    if (!thumbnail && !activityView) history.replaceState(null,'',url);
    const classic = $('#classic-layout');
    if (classic) {
      if (modern) url.searchParams.set('classic','');
      else url.searchParams.delete('classic');
      classic.href = url.href;
      classic.textContent = modern ? '従来の表示 / Classic layout' : '新しい表示 / Full-width layout';
    }
  }

  function go(to) {
    if (guard.open) return;
    const target = Math.min(slides.length - 1, Math.max(0, Math.trunc(to) || 0));
    if (slides[index].challenge && target > index && (!lectureRoute || target === index+1)) {
      guard.returnValue = 'stay';
      guard.addEventListener('close', () => {
        if (guard.returnValue === 'show') {
          index = target;
          render();
        } else $('#page').value = index + 1;
      },{once:true});
      guard.showModal();
      return;
    }
    index = target;
    render();
  }

  function next() {
    if (stage.classList.contains('showing-exercise')) {
      activeScene?.returnToSlide?.();
      return;
    }
    if (step < stepCount) {
      step++;
      if (activeScene) renderSource();
      updateReveal();
    } else if (index < slides.length - 1) go(index + 1);
  }
  function previous() {
    if (stage.classList.contains('showing-exercise')) {
      activeScene?.returnToSlide?.();
      return;
    }
    if (step > 0) {
      step--;
      if (activeScene) renderSource();
      updateReveal();
    }
    else if (index > 0) go(index - 1);
  }

  if (thumbnail) {
    index = Math.min(slides.length - 1, Math.max(0, Number(params.get('page')) - 1 || 0));
    render();
    return;
  }

  if (lectureRoute) {
    const chapters = document.createElement('button');
    chapters.className = 'chapter-menu';
    chapters.setAttribute('aria-haspopup','dialog');
    chapters.onclick = () => toc.showModal();
    $('#week-label').replaceChildren(chapters);
    toc.classList.add('lecture-route');
    toc.classList.toggle('core-contents', coreRoute);
  }

  let updateRouteLink;
  function rebuildContents() {
  $('#toc-links').replaceChildren();
  if (lectureRoute) {
    const changeRoute = document.createElement('a');
    changeRoute.className = 'lecture-view-link';
    changeRoute.textContent = coreRoute ? '補足も見る　追加例・自由演習・期末対策 ↗' : '本編に戻る ↗';
    updateRouteLink = () => {
      const dest = new URL(location.href);
      const source = slides[index].original;
      const corePages = plan.core.flatMap(section => section[2]);
      const extendedPages = lesson.sections.flatMap(section => section.items.flatMap(item => item.pages));
      const nearest = extendedPages.slice(0,extendedPages.indexOf(source)+1).reverse().find(n=>corePages.includes(n));
      dest.searchParams.delete('page');
      dest.searchParams.set('source',coreRoute ? source : nearest || 1);
      if (coreRoute) dest.searchParams.set('extended','1');
      else dest.searchParams.delete('extended');
      changeRoute.href = dest.href;
    };
    $('#toc footer .lecture-view-link')?.remove();
    $('#toc footer').prepend(changeRoute);
  }
  if (plan) {
    const switchView = document.createElement('a');
    const destination = new URL(location.href);
    destination.searchParams.delete('page');
    destination.hash = '';
    if (reviewMode) destination.searchParams.delete('view');
    else destination.searchParams.set('view','review');
    switchView.href = destination.href;
    switchView.className = 'lecture-view-link';
    switchView.textContent = reviewMode ? '本編を見る / Full lecture' : '操作・復習だけを見る / Interactive review';
    if (lectureRoute) {
      $('#toc footer .review-link')?.remove();
      switchView.classList.add('review-link');
      destination.searchParams.delete('source');
      switchView.href = destination.href;
      $('#toc footer').append(switchView);
    } else $('#toc-links').append(switchView);
  }

  const chapters = $('#toc-links');
  let lastSection, group = chapters;
  slides.forEach((slide,i) => {
    if (coreRoute) {
      const first = lastSection !== slide.section;
      if (first) {
        group = document.createElement('div');
        chapters.append(group);
        lastSection = slide.section;
      }
      const label = first ? slide.section : plan.shortcuts[slide.original];
      if (!label) return;
      const button = document.createElement('button');
      button.dataset.page = i;
      button.title = slide.title;
      const num = document.createElement('span');
      num.textContent = String(i + 1).padStart(2,'0');
      button.append(num,label);
      button.onclick = () => { toc.close(); go(i); };
      group.append(button);
      return;
    }
    if (slide.section === lastSection && !slide.challenge && !slide.exercises?.length && !slide.anchor) return;
    if (slide.section !== lastSection) {
      const heading = document.createElement('h3');
      heading.textContent = slide.section;
      $('#toc-links').append(heading);
      lastSection = slide.section;
    }
    const button = document.createElement('button');
    button.dataset.page = i;
    const num = document.createElement('span');
    num.textContent = i + 1;
    button.append(num, slide.title || (slide.challenge ? 'チャレンジ' : 'この項目へ'));
    button.onclick = () => { toc.close(); go(i); };
    $('#toc-links').append(button);
  });
  }
  rebuildContents();

  if (canOrganize) {
    const grid = $('#organizer-grid');
    const status = $('#organizer-status');
    const undo = $('#organizer-undo');
    const revisions = [];
    let loadThumbs, fitThumbs, gesture;
    const thumbURL = slide => {
      const url = new URL(location.pathname, location.origin);
      url.searchParams.set('week',week);
      url.searchParams.set('p','');
      url.searchParams.set('thumb','1');
      if (params.has('extended')) url.searchParams.set('extended','1');
      url.searchParams.set('page',IDs.get(slide).page);
      return url.href;
    };
    const button = (label,description,fn) => {
      const node = document.createElement('button');
      node.type='button'; node.textContent=label; node.title=description;
      node.setAttribute('aria-label',description); node.onclick=fn;
      return node;
    };
    function clearThumbs() {
      loadThumbs?.disconnect(); fitThumbs?.disconnect(); grid.replaceChildren();
    }
    function fill() {
      const scroll=grid.scrollTop;
      clearThumbs();
      const fit = box => box.style.setProperty('--mini-scale',box.clientWidth/800);
      const load = box => {
        if (box.firstChild) return;
        fit(box);
        const frame = document.createElement('iframe');
        frame.src=box.dataset.thumbnail; frame.title='Slide preview'; frame.tabIndex=-1; frame.setAttribute('aria-hidden','true');
        box.append(frame);
      };
      loadThumbs = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
        for (const e of entries) if(e.isIntersecting){load(e.target);loadThumbs.unobserve(e.target);}
      },{root:grid,rootMargin:'75px'}) : null;
      fitThumbs = 'ResizeObserver' in window ? new ResizeObserver(entries=>entries.forEach(e=>fit(e.target))) : null;
      slides.forEach((slide,i)=>{
        const tile=document.createElement('article'); tile.className='organizer-tile'; tile.dataset.index=i;
        if (i===index) tile.classList.add('is-current');
        const box=document.createElement('div'); box.className='organizer-thumb'; box.dataset.thumbnail=thumbURL(slide);
        box.dataset.grab=''; box.setAttribute('aria-hidden','true');
        const title=slide.title||slide.section||'スライド';
        const jump=button((i+1)+'　'+title,'Open slide '+(i+1)+': '+title,()=>{organizer.close();index=i;render();});
        jump.className='organizer-title-link';
        const tools=document.createElement('div'); tools.className='organizer-tile-tools';
        const grip=button('⠿','Hold and drag slide '+(i+1),null); grip.dataset.grab='';
        const earlier=button('←','Move slide '+(i+1)+' earlier',()=>move(i,i-1)); earlier.disabled=i===0;
        const later=button('→','Move slide '+(i+1)+' later',()=>move(i,i+1)); later.disabled=i===slides.length-1;
        const remove=button('×','Remove slide '+(i+1),()=>apply(slides.filter((_,p)=>p!==i),'スライドを非表示にしました。'));
        remove.className='organizer-remove';remove.disabled=slides.length<=1;
        tools.append(grip,earlier,later,remove);tile.append(box,jump,tools);grid.append(tile);
        if(loadThumbs)loadThumbs.observe(box);else load(box);
        fitThumbs?.observe(box);
      });
      grid.scrollTop=scroll;undo.disabled=!revisions.length;
    }
    function apply(order,message,remember=true) {
      if (!order.length) return;
      if (remember) {revisions.push([...slides]);if(revisions.length>30)revisions.shift();}
      const current=slides[index];
      slides.splice(0,slides.length,...order);
      const nextIndex=slides.indexOf(current);
      index=nextIndex>=0?nextIndex:Math.min(index,slides.length-1);
      let saved=true;
      try {localStorage.setItem(layoutKey,JSON.stringify({order:slides.map(s=>IDs.get(s).key),known:baseline.map(s=>IDs.get(s).key)}));}
      catch {saved=false;}
      reindex();$('#total').textContent=slides.length;$('#page').max=slides.length;
      rebuildContents();render();fill();status.textContent=message+(saved?'':' この端末に保存できませんでした。');
    }
    function move(from,to) {
      if (from===to||to<0||to>=slides.length) return;
      const updated=[...slides];updated.splice(to,0,updated.splice(from,1)[0]);
      apply(updated,'スライドを並べ替えました。');
      grid.querySelector('.organizer-tile[data-index="'+to+'"] .organizer-title-link')?.focus({preventScroll:true});
    }
    $('#organizer-open').hidden=false;
    $('#organizer-open').onclick=()=>{organizer.showModal();status.textContent='';fill();};
    $('#organizer-close').onclick=()=>organizer.close();
    organizer.addEventListener('close',()=>{stopGesture();clearThumbs();});
    undo.onclick=()=>{if(revisions.length)apply(revisions.pop(),'元に戻しました。',false);};
    $('#organizer-reset').onclick=()=>apply(baseline,'元の順番とスライドを復元しました。');
    function stopGesture() {
      if(!gesture)return;
      clearTimeout(gesture.timer);
      gesture.tile.classList.remove('is-dragging');
      gesture.target?.classList.remove('drop-target');
      gesture=null;
    }
    grid.addEventListener('contextmenu',e=>{if(e.target.closest('[data-grab]'))e.preventDefault();});
    grid.addEventListener('pointerdown',e=>{
      const handle=e.target.closest('[data-grab]'),tile=handle?.closest('.organizer-tile');
      if(!handle||!tile||!e.isPrimary||e.button!==0)return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      gesture={tile,id:e.pointerId,active:false,x:e.clientX,y:e.clientY};
      gesture.timer=setTimeout(()=>{
        if(!gesture||gesture.tile!==tile)return;
        gesture.active=true;tile.classList.add('is-dragging');
      },190);
    });
    grid.addEventListener('pointermove',e=>{
      if(!gesture||gesture.id!==e.pointerId)return;
      if(!gesture.active&&e.pointerType==='mouse'&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>9){
        clearTimeout(gesture.timer);gesture.active=true;gesture.tile.classList.add('is-dragging');
      }
      if(!gesture.active)return;
      const bounds=grid.getBoundingClientRect();
      if(e.clientY<bounds.top+26)grid.scrollTop-=18;
      if(e.clientY>bounds.bottom-26)grid.scrollTop+=18;
      const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.organizer-tile');
      const target=hit&&grid.contains(hit)&&hit!==gesture.tile?hit:null;
      if(target!==gesture.target){gesture.target?.classList.remove('drop-target');target?.classList.add('drop-target');gesture.target=target;}
    });
    grid.addEventListener('pointerup',e=>{
      if(!gesture||gesture.id!==e.pointerId)return;
      const from=Number(gesture.tile.dataset.index),to=gesture.active&&gesture.target?Number(gesture.target.dataset.index):from;
      stopGesture();move(from,to);
    });
    grid.addEventListener('pointercancel',stopGesture);
    grid.addEventListener('lostpointercapture',stopGesture);
  }

  function toggleNotes() {
    const panel = $('#notes');
    panel.hidden = !panel.hidden;
    $('#notes-toggle').setAttribute('aria-expanded',String(!panel.hidden));
    document.body.classList.toggle('with-notes',!panel.hidden);
  }

  async function fullscreen() {
    if (document.body.classList.contains('presenting')) { document.body.classList.remove('presenting'); return; }
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    try { await document.documentElement.requestFullscreen(); }
    catch { document.body.classList.add('presenting'); }
  }

  $('#first').onclick = () => go(0);
  $('#last').onclick = () => go(slides.length - 1);
  $('#next').onclick = footer.onclick = next;
  $('#prev').onclick = previous;
  window.bindSlideSwipe?.(stage, previous, next, {
    trackpad: true,
    canSwipe(target) {
      if (toc.open || guard.open || figureDialog.open || organizer.open || stage.classList.contains('showing-exercise') ||
          !(target instanceof Element) || !stage.contains(target) || window.getSelection()?.type === 'Range') return false;
      if (target.closest('a,button,input,select,textarea,label,summary,video,audio,iframe,[contenteditable],[role="slider"],[role="button"],[data-no-swipe]')) return false;
      for (let el = target; el && el !== stage; el = el.parentElement) {
        if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return false;
      }
      return true;
    }
  });
  $('#page').onchange = event => go(Number(event.target.value) - 1);
  $('#page').onkeydown = event => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const target = Number(event.target.value) - 1;
    // Move focus before navigating, so later arrow keys turn slides.
    $('#page').onchange = null;
    event.target.blur();
    $('#page').onchange = () => go(Number($('#page').value) - 1);
    go(target);
  };
  $('#contents').onclick = () => toc.showModal();
  $('#close-toc').onclick = () => toc.close();
  $('#close-figure').onclick = () => figureDialog.close();
  $('#notes-toggle').onclick = toggleNotes;
  $('#fullscreen').onclick = fullscreen;
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (stage.classList.contains('showing-exercise') && !toc.open && !guard.open && !figureDialog.open && !organizer.open) {
        event.preventDefault();
        activeScene?.returnToSlide?.();
        return;
      }
      document.body.classList.remove('presenting');
    }
    if (toc.open || guard.open || figureDialog.open || organizer.open || event.target.closest('input,select,textarea') ||
       (event.key === ' ' && event.target.closest('button,a,summary'))) return;
    const slideBody = event.target.closest('.slide-body');
    const scrollArea = fullViewport ? event.target.closest('#stage-wrap') : slideBody;
    if (scrollArea && ['PageUp','PageDown','Home','End'].includes(event.key) &&
        scrollArea.scrollHeight > scrollArea.clientHeight) return;
    if (['ArrowRight',' ','PageDown'].includes(event.key)) { event.preventDefault(); next(); }
    if (['ArrowLeft','PageUp'].includes(event.key)) { event.preventDefault(); previous(); }
    if (event.key === 'Home') go(0);
    if (event.key === 'End') go(slides.length - 1);
    if (event.key.toLowerCase() === 'c') toc.showModal();
    if (event.key.toLowerCase() === 'n') toggleNotes();
    if (event.key.toLowerCase() === 'f') fullscreen();
  });

  const pageParam = parseInt(params.get('page'),10);
  index = Math.min(slides.length - 1, Math.max(0, pageParam - 1 || 0));
  const originalParam = Number(params.get('source'));
  if (originalPages.has(originalParam)) index = originalPages.get(originalParam);
  // Week 11 links issued before the opening was restored used the old page numbers.
  const oldAnchor = lesson.legacyPageAnchors?.[pageParam - 1];
  const linkedAnchor = location.hash.slice(1) || oldAnchor;
  const requestedAnchor = lesson.anchorAliases?.[linkedAnchor] ?? linkedAnchor;
  const requestedSlide = slides.findIndex(slide => slide.anchor && slide.anchor === requestedAnchor);
  if (requestedSlide >= 0 && (!params.has('page') || lesson.legacyPageAnchors)) index = requestedSlide;
  render();
})();
