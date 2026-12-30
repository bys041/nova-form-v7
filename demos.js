class NovaDemos extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({mode:'open'});
    const he = document.documentElement.lang === 'he';
    root.innerHTML = `
<style>
:host{display:block;margin:12px 0 16px;min-width:0;container-type:inline-size}
section{position:relative;isolation:isolate;overflow:hidden;overflow:clip;background:radial-gradient(ellipse at 90% 160%,#286466,transparent 64%),linear-gradient(110deg,#031e26,#073237);border-radius:17px;color:#fff;box-shadow:0 6px 18px #07323717}
section:before{content:"";position:absolute;z-index:-1;inset-inline-end:-6%;top:78%;width:58%;height:80%;border-radius:50%;border-top:1px solid #ffb173;transform:rotate(-8deg);box-shadow:0 -5px 25px #fc7b3825;pointer-events:none}
.row,.links,button,a{display:flex;align-items:center}
.row{gap:clamp(16px,2.5cqw,36px)}
img{display:block;width:clamp(220px,25%,320px);height:auto;flex:none}
.copy{flex:1;padding-block:18px}
small,button{font:700 11px Arial,sans-serif;letter-spacing:1.6px;color:#ffc08b}
h2{font:700 clamp(19px,2.1cqw,29px)/1.18 Heebo,Arial,sans-serif;margin:6px 0 0;letter-spacing:-.4px;text-wrap:balance}
.links{gap:10px;margin-inline-end:52px}
a,button{justify-content:center;cursor:pointer}
a{position:relative;gap:9px;font:700 15px Heebo,Arial,sans-serif;text-decoration:none;color:#08282b;background:#ffba86;border:1px solid transparent;padding:0 17px;min-height:44px;border-radius:24px;white-space:nowrap}
a+a{background:#082d32;color:white;border-color:#80aaa8}
a:before{content:"";border-block:5px solid transparent;border-left:8px solid currentColor}
a:hover{background:white;color:#063738;box-shadow:0 3px 20px #ffa76044}
a:focus-visible,button:focus-visible{outline:3px solid white;outline-offset:3px}
button{background:transparent;border:0;position:absolute;inset-inline-end:5px;top:5px;width:38px;height:38px;color:white;font-size:21px}
button:hover{background:#ffffff20;border-radius:50%}
@container(max-width:960px){.row{display:grid;grid-template-columns:30% 1fr;gap:10px 20px;padding:14px}.copy{padding:0 30px 0 0;padding-inline:0 30px}img{width:100%;grid-row:1/3;border-radius:10px}.links{margin:0}}
@container(max-width:620px){.row{display:block;padding:0}.copy{display:none}img{width:100%;border-radius:0}.links{padding:12px;gap:8px;flex-wrap:wrap}a{flex:1;padding:0 8px;font-size:14px}button{background:#062729dd;border-radius:50%}}
section.compact .row{display:none}
.compact button{position:static;width:100%;height:40px;font-size:13px;letter-spacing:.5px;gap:10px}
@media(prefers-reduced-motion:no-preference){a{transition:background .2s,transform .2s}a:hover{transform:translateY(-2px)}}
@media print{:host{display:none!important}}
</style>
<section>
<div class="row" id="films">
<img src="nova-cover.png" width="1734" height="907" alt="NOVA FORM — From conversation to quote">
<div class="copy"><small dir="ltr">NOVA FORM　/　4K</small><h2></h2></div>
<div class="links">
<a href="https://www.youtube.com/watch?v=39drhwQIG5M" target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">English demo</a>
<a href="https://www.youtube.com/watch?v=wNCfFFdLQeg" target="_blank" rel="noopener noreferrer" lang="he" dir="rtl">הדגמה בעברית</a>
</div></div>
<button type="button" aria-controls="films"></button>
</section>`;
    const box=root.querySelector('section'), toggle=root.querySelector('button');
    const update=()=>{
      const rtl=document.documentElement.lang==='he', closed=box.classList.contains('compact');
      root.querySelector('h2').textContent=rtl?'איך שיחת מכירה הופכת להצעת מחיר?':'See a sales call become a quote';
      const label=closed?(rtl?'צפייה בהדגמות ב־4K':'Watch the 4K demos'):(rtl?'כיווץ ההדגמות':'Collapse demos');
      toggle.textContent=closed?'▶  '+label:'−';
      toggle.title=label;
      toggle.setAttribute('aria-label',label);
      toggle.setAttribute('aria-expanded',String(!closed));
    };
    toggle.onclick=()=>{box.classList.toggle('compact');update()};
    new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    update();
  }
}
customElements.define('nova-demos',NovaDemos);
