
const products=['Paper cup · 350 ml','PET cup · 500 ml','Flat lid · 98 mm','Cutlery set · 3 pcs'],steps=[['Submitted','Accepted','In production','Stored'],['Requested','Picking','In transit','Delivered']],actions=[['Accept order','Start production','Receive stock'],['Start picking','Dispatch','Confirm delivery']]
let lastSaved=localStorage.getItem("sklv-digital-demo-v1");let db=JSON.parse(lastSaved||'null')||{stock:[24000,18000,18000,4000],list:[[0,0,20000,'Ivory print',0],[1,1,2000,'Yunusabad branch',0],[0,3,10000,'Beige',2],[1,2,3000,'Chilanzar branch',2],[0,1,10000,'Clear',1]].map(([d,i,q,n,s],k)=>({d,i,q,n,s,id:1045-k}))},tab=0
const num=x=>x.toLocaleString('en-US'),esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),save=()=>{if(lastSaved!==localStorage.getItem('sklv-digital-demo-v1')){alert('Your orders changed in another tab. Refreshing before saving. Please repeat your last change.');location.reload();return}lastSaved=JSON.stringify(db);localStorage.setItem('sklv-digital-demo-v1',lastSaved);draw()}
db.catalog??=products.map((name,i)=>({name,base:[1600,900,350,1200][i],tiers:[],sample:true}))
const key=v=>v.trim().toLowerCase().replace(/\s+/g,'')
const skuLabel=c=>[c.family,c.size,c.thick].filter(Boolean).join(' · ')
function splitName(name){
 const [first,...rest]=name.split(/\s*·\s*/)
 const match=!rest.length&&first.match(/^(.+?)\s+(\d+(?:[.,]\d+)?\s*(?:ml|oz|mm|pcs|l|мл|мм|л))$/i)
 return {family:match?match[1]:first||name,size:match?match[2]:rest.shift()||'Standard',thick:rest.join(' · ')}
}
for(const c of db.catalog)if(!c.family)Object.assign(c,splitName(c.name))
function weight(c){return /^\d+(?:[.,]\d+)?\s*(?:g|г)?$/i.test(c.thick||'')?parseFloat(c.thick.replace(',','.')):0}
function grams(c){return weight(c)?weight(c)+' g':c.thick?'Legacy · '+c.thick:'Unspecified'}
if(!db.gramDemo){
 for(const [thick,base] of [['11 g',800],['13.5 g',900],['16 g',1000]]){
 const option={family:'PET cup',size:'16 oz',thick,base,tiers:[],sample:true}
 if(db.catalog.some(v=>same(v,option)))continue
 const j=db.catalog.findIndex((v,i)=>v.sample&&v.family==='PET cup'&&/mm$/.test(v.thick)&&!db.stock[i]&&!db.list.some(a=>a.i===i))
 if(j<0){db.catalog.push(option);db.stock.push(0)}else db.catalog[j]=option
 }
 db.gramDemo=true
}
for(const a of db.list)a.spec??=db.catalog[a.i].name
function refreshNames(){
 for(const c of db.catalog)c.name=skuLabel(c)
 products.splice(0,products.length,...db.catalog.map(c=>esc(c.name)))
}
function families(){
 const all=new Map()
 db.catalog.forEach((c,i)=>{let k=key(c.family);if(!all.has(k))all.set(k,{name:c.family,id:i,ids:[]});all.get(k).ids.push(i)})
 return [...all.values()]
}
function familyOf(i){return families().find(g=>g.ids.includes(i))}
function same(c,v){return ['family','size'].every(k=>key(c[k])===key(v[k]))&&key(grams(c))===key(grams(v))}
refreshNames()
let expanded=1
function grouped(stock=false){
 return families().map(g=>{
 let ids=g.ids.sort((i,j)=>db.catalog[i].size.localeCompare(db.catalog[j].size,'en',{numeric:true})||weight(db.catalog[i])-weight(db.catalog[j]))
 return '<details class="family" '+(expanded===g.id?'open':'')+'><summary onclick="expanded='+g.id+'">'+esc(g.name)+' <span>'+ids.length+' variant'+(ids.length===1?'':'s')+'</span></summary><div class="variant head"><b>Size</b><b>Weight / unit</b><b>'+(stock?'Stock':'Unit price · UZS')+'</b><b>Actions</b></div>'+ids.map(i=>{
 const c=db.catalog[i],reserved=db.list.filter(a=>a.d&&a.i===i&&!a.cancel&&a.s<2).reduce((n,a)=>n+a.q,0)
 const values=stock?'<b>'+num(db.stock[i])+' available</b><p>'+num(reserved)+' reserved</p>'+(low(i)?'<em class=warm>Low stock</em>':''):'<b>'+num(c.base)+'</b> · 10,000+'+c.tiers.map(t=>'<p>'+num(t.rate)+' · '+num(t.min)+'+</p>').join('')+(c.sample?'<p>Sample price</p>':'')
 const controls=stock?(owner()?btn('Alert','threshold('+i+')'):'')+btn('Reorder','edit(0,'+i+')')+btn('Deliver','edit(1,'+i+')','primary'):(owner()?btn('Edit','editPrice('+i+')'):'')+btn('Order','edit(0,'+i+')','primary')
 return '<div class=variant><b>'+esc(c.size)+'</b><div>'+esc(grams(c))+'</div><div>'+values+'</div><section class=flex>'+controls+'</section></div>'
 }).join('')+(!stock&&owner()?'<div class=add>'+btn('＋ Add variant','editPrice(-1,'+g.id+')')+'</div>':'')+'</details>'
 }).join('')
}
function pricePage(){
 return '<div class=row><p>Prices exclude VAT. Cup weight is the plastic in one empty cup, excluding the lid.</p>'+(owner()?btn('＋ Add product','editPrice(-1)','primary'):'')+'</div>'+grouped()
}
function opt(i,label){return '<option value="'+i+'">'+esc(label)+'</option>'}
function selectors(i){
 const family=$('familyPick'),size=$('sizePick'),thickness=$('prod')
 family.innerHTML=families().map(g=>opt(g.id,g.name)).join('')
 family.value=familyOf(i).id
 function loadThickness(wanted){
 const ids=familyOf(+family.value).ids.filter(j=>key(db.catalog[j].size)===key(db.catalog[+size.value].size))
 ids.sort((i,j)=>weight(db.catalog[i])-weight(db.catalog[j]));thickness.innerHTML=ids.map(j=>opt(j,grams(db.catalog[j]))).join('')
 thickness.value=ids.includes(wanted)?wanted:ids[0]
 thickness.onchange()
 }
 function loadSizes(wanted){
 const uniq=new Map()
 for(const j of familyOf(+family.value).ids){const k=key(db.catalog[j].size);if(!uniq.has(k))uniq.set(k,j)}
 size.innerHTML=[...uniq.values()].map(j=>opt(j,db.catalog[j].size)).join('')
 size.value=uniq.get(key(db.catalog[wanted]?.size||''))??[...uniq.values()][0]
 loadThickness(wanted)
 }
 family.onchange=()=>loadSizes()
 size.onchange=()=>loadThickness()
 loadSizes(i)
}
function price(i,q){
 const c=db.catalog[i]
 return c.tiers.reduce((v,t)=>q>=t.min?t.rate:v,c.base)
}
function estimate(i,q){return {q,rate:price(i,q),tax:12,percent:50}}
function breakdown(a){
 return '<p>'+num(a.q)+' × '+money(a.rate)+' before VAT</p><p>Subtotal '+money(a.q*a.rate)+'<br>VAT ('+a.tax+'%) '+money(total(a)-a.q*a.rate)+'</p><b>Total '+money(total(a))+'</b><p>Deposit ('+a.percent+'%) '+money(deposit(a))+'</p>'
}
function addTier(min='',rate=''){
 $('tiers').insertAdjacentHTML('beforeend','<div class=tier><label>From units<input type=number required min=10001 max=1000000000 value="'+min+'"></label><label>UZS each<input type=number required min=1 max=1000000 value="'+rate+'"></label><button type=button onclick="this.parentElement.remove()" aria-label="Remove tier">×</button></div>')
}
function editPrice(i,parent=-1){
 if(!owner())return
 const c=db.catalog[i]
 panel.innerHTML='<div class=row><h2>'+(c?'Edit variant':parent>=0?'Add variant':'Add product')+'</h2>'+btn('Close','panel.close()')+'</div><form id=priceForm>'+'<label>Product name<input id=skuName list=known maxlength=80 required placeholder="PET cup"></label><datalist id=known>'+families().map(g=>'<option>'+esc(g.name)+'</option>').join('')+'</datalist><div class=pair><label>Size<input id=skuSize required maxlength=50 placeholder="500 ml"></label><label>Unit weight (g)<input id=skuThick inputmode=decimal maxlength=16 placeholder="13.5"></label></div><p>Use the same product name to group variants. Enter grams per item, e.g. 13.5 for one empty cup without its lid. Leave blank if unknown.</p><label>Unit price before VAT · UZS<input id=baseRate type=number required min=1 max=1000000 value="'+(c?.base??'')+'"></label><h3>Quantity discounts</h3><p>Optional. Enter the minimum quantity and the new price per unit.</p><section id=tiers></section>'+btn('＋ Add tier','addTier()')+'<p>Saved prices apply to new orders and reorders. Existing quotes stay unchanged.</p><p role=alert id=priceError></p><button class=primary>Save prices</button></form>'
 $('skuName').value=c?.family??db.catalog[parent]?.family??''
 $('skuName').readOnly=parent>=0
 $('skuSize').value=c?.size??''
 $('skuThick').value=c?weight(c)||'':'';if(c?.thick&&!weight(c))$('skuThick').placeholder='Previous: '+c.thick
 for(const t of c?.tiers||[])addTier(t.min,t.rate)
 $('priceForm').onsubmit=e=>{
 e.preventDefault()
 const family=$('skuName').value.trim(),size=$('skuSize').value.trim(),raw=$('skuThick').value.trim().replace(',','.').replace(/\s*[gг]$/i,''),base=+$('baseRate').value
 if(raw&&(!/^\d+(?:\.\d+)?$/.test(raw)||+raw<=0)){$('priceError').textContent='Enter a positive gram weight such as 13.5.';return}
 const thick=raw?Number(raw)+' g':c?.thick&&!weight(c)?c.thick:''
 const variant={family,size,thick,base}
 let tiers=[...$('tiers').children].map(row=>{let [m,r]=row.querySelectorAll('input');return {min:+m.value,rate:+r.value}}).sort((x,y)=>x.min-y.min)
 if(!family||!size||db.catalog.some((v,j)=>i!==j&&same(variant,v))){$('priceError').textContent='Enter a product and size with a unique weight combination.';return}
 if(tiers.some((t,j)=>t.min===(tiers[j-1]?.min)||t.rate>=(tiers[j-1]?.rate??base))){$('priceError').textContent='Use different quantities and a lower price for each larger volume.';return}
 if(!c){i=db.catalog.length;db.stock.push(0)}
 db.catalog[i]={...variant,tiers,sample:false};refreshNames();expanded=familyOf(i).id;panel.close();save()
 }
 panel.showModal()
}
function usePrice(id){
 const a=get(id);$('rate').value=price(a.i,a.q);$('quote').oninput()
}

function edit(d,i=0,q=d?1000:10000,n=''){
title.textContent=d?'Request delivery':'New order'
fields.innerHTML='<label>Product<select id=familyPick></select></label><div class=pair><label>Size<select id=sizePick></select></label><label>Unit weight<select id=prod></select></label></div><label>Quantity in units<input id=qty type=number min='+(d?1:10000)+' required value='+q+'></label><label>'+(d?'Delivery address or branch':'Product details or design preferences')+'<input required maxlength=140 id=note></label>'
fields.insertAdjacentHTML("beforeend","<label>Requested date (optional)<input type=date id=due></label>");if(!d){fields.insertAdjacentHTML('beforeend',imageControls());bindImages()}prod.value=i;note.value=n;submitBtn.textContent=d?'Request delivery':'Start design review'
prod.onchange=qty.oninput=()=>{
 const j=+prod.value,k=+qty.value
 if(d){msg.textContent=num(db.stock[j])+' units available. Stock is reserved immediately.';return}
 msg.innerHTML=Number.isInteger(k)&&k>=10000&&k<=1e9?'<section class=paper><small>'+(db.catalog[j].sample?'SAMPLE PRICE · ':'')+'ORDER ESTIMATE</small>'+breakdown(estimate(j,k))+(weight(db.catalog[j])?'<p>Net product weight · '+num(k*weight(db.catalog[j])/1000)+' kg</p>':'')+'</section>':'Enter at least 10,000 units.'
}
selectors(i)
f.onsubmit=async e=>{e.preventDefault();let i=+prod.value,q=+qty.value,n=note.value.trim();if(!n||!Number.isSafeInteger(q)||q>1e9){msg.textContent='Check quantity and details.';return}if(d&&q>db.stock[i]){msg.textContent='Only '+num(db.stock[i])+' units available.';return}const original=fields.firstChild,images=d?[]:await draftImages();if(!images||!box.open||original!==fields.firstChild)return;if(d)db.stock[i]-=q;db.list.unshift({d,i,q,n,images,spec:db.catalog[i].name,...(d?{}:estimate(i,q)),version:3,date:due.value,history:[stamp(d?"Delivery requested":"Design review started")],s:0,id:db.list[0].id+1});box.close();go(d?2:1);save();if(!d)detail(db.list[0].id)};box.showModal()}
const $=id=>document.getElementById(id),owner=()=>!document.body.hasAttribute("data-client"),get=id=>db.list.find(a=>a.id===id),stamp=t=>new Date().toLocaleString('en-GB')+' · '+t,log=(a,t)=>(a.history??=[]).unshift(stamp(t)),code=a=>(a.d?'DEL':'ORD')+'-'+a.id,money=n=>num(n)+' UZS',total=a=>Math.round(a.q*(a.rate||0)*(100+(a.tax||0))/100),balance=a=>total(a)-(a.paid||0),deposit=a=>Math.round(total(a)*(a.percent??50)/100),low=i=>!(i>=4&&db.catalog[i].sample&&db.stock[i]===0)&&db.stock[i]<=(db.limit?.[i]??5000)
let query='',filter=''
function go(t,k=''){tab=t;query='';filter=k;draw();window.scrollTo(0,0)}
const stages=['Choosing design with client','Design confirmed','Contract made','Payment received','Order submitted to factory','Manufacturing in progress','Manufacturing completed','In transit in China','International transit','Arrived at Uzbekistan customs','Customs declaration in progress','Ready for pickup','Picked up by client','Order completed']
const nextLabels=['Select design','Make contract','Record payment','Submit to factory','Start manufacturing','Finish manufacturing','Start transit in China','Start international transit','Mark arrival at Uzbekistan customs','Start customs declaration','Confirm customs release','Confirm handover','Complete order']
function stage(a,i=a.s){
 if(i===1)return a.design==='Plain'?'No design chosen':a.design?'Design confirmed':'Design decision'
 if(i===12)return a.hand||'Client pickup or supplier delivery'
 return stages[i]
}
function state(a){if(a.cancel)return 'Cancelled';if(a.d)return steps[1][a.s];if(a.legacy)return 'Stored · previous version'
return stage(a)+(a.s===8&&a.route?' · '+a.route:'')}
function active(a){return !a.cancel&&!a.legacy&&a.s<(a.d?3:13)}
function update(a,t){log(a,t);panel.close();save();if(!a.d)detail(a.id)}
function move(a,s,t){
 if(!active(a)||a.d||s!==a.s+1||!owner()&&s!==1||s===1&&!a.design||s===2&&(!a.contract||!a.rate||a.quote!=='approved')||s===3&&!(a.paid>=Math.max(1,deposit(a)))||s===4&&!(a.paid>=Math.max(1,deposit(a)))||s===8&&!a.route||s===12&&!a.hand)return
 a.s=s;(a.times??={})[s]=new Date().toLocaleDateString('en-GB');update(a,t||stage(a))}
function advance(id){let a=get(id);if(!owner()||!active(a))return
 if(a.d){a.s++;return update(a,state(a))}
 if([3,4,5,6,8,9,10,12].includes(a.s))move(a,a.s+1)}
function cancelJob(id){let a=get(id);if(a.s||a.paid||a.cancel||!confirm('Cancel '+code(a)+'?'))return;if(a.d)db.stock[a.i]+=a.q;a.cancel=true;update(a,'Cancelled')}
function action(a){
 if(!active(a))return !a.d?btn('Reorder','repeatOrder('+a.id+')'):''
 if(a.d)return owner()?btn(actions[1][a.s],'advance('+a.id+')','primary'):''
 return ''
}
function track(a){
 if(a.d||a.cancel||a.legacy)return ''
 return '<details class=timeline '+(owner()?'':'open')+'><summary>Order timeline · '+(a.s+1)+' of 14</summary>'+stages.map((_,i)=>'<div class="'+(a.review&&i<a.s?'':i<a.s||a.s===13?'past':i===a.s?'now':'')+'"><i>'+(i<a.s&&!a.review||a.s===13?'✓':i+1)+'</i><b>'+stage(a,i)+(i===8&&a.route?' · '+esc(a.route):'')+'</b><small>'+(a.times?.[i]||'')+'</small></div>').join('')+'</details>'
}
function task(a){
 if(!active(a)||a.d)return ''
 let id=a.id,o=owner(),s=a.s,button=(text,fn)=>btn(text,fn+'('+id+')','primary')
 let body=''
 if(s===0){
 body='<p>'+esc(a.art||'Agree on a print design or choose plain packaging.')+'</p>'+(a.feedback?'<p>Changes requested · '+esc(a.feedback)+'</p>':'')+
 '<form id=artForm><label>Design name, version or reference<input id=artwork maxlength=150 required></label><button>Share design option</button></form>'+
 (a.art?'<div class=flex>'+button(o?'Record client approval':'Confirm design','approveArt')+btn('Request changes','reviseArt('+id+')')+'</div>':'')+
 btn('Use plain packaging','plain('+id+')')
 }else if(s===1){
 body='<p>'+(a.quote==='sent'?'Waiting for the client to review this quote.':a.quote==='revise'?'Client requested a revised price.':a.quote==='approved'?'Price approved. Record the contract below.':'Agree on the price before recording the contract.')+'</p>'
 if(!o)body='<p>'+({sent:'Check the price and deposit below. You can approve the quote or request a revision.',revise:'Your revision request is with SKLV.',approved:'Price approved. SKLV will prepare your contract.'}[a.quote]||'SKLV is preparing your quote.')+'</p>'
 if(o&&a.quote==='approved')body+='<form id=contractForm><label>Contract number<input id=contractRef required maxlength=65></label><button class=primary>Record contract</button></form>'
 }else if(s===2)body='<p>'+money(Math.max(0,deposit(a)-(a.paid||0)))+' remaining before factory submission.</p>'
 else if(s===7||s===8){
 body=(o?'<form id=routeForm><label>Current country or transit point<input id=locationInput placeholder="e.g. Kazakhstan" maxlength=60 required></label><button class=primary>'+(s===7?'Start international transit':'Update location')+'</button></form>':'')+(o&&s===8?button(nextLabels[s],'advance'):'')
 }else if(s===11)body='<div class=flex>'+button('Picked up by client','pickup')+button('Delivered by supplier','deliver')+'</div>'
 else body=button(nextLabels[s],'advance')
 if(!o&&s===2)body='<p>Awaiting a deposit of '+money(Math.max(0,deposit(a)-(a.paid||0)))+'. SKLV will confirm receipt.</p>'
 if(!o&&s>2)body='<p>SKLV will update the order after the next milestone.</p>'
 return '<section class=task><small>'+ (o?'OWNER':'CLIENT')+' · STEP '+(s+1)+'/14</small><h3>'+esc(state(a))+'</h3>'+body+'</section>'
}
function approveArt(id){let a=get(id);if(!a.art)return;a.design=a.art;move(a,1,'Design confirmed · '+a.art)}
function plain(id){let a=get(id);a.design='Plain';move(a,1)}
function reviseArt(id){let a=get(id),r=prompt('What should change?');if(!r?.trim())return;a.feedback=r.trim();a.art='';update(a,'Design changes requested · '+r)}
function hand(id,h){let a=get(id);if(!owner()||a.s!==11)return;a.hand=h;move(a,12)}
function pickup(id){hand(id,'Picked up by client')}
function deliver(id){hand(id,'Delivered by supplier')}
function bindFlow(a){
 function bind(form,input,fn){if($(form))$(form).onsubmit=e=>{e.preventDefault();let v=$(input).value.trim();if(v)fn(v)}}
 bind('artForm','artwork',v=>{a.art=v;a.feedback='';update(a,'Design shared · '+v)})
 bind('contractForm','contractRef',v=>{a.contract=v;move(a,2,'Contract recorded · '+v);if(a.paid&&a.paid>=deposit(a))move(a,3,'Existing payment applied')})
 bind('routeForm','locationInput',v=>{a.route=v;if(a.s===7)move(a,8,'International transit · '+v);else update(a,'Transit update · '+v)})
}
function respond(id,yes){let a=get(id);if(owner()||a.quote!=='sent'||a.cancel)return;a.quote=yes?'approved':'revise';update(a,yes?'Quote approved':'Revision requested')}
function initOrders(){
 let fresh=!localStorage.getItem('sklv-digital-demo-v1')
 for(let a of db.list){
 if(a.d||a.version)continue
 a.version=3
 if(fresh&&a.s){
 Object.assign(a,{s:a.s===2?8:5,rate:a.i===3?1200:900,percent:50,tax:12,quote:'approved',design:'Plain',contract:'DEMO-'+a.id,history:['Sample order · illustrative progress']})
 a.paid=deposit(a);if(a.s===8)a.route='Kazakhstan'
 }else if(a.s===3)a.legacy=true
 else if(a.s===2){a.s=5;a.review=true;log(a,'Imported in production · prior milestones unverified')}
 else if(a.s===1){a.s=0;log(a,'Existing order · confirm design and contract to continue')}
 }
}
initOrders()
for(const a of db.list)if(!a.d&&!a.cancel&&!a.legacy&&a.s<2&&!a.rate)Object.assign(a,estimate(a.i,a.q))
function btn(text,fn,style=''){return '<button type="button" class="'+style+'" onclick="'+fn+'">'+text+'</button>'}

function detail(id){
let a=get(id),o=owner(),p=a.paid||0
panel.innerHTML='<div class="row bar"><strong>'+code(a)+'</strong>'+(o&&!a.d&&active(a)?'<a class=flip target=_blank rel=noopener href="./client/?order='+id+'">Client preview</a>':'')+btn('Close','panel.close()')+'</div><h2>'+esc(a.spec||db.catalog[a.i].name)+'</h2><p>'+num(a.q)+' units · '+esc(a.n)+'</p><p>'+esc(state(a))+(a.date?' · Requested '+a.date:'')+'</p>'+
(a.review?'<p>Imported from the previous demo. Earlier milestones are unverified.</p>':'')+(a.design?'<p>Design · '+esc(a.design)+'</p>':'')+(a.contract?'<b>Contract · '+esc(a.contract)+'</b>':'')+imageControls(a)+task(a)+
(a.rate?'<section class=paper><small>'+(a.quote?'QUOTE':'ESTIMATE')+'</small><br><b>'+money(a.rate)+' / unit</b><p>Subtotal '+money(a.q*a.rate)+' · VAT '+a.tax+'%</p><h3>'+money(total(a))+'</h3><p>Deposit ('+a.percent+'%) · '+money(deposit(a))+'</p>'+(a.quote==='approved'?'<p>Paid '+money(p)+'<br>Outstanding '+money(balance(a))+'</p>':'')+'</section>':'')+
(!a.cancel&&!a.d&&a.s===1&&a.quote!=='approved'?(o?'<form id=quote><h3>Quote for Olive Café</h3><p>Current list price · '+money(price(a.i,a.q))+' per unit</p>'+btn('Use current list price','usePrice('+id+')')+'<p>Changing this quote only affects this order.</p><label>Unit price before VAT · UZS<input id=rate type=number required min=1 max=1000000 value="'+(a.rate||price(a.i,a.q))+'"></label><div class=pair><label>VAT %<input id=tax required type=number min=0 max=100 value="'+(a.tax??12)+'"></label><label>Deposit %<input id=pct required type=number min=1 max=100 value="'+(a.percent??50)+'"></label></div><p id=calc></p><button class=primary>Send quote for approval</button></form>':a.quote==='sent'?'<div class=flex>'+btn('Approve quote','respond('+id+',true)','primary')+btn('Request revision','respond('+id+',false)')+'</div>':''):'')+
(o&&!a.cancel&&a.s>=2&&a.quote==='approved'&&balance(a)>0?'<form id=payment><h3>Record payment</h3><label>Amount received · UZS<input id=amount required type=number min=1 max='+balance(a)+' value="'+(deposit(a)>p?deposit(a)-p:balance(a))+'"></label><button class=primary>Record payment</button></form>':'')+
track(a)+
(o&&!a.d&&active(a)&&!a.cancel?'<details class=fold><summary>Supplier order · owner only</summary><form id=purchase><label>Factory or supplier<input id=factory maxlength=90 required></label><label>Purchase order reference<input required maxlength=60 id=refno></label><label>Expected arrival<input type=date id=eta></label><label>Estimated total cost · UZS<input type=number min=0 max=1000000000000000 required id=cost></label><button>Save supplier order</button></form></details>':'')+
'<details class=fold><summary>Activity history</summary>'+(a.history||['Existing demo request']).map(h=>'<p>'+esc(h)+'</p>').join('')+'</details>'+
(!a.cancel&&!a.s&&!p?btn('Cancel request','cancelJob('+id+')','danger'):'')
bindImages(a);bindFlow(a)
if($('quote')){
let draft=()=>({q:a.q,rate:+$('rate').value,tax:+$('tax').value,percent:+$('pct').value})
$('quote').oninput=()=>{$('calc').textContent='Total '+money(total(draft()))+' · Deposit '+money(deposit(draft()))};$('quote').oninput()
$('quote').onsubmit=e=>{e.preventDefault();Object.assign(a,draft(),{quote:'sent'});update(a,'Quote sent · '+money(total(a)))}}
if($('payment'))$('payment').onsubmit=e=>{e.preventDefault();let sum=+$('amount').value;a.paid=p+sum;if(a.s===2&&a.paid>=deposit(a)){return move(a,3,'Payment received · '+money(sum))}update(a,'Payment recorded · '+money(sum))}
if($('purchase')){
for(let k of ['factory','refno','eta','cost'])$(k).value=a.po?.[k]??''
$('purchase').onsubmit=e=>{e.preventDefault();a.po={factory:$('factory').value,refno:$('refno').value,eta:$('eta').value,cost:+$('cost').value};panel.close();save()}}
if(!panel.open)panel.showModal();panel.scrollTop=0;if(tab===5&&o&&$('purchase')){$('purchase').parentElement.open=true;$('purchase').parentElement.scrollIntoView({block:'center'})}if(tab===4&&$('payment'))$('payment').scrollIntoView({block:'center'})}
function threshold(i){panel.innerHTML='<form id=level><h2>'+products[i]+'</h2><label>Low stock warning at or below<input required type=number min=0 id=units value="'+(db.limit?.[i]??5000)+'"></label><button class=primary>Save alert</button> '+btn('Close','panel.close()')+'</form>';$('level').onsubmit=e=>{e.preventDefault();(db.limit??={})[i]=+$('units').value;panel.close();save()};panel.showModal()}
function repeatOrder(id){let a=get(id);edit(0,a.i,a.q,a.n)}
