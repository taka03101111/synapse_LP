const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = [
  ['COMMAND','AI社員に、\n仕事を任せる。','議事録、集計、問い合わせ対応。いつもの仕事をAI社員に任せて、人にしかできない仕事に、もっと時間を。'],
  ['ORGANIZATION','あなたの会社に、\nAIの組織を。','営業、広報、経理、総務。部署や役割に合わせて、AI社員を配置します。'],
  ['COLLABORATION','ひとつの指示から、\n仕事が動き出す。','情報を集め、資料をまとめ、人が確認する。一連の手順をAI社員の仕事にできます。'],
  ['HUMAN × AI','人が決めて、\nAIが動く。','AIが業務を進め、最後の判断は人が担う。製品ツアーで、その流れを体験できます。']
];
const seed=$('.phrase-stage');
const sections=scenes.map(([label,title,detail],i)=>{
  const section=i?seed.cloneNode(true):seed;
  if(i){
    section.id='phrase-'+(i+1);
    document.querySelector('.cover-facts').before(section);
    const heading=document.createElement('h2');
    heading.className='phrase-title';
    section.querySelector('.phrase-title').replaceWith(heading);
  }
  section.setAttribute('aria-label',label);
  const find=sel=>section.querySelector(sel);
  find('.phrase-label').textContent='0'+(i+1)+' / 04　'+label;
  find('.phrase-title').textContent=title;
  find('.phrase-description').textContent=detail;
  find('.phrase-meter').textContent='0'+(i+1)+' / 04';
  find('.phrase-next').textContent=i===3?'サービス紹介へ ↓':'次のフレーズへ ↓';
  find('.phrase-next').onclick=()=> (sections[i+1]||$('#problems')).scrollIntoView();
  const video=find('video');
  video.poster='assets/concept/scene-0'+(i+1)+'.webp';
  video.preload='none';
  video.src='assets/concept/phrase-'+(i+1)+'.mp4';
  const reveal=()=>{section.classList.add('settled');find('.phrase-copy').inert=false};
  video.onended=reveal;
  video.onerror=reveal;
  return section;
});
let active=null;
function update(){
  const next=sections.find(section=>{const box=section.getBoundingClientRect();return box.top<=innerHeight*.5 && box.bottom>innerHeight*.5});
  if(active===next)return;
  active?.querySelector('video').pause();
  active=next;
  if(!next)return;
  const video=next.querySelector('video');
  if(reduced.matches || video.ended){video.onended();return}
  video.play().catch(error=>{if(active===next && error.name!=='AbortError')video.onended()});
}
addEventListener('scroll',update,{passive:true});
addEventListener('resize',update);
reduced.addEventListener('change',()=>{active?.querySelector('video').pause();active=null;update()});
update();
const menu=$('.menu-key'),nav=$('#main-nav');
function toggleMenu(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');nav.classList.toggle('open',open)}
menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')));
nav.addEventListener('click',()=>toggleMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.add('show');observer.unobserve(item.target)}}));
  document.querySelectorAll('.pairs article').forEach(el=>observer.observe(el));
}



