const paths={
 Overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 Orders:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5v4',
 Deliveries:'M2 17V5h12v12H8m-6 0h2m10-9h4l4 5v4h-2m-4 0h-2 M4 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M16 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 Stock:'M3 21V8l9-5 9 5v13H3 M7 21V11h10v10 M7 14h10M7 17h10',
 Payments:'M2 5h20v14H2zM2 10h20M6 15h4',
 Suppliers:'M3 21V4h5v9l6-5v5l7-5v13z M7 17h1m4 0h1m4 0h1',
 'Price list':'M3 3h9l10 10-9 9L3 12z M7 8a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
 search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
 add:'M5 12h14M12 5v14',menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5L5 19',
 cup:'M5 7h14l-2 14H7z M3 7l2-4h14l2 4zM7 13h10',lid:'M2 14l3-4h14l3 4v2H2z M8 10V8h8v2',fork:'M4 3v7q3 4 6 0V3M7 3v18M18 21V3q-5 4-4 11h4'
}
function icon(v){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[v]+'"/></svg>'}
function menuOpen(open){document.body.classList.toggle('menuOpen',open);$('hamb2')?.setAttribute('aria-expanded',String(open))}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)})
const clientLabels={Overview:'Home',Orders:'My orders',Deliveries:'Deliveries',Stock:'My stock',Payments:'Payments','Price list':'Catalogue'}
function navView(v,i){return btn(icon(v)+(owner()?v:clientLabels[v]),'go('+i+')',i===tab?'on':'')}
function progressLabel(a){
 if(tab===4)return balance(a)>0&&owner()?'Record payment':'View details'
 if(tab===5&&owner())return 'Supplier details'
 if(!active(a))return 'View history'
 if(a.d)return 'View delivery'
 if(!owner())return !a.s?'Review design':a.s===1&&a.quote==='sent'?'Review quote':'Track order'
 return [a.art?'Review design':'Choose design',a.quote==='approved'?'Add contract':a.quote==='sent'?'View quote':'Create quote','Record payment','Submit order','Start production','Finish production','Start transit','Add location','Update transit','Start declaration','Confirm release','Record handover','Complete order'][a.s]
}
function item(a){
 let name=a.spec||db.catalog[a.i].name,kind=/cup/i.test(name)?'cup':/lid/i.test(name)?'lid':/cutlery/i.test(name)?'fork':'Orders'
 let status=state(a),step=a.s+1,count=a.d?4:14
 if(a.s===1&&!a.d&&!a.cancel&&a.quote==='sent')status='Quote awaiting approval'
 let meta=tab===5?esc(a.po.factory)+' · '+esc(a.po.refno)+' · ETA '+(a.po.eta||'pending'):esc(a.n)
 if(a.images?.length)meta+=" · "+a.images.length+(a.images.length===1?" image":" images")
 let value=tab===5?money(a.po.cost):tab===4?money(balance(a)):num(a.q)+' units'
 let secondary=tab===4?'of '+money(total(a)):tab===5?'Estimated cost':a.date?'Due '+a.date:a.d?'From stock':a.rate?money(total(a)):''
 let open='detail('+a.id+')'
 return '<article class=entry><button class=product onclick="'+open+'"><span class="pic '+kind+'">'+icon(kind)+'</span><span><small>'+code(a)+'</small><b>'+esc(name)+'</b><span class=note>'+meta+'</span></span></button><div class=amount>'+value+'<small>'+secondary+'</small></div><div class=stage>'+esc(status)+(a.cancel||a.legacy?'':'<div class=meter><span><i style="width:'+step*100/count+'%"></i></span>'+step+'/'+count+'</div>')+'</div><div class=buttons>'+btn(progressLabel(a),open,'openItem')+((tab===4||tab===5)?'':action(a))+'</div></article>'
}
function rows(){
 let list=db.list.filter(a=>[active(a),!a.d,a.d,false,a.quote==='approved'&&!a.cancel,owner()&&a.po&&!a.cancel][tab])
 .filter(a=>(!filter||state(a)===filter||filter==='Unpaid'&&balance(a)>0)&&[code(a),a.spec,db.catalog[a.i].name,a.n,a.route,a.contract,a.design,state(a),owner()?a.po?.factory:'',owner()?a.po?.refno:''].join(' ').toLowerCase().includes(query.toLowerCase()))
 $('rows').innerHTML=list.length?'<div class="entry heads"><span>Product & reference</span><span>'+(tab===4?'Balance':tab===5?'Cost':'Quantity')+'</span><span>Progress</span><span>Action</span></div>'+list.map(item).join(''):'<div class=empty><h3>'+(query||filter?'No matching records':'Nothing here yet')+'</h3>'+(query||filter?btn('Clear filters','go('+tab+')'):tab===4?'Approved quotes appear here.':tab===5?'Save a supplier in an active order.':btn('New order','edit(0)'))+'</div>'
}
function draw(){
 let o=owner(),L=db.list,A=L.filter(active),views=['Overview','Orders','Deliveries','Stock','Payments',...(o?['Suppliers']:[]),'Price list'],B=L.filter(a=>a.quote==='approved'&&!a.cancel),sum=fn=>money(B.reduce((x,a)=>x+fn(a),0)),pricing=tab===views.length-1
 menuOpen(false)
 $('links').innerHTML=[0,1,2,3,views.length-1,4,...(o?[5]:[])].map(i=>navView(views[i],i)).join('')
 $('workspace').textContent=o?'Owner workspace':'Client workspace'
 let top='<div class=top><div class=flex><button id=hamb2 aria-label="Open navigation" onclick="menuOpen(true)">'+icon('menu')+'</button><h1>'+(o?views[tab]:clientLabels[views[tab]])+'</h1></div><div class=flex>'+btn(icon('Deliveries')+'<span>'+(o?'Deliver from stock':'Request delivery')+'</span>','edit(1)','ship')+btn(icon('add')+'New order','edit(0)','primary')+'</div></div>'
 let stats=[['Active orders',A.filter(a=>!a.d).length,1],['Open deliveries',A.filter(a=>a.d).length,2],['Low stock',products.filter((_,i)=>low(i)).length,3]]
 let banner='<section class=banner><div class=intro><small>'+(o?'OLIVE CAFÉ　 /　 TASHKENT':'CLIENT PORTAL　 /　 TASHKENT')+'</small><h2>'+(o?'Order desk':'Olive Café')+'</h2><div class=stats>'+stats.map(([s,n,i])=>btn('<b>'+n+'</b>'+s,'go('+i+')')).join('')+'</div></div><img alt="" src="pack.svg"></section>'
 const pending=A.filter(a=>!a.d&&(!a.s||a.quote==='sent'))
 if(!o&&!tab)banner+='<section class="quick">'+btn(icon('Price list')+'Browse catalogue','go(5)')+btn(icon('Stock')+'Request delivery','edit(1)')+btn(icon('Payments')+'View balance','go(4)')+'</section>'+(pending.length?'<section class="review"><strong>For your review</strong>'+pending.map(a=>btn(esc(code(a))+' · '+(a.quote==='sent'?'Review quote':'Choose design'),'detail('+a.id+')')).join('')+'</section>':'')
 let finance='<section class=finance>'+[['Approved',sum(total)],['Received',sum(a=>a.paid||0)],['Outstanding',sum(balance)]].map(([s,n])=>'<div>'+s+'<b>'+n+'</b></div>').join('')+'</section>'
 app.innerHTML=top+(!tab?banner:tab===4?finance:'')+
 (pricing?pricePage():tab===3?'<p>Available stock in Tashkent excludes reserved units.</p>'+grouped(true):
 '<section class=sheet><div class=tools><h2>'+[o?'Active requests':'Track your orders','All orders','Stock deliveries','','Payment records','Purchase orders'][tab]+'</h2><div class=find>'+icon('search')+'<input aria-label="Search" placeholder="Search orders" type=search id=search></div><select aria-label="Status" id=statusFilter><option value="">All statuses</option>'+[...new Set(L.filter(a=>[active(a),!a.d,a.d,false,false,a.po&&!a.cancel][tab]).map(state)),...(tab===4?['Unpaid']:[])].map(s=>'<option>'+esc(s)+'</option>').join('')+'</select></div><section id=rows></section></section>')
 if(!pricing&&tab!==3){$('search').value=query;$('search').oninput=e=>{query=e.target.value;rows()};$('statusFilter').value=filter;filter=$('statusFilter').value;$('statusFilter').onchange=e=>{filter=e.target.value;rows()};rows()}
}
window.addEventListener('storage',e=>{
 if(e.key!=='sklv-digital-demo-v1')return
 if(panel.open||box.open){if(!document.querySelector('.syncNote')){const note=document.createElement('button');note.className='syncNote';note.textContent='Orders changed in another tab. Refresh to see updates';note.onclick=()=>location.reload();(panel.open?panel:box).prepend(note)}return}
 if(!e.newValue){location.reload();return}
 db=JSON.parse(e.newValue);lastSaved=e.newValue;refreshNames();draw()
})
function openLinkedOrder(){
 const id=Number(new URLSearchParams(location.search).get('order'))
 if(!owner()&&id&&get(id)){go(1);detail(id)}
}
draw()
openLinkedOrder()
for(const dialog of [panel,box])dialog.addEventListener('close',()=>{if(dialog.querySelector('.syncNote')&&!dialog.open)location.reload()})
