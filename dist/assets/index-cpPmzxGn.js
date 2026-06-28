(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))n(a);new MutationObserver(a=>{for(const i of a)if(i.type==="childList")for(const d of i.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&n(d)}).observe(document,{childList:!0,subtree:!0});function s(a){const i={};return a.integrity&&(i.integrity=a.integrity),a.referrerPolicy&&(i.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?i.credentials="include":a.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(a){if(a.ep)return;a.ep=!0;const i=s(a);fetch(a.href,i)}})();const F=1e3,K=620,R=205,A=90,z=[{x:330,y:150},{x:635,y:115},{x:825,y:255},{x:680,y:475},{x:335,y:500},{x:175,y:330}],T=[{x:230,y:245},{x:760,y:180},{x:845,y:470},{x:350,y:555},{x:145,y:360}],W=document.querySelector("#app");if(!W)throw new Error("App root not found");W.innerHTML=`
  <main class="game-shell">
    <header class="topbar">
      <div class="brand">
        <span class="brand-kicker">ОДНА ДИКАЯ ПОЛЯНА</span>
        <h1>СВЕН <em>ВЛАСТЕЛИН ОВЕЦ</em></h1>
      </div>
      <div class="hud" aria-label="Статистика игры">
        <div class="hud-item hud-score"><span>СЧЁТ</span><strong id="score">0000</strong></div>
        <div class="hud-item hud-time"><span>ВРЕМЯ</span><strong id="time">01:30</strong></div>
        <div class="hud-item hud-flock"><span>СТАДО</span><strong><b id="rescued">0</b>/6</strong></div>
        <div class="hud-item hud-lives"><span>ЖИЗНИ</span><strong id="lives" aria-label="3 жизни">♥ ♥ ♥</strong></div>
      </div>
    </header>

    <section class="game-frame" aria-label="Игровое поле">
      <div class="world" id="world">
        <div class="grass-pattern"></div>
        <div class="field-path path-one"></div>
        <div class="field-path path-two"></div>
        <div class="pond"><span>пруд</span><i></i><i></i><i></i></div>

        <div class="barn obstacle" aria-hidden="true">
          <div class="barn-roof"></div><div class="barn-face"><div class="barn-door"></div><div class="barn-window">✦</div></div>
        </div>
        <div class="silo obstacle" aria-hidden="true"><div></div></div>
        <div class="hay hay-one">▤</div><div class="hay hay-two">▤</div>
        <div class="fence fence-top"></div><div class="fence fence-side"></div>

        <div class="tree tree-one"><i></i></div><div class="tree tree-two"><i></i></div>
        <div class="tree tree-three"><i></i></div><div class="tree tree-four"><i></i></div>
        <div class="flowers flowers-one">✿ ✤ ✿</div><div class="flowers flowers-two">✤ ✿ ✤</div>
        <div class="flowers flowers-three">✿ ✿</div>

        <div class="actor farmer" id="farmer" aria-label="Фермер Ларс">
          <span class="actor-tag danger-tag">ЛАРС</span>
          <div class="farmer-body"><i class="farmer-hat"></i><i class="farmer-head"></i><i class="farmer-shirt"></i><i class="farmer-legs"></i></div>
        </div>
        <div class="actor dog" id="dog" aria-label="Пёс Вотан">
          <span class="actor-tag danger-tag">ВОТАН</span>
          <div class="dog-body"><i></i><b></b><em></em></div>
        </div>

        <div class="actor player" id="player" aria-label="Свен">
          <span class="player-arrow">▼</span><span class="actor-tag">СВЕН</span>
          <img src="/assets/sheep-cutout.png" draggable="false" alt="Чёрный баран Свен" />
          <span class="player-shadow"></span>
        </div>

        <div class="toast" id="toast" role="status"></div>

        <div class="overlay visible" id="overlay">
          <div class="overlay-card">
            <span class="overlay-kicker">АРКАДА НА ОДНОЙ КАРТЕ</span>
            <h2 id="overlay-title">ПОЛЯНА ЖДЁТ</h2>
            <p id="overlay-copy">Спарься со всем стадом, избегай Ларса и Вотана. Подойди к овечке сзади и удерживай действие.</p>
            <div class="desktop-help"><kbd>WASD</kbd><span>движение</span><kbd>SPACE</kbd><span>действие</span></div>
            <button class="start-button" id="start-button" type="button"><span>ИГРАТЬ</span><i>→</i></button>
          </div>
        </div>
      </div>
    </section>

    <footer class="bottom-bar">
      <div class="mission"><span>ЗАДАНИЕ</span><strong>Спарься с 6 овечками и не попадись фермеру</strong></div>
      <div class="legend"><span><i class="legend-dot player-dot"></i>Свен</span><span><i class="legend-dot sheep-dot"></i>Овечки</span><span><i class="legend-dot enemy-dot"></i>Опасность</span></div>
    </footer>

    <div class="mobile-controls" aria-label="Сенсорное управление">
      <div class="dpad">
        <button data-control="up" aria-label="Вверх">▲</button>
        <button data-control="left" aria-label="Влево">◀</button>
        <button class="dpad-center" tabindex="-1" aria-hidden="true">•</button>
        <button data-control="right" aria-label="Вправо">▶</button>
        <button data-control="down" aria-label="Вниз">▼</button>
      </div>
      <button class="action-button" data-control="action" aria-label="Спариться с овечкой"><span>♥</span><small>СПАРИВАТЬСЯ</small></button>
    </div>

    <p class="asset-credit">Фото овечки: PNGimg.com, CC BY-NC 4.0</p>
  </main>
`;const c=e=>{const t=document.querySelector(e);if(!t)throw new Error(`Required element not found: ${e}`);return t},J=c("#world"),u=c("#player"),Q=c("#farmer"),Z=c("#dog"),ee=c("#score"),$=c("#time"),te=c("#rescued"),k=c("#lives"),E=c("#toast"),B=c("#overlay"),se=c("#overlay-title"),ne=c("#overlay-copy"),G=c("#start-button"),w=z.map((e,t)=>{const s=document.createElement("div");s.className=`actor sheep${t%2===0?" facing-left":""}`,s.innerHTML=`
    <span class="mood"><b>☀</b></span>
    <span class="actor-tag">ОВЕЧКА ${t+1}</span>
    <img src="/assets/sheep-cutout.png" draggable="false" alt="Белая овечка ${t+1}" />
    <span class="mating-effects" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i><b>БЕ-Е!</b></span>
    <span class="love-progress"><i></i></span>
    <span class="sheep-shadow"></span>
  `,J.insertBefore(s,E);const n=s.querySelector(".love-progress i");if(!n)throw new Error("Sheep progress element not found");return{id:t,...e,element:s,progressElement:n,happiness:0,completed:!1}}),o={x:500,y:285},l={x:230,y:245,element:Q,waypointIndex:1},v={x:185,y:300,element:Z},m=new Set;let C="ready",g=0,x=3,h=0,f=A,L=0,N=performance.now(),H=0,y=null,r=null;const b=(e,t)=>Math.hypot(e.x-t.x,e.y-t.y),M=(e,t,s)=>Math.min(Math.max(e,t),s),S=(e,t)=>{t.style.left=`${e.x/F*100}%`,t.style.top=`${e.y/K*100}%`},_=(e,t,s,n)=>{const a=t.x-e.x,i=t.y-e.y,d=Math.hypot(a,i)||1;e.x+=a/d*s*n,e.y+=i/d*s*n,e.element.classList.toggle("facing-left",a<0)},ae=e=>{const t=e.x<255&&e.y<185,s=Math.pow((e.x-510)/125,2)+Math.pow((e.y-420)/76,2)<1,n=e.x>820&&e.y<150;return t||s||n},q=(e,t=.08)=>{y??(y=new AudioContext);const s=y.createOscillator(),n=y.createGain();s.frequency.value=e,s.type="triangle",n.gain.setValueAtTime(.05,y.currentTime),n.gain.exponentialRampToValueAtTime(.001,y.currentTime+t),s.connect(n).connect(y.destination),s.start(),s.stop(y.currentTime+t)},U=(e,t)=>{window.clearTimeout(H),E.textContent=e,E.classList.add("visible"),t&&q(t),H=window.setTimeout(()=>E.classList.remove("visible"),1200)},oe=e=>{const t=Math.max(0,Math.ceil(e));return`${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`},P=()=>{var e;ee.textContent=String(g).padStart(4,"0"),$.textContent=oe(f),(e=$.parentElement)==null||e.classList.toggle("urgent",f<=15),te.textContent=String(h),k.textContent=Array.from({length:3},(t,s)=>s<x?"♥":"♡").join(" "),k.setAttribute("aria-label",`${x} жизни`)},Y=()=>{for(const e of w){S(e,e.element);const t=e.element.querySelector(".mood b"),s=M((A-f)/70,0,1);t&&!e.completed&&(t.textContent=s>.72?"☁":s>.42?"◑":"☀",e.element.classList.toggle("impatient",s>.72)),e.progressElement.style.width=`${e.happiness*100}%`}},V=()=>{var e,t;g=0,x=3,h=0,f=A,L=0,o.x=500,o.y=285,l.x=((e=T[0])==null?void 0:e.x)??230,l.y=((t=T[0])==null?void 0:t.y)??245,l.waypointIndex=1,v.x=185,v.y=300;for(const s of w){s.completed=!1,s.happiness=0,s.element.classList.remove("completed","impatient","active","mating");const n=s.element.querySelector(".mood b");n&&(n.textContent="☀")}r=null,u.classList.remove("mating"),P(),Y()},D=e=>{C=e,se.textContent=e==="won"?"ПОЛЯНА ПОКОРЕНА":"ЛАРС ПОБЕДИЛ",ne.textContent=e==="won"?`Все овечки счастливы. Итоговый счёт: ${g}. Карта остаётся той же — попробуй пройти быстрее.`:`Ты очаровал ${h} из 6 овечек. Держись подальше от Ларса и Вотана.`,G.querySelector("span").textContent="ЕЩЁ РАЗ",B.classList.add("visible"),q(e==="won"?660:130,.35)},ie=e=>{if(r&&m.has("action")&&!r.completed){u.classList.remove("moving");return}const t=Number(m.has("right"))-Number(m.has("left")),s=Number(m.has("down"))-Number(m.has("up"));if(t===0&&s===0){u.classList.remove("moving");return}const n=Math.hypot(t,s),a={x:M(o.x+t/n*R*e,36,F-36),y:M(o.y+s/n*R*e,48,K-38)};ae(a)||(o.x=a.x,o.y=a.y),u.classList.add("moving"),u.classList.toggle("facing-left",t<0)},re=e=>{const t=T[l.waypointIndex];t&&(_(l,t,68,e),b(l,t)<10&&(l.waypointIndex=(l.waypointIndex+1)%T.length));const s=b(v,o)<175,n=s?o:{x:l.x+48,y:l.y+28};_(v,n,s?112:82,e),v.element.classList.toggle("alert",s),L<=0&&(b(o,l)<48||b(o,v)<42)&&(x-=1,L=2.2,o.x=500,o.y=285,v.x=l.x+48,v.y=l.y+28,g=Math.max(0,g-250),u.classList.add("hit"),window.setTimeout(()=>u.classList.remove("hit"),600),U("АЙ! ТЕБЯ ЗАМЕТИЛИ −250",145),P(),x<=0&&D("lost"))},le=e=>{const t=w.filter(p=>!p.completed).map(p=>({item:p,proximity:b(o,p)})).sort((p,O)=>p.proximity-O.proximity)[0],s=!!(t&&t.proximity<95&&m.has("action"));r=s&&t?t.item:null,u.classList.toggle("mating",s);for(const p of w){const O=p===(t==null?void 0:t.item)&&t.proximity<95;p.element.classList.toggle("active",O),p.element.classList.toggle("mating",p===r)}if(!r)return;const n=r.element.classList.contains("facing-left"),a={x:r.x+(n?56:-56),y:r.y+8},i=Math.min(1,e*18);if(o.x+=(a.x-o.x)*i,o.y+=(a.y-o.y)*i,u.classList.toggle("facing-left",n),r.happiness=M(r.happiness+e/1.25,0,1),g+=Math.round(e*25),r.happiness<1||r.completed)return;const d=r;d.completed=!0,d.element.classList.add("completed"),d.element.classList.remove("active","impatient","mating"),u.classList.remove("mating"),r=null;const I=d.element.querySelector(".mood b");I&&(I.textContent="♥"),h+=1,g+=500+Math.ceil(f)*3,f=Math.min(A,f+4),U(`ОВЕЧКА ${d.id+1} ДОВОЛЬНА! +500`,520+h*35),P(),h===w.length&&D("won")},X=e=>{const t=Math.min((e-N)/1e3,.05);N=e,C==="playing"&&(f-=t,L=Math.max(0,L-t),ie(t),re(t),le(t),P(),Y(),f<=0&&C==="playing"&&D("lost")),S(o,u),S(l,l.element),S(v,v.element),requestAnimationFrame(X)},j={ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",Space:"action",KeyE:"action"};window.addEventListener("keydown",e=>{const t=j[e.code];t&&(e.preventDefault(),m.add(t))});window.addEventListener("keyup",e=>{const t=j[e.code];t&&(e.preventDefault(),m.delete(t))});window.addEventListener("blur",()=>m.clear());for(const e of document.querySelectorAll("[data-control]")){const t=e.dataset.control;if(!t)continue;const s=n=>{n.preventDefault(),m.delete(t),e.classList.remove("pressed")};e.addEventListener("pointerdown",n=>{n.preventDefault(),e.setPointerCapture(n.pointerId),m.add(t),e.classList.add("pressed")}),e.addEventListener("pointerup",s),e.addEventListener("pointercancel",s)}G.addEventListener("click",()=>{V(),C="playing",B.classList.remove("visible"),N=performance.now(),q(330,.12)});V();requestAnimationFrame(X);
