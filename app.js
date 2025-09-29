// Find Your Artist - standalone app
(function(){
  // Backend adapter (FastAPI). Gracefully falls back to local logic if unavailable.
  const backend = {
    base: 'http://127.0.0.1:8088',
    enabled: false,
    async health() {
      try { const r = await fetch(this.base + '/health', {mode:'cors'}); return r.ok; } catch { return false; }
    },
    async questions(lang){
      const r = await fetch(`${this.base}/questions?lang=${encodeURIComponent(lang)}`, {mode:'cors'});
      if (!r.ok) throw new Error('questions failed');
      return r.json();
    },
    async nextQuestion(lang, answers){
      const r = await fetch(this.base + '/next-question', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({lang, answers}) });
      if (!r.ok) throw new Error('next-question failed');
      return r.json(); // { index, question }
    },
    async recommend(lang, answers){
      const r = await fetch(this.base + '/recommendations', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({lang, answers}) });
      if (!r.ok) throw new Error('recommend failed');
      return r.json(); // { results: [...] }
    }
  };
  // Artists data (Hindi/South Asian + English/International)
  const artists = [
    // Hindi / South Asian
    { id: 'artist-karan-aujla', lang: 'hindi', name: 'Karan Aujla', styles: ['punjabi','hip-hop','pop','anthemic'], traits: ['punjabi-pop','trap','catchy-hooks','club'], desc: 'Punjabi pop-rap with hard-hitting hooks and trap production.', listen: 'https://open.spotify.com/search/Karan%20Aujla', local: 'assets/artist-karan-aujla.jpg', image: '' , pop: 0.9 },
    { id: 'artist-seedhe-maut', lang: 'hindi', name: 'Seedhe Maut', styles: ['hip-hop','rap','underground','lyrical'], traits: ['bars','boom-bap','trap','storytelling'], desc: 'Delhi duo with razor-sharp lyricism and versatile hip-hop production.', listen: 'https://open.spotify.com/search/Seedhe%20Maut', local: 'assets/artist-seedhe-maut.jpg', image: '' , pop: 0.82 },
    { id: 'artist-diljit-dosanjh', lang: 'hindi', name: 'Diljit Dosanjh', styles: ['punjabi','pop','bhangra','crossover'], traits: ['feel-good','anthemic','folk-pop'], desc: 'Feel-good Punjabi pop and bhangra with global crossover appeal.', listen: 'https://open.spotify.com/search/Diljit%20Dosanjh', local: 'assets/artist-diljit-dosanjh.jpg', image: '' , pop: 0.88 },
    { id: 'artist-arijit-singh', lang: 'hindi', name: 'Arijit Singh', styles: ['bollywood','romantic','melodic','ballad'], traits: ['soulful','melisma','acoustic'], desc: 'Soulful Bollywood ballads and romantic melodies.', listen: 'https://open.spotify.com/search/Arijit%20Singh', local: 'assets/artist-arijit-singh.jpg', image: '' , pop: 0.93 },
    { id: 'artist-shreya-ghoshal', lang: 'hindi', name: 'Shreya Ghoshal', styles: ['bollywood','melodic','playback','classical-touch'], traits: ['female-vocals','ornamentation','romance'], desc: 'Iconic playback singer with pristine melodic vocals.', listen: 'https://open.spotify.com/search/Shreya%20Ghoshal', local: 'assets/artist-shreya-ghoshal.jpg', image: '' , pop: 0.91 },
    { id: 'artist-young-stunners', lang: 'hindi', name: 'Young Stunners', styles: ['hip-hop','rap','urdu','underground'], traits: ['wordplay','trap','storytelling'], desc: 'Karachi hip-hop duo with wordplay-driven rap and modern trap beats.', listen: 'https://open.spotify.com/search/Young%20Stunners', local: 'assets/artist-young-stunners.jpg', image: '' , pop: 0.8 },
    // English / International
    { id: 'artist-taylor-swift', lang: 'english', name: 'Taylor Swift', styles: ['pop','singer-songwriter','country-pop','storytelling'], traits: ['hooks','bridges','lyrical'], desc: 'Pop and singer-songwriter storytelling with massive hooks.', listen: 'https://open.spotify.com/search/Taylor%20Swift', local: 'assets/artist-taylor-swift.jpg', image: '' , pop: 0.95 },
    { id: 'artist-the-weeknd', lang: 'english', name: 'The Weeknd', styles: ['rnb','pop','synthwave','dark'], traits: ['moody','falsetto','80s-synth'], desc: 'Moody R&B-pop blended with 80s synthwave and falsetto vocals.', listen: 'https://open.spotify.com/search/The%20Weeknd', local: 'assets/artist-the-weeknd.jpg', image: '' , pop: 0.94 },
    { id: 'artist-justin-bieber', lang: 'english', name: 'Justin Bieber', styles: ['pop','rnb','dance-pop'], traits: ['radio','hooks','collabs'], desc: 'Radio-friendly pop/R&B with catchy hooks and collaborations.', listen: 'https://open.spotify.com/search/Justin%20Bieber', local: 'assets/artist-justin-bieber.jpg', image: '' , pop: 0.92 },
    { id: 'artist-travis-scott', lang: 'english', name: 'Travis Scott', styles: ['hip-hop','trap','psychedelic'], traits: ['atmospheric','ad-libs','festival'], desc: 'Psychedelic trap anthems with atmospheric production.', listen: 'https://open.spotify.com/search/Travis%20Scott', local: 'assets/artist-travis-scott.jpg', image: '' , pop: 0.9 },
    { id: 'artist-kendrick-lamar', lang: 'english', name: 'Kendrick Lamar', styles: ['hip-hop','conscious','jazz-rap'], traits: ['storytelling','lyrical','concept'], desc: 'Concept-driven conscious hip-hop with elite lyricism.', listen: 'https://open.spotify.com/search/Kendrick%20Lamar', local: 'assets/artist-kendrick-lamar.jpg', image: '' , pop: 0.93 },
    { id: 'artist-harry-styles', lang: 'english', name: 'Harry Styles', styles: ['pop','soft-rock','retro'], traits: ['feel-good','crooner','70s-80s'], desc: 'Retro-tinged pop and soft rock with feel-good vibes.', listen: 'https://open.spotify.com/search/Harry%20Styles', local: 'assets/artist-harry-styles.jpg', image: '' , pop: 0.89 },
    { id: 'artist-arctic-monkeys', lang: 'english', name: 'Arctic Monkeys', styles: ['indie-rock','alt-rock','brit'], traits: ['lyrical','groove','moody'], desc: 'Indie/alt rock with lyrical wit and groove-laden moods.', listen: 'https://open.spotify.com/search/Arctic%20Monkeys', local: 'assets/artist-arctic-monkeys.jpg', image: '' , pop: 0.88 },
    // Newly added English / International
    { id: 'artist-zayn-malik', lang: 'english', name: 'Zayn Malik', styles: ['pop','rnb','alt-pop'], traits: ['soulful','falsetto','moody'], desc: 'Atmospheric pop/R&B with sleek, soulful vocals.', listen: 'https://open.spotify.com/search/Zayn%20Malik', local: 'assets/artist-zayn-malik.jpg', image: '' , pop: 0.87 },
    { id: 'artist-dua-lipa', lang: 'english', name: 'Dua Lipa', styles: ['pop','dance-pop','nu-disco'], traits: ['danceable','hooks','retro-80s'], desc: 'Dance-pop and nu-disco bangers with big hooks and retro flair.', listen: 'https://open.spotify.com/search/Dua%20Lipa', local: 'assets/artist-dua-lipa.jpg', image: '' , pop: 0.94 },
    { id: 'artist-sabrina-carpenter', lang: 'english', name: 'Sabrina Carpenter', styles: ['pop','singer-songwriter'], traits: ['hooks','playful','lyrical'], desc: 'Witty, playful pop with catchy hooks and personality.', listen: 'https://open.spotify.com/search/Sabrina%20Carpenter', local: 'assets/artist-sabrina-carpenter.jpg', image: '' , pop: 0.9 },
    { id: 'artist-olivia-rodrigo', lang: 'english', name: 'Olivia Rodrigo', styles: ['pop','alt-pop','pop-rock'], traits: ['emotive','storytelling','angsty'], desc: 'Emotive pop/rock with storytelling and a cathartic edge.', listen: 'https://open.spotify.com/search/Olivia%20Rodrigo', local: 'assets/artist-olivia-rodrigo.jpg', image: '' , pop: 0.93 },
  ];

  // Hindi and English question banks (10 each)
  const hindiQuestions = [
    { id: 'punjabi', text: 'Do Punjabi pop/bhangra influences appeal to you?', yes: ['punjabi','bhangra','punjabi-pop'], no: ['indie-rock'] },
    { id: 'rap', text: 'Do you enjoy desi hip‑hop/rap as your main vibe?', yes: ['hip-hop','rap','trap','urdu'], no: ['country-pop','indie-rock'] },
    { id: 'melodic', text: 'Prefer soulful, romantic playback vocals?', yes: ['melodic','romantic','ballad','female-vocals'], no: ['trap','dark'] },
    { id: 'story', text: 'Do you like lyrical storytelling and wordplay?', yes: ['storytelling','lyrical'], no: ['club'] },
    { id: 'festival', text: 'Looking for anthems fit for weddings/festivals?', yes: ['anthemic','feel-good','club'], no: ['moody'] },
    { id: 'classic', text: 'Appreciate a classical touch/ornamentation?', yes: ['classical-touch','ornamentation'], no: ['trap'] },
    { id: 'moody', text: 'Into moody, late‑night vibes?', yes: ['moody','dark'], no: ['feel-good'] },
    { id: 'dance', text: 'Want danceable tracks with folk‑pop energy?', yes: ['danceable','folk-pop'], no: ['ballad'] },
    { id: 'hooks', text: 'Love big catchy hooks and choruses?', yes: ['catchy-hooks','hooks'], no: ['boom-bap'] },
    { id: 'alt', text: 'Open to underground/alt sounds?', yes: ['underground','alt'], no: ['radio'] },
  ];
  const englishQuestions = [
    { id: 'pop', text: 'Do you enjoy modern pop as your main vibe?', yes: ['pop','dance-pop','alt-pop'], no: ['indie-rock','trap'] },
    { id: 'dance', text: 'Want danceable/club‑ready bangers?', yes: ['danceable','nu-disco','club'], no: ['ballad'] },
    { id: 'vocals', text: 'Into standout vocals (falsetto/soaring belts)?', yes: ['falsetto','female-vocals','soulful'], no: ['spoken'] },
    { id: 'story', text: 'Value storytelling/lyrical songs?', yes: ['storytelling','lyrical','concept'], no: ['radio'] },
    { id: 'retro', text: 'Like retro 70s/80s flavors?', yes: ['retro','80s-synth','soft-rock'], no: ['boom-bap'] },
    { id: 'moody', text: 'Enjoy moody/dark synth or R&B tones?', yes: ['moody','dark','rnb','synthwave'], no: ['feel-good'] },
    { id: 'indie', text: 'Prefer indie/alt or band‑driven sounds?', yes: ['indie-rock','alt-rock','brit'], no: ['dance-pop'] },
    { id: 'festival', text: 'Want high‑energy festival anthems?', yes: ['festival','anthemic'], no: ['ballad'] },
    { id: 'edge', text: 'Okay with edgy/angsty/explicit themes?', yes: ['angsty','explicit','edgy'], no: ['feel-good'] },
    { id: 'hooks', text: 'Love huge hooks and bridges?', yes: ['hooks','bridges'], no: ['monotone'] },
  ];

  // State
  let current = 0;              // current question index
  let answers = [];             // answers aligned to question indexes (true/false/null)
  let lang = 'hindi';
  let activeQuestions = hindiQuestions;
  let useBackend = false;

  // DOM
  const qEl = document.getElementById('question-text');
  const quizEl = document.getElementById('quiz');
  const resEl = document.getElementById('result');
  const yesBtn = document.getElementById('btn-yes');
  const noBtn = document.getElementById('btn-no');
  const anyBtn = document.getElementById('btn-any');
  const progressText = document.getElementById('progress-text');
  const progressBar = document.getElementById('progress-bar');
  const nameEl = document.getElementById('artist-name');
  const descEl = document.getElementById('artist-desc');
  const stylesEl = document.getElementById('artist-styles');
  const traitsEl = document.getElementById('artist-traits');
  const listenLink = document.getElementById('listen-link');
  const langPill = document.getElementById('lang-pill');
  const scoreLine = document.getElementById('score-line');
  const restartBtn = document.getElementById('btn-restart');
  const imgEl = document.getElementById('artist-image');
  const imgStatus = document.getElementById('img-status');
  const galleryBtn = document.getElementById('view-gallery');
  const bookBtn = document.getElementById('btn-book-event');
  const seeEventsBtn = document.getElementById('btn-see-events');
  const segHindi = document.getElementById('seg-hindi');
  const segEnglish = document.getElementById('seg-english');
  const segSlider = document.getElementById('seg-slider');

  // Ripple helper for bubbly click feel
  function addRipple(e){
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const circle = document.createElement('span');
    circle.className = 'ripple-circle';
    const size = Math.max(rect.width, rect.height);
    circle.style.width = circle.style.height = size + 'px';
    circle.style.left = (e.clientX - rect.left - size/2) + 'px';
    circle.style.top = (e.clientY - rect.top - size/2) + 'px';
    target.appendChild(circle);
    circle.addEventListener('animationend', ()=> circle.remove());
  }

  // Attach ripple and pressed states to interactive buttons
  function enhanceClicks(selector){
    document.querySelectorAll(selector).forEach(btn => {
      btn.addEventListener('click', addRipple);
      btn.addEventListener('mousedown', ()=> btn.classList.add('pressed'));
      btn.addEventListener('mouseup', ()=> btn.classList.remove('pressed'));
      btn.addEventListener('mouseleave', ()=> btn.classList.remove('pressed'));
      btn.addEventListener('touchstart', ()=> btn.classList.add('pressed'), {passive:true});
      btn.addEventListener('touchend', ()=> btn.classList.remove('pressed'));
    });
  }

  function setQuestionText(text){
    // leave animation
    qEl.classList.remove('q-enter','q-enter-active');
    qEl.classList.add('q-leave');
    setTimeout(()=>{
      qEl.textContent = text;
      qEl.classList.remove('q-leave');
      // enter animation
      qEl.classList.add('q-enter');
      requestAnimationFrame(()=>{
        qEl.classList.add('q-enter-active');
        setTimeout(()=>{
          qEl.classList.remove('q-enter','q-enter-active');
        }, 320);
      });
    }, 10);
  }

  function renderQuestion(){
    const q = activeQuestions[current];
    setQuestionText(q.text);
    const answeredCount = answers.filter(a=>a!==undefined).length;
    progressText.textContent = `Question ${answeredCount+1} of ${activeQuestions.length}`;
    const pct = ((answeredCount)/activeQuestions.length)*100;
    progressBar.style.width = Math.max(10, Math.min(100, pct+10)) + '%';
  }

  async function next(val){
    // Record answer at current index
    answers[current] = val;
    // Decide next index
    if (useBackend) {
      // Ask backend for best next unanswered question
      const nextInfo = await backend.nextQuestion(lang, answers.map(a => a===undefined? null : a));
      current = nextInfo.index;
      // If all answered (no nulls left), show result
      if (answers.every(a => a !== undefined)) { await showResult(); return; }
      renderQuestion();
    } else {
      // Linear fallback
      const nextIndex = answers.findIndex(a => a===undefined);
      if (nextIndex === -1) { await showResult(); }
      else { current = nextIndex; renderQuestion(); }
    }
  }

  function score(){
    // Preferences map
    const pref = new Map();
    activeQuestions.forEach((q, i)=>{
      const ans = answers[i];
      if (ans === null || ans === undefined) return;
      const yes = ans === true;
      const pos = yes ? q.yes : q.no;
      const neg = yes ? q.no : q.yes;
      (pos||[]).forEach(t=>pref.set(t,(pref.get(t)||0)+1));
      (neg||[]).forEach(t=>pref.set(t,(pref.get(t)||0)-0.5));
    });
    // Language segment pool
    let pool = artists.filter(a=>a.lang===lang);

    // Score
    const scored = pool.map(a=>{
      let s = 0, sm=0, tm=0;
      a.styles.forEach(tag=>{ const w=pref.get(tag)||0; s += 1.0*w; if(w>0) sm++; });
      a.traits.forEach(tag=>{ const w=pref.get(tag)||0; s += 0.9*w; if(w>0) tm++; });
      s += 0.4*sm + 0.3*tm; // coverage
      s += 0.5*(a.pop||0);  // popularity bias
      return {a, s};
    }).sort((x,y)=> y.s - x.s || (y.a.pop - x.a.pop));
    return scored;
  }

  function svgPortrait(name){
    const initials = name.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
    const palette = ['#5a3df5','#ef4fa6','#f7b02a','#19b26b','#00bbf9'];
    const c1 = palette[(name.length*3)%palette.length];
    const c2 = palette[(name.length*5+2)%palette.length];
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
    <svg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 600 800'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='${c1}'/><stop offset='100%' stop-color='${c2}'/>
        </linearGradient>
      </defs>
      <rect width='600' height='800' rx='32' fill='url(#g)'/>
      <circle cx='300' cy='320' r='140' fill='rgba(255,255,255,0.25)'/>
      <text x='300' y='345' text-anchor='middle' font-family='Poppins, Arial' font-size='120' font-weight='700' fill='#ffffff'>${initials}</text>
      <text x='300' y='510' text-anchor='middle' font-family='Poppins, Arial' font-size='40' font-weight='600' fill='#ffffff'>${name}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const artistAliases = new Map([
    ['Young Stunners', ['Young Stunners (band)', 'Young Stunners rap duo', 'Young Stunners Pakistan']]
  ]);

  async function tryWikiQuery(q){
    const url = `https://en.wikipedia.org/w/api.php?origin=*&action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=pageimages&piprop=original&format=json`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.query || !data.query.pages) return null;
    const pages = Object.values(data.query.pages);
    if (!pages.length) return null;
    const p = pages[0];
    if (p.original && p.original.source) return p.original.source;
    return null;
  }

  async function tryWikiSummary(title){
    const t = encodeURIComponent(title.replace(/\s+/g,'_'));
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${t}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.originalimage && data.originalimage.source) return data.originalimage.source;
    if (data.thumbnail && data.thumbnail.source) return data.thumbnail.source;
    return null;
  }

  async function fetchWikipediaImage(name){
    try {
      const candidates = [
        name,
        `${name} artist`,
        `${name} singer`,
        `${name} band`,
        `${name} duo`,
      ];
      const alias = artistAliases.get(name);
      if (alias) candidates.push(...alias);
      // Try search API first
      for (const q of candidates){
        const hit = await tryWikiQuery(q);
        if (hit) return hit;
      }
      // Try summary endpoint with cleaner titles
      for (const q of candidates){
        const hit = await tryWikiSummary(q);
        if (hit) return hit;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  async function smallThumbUrl(a){
    if (a.local) return a.local;
    const wiki = await fetchWikipediaImage(a.name);
    if (wiki) return wiki;
    return svgPortrait(a.name);
  }

  async function showResult(){
    let ranked;
    if (useBackend) {
      try {
        const res = await backend.recommend(lang, answers.map(a=>a===undefined? null:a));
        ranked = (res.results||[]).map(r=>({ a: { id:r.id, name:r.name, lang:r.lang, styles:r.styles, traits:r.traits, listen:r.listen, pop:r.pop }, s: r.score }));
      } catch {
        ranked = score();
      }
    } else {
      ranked = score();
    }
    const top = ranked[0];
    if (!top) return;

    nameEl.textContent = top.a.name;
    descEl.textContent = top.a.desc;
    stylesEl.textContent = top.a.styles.join(', ');
    traitsEl.textContent = top.a.traits.join(', ');
    listenLink.href = top.a.listen;
    langPill.textContent = top.a.lang === 'hindi' ? 'Hindi' : 'English';
    scoreLine.textContent = `Match score: ${top.s.toFixed(2)}`;

    // Image pipeline: override -> local -> Wikipedia -> SVG portrait
    const key = `artist_img_override:${top.a.id}`;
    const override = (typeof localStorage!=='undefined') ? localStorage.getItem(key) : null;
    const setStatus = (msg, error=false)=>{ if(!imgStatus) return; imgStatus.style.display = msg?'block':'none'; imgStatus.style.color = error?'#b00020':'#6a6a6a'; imgStatus.textContent = msg||''; };
    const useSVG = ()=>{ setStatus('Showing placeholder portrait. Click View gallery to browse photos.'); imgEl.src = svgPortrait(top.a.name); };
    let stage = 0;
    const tryNext = async ()=>{
      stage++;
      if (stage === 1 && top.a.local) { setStatus('Loading local image…'); imgEl.src = top.a.local; }
      else if (stage === 2) {
        setStatus('Searching Wikipedia image…');
        const wikiUrl = await fetchWikipediaImage(top.a.name);
        if (wikiUrl) { imgEl.src = wikiUrl; }
        else { await tryNext(); }
      }
      else { useSVG(); }
    };
    imgEl.onerror = async ()=>{ setStatus('Image failed, trying another source…', true); await tryNext(); };
    imgEl.onload = ()=> setStatus('');
    if (override) { setStatus('Loading your custom image…'); imgEl.src = override.replace(/^http:\/\//i,'https://'); }
    else { tryNext(); }

    const openGallery = ()=>{
      const q = encodeURIComponent(`${top.a.name} artist photo`);
      window.open(`https://www.google.com/search?tbm=isch&q=${q}`,'_blank','noopener');
    };
    if (galleryBtn) galleryBtn.onclick = openGallery;

    // Top 3 matches with thumbnails
    const chipsRoot = document.getElementById('top-matches');
    if (chipsRoot){
      chipsRoot.innerHTML = '';
      const top3 = ranked.slice(0,3);
      for (const r of top3){
        const chip = document.createElement('button');
        chip.className = 'top-chip';
        const img = document.createElement('img');
        img.alt = r.a.name;
        try { img.src = await smallThumbUrl(r.a); } catch { img.src = svgPortrait(r.a.name); }
        const label = document.createElement('span');
        label.textContent = r.a.name;
        chip.appendChild(img);
        chip.appendChild(label);
        chip.title = `${r.a.name} – score ${r.s.toFixed(2)}`;
        chip.addEventListener('click', async ()=>{
          // render this selection
          nameEl.textContent = r.a.name;
          descEl.textContent = r.a.desc;
          stylesEl.textContent = r.a.styles.join(', ');
          traitsEl.textContent = r.a.traits.join(', ');
          listenLink.href = r.a.listen;
          langPill.textContent = r.a.lang === 'hindi' ? 'Hindi' : 'English';
          scoreLine.textContent = `Match score: ${r.s.toFixed(2)}`;
          // image pipeline
          const setStatus = (msg, error=false)=>{ if(!imgStatus) return; imgStatus.style.display = msg?'block':'none'; imgStatus.style.color = error?'#b00020':'#6a6a6a'; imgStatus.textContent = msg||''; };
          const useSVG = ()=>{ setStatus('Showing placeholder portrait. Click View gallery to browse photos.'); imgEl.src = svgPortrait(r.a.name); };
          imgEl.onerror = ()=>{ setStatus('Image failed, using placeholder…', true); useSVG(); };
          imgEl.onload = ()=> setStatus('');
          if (r.a.local) { setStatus('Loading local image…'); imgEl.src = r.a.local; }
          else {
            setStatus('Searching Wikipedia image…');
            const wiki = await fetchWikipediaImage(r.a.name);
            if (wiki) imgEl.src = wiki; else useSVG();
          }
        });
        chipsRoot.appendChild(chip);
      }
    }

    // Book Event: open your Event Planner (overrideable via localStorage key 'exhibitions_url')
    if (bookBtn) {
      bookBtn.onclick = ()=>{
        const stored = (typeof localStorage !== 'undefined') ? localStorage.getItem('exhibitions_url') : null;
        const url = stored || 'file:///C:/Users/Administrator/Desktop/test/auto_events/templates/builder_page.html';
        window.open(url, '_blank', 'noopener');
      };
    }

    // See Events: open the events listing/detail page (overrideable via 'events_url')
    if (seeEventsBtn) {
      seeEventsBtn.onclick = ()=>{
        const stored = (typeof localStorage !== 'undefined') ? localStorage.getItem('events_url') : null;
        const url = stored || 'file:///C:/Users/Administrator/Desktop/test/auto_events/templates/event_detail.html';
        window.open(url, '_blank', 'noopener');
      };
    }

    quizEl.classList.add('hidden');
    resEl.classList.remove('hidden');
    confetti();
  }

  // Confetti
  function confetti(){
    const root = document.getElementById('confetti');
    const colors = ['#5a3df5','#ef4fa6','#f7b02a','#19b26b','#00bbf9'];
    const count = 150;
    for(let i=0;i<count;i++){
      const d = document.createElement('div');
      d.style.position='fixed'; d.style.top='-20px'; d.style.left=Math.random()*100+'vw';
      d.style.width = (6+Math.random()*6)+'px';
      d.style.height = (6+Math.random()*10)+'px';
      d.style.background = colors[Math.floor(Math.random()*colors.length)];
      d.style.transform = `rotate(${Math.random()*360}deg)`;
      d.style.borderRadius='2px'; d.style.opacity = (0.7+Math.random()*0.3).toString();
      root.appendChild(d);
      let y=-20- Math.random()*40, x=parseFloat(d.style.left), rot=Math.random()*360, t=0; const fall=8+Math.random()*9; const drift=(Math.random()*2-1)*0.6;
      const tick=()=>{ t+=0.016; y+=fall; x+=Math.sin(t*4)*0.8+drift; rot+=6+Math.random()*2; d.style.top=y+'px'; d.style.left=x+'vw'; d.style.transform=`rotate(${rot}deg)`; if(y<window.innerHeight+40) requestAnimationFrame(tick); else d.remove(); };
      requestAnimationFrame(tick);
    }
  }

  // Events
  yesBtn.addEventListener('click',()=>next(true));
  noBtn.addEventListener('click',()=>next(false));
  anyBtn.addEventListener('click',()=>next(null));
  restartBtn.addEventListener('click',()=>{ current=0; answers=new Array(activeQuestions.length).fill(undefined); resEl.classList.add('hidden'); quizEl.classList.remove('hidden'); renderQuestion(); });

  // Language switcher
  async function initQuestions(){
    // Initialize answers array and, if backend is on, fetch question text and get adaptive first index
    answers = new Array(activeQuestions.length).fill(undefined);
    if (useBackend) {
      try {
        const nextInfo = await backend.nextQuestion(lang, answers.map(()=>null));
        current = nextInfo.index;
      } catch {
        current = 0;
      }
    } else {
      current = 0;
    }
    renderQuestion();
  }

  async function switchLang(to){
    if (lang === to) return;
    lang = to;
    activeQuestions = (lang==='hindi') ? hindiQuestions : englishQuestions;
    await initQuestions();
    // UI slider and active states
    if (segHindi && segEnglish && segSlider){
      segHindi.classList.toggle('active', lang==='hindi');
      segHindi.setAttribute('aria-selected', lang==='hindi');
      segEnglish.classList.toggle('active', lang==='english');
      segEnglish.setAttribute('aria-selected', lang==='english');
      segSlider.classList.toggle('right', lang==='english');
    }
  }
  if (segHindi && segEnglish){
    segHindi.addEventListener('click', ()=> switchLang('hindi'));
    segEnglish.addEventListener('click', ()=> switchLang('english'));
  }

  // Init
  (async () => {
    // Try backend
    useBackend = await backend.health();
    // If backend is available, load questions for current lang
    if (useBackend) {
      try {
        const qs = await backend.questions(lang);
        if (Array.isArray(qs) && qs.length) {
          activeQuestions = qs;
        }
      } catch { /* ignore */ }
    }
    await initQuestions();
    // Enhance UI interactions
    enhanceClicks('.btn, .seg-btn');
  })();
})();
