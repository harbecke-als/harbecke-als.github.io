{const $=q=>document.querySelector(q),sheet=$('#sheet'),pins=$('#pins'),dock=$('#dock');
let fav=new Set();try{fav=new Set(JSON.parse(localStorage.getItem('elaisa-tag')||'[]'))}catch(e){}
let kat='sauna',cur=null,opened=false;
const keep=()=>{try{localStorage.setItem('elaisa-tag',JSON.stringify([...fav]))}catch(e){}$('#toDay').textContent=fav.size?`Mein Tag (${fav.size})`:'Mein Tag'};
const list=()=>STATIONS.filter(s=>s.k===kat||s.k==='alle');
function drawPins(){pins.innerHTML=opened&&SZ&&kat!=='prog'?list().map(s=>`<button data-s="${s.id}" aria-label="${s.n}"><i></i><span>${s.n}</span></button>`).join(''):'';
document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===kat))}
const H={dom:4.8,mineral:9.5,haus:14.5,relax:8.5,zeremonie:5.2,lakonium:6,saeulen:4.4};
if(SZ)SZ.onFrame=()=>{const hide=SZ.fpv||!opened;pins.style.visibility=hide?'hidden':'';if(hide)return;const used=[];
[...pins.children].map(b=>{const s=STATIONS.find(x=>x.id===b.dataset.s);return{b,s,p:SZ.pos(s,H[s.id]||4)}}).sort((a,b)=>(b.s===cur)-(a.s===cur)||a.p[2]-b.p[2]).forEach(({b,s,p})=>{const w=b._w||(b._w=(b.classList.remove('dot'),b.offsetWidth)),L=Math.max(4,Math.min(innerWidth-w-4,p[0]-22)),box=[L,p[1]-22,L+w,p[1]+22];
const hit=s===cur&&p[1]<80||used.some(u=>box[0]<u[2]&&box[2]>u[0]&&box[1]<u[3]-10&&box[3]-10>u[1]);if(!hit)used.push(box);b.classList.toggle('dot',hit);b.classList.toggle('on',s===cur);b.style.transform=`translate(${hit?p[0]-22:L}px,${p[1]-22}px)`;b.style.display=p[2]>1||cur&&s!==cur?'none':''})};
function layout(){if(!SZ)return;if(sheet.hidden)return SZ.shift(0,0);if(innerWidth>=800)SZ.shift(-200,0);else SZ.shift(0,sheet.offsetHeight/2-10)}
addEventListener('resize',layout);
const head=(t,extra='')=>`<header><div><h2>${t}</h2>${extra}</div><div class="row nav">${cur?'<button data-a="vor" aria-label="Vorherige Station">‹</button><button data-a="nach" aria-label="Nächste Station">›</button>':''}<button data-a="zu" aria-label="Schließen">×</button></div></header>`;
function open(html,tall){sheet.innerHTML=html;sheet.hidden=false;sheet.classList.toggle('tall',!!tall);sheet.scrollTop=0;dock.hidden=true;layout()}
function close(){sheet.hidden=true;dock.hidden=false;cur=null;if(kat==='prog')kat='sauna';drawPins();layout();SZ&&SZ.home()}
const favB=id=>`<button data-f="${id}" aria-pressed="${fav.has(id)}">${fav.has(id)?'Vorgemerkt':'Vormerken'}</button>`;
function show(s){cur=s;if(kat!==s.k&&s.k!=='alle'){kat=s.k;drawPins()}
open(head(s.n,s.t?`<p class="temp" style="margin-top:8px">${s.t}</p>`:'')+(s.pics.length?`<div class="pics">${s.pics.map(p=>`<button data-p="img/${p}" aria-label="Foto vergrößern"><img src="img/${p}" alt="${s.n}"></button>`).join('')}</div>`:'')+`<p>${s.d}</p><div class="row">${SZ?'<button class="main" data-a="rein">Hier umschauen</button>':''}${favB(s.id)}<a class="btn" href="${s.src}" target="_blank" rel="noopener">Mehr bei Elaisa</a></div>`);SZ&&SZ.show(s)}
function enter(){SZ.enter(cur);open(`<div class="row" style="align-items:center;justify-content:space-between"><h3 style="font-size:22px">${cur.n}</h3><button class="main" data-a="raus">Nach draußen</button></div><p class="small">Ziehen, um dich umzusehen.</p>`)}
function prog(){kat='prog';cur=null;drawPins();SZ&&SZ.home();open(head('Programm im Tageseintritt')+`<ul>${PROGRAMM.map(p=>`<li><div>${p.s?`<button class="link" data-go="${p.s}"><u>${p.n}</u></button>`:`<b>${p.n}</b>`}<small>${p.w}</small></div>${favB(p.id)}</li>`).join('')}</ul><div class="row"><button data-a="klang">Klangschale anschlagen</button></div>`,1)}
function day(){cur=null;const a=[...STATIONS,...PROGRAMM].filter(s=>fav.has(s.id));open(head('Mein Tag')+(a.length?`<ul>${a.map(s=>`<li><div>${s.k?`<button class="link" data-go="${s.id}"><u>${s.n}</u></button>`:`<b>${s.n}</b>`}<small>${s.w||s.t||'zum Ausruhen'}</small></div><button data-f="${s.id}" data-re="1">Entfernen</button></li>`).join('')}</ul>`:'<p>Noch nichts vorgemerkt. Tippe bei einer Sauna oder einem Bad auf „Vormerken“, dann steht es hier.</p>')+`<h3 style="font-size:24px;margin-top:8px">Gut zu wissen</h3><dl>
<div><dt>Öffnungszeiten</dt><dd>Täglich 10 bis 22 Uhr. Der Besuch muss reserviert werden, das übernehme ich.</dd></div>
<div><dt>Mit oder ohne Badekleidung</dt><dd>Badekleidung mittwochs, donnerstags, am ersten Samstag und am dritten Sonntag im Monat. An allen anderen Tagen ist der Saunabereich textilfrei.</dd></div>
<div><dt>Einpacken</dt><dd>Bademantel, Handtücher, rutschfeste Badeschuhe und einen Ausweis. Bademantel und Tücher kann man gegen Aufpreis leihen.</dd></div>
<div><dt>Handy</dt><dd>Bleibt im Schließfach. Fotos sind in der Anlage nicht erlaubt.</dd></div>
<div><dt>Nicht im Tageseintritt</dt><dd>Massagen und Anwendungen, Kältekammer, Schwitzhütte, 9D-Breathwork sowie Essen und Trinken. Im Rundgang fehlen sie deshalb.</dd></div>
<div><dt>Adresse</dt><dd>Nationaal Parklaan 7, 3650 Dilsen-Stokkem, Belgien</dd></div></dl>
<p class="small">Die 3D-Anlage ist frei gestaltet und kein Lageplan. Angaben nach <a href="https://www.elaisawellness.com/" target="_blank" rel="noopener">elaisawellness.com</a>, Stand Dezember 2026. Fotos: Elaisa Energetic Wellness.</p>`,1)}
let ac;function bowl(){try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();const t=ac.currentTime;[[196,.22,7],[197.1,.16,7],[533,.1,5],[1010,.05,3],[1630,.02,1.6]].forEach(([f,v,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)})}catch(e){}}
sheet.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.f){fav.has(d.f)?fav.delete(d.f):fav.add(d.f);keep();if(d.re)day();else{b.textContent=fav.has(d.f)?'Vorgemerkt':'Vormerken';b.setAttribute('aria-pressed',fav.has(d.f))}}
else if(d.go)show(STATIONS.find(s=>s.id===d.go));else if(d.p){$('#zoom img').src=d.p;$('#zoom').hidden=false}
else if(d.a==='zu')close();else if(d.a==='rein')enter();else if(d.a==='raus')show(cur);else if(d.a==='klang')bowl();
else if(d.a==='vor'||d.a==='nach'){const i=STATIONS.indexOf(cur),n=STATIONS.length;show(STATIONS[(i+(d.a==='nach'?1:n-1))%n])}});
$('#zoom').onclick=()=>$('#zoom').hidden=true;
pins.onclick=e=>{const b=e.target.closest('button');if(b)show(STATIONS.find(s=>s.id===b.dataset.s))};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k==='prog')return prog();kat=b.dataset.k;drawPins();if(!SZ)flat()};
function flat(){open(head('Rundgang')+`<ul>${list().map(s=>`<li><div><button class="link" data-go="${s.id}"><u>${s.n}</u></button><small>${s.t}</small></div>${favB(s.id)}</li>`).join('')}</ul>`,1);dock.hidden=false;sheet.style.paddingBottom='90px'}
$('#toDay').onclick=day;
$('#toCard').onclick=()=>{$('#cover').classList.remove('off');$('#cover').inert=false;opened=false;sheet.hidden=true;dock.hidden=false;layout();SZ&&SZ.startDrift()};
$('#open').onclick=()=>{$('#cover').classList.add('off');$('#cover').inert=true;opened=true;cur=null;drawPins();bowl();if(SZ)SZ.home();else flat()};
keep();drawPins();window.__g={show,enter,day,prog};
}
