const glyphs={
P:'11110/10001/10001/11110/10000/10000/10000',S:'01111/10000/10000/01110/00001/00001/11110',
O:'01110/10001/10001/10001/10001/10001/01110',2:'11110/00001/00001/01110/10000/10000/11111',
N:'10001/11001/11001/10101/10011/10011/10001',G:'01111/10000/10000/10111/10001/10001/01110'};
const sprites={
weapon:'...........aa/..........awa/.........awa./........awa../.......awa.../......awa..w./..a..awa../...aawa../../...bba..w/..aba.a/..ba...a/.gb/g',
armor1:'...aa...aa/..awaaaaawa/.awbbbbbbbba/awb..aaa..bba/ab..awwwa..ba/b..awaaawa..b/...abbbbba/....abbba/.....aba/......a',
armor2:'....aaaaa/...awwwwwa/..awaaaaawa/.awa.....awa/.ab.aaaaa.ba/.abaawwwaaba/..abbaaabba/...abbbbba/....abbba/.....aba/......a',
armor3:'..aaa...aaa/..awa...awa/..aba...aba/..aba...aba/..aba...aba/.awab..awab/awabb.awabb/aaabb.aaabb/bbbbb.bbbbb',
ring:'.....www/....wgggw/...wgggggw/..aaagggaaa/.awa.aaa.aba/awa.......aba/aa.........ab/ab.........ab/.ab.......ab/..aab...aab/....aaaaa',
amulet:'a...........a/.a.........a/..a.......a/...a.....a/....agaga/.....ggg/....agwga/...agwwwga/...agwanga/....agnna/.....ana/......a',
};
function pixels(rows,unit,colors){
 const c=document.createElement('canvas');c.width=c.height=16*unit;c.setAttribute('aria-hidden','true');
 const ctx=c.getContext('2d'),lines=rows.split('/'),x0=Math.floor((16-Math.max(...lines.map(s=>s.length)))/2),y0=Math.floor((16-lines.length)/2);
 lines.forEach((line,y)=>[...line].forEach((k,x)=>{if(colors[k]){ctx.fillStyle=colors[k];ctx.fillRect((x+x0)*unit,(y+y0)*unit,unit,unit)}}));return c;
}
// Related series share a silhouette, with a distinct palette for each upgrade.
const weaponArt={
 'レアレンス':['...........wa/.........awaa/........awba/...a...awba.a/..aw..awba.a/..awaawba.a/...awawbaa/....bgbawaa/...aba..aww/..aba.....a/.wg/ab','#ae9bff','#6649ad'],
 'レクシオ':['..........aaa/........aawba/......aawwbba/.....awwbba/....awbbba.a/..a.awbaa.a/..waaba/..agwaa/...abawaa/..aba..aa/.wg/ab','#60dafa','#336eaf'],
 'コウゲンセイ':['...........aw/..........aw/.........aw/........aw/.......aw..a/..a...aw..a/..wa.aw..a/...wawbba/..abgba/...ba.wa/..ba...a/.ag/ab','#ffa975','#b45742'],
 'カイズ':['...........wa/..........awb/.........awbb/........awba/.......awba.a/..w...awba.a/..wa.awbaa/..bawwbba/...agbaa/..aba..aw/.aba....w/gg','#7de6ba','#328b80'],
 'アルバラディオ':['..........wwa/.........waab/........waab/..w....waab/.awa..waab/..waawaab/...awgabaaa/....bba..wa/...ab.....w/..ab/.wg/ab','#f8cf74','#b4793f'],
 'アルセ':['...........aa/.........aawb/.......aawwb/.....aawwba/....awwbba/..a.awbba/..aaabba/..bggbaaa/...ab...a/..ab/.ab/gg','#ec9cd3','#9e528e']
};
function weaponSprite(name){
 const [base,light,shade]=weaponArt[name]||[sprites.weapon,'#b69aff','#465589'];
 const [rows,a,b]=({
  'レアレンスⅡ':[weaponArt['レアレンス'][0],'#74e7f2','#417cce'],
  'レアレンスⅢ':[weaponArt['レアレンス'][0],'#ffce67','#cb6194'],
  'レクシオⅡ':[weaponArt['レクシオ'][0],'#a5f9de','#6276ec'],
  'ショウゲンセイ':[weaponArt['コウゲンセイ'][0],'#ff83a9','#a94376'],
  'リュウゲンセイ':[weaponArt['コウゲンセイ'][0],'#d398ff','#8251d1'],
  'リイズ':[weaponArt['カイズ'][0],'#88baff','#7354d6']
 })[name]||[base,light,shade];
 return pixels(rows,3,{a,b,w:'#fff',g:'#ffda82'});
}
function displayArmorInfo(id,a){
 const box=document.getElementById(id+'_info');
 setGearInfo(box,!!a?.def,()=>{
   const [,rank,name]=a.n.match(/^【(.+?)】(.+)$/)||['','',a.n];
   const sprite=pixels('..aa......aa/.awwa.aa.awwa/awaaawwwwaaaab/aba.awaaaw.ab/bb..baawaa..b/....bawgwab/....baawaab/.....baaaab/......baab/.......b',3,
     {a:'#65d6ff',b:'#426ca9',w:'#e0f9ff',g:name.includes('リゼ')?'#ff85a6':'#ffc66b'});
   const pct=v=>v?v+'%':'—';
   const bonus=v=>v>0?'+'+v:v||'—';
   const statuses=['バーン','フリーズ','ショック','ミラージュ','パニック','ポイズン','物理'];
   const colors=['#ff735f','#67bcff','#ffdd65','#68de9d','#ffbb8a','#ca8aff','#ff6894'];
   box.innerHTML=`<div class="weapon-sheet">
     <div class="weapon-line">
       <span class="weapon-sprite"></span>
       <div class="weapon-identity"><strong></strong><span class="weapon-rank"></span> 装備条件 Lv.${a.reqLv}</div>
       <div class="weapon-stat">防御力（＋100）<b>${a.def + 100}</b></div>
     </div>
     <div class="armor-values">
       <div class="armor-row">武器上昇
       ${['s','r','t'].map((key,i)=>`<span style="color:${sColors[key]}">${['打撃','射撃','法撃'][i]} <b>${pct(a[key])}</b></span>`).join('')}</div>
       <div class="armor-row"><span>HP <b style="color:${sColors.hp}">${bonus(a.hp)}</b></span>
       <span>PP <b style="color:${a.pp<0?'#ff92a1':sColors.pp}">${bonus(a.pp)}</b></span>
       <span>ダメージ耐性 <b>${pct(a.dr)}</b></span></div>
     </div>
     <div class="armor-resist">状態異常耐性<div>${statuses.map((key,i)=>`<span style="--dot:${colors[i]}">${key} <b>${pct(a.resist?.[key])}</b></span>`).join('')}</div></div>
   </div>`;
   box.querySelector('.weapon-sprite').append(sprite);
   box.querySelector('.weapon-identity strong').textContent=name;
   box.querySelector('.weapon-rank').textContent=rank;
 });
}
function displayWeaponInfo(w){
 const box=document.getElementById('weapon_info');
 setGearInfo(box,!!w?.atk,()=>{
   renderWeaponInfo(box,w);
 });
}
function renderWeaponInfo(box,w){
   const [,rank,name]=w.n.match(/^【(.+?)】(.+)$/)||['','',w.n];
   const effects=w.latentEff.split(/[／/]/).map(s=>s.trim()).filter(Boolean);
   box.querySelector('.weapon-sprite').replaceChildren(weaponSprite(name));
   box.querySelector('.weapon-identity strong').textContent=name;
   box.querySelector('.weapon-rank').textContent=rank;
   box.querySelector('#weapon_attack').textContent=w.atk.toLocaleString('ja-JP');
   box.querySelector('.weapon-skill b').textContent=w.latent;
   box.querySelector('.weapon-skill strong').textContent=effects[0]?.startsWith('威力')?effects.shift():'';
   box.querySelector('.weapon-effects').replaceChildren(...effects.map(line=>{
     const li=document.createElement('li');
     li.textContent=line;
     return li;
   }));
}
function setGearInfo(box,show,render){
 const start=box.offsetHeight;
 box.getAnimations().forEach(animation=>{animation.onfinish=null;animation.cancel()});
 if(show){
   render();
   box.hidden=false;
 }
 if(document.body.classList.contains('still')||!box.offsetWidth){box.hidden=!show;return}
 const end=show?box.offsetHeight:0;
 const animation=box.animate([
   {height:start+'px',opacity:!show?1:start?0.45:0},
   {height:end+'px',opacity:show?1:0}
 ],{duration:show?230:150,easing:'cubic-bezier(.22,.68,.32,1)'});
 if(!show)animation.onfinish=()=>{box.hidden=true};
}
function pixelTab(btn,id){
 const color={weapon:'#b69aff',armor1:'#64d9ff',armor2:'#64d9ff',armor3:'#64d9ff',ring:'#53edbb',amulet:'#ffacdf'}[id];
 btn.style.setProperty('--accent',color);
 btn.prepend(pixels(sprites[id],3,{a:color,w:'#fff',b:'#465589',g:'#ffca64',n:'#b04e94'}));
 btn.addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse'&&!document.body.classList.contains('still'))btn.classList.add('glint');
 });
 btn.addEventListener('pointerleave',()=>btn.classList.remove('glint'));
 btn.addEventListener('pointerdown',()=>btn.classList.remove('glint'));
 btn.addEventListener('animationend',e=>{
   if(e.animationName==='tab-hop')btn.classList.remove('entered');
   if(e.animationName==='twinkle')btn.classList.remove('glint');
 });
}
const header=document.querySelector('.app-header'),title=header.querySelector('.app-title');
title.innerHTML='<span class="wordmark" aria-label="PSO2NGS"></span><span class="subtitle">ステータスシミュレーター</span>';
const mark=title.firstChild;
[...'PSO2NGS'].forEach((ch,i)=>{
 const c=document.createElement('canvas');c.width=25;c.height=35;c.setAttribute('aria-hidden','true');
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';
 glyphs[ch].split('/').forEach((row,y)=>[...row].forEach((bit,x)=>{if(bit==='1')ctx.fillRect(x*5,y*5,5,5)}));
 c.style.animationDelay=(i*.09)+'s';mark.append(c);
});
const cat=document.createElement('span');
cat.className='crying-cat';cat.setAttribute('aria-hidden','true');
cat.innerHTML=`<svg viewBox="0 0 24 18" shape-rendering="crispEdges">
<g class="sob">
<path fill="#361e20" d="M3 8V4h1V2h1V1h3v1h1v1h1v1h6V3h1V2h1V1h3v1h1v2h1v6H3z"/>
<path fill="#873914" d="M4 7V4h1V2h3v1h1v3zM17 6V4h1V3h1V2h2v2h1v5z"/>
<path fill="#35242a" d="M1 9h1V7h2V6h2V5h3V4h8v1h2v1h2v1h1v2h1v5h-1v1h-2v1h-3v1H7v-1H4v-1H2v-1H1z"/>
<path fill="#f5e9c4" d="M2 9h1V8h2V7h2V6h3V5h6v1h3v1h1v1h1v2h1v3h-1v1h-2v1h-3v1H8v-1H5v-1H3v-1H2z"/>
<path fill="#ffc1ae" d="M3 11h4v2H3zM17 11h4v2h-4z"/>
<path fill="#261e24" d="M5 8h2v1h2v1H7v1H5v-1h1V9H5zM19 8h-2v1h-2v1h2v1h2v-1h-1V9h1z"/>
<path fill="#876756" d="M9 11h1v1h1v-1h2v1h1v-1h1v2h-2v1h-2v-1H9z"/>
<path fill="#ffb4ac" d="M11 12h2v1h-2z"/>
<path fill="#72dcee" d="M4 10h1v1h1v1H4zM20 10h-1v1h-1v1h2z"/>
<g class="tear"><path fill="#50ccf9" d="M4 11h1v1h1v2H3v-2h1z"/><path fill="white" d="M4 12h1v1H4z"/></g>
<g class="tear right"><path fill="#50ccf9" d="M19 11h1v1h1v2h-3v-2h1z"/><path fill="white" d="M19 12h1v1h-1z"/></g>
</g></svg>`;
title.prepend(cat);
const motion=document.createElement('button');motion.className='motion';motion.type='button';
const gearPanels=document.getElementById('panels');
let finishFold=null;
function settlePanels(){if(finishFold)finishFold()}
function switchGearPanel(next,moving){
 const old=gearPanels.querySelector('.active');
 const startHeight=gearPanels.offsetHeight;
 settlePanels();
 old.classList.remove('active');
 next.classList.add('active');
 if(!moving||!next.animate)return;
 const endHeight=gearPanels.offsetHeight;
 old.inert=true;
 old.classList.add('folding');
 const open={clipPath:'inset(0 0 0% 0)',opacity:1,transform:'translateY(0)'};
 const closed={clipPath:'inset(0 0 100% 0)',opacity:0,transform:'translateY(-10px)'};
 const collapse=old.animate([open,closed],{duration:145,easing:'ease-in',fill:'forwards'});
 const expand=next.animate([closed,open],{delay:110,duration:230,easing:'cubic-bezier(.2,.65,.35,1)',fill:'backwards'});
 // Move the totals directly between the two heights, never through zero.
 const resize=gearPanels.animate([{height:startHeight+'px'},{height:endHeight+'px'}],{duration:340,easing:'ease-in-out'});
 finishFold=()=>{
   expand.onfinish=null;
   for(const animation of [collapse,expand,resize])animation.cancel();
   old.classList.remove('folding');
   old.inert=false;
   finishFold=null;
 };
 expand.onfinish=finishFold;
}
gearPanels.addEventListener('pointerdown',settlePanels,true);
gearPanels.addEventListener('focusin',settlePanels);
window.addEventListener('resize',settlePanels);
motion.addEventListener('click',()=>{
 settlePanels();
 document.querySelectorAll('#tabs .entered,#tabs .glint').forEach(el=>el.classList.remove('entered','glint'));
});
function animate(on){document.body.classList.toggle('still',!on);motion.textContent=on?'Ⅱ  動きを止める':'▶  動かす';motion.setAttribute('aria-pressed',String(!on))}
animate(!matchMedia('(prefers-reduced-motion: reduce)').matches);motion.onclick=()=>animate(document.body.classList.contains('still'));header.append(motion);
