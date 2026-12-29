'use strict';
const $=s=>document.querySelector(s), modal=$('dialog'), key='nova-form-v7.';
function read(k,d){try{return JSON.parse(localStorage.getItem(key+k))??d}catch{return d}}
function save(k,x){try{localStorage.setItem(key+k,JSON.stringify(x))}catch{alert(L('Storage unavailable. Changes will only last this session.','האחסון אינו זמין. השינויים יישמרו עד לסגירת העמוד.'))}}
let he=read('he',false),page=0,historyQ=read('quotes',[]),prices=read('prices',products.map(p=>p[1])),clients=read('clients',[]),state=read('draft',{client:'',raw:'',rows:[]}),approved=false,preview=null,angle=30,productId=0;
const L=(en,il)=>he?il:en, label=i=>L(names[i],products[i]?.[0]),money=n=>'<bdi>₪'+n.toLocaleString('en-US')+'</bdi>',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pages=()=>L(['New quote','History','Clients','Catalog','Dashboard'],['הצעה חדשה','היסטוריה','לקוחות','מחירון','לוח בקרה']);
function btn(id,text,cl=''){return '<button type="button" data-act="'+id+'" class="'+cl+'">'+text+'</button>'}
function heading(){return '<div class="heading"><div><small>NOVA FORM　 /　 V7</small><h1>'+pages()[page]+'</h1></div>'+(page===0?btn('reset',L('Clear draft','ניקוי טיוטה'),'link'):'')+'</div>'}
function render(){
 let doc=document.documentElement;doc.dir=he?'rtl':'ltr';doc.lang=he?'he':'en';document.title='NOVA FORM | '+pages()[page];
 $('header').innerHTML='<div class="shell"><strong dir="ltr"><svg width="34" height="34" viewBox="0 0 36 36"><path fill="#e97c4b" d="M1 33V3H8L28 23V3H35V33H28L8 13V33Z"/><path fill="#fff" d="M13 3H24V14Z M12 22V33H23Z"/></svg>NOVA <em>FORM</em></strong><nav>'+pages().map((n,i)=>btn('page'+i,n,i===page?'active':'')).join('')+'</nav><div class="lang" dir="ltr">'+btn('en','English',he?'':'selected')+btn('he','עברית',he?'selected':'')+'</div></div>';
 $('main').innerHTML=heading()+(page===0?editor():other());
 $('footer').innerHTML='<span dir="ltr">Yossi Shtain　 /　 AI Solutions Architect</span><span>'+L('Portfolio demo · Sample data only · Saved in this browser','הדגמה לתיק עבודות · נתוני דמה בלבד · שמירה בדפדפן זה')+'</span>';
 if(page===0)update();
 if(page===3)paint();
}
function editor(){
 return '<div class="grid"><section><div class="row"><h2>'+L('Sales conversation','שיחת מכירה')+'</h2>'+btn('sample',L('Load example','טעינת דוגמה'),'tint')+'</div><label for="client">'+L('Client','לקוח')+'</label><input id="client" dir="auto" maxlength="70" list="contacts" placeholder="'+L('Company name','שם החברה')+'" value="'+esc(state.client)+'"><datalist id="contacts">'+clients.map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist><div class="row"><label for="raw">'+L('Transcript','תמלול')+'</label>'+btn('import',L('Import TXT','ייבוא TXT'),'link')+'</div><textarea id="raw" dir="auto" maxlength="5000" placeholder="'+L('Paste a conversation in English or Hebrew. Separate items with commas or line breaks.','הדביקו שיחה בעברית או באנגלית. הפרידו בין פריטים בפסיקים או בשורות.')+'">'+esc(state.raw)+'</textarea><input hidden type="file" accept=".txt" id="file"><p>'+L('Local analysis · Check each item against the transcript.','ניתוח מקומי · השוו כל פריט לתמלול המקורי.')+'</p>'+btn('analyze',L('Create draft  →','יצירת טיוטה  ←'),'primary wide')+'</section><section class="output '+(!state.rows.length?'empty':'')+'"><div class="row"><h2>'+L('Quote review','בדיקת ההצעה')+'</h2>'+btn('add',L('+ Add item','+ הוספת פריט'),'tint')+'</div>'+(state.rows.length?review():'<div class="intro"><img src="room.svg" alt=""><h3>'+L('From conversation to quote','משיחה להצעת מחיר')+'</h3><p>'+L('Try a training room order. One quantity is missing.','נסו הזמנה לחדר הדרכה. כמות אחת חסרה.')+'</p>'+btn('demo',L('Explore the demo  →','הפעלת הדגמה  ←'),'dark')+'</div>')+'</section></div>'
}
function review(){return state.rows.map((r,k)=>'<article><div class="line"><select aria-label="'+L('Product','מוצר')+' '+(k+1)+'" data-item="'+k+'"><option value="-1">'+L('Choose product','בחירת מוצר')+'</option>'+products.map((p,i)=>'<option value="'+i+'" '+(i===r.i?'selected':'')+'>'+label(i)+'</option>').join('')+'</select><input data-qty="'+k+'" type="number" min="1" max="999" aria-label="'+L('Quantity','כמות')+' '+(k+1)+'" placeholder="?" value="'+(r.n||'')+'"><b id="sum'+k+'"></b><button data-act="remove'+k+'" aria-label="'+L('Remove item','הסרת פריט')+' '+(k+1)+'">×</button></div><div class="source"><bdi>'+esc(r.t||L('Manual entry','הזנה ידנית'))+'</bdi><span id="unit'+k+'"></span></div></article>').join('')+'<p role="status" id="warning"></p><div class="total"><span>'+L('Total before VAT','סה״כ לפני מע״מ')+'</span><b id="total"></b></div><label class="check"><input type="checkbox" id="check" '+(approved?'checked':'')+'>'+L('I checked the products, quantities and prices.','בדקתי את המוצרים, הכמויות והמחירים.')+'</label>'+btn('issue',L('Approve & issue quote','אישור והפקת הצעה'),'primary wide')}
function valid(r){return !!products[r.i]&&Number.isInteger(r.n)&&r.n>0&&r.n<=999}
function update(){
 if(!state.rows.length)return;
 let ok=true,sum=0;
 state.rows.forEach((r,k)=>{
 let v=valid(r);ok=ok&&v;
 $('#sum'+k).innerHTML=v?money(prices[r.i]*r.n):'—';
 $('#unit'+k).innerHTML=products[r.i]?money(prices[r.i])+' '+L('each','ליחידה'):'';
 if(v)sum+=prices[r.i]*r.n;
 $('[data-qty="'+k+'"]').classList.toggle('missing',!Number.isInteger(r.n)||r.n<1||r.n>999);
 $('[data-item="'+k+'"]').classList.toggle('missing',r.i<0)
 });
 $('#total').innerHTML=ok?money(sum):'—';
 $('#warning').textContent=state.rows.some(r=>r.i===5&&!r.n)&&examples.includes(state.raw)?L('Demo: the client confirms two microphones. Enter 2 to continue.','הדגמה: הלקוח אישר שני מיקרופונים. הזינו 2 להמשך.'):!ok?L('Check highlighted products and quantities (1–999).','בדקו את המוצרים והכמויות המסומנים (1–999).'):!state.client.trim()?L('Enter a client name.','הזינו שם לקוח.'):'';
 $('#check').disabled=!ok||!state.client.trim();$('#check').checked=approved;
 $('[data-act="issue"]').disabled=$('#check').disabled||!approved;
}
function changed(redraw=false){approved=false;save('draft',state);if(redraw)render();else update()}
function confirmEdit(){return confirm(L('Replace the current draft and its edits?','להחליף את הטיוטה הנוכחית ואת השינויים שבוצעו בה?'))}
function showQuote(q){
 preview=q;
 modal.innerHTML='<div class="row"><strong dir="ltr">NOVA FORM</strong>'+btn('close',L('Close','סגירה'))+'</div><h2>'+L('Quote','הצעת מחיר')+' <bdi>'+q.id+'</bdi></h2><p>'+new Date(q.time).toLocaleDateString(he?'he-IL':'en-GB')+'</p><h3><bdi>'+esc(q.client)+'</bdi></h3><table><thead><tr>'+L(['Item','Qty','Unit price','Amount'],['מוצר','כמות','מחיר יחידה','סכום']).map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+q.lines.map(([i,n,p])=>'<tr><td>'+label(i)+'</td><td>'+n+'</td><td>'+money(p)+'</td><td>'+money(n*p)+'</td></tr>').join('')+'</tbody></table><div class="total">'+L('Total before VAT','סה״כ לפני מע״מ')+'<b>'+money(q.sum)+'</b></div><p>'+L('Sample quote · Not a commercial offer','הצעה לדוגמה בלבד · ללא תוקף מסחרי')+'</p>'+btn('print',L('Print / Save PDF','הדפסה / שמירה כקובץ PDF'),'dark');
 modal.showModal()
}
function other(){
 let sum=historyQ.reduce((s,q)=>s+q.sum,0);
 let list=historyQ.map((q,k)=>btn('view'+k,'<bdi>'+esc(q.client)+'</bdi> <small>'+q.id+'</small> '+money(q.sum),'entry')).join('')||'<p>'+L('Approved quotes will appear here.','הצעות שאושרו יופיעו כאן.')+'</p>';
 if(page===1)return '<section>'+list+'</section>';
 if(page===2)return '<section><div class="row"><input id="person" maxlength="70" placeholder="'+L('Company name','שם החברה')+'">'+btn('person',L('Add client','הוספת לקוח'),'dark')+'</div>'+clients.map((x,k)=>btn('use'+k,'<bdi>'+esc(x)+'</bdi> '+L('New quote →','הצעה חדשה ←'),'entry')).join('')+'</section>';
 if(page===3)return '<div class="grid"><section class="empty"><h2>'+label(productId)+'</h2><canvas width="640" height="400"></canvas><label>'+L('Rotate product','סיבוב מוצר')+'<input id="angle" type="range" min="-180" max="180" value="'+angle+'"></label></section><section><h2>'+L('Unit prices · ILS','מחירי יחידה · שקל חדש')+'</h2>'+prices.map((p,i)=>'<div class="row price">'+btn('model'+i,label(i),productId===i?'tint':'')+'<input aria-label="'+label(i)+'" type="number" value="'+p+'" min="1" max="1000000" data-price="'+i+'"></div>').join('')+'<p>'+L('Price changes apply to open drafts only.','שינויי המחיר אינם משפיעים על הצעות שאושרו.')+'</p></section></div>';
 let tally=products.map((p,i)=>historyQ.flatMap(q=>q.lines).reduce((s,[j,n])=>s+(i===j?n:0),0));
 return '<div class="stats">'+[historyQ.length,clients.length,money(sum)].map((n,i)=>'<section>'+L(['Quotes issued','Clients','Quoted before VAT'],['הצעות שהופקו','לקוחות','סכום ההצעות לפני מע״מ'])[i]+'<h2>'+n+'</h2></section>').join('')+'</div><div class="grid"><section><h2>'+L('Units quoted','יחידות בהצעות')+'</h2>'+tally.map((v,i)=>v?'<p>'+label(i)+' · '+v+'</p><meter min="0" max="'+Math.max(...tally)+'" value="'+v+'"></meter>':'').join('')+'</section><section><h2>'+pages()[1]+'</h2>'+list+'</section></div>'
}
function paint(){novaObject($('canvas'),productId,angle,false)}
function focusReview(){if(matchMedia('(max-width:1000px)').matches)$('.output').scrollIntoView({block:'start'})}
function reset(client=''){state={client,raw:'',rows:[]};page=0;changed(true)}
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
 let k=Number(a.match(/\d+$/)?.[0]);
 if(a==='he'||a==='en'){he=a==='he';save('he',he);render()}
 if(a.startsWith('page')){page=k;render()}
 if(a==='reset'&&confirmEdit())reset();
 if(a==='demo'||a==='sample'){
 if((state.raw||state.client||state.rows.length)&&!confirmEdit())return;
 let raw=examples[+he];state={client:L('Horizon Training','אופק הדרכות'),raw,rows:a==='demo'?parseOrder(raw):[]};changed(true);if(a==="demo")focusReview()
 }
 if(a==='analyze'){
 if(!state.raw.trim())return $('#raw').focus();
 if(state.rows.length&&!confirmEdit())return;
 state.rows=parseOrder(state.raw);if(!state.rows.length)alert(L('Enter an order.','הזינו הזמנה.'));changed(true);focusReview()
 }
 if(a==='import')$('#file').click();
 if(a==='add'){state.rows.push({i:-1,n:0,t:''});changed(true);$('[data-item="'+(state.rows.length-1)+'"]').focus()}
 if(a.startsWith('remove')){state.rows.splice(k,1);changed(true)}
 if(a==='issue'&&approved&&state.client.trim()&&state.rows.length&&state.rows.every(valid)){
 let lines=state.rows.map(r=>[r.i,r.n,prices[r.i]]),time=Date.now(),client=state.client.trim();
 let q={id:'Q-'+time.toString(36).toUpperCase(),time,client,lines,sum:lines.reduce((s,[i,n,p])=>s+n*p,0)};
 historyQ.unshift(q);if(!clients.includes(client))clients.push(client);
 save('clients',clients);save('quotes',historyQ);reset();showQuote(q)
 }
 if(a==='close')modal.close();
 if(a==='print')window.print();
 if(a.startsWith('view'))showQuote(historyQ[k]);
 if(a==='person'){let p=$('#person').value.trim();if(p&&!clients.includes(p)){clients.unshift(p);save('clients',clients);render()}}
 if(a.startsWith('use')&&(!(state.client||state.raw||state.rows.length)||confirmEdit()))reset(clients[k]);
 if(a.startsWith('model')){productId=k;render()}
});
document.addEventListener('input',({target:t})=>{
 if(t.id==='client'){state.client=t.value;changed()}
 if(t.id==='raw'){
 if(state.rows.length){if(!confirmEdit()){t.value=state.raw;return}state.rows=[];state.raw=t.value;changed(true);$('#raw').focus()}
 else{state.raw=t.value;changed()}
 }
 if(t.dataset.qty!==undefined){state.rows[t.dataset.qty].n=Number(t.value);changed()}
 if(t.dataset.item!==undefined){state.rows[t.dataset.item].i=Number(t.value);changed()}
 if(t.id==='check'){approved=t.checked;update()}
 if(t.id==='angle'){angle=Number(t.value);paint()}
});
document.addEventListener('change',async({target:t})=>{
 if(t.dataset.price!==undefined){let i=+t.dataset.price,p=+t.value;if(Number.isInteger(p)&&p>0&&p<=1000000){prices[i]=p;save('prices',prices);approved=false}else t.value=prices[i]}
 if(t.id==='file'&&t.files.length){
 let f=t.files[0];if(f.size>25000)return alert(L('File too large','קובץ גדול מדי'));
 let raw=await f.text();if(raw.length>5000)return alert(L('Maximum 5,000 characters','עד 5,000 תווים'));
 if((state.raw||state.rows.length)&&!confirmEdit())return;
 state.raw=raw;state.rows=[];changed(true)
 }
});
render()

