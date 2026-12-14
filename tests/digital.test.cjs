const fs=require('fs'),vm=require('vm'),assert=require('assert')
const read=file=>fs.readFileSync(require('node:path').join(__dirname,'../public/digital',file),'utf8')
let saved=null,localStorage={getItem(){return saved},setItem(k,v){saved=v}}
function run(client,search=''){
 const html=read(client?'client/index.html':'owner/index.html','utf8'),ev={},els={},document={getElementById:id=>els[id]||null,body:{hasAttribute:()=>html.includes('<body data-client>'),classList:{toggle(){}}},addEventListener(){}}
 for(let id of 'panel box app workspace links search statusFilter rows'.split(' '))els[id]={value:'',addEventListener(){},showModal(){this.open=true},close(){this.open=false}}
 let c=vm.createContext({...els,localStorage,document,location:{search},URLSearchParams,window:{scrollTo(){},addEventListener(k,fn){ev[k]=fn}}})
 const exec=s=>vm.runInContext(s,c)
 exec(read('images.js','utf8'));exec(read('orders.js','utf8'));exec(read('studio.js','utf8'))
 return {els,exec,ev}
}
let a=run(false),b=run(true)
assert(a.els.links.innerHTML.includes('Suppliers'));assert(b.els.links.innerHTML.includes('My orders'));assert(!b.els.links.innerHTML.includes('Suppliers'));assert(b.els.app.innerHTML.includes('Browse catalogue'))
a.exec("Object.assign(get(1045),{s:1,design:'Plain',quote:'sent',po:{factory:'HIDDEN',cost:695,refno:'private'}});save()")
b.ev.storage({key:'sklv-digital-demo-v1',newValue:saved})
assert(b.els.app.innerHTML.includes('Review quote'))
let u=run(true,'?order=1045')
assert(u.els.panel.innerHTML.includes('Approve quote'));assert(!/HIDDEN|Switch to owner|Client preview|Supplier order|Record payment/.test(u.els.panel.innerHTML))
u.exec('respond(1045,true)');a.ev.storage({key:'sklv-digital-demo-v1',newValue:saved});assert(a.els.rows.innerHTML.includes('Add contract'))
b.exec('go(5)');assert(!b.els.app.innerHTML.includes('Edit prices'));assert(b.els.app.innerHTML.includes('13.5 g'))
console.log('Passed owner and client navigation, pending approval, order preview, supplier controls, client approval sync and catalogue.')
const js=read('help.js','utf8').replace(/startHelp\(\)\s*$/,'')
b.exec(js)
for(let i=0;i<10;i++)for(let j=0;j<3;j++)assert.equal(b.exec('answer(topics['+i+'][1]['+j+'],'+j+')[2]'),i)
assert(b.exec("answer('Where is ORD-1045?',0)[0]").startsWith('ORD-1045'))
assert(!b.exec("answer('ORD-1045',0)[0]").includes('HIDDEN'))
assert(b.exec("answer('Сколько дней доставка?',1)[0]").includes('20–35'))
assert(b.exec("answer('minimal buyurtma qancha',2)[0]").includes('10 000'))
assert(b.exec("imageControls({s:0,id:1047,d:0})").includes('Attach images'))
assert(!b.exec("imageControls(get(1045))").includes('Attach images'))
assert(!b.exec("imageControls(get(1044))"))
console.log('30 FAQ prompts, order lookup, language matching and gallery visibility passed')
;(async()=>{
for(let [type,size,count] of [['image/jpeg',12000000,0],['text/html',100,0],['image/webp',400,6]])await assert.rejects(b.exec('validateImages([{type:"'+type+'",size:'+size+'}],'+count+')'))
b.exec('function createImageBitmap(){return {close(){}}}')
await b.exec("validateImages([{type:'image/png',size:20000}],5)")
console.log('Image validation passed')
})()
