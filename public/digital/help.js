const topics=[
[/minimum|minim|moq|миним|тираж|минимал|eng kam|kamida|minimal|qancha dona|how many|от скольки/i,
['Minimum order','Минимальный заказ','Minimal buyurtma'],
['The usual minimum is 10,000 units per size and design. For smaller batches, check with SKLV before ordering.','Обычно минимум — 10 000 штук на каждый размер и дизайн. Меньший тираж нужно согласовать с SKLV.','Odatda har bir o‘lcham va dizayn uchun kamida 10 000 dona. Kichikroq buyurtmalarni SKLV bilan kelishib oling.']],
[/track|where.*order|status|статус|где.*заказ|мой заказ|отслед|qayer|holati|kuzat|ord-\d|del-\d/i,
['Track my order','Где мой заказ?','Buyurtmam qayerda?'],
['Your active orders are shown below. Open an order for its timeline, or enter an ID such as ORD-1045.','Ниже указаны активные заказы. Откройте заказ или введите его номер, например ORD-1045.','Faol buyurtmalar quyida. Bosqichlarni ko‘rish uchun buyurtmani oching yoki ORD-1045 kabi raqamni yozing.']],
[/vat|tax|ндс|налог|qqs|soliq/i,['VAT','НДС','QQS'],
['Catalogue prices exclude VAT. The demo adds 12% by default. Your quote shows the applicable amount.','Цены в каталоге указаны без НДС. В демо по умолчанию добавляется 12%. Сумму смотрите в предложении.','Katalog narxlari QQSsiz. Demoda odatda 12% qo‘shiladi. Aniq summani taklifda ko‘ring.']],
[/price|how much|cost|discount|цен|стои|скид|narx|qancha turadi|chegirma/i,['Prices','Цены','Narxlar'],
['Choose a product, size, unit weight and quantity in the catalogue. Your estimate includes eligible volume discounts. Sample prices need confirmation.','Выберите товар, размер, вес и количество в каталоге. Скидки за объём учитываются автоматически. Демо-цены нужно подтвердить.','Katalogdan mahsulot, o‘lcham, vazn va miqdorni tanlang. Hajmga mos chegirma hisoblanadi. Namuna narxlarini tasdiqlash kerak.']],
[/attach|design|photo|image|print|logo|branding|дизайн|прикреп|загруз|фото|файл|логотип|печать|rasm|dizayn|fayl|chop/i,['Attach a logo','Прикрепить логотип','Logotip yuklash'],
['Select Attach images on a new order or during design review. Add up to six JPG, PNG or WebP files, 10 MB each. Approve the agreed design separately or choose plain packaging.','Нажмите Attach images при создании заказа или согласовании дизайна. До 6 файлов JPG, PNG или WebP по 10 МБ. Отдельно подтвердите дизайн или выберите упаковку без печати.','Yangi buyurtmada yoki dizaynni kelishishda Attach images tugmasini bosing. 6 tagacha JPG, PNG yoki WebP fayl, har biri 10 MB gacha. Dizaynni alohida tasdiqlang yoki bosmasiz qadoqni tanlang.']],
[/pay|deposit|prepa|аванс|оплат|платеж|платёж|to.lov|avans|to.la/i,['Payment terms','Условия оплаты','To‘lov shartlari'],
['A 50% advance is typical. Check the approved quote and contract for your deposit and balance due date. The demo does not take payments.','Обычно аванс составляет 50%. Точный аванс и срок доплаты указаны в предложении и договоре. Демо не принимает платежи.','Odatda avans 50%. Aniq avans va qolgan to‘lov muddatini taklif va shartnomada tekshiring. Demo to‘lov qabul qilmaydi.']],
[/stock|warehous|склад|остат|ombor|qoldiq/i,['Warehouse','Склад','Ombor'],
['Open My stock to see available and reserved quantities. Choose Deliver beside a variant to request a shipment.','В разделе My stock видны свободные и зарезервированные остатки. Нажмите Deliver рядом с нужным вариантом.','My stock bo‘limida mavjud va band qilingan miqdorlar ko‘rinadi. Yetkazish uchun variant yonidagi Deliver tugmasini bosing.']],
[/time|days|deliver|ship|long|production|достав|срок|дней|производ|изготов|yetkaz|muddat|kun|ishlab|qachon|сколько времени/i,['Delivery time','Сроки доставки','Yetkazish muddati'],
['Production usually takes 3–10 days. Transport from the China warehouse to Tashkent usually takes another 20–35 days. Volume, season and customs can affect timing. Check your contract for agreed dates.','Обычно производство занимает 3–10 дней, доставка со склада в Китае до Ташкента — ещё 20–35 дней. Срок зависит от объёма, сезона и таможни. Согласованные даты смотрите в договоре.','Ishlab chiqarish odatda 3–10 kun, Xitoy omboridan Toshkentgacha yetkazish yana 20–35 kun davom etadi. Hajm, mavsum va bojxona ta’sir qilishi mumkin. Kelishilgan muddat shartnomada ko‘rsatiladi.']],
[/gram|weight|thick|грам|вес|толщ|vazn|qalin|og.ir/i,['Cup weight','Вес стакана','Stakan vazni'],
['Unit weight means grams per empty cup without a lid. For 16 oz PET the demo shows 11 g, 13.5 g and 16 g.','Вес — это масса одного пустого стакана без крышки. Для ПЭТ 16 oz в демо есть 11, 13,5 и 16 г.','Vazn — qopqoqsiz bitta bo‘sh stakanning og‘irligi. Demoda 16 oz PET uchun 11, 13,5 va 16 g variantlari bor.']],
[/how.*order|place.*order|заказать|оформить|buyurtma/i,['How to order','Как заказать','Buyurtma berish'],
['Choose New order, select your variant and quantity, and add your preferences. Review the design and quote before the contract and advance payment.','Нажмите New order, выберите вариант и количество, добавьте пожелания. Согласуйте дизайн и цену до заключения договора и аванса.','New order tugmasini bosing, variant va miqdorni tanlang, istaklaringizni yozing. Shartnoma va avansdan avval dizayn va narxni tasdiqlang.']]
]
function answer(q,l){
 const ref=q.match(/\b(ORD|DEL)[ -]?(\d+)\b/i)
 if(ref){
 const a=get(+ref[2])
 if(!a||code(a)!==ref[1].toUpperCase()+'-'+ref[2])return [['No matching order in this demo.','Заказ в демо не найден.','Demoda buyurtma topilmadi.'][l]]
 return [code(a)+' · '+state(a)+' · '+num(a.q)+' '+['units','шт.','dona'][l],a.id]
 }
 if(/refund|complaint|reimburse|возврат|брак|компенсац|qaytar|shikoyat/i.test(q))return [['Contact your SKLV manager with your order number and photos so they can review the issue.','Свяжитесь с менеджером SKLV и укажите номер заказа. Приложите фотографии для проверки.','SKLV menejeriga buyurtma raqami va rasmlarni yuboring. Menejer muammoni tekshiradi.'][l]]
 const t=topics.find(t=>t[1].includes(q))||topics.find(([rx])=>rx.test(q))
 if(!t)return [['Please confirm this with your SKLV manager. I can help with orders, images, pricing, delivery and payments.','Уточните этот вопрос у менеджера SKLV. Я могу помочь с заказами, изображениями, ценами, доставкой и оплатой.','Bu savolni SKLV menejeri bilan aniqlashtiring. Buyurtmalar, rasmlar, narxlar, yetkazish va to‘lov bo‘yicha yordam bera olaman.'][l]]
 return [t[2][l],null,topics.indexOf(t)]
}
function startHelp(){
 document.body.insertAdjacentHTML('beforeend','<button id="helper" class="primary" aria-label="Open SKLV help">'+'<span aria-hidden=true>?</span>'+' SKLV Help</button><dialog id="helpBox" aria-label="SKLV Help"><div class="row"><h2>SKLV Help</h2><select aria-label="Language" id="language"><option>EN</option><option>RU</option><option>UZ</option></select><button type=button aria-label="Close help" id="endHelp">✕</button></div><div id="chat" role="log" aria-live="polite"></div><form id="ask"><input id="question" aria-label="Question" required maxlength=300 autocomplete=off><button>Send</button></form></dialog>')
 const dialog=$('helpBox'),chat=$('chat'),lang=$('language'),field=$('question')
 function say(s,me=false){
 const div=document.createElement('div');div.className=me?'bubble me':'bubble';div.textContent=s;chat.append(div)
 }
 function link(name,fn){const b=document.createElement('button');b.textContent=name;b.onclick=fn;chat.append(b)}
 function open(id){dialog.close();detail(id)}
 function ask(q){
 const l=lang.selectedIndex
 field.placeholder=['Ask about your order…','Ваш вопрос…','Savolingiz…'][l]
 $('ask').querySelector('button').textContent=['Send','Отправить','Yuborish'][l]
 say(q,true)
 const [message,id,index]=answer(q,l);say(message)
 if(id)link(['Open order','Открыть заказ','Buyurtmani ochish'][l],()=>open(id))
 if(index===1)for(const a of db.list.filter(active).slice(0,6))link(code(a)+' · '+state(a),()=>open(a.id))
 const to={2:4,3:owner()?6:5,4:1,5:4,6:3,8:owner()?6:5,9:1}[index]
 if(to!==undefined)link([['Orders','Заказы','Buyurtmalar'],[],['Stock','Склад','Ombor'],['Payments','Оплата','To‘lovlar'],['Catalogue','Каталог','Katalog']][Math.min(5,to)-1][l],()=>{dialog.close();go(to)})
 link(['More topics','Другие темы','Boshqa mavzular'][l],welcome)
 chat.scrollTop=chat.scrollHeight
 }
 function welcome(){
 const l=lang.selectedIndex;chat.replaceChildren()
 say(['What can I help with? Choose a topic or type a question.','Чем помочь? Выберите тему или задайте вопрос.','Qanday yordam beray? Mavzuni tanlang yoki savol yozing.'][l])
 for(const t of topics)link(t[1][l],()=>ask(t[1][l]))
 field.placeholder=['Ask about your order…','Ваш вопрос…','Savolingiz…'][l]
 $('ask').querySelector('button').textContent=['Send','Отправить','Yuborish'][l]
 }
 lang.selectedIndex=Math.max(0,['en','ru','uz'].indexOf(new URLSearchParams(location.search).get('lang')))
 lang.onchange=welcome
 $('helper').onclick=()=>{if(!chat.childElementCount)welcome();dialog.showModal()}
 $('endHelp').onclick=()=>dialog.close()
 $('ask').onsubmit=e=>{e.preventDefault();const q=field.value.trim();if(!q)return;field.value=''
 if(/[а-яё]/i.test(q))lang.selectedIndex=1
 else if(/buyurtma|salom|qancha|qayer|narx|yetkaz|rasm|to.lov|muddat|necha|qachon|vazn|stakan|ombor|qqs|dizayn/i.test(q))lang.selectedIndex=2
 ask(q)}
}
startHelp()
