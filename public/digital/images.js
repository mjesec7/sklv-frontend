const maxImages=6
function imageStore(mode,work){
 return new Promise((resolve,reject)=>{
 const request=indexedDB.open('sklv-demo-designs',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('files')
 request.onerror=()=>reject(request.error)
 request.onsuccess=()=>{
 const conn=request.result
 try{
 const tx=conn.transaction('files',mode),store=tx.objectStore('files')
 tx.onabort=()=>{conn.close();reject(tx.error)}
 const result=work(store)
 tx.oncomplete=()=>{conn.close();resolve(result?.result)}
 }catch(e){conn.close();reject(e)}
 }
 })
}
function imageControls(a){
 if(a?.d)return ''
 const editAllowed=!a||(!a.s&&!a.cancel)
 if(!editAllowed&&!a.images?.length)return ''
 return '<section class="imageArea" id="'+(a?'savedGallery':'draftGallery')+'"><div class=row><b>Design images</b>'+(editAllowed?'<button type=button class=choose>＋ Attach images</button><input hidden multiple type=file accept="image/jpeg,image/png,image/webp" aria-label="Design images">':'')+'</div><div class=thumbs></div>'+(editAllowed?'<p>JPG, PNG or WebP · Up to 6 files, 10 MB each. Saved in this browser.</p>':'')+'<p class=uploadError role=alert></p></section>'
}
function viewImage(url,name){
 const dialog=document.createElement('dialog')
 dialog.className='photoView'
 dialog.innerHTML='<div class=row><b>'+esc(name)+'</b><button type=button>Close</button></div><img alt="Design preview"><a>Download original</a>'
 dialog.querySelector('img').src=url
 const link=dialog.querySelector('a');link.href=url;link.download=name
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 document.body.append(dialog);dialog.showModal()
}
async function validateImages(files,count){
 if(count+files.length>maxImages)throw Error('Each order can have up to six images.')
 for(const file of files){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>10485760)throw Error('Choose a JPG, PNG or WebP file up to 10 MB.')
 try{let bitmap=await createImageBitmap(file);bitmap.close()}catch{throw Error('This image could not be opened. Try another file.')}
 }
}
function bindImages(a){
 const root=$(a?'savedGallery':'draftGallery')
 if(!root)return
 const dialog=root.closest('dialog'),choose=root.querySelector('.choose'),input=root.querySelector('input'),err=root.querySelector('.uploadError'),grid=root.querySelector('.thumbs')
 const entries=a?(a.images||[]).map(m=>({...m})):[]
 let urls=[],seq=0
 function clear(){seq++;urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 const observer=new MutationObserver(()=>{if(!root.isConnected)dispose()})
 function dispose(){clear();observer.disconnect();dialog.removeEventListener('close',dispose)}
 observer.observe(dialog,{childList:true,subtree:true});dialog.addEventListener('close',dispose)
 async function render(){
 clear();const token=seq;grid.replaceChildren()
 for(const entry of entries){
 const figure=document.createElement('div')
 figure.innerHTML='<button type=button class=preview>Loading…</button><small>'+esc(entry.name)+'</small>'
 const preview=figure.querySelector('button')
 if(choose&&(!a||entry.by===(owner()?'Owner':'Client'))){
 const remove=document.createElement('button');remove.type='button';remove.textContent='Remove'
 remove.onclick=async()=>{
 if(a&&!confirm('Remove this image from the order?'))return
 if(a){
 if(lastSaved!==localStorage.getItem('sklv-digital-demo-v1')){err.textContent='Refresh to see the latest order.';return}
 a.images=a.images.filter(m=>m.id!==entry.id);log(a,'Image removed · '+entry.name);save()
 imageStore('readwrite',s=>s.delete(entry.id)).catch(()=>{})
 }
 entries.splice(entries.indexOf(entry),1);render()
 };figure.append(remove)
 }
 grid.append(figure)
 try{
 const blob=entry.file||await imageStore('readonly',s=>s.get(entry.id))
 if(token!==seq)return
 if(!blob)throw Error()
 const url=URL.createObjectURL(blob);urls.push(url)
 preview.innerHTML='<img alt="Open design image">'
 preview.firstChild.src=url;preview.onclick=()=>viewImage(url,entry.name)
 }catch{preview.textContent='Image unavailable'}
 }
 }
 render()
 if(!choose)return
 root.commit=async()=>{
 if(!entries.length)return []
 await imageStore('readwrite',store=>{for(const m of entries)store.put(m.file,m.id)})
 return entries.map(({file,...meta})=>meta)
 }
 choose.onclick=()=>input.click()
 input.onchange=async()=>{
 const files=Array.from(input.files);input.value='';if(!files.length)return
 err.textContent='';choose.disabled=true;root.busy=true
 const controls=[...dialog.querySelectorAll('button')].filter(b=>!b.disabled)
 controls.forEach(b=>b.disabled=true)
 try{
 await validateImages(files,entries.length)
 const added=files.map(file=>({id:crypto.randomUUID(),name:file.name,file,by:owner()?'Owner':'Client'}))
 if(!dialog.open||!root.isConnected)return
 if(a){
 await imageStore('readwrite',s=>{for(const m of added)s.put(m.file,m.id)})
 if(lastSaved!==localStorage.getItem('sklv-digital-demo-v1'))throw Error('Refresh the order before adding images.')
 a.images=[...(a.images||[]),...added.map(({file,...meta})=>meta)]
 log(a,'Images attached · '+added.map(m=>m.name).join(', '));save()
 }
 entries.push(...added);render()
 }catch(e){err.textContent=e.name==='Error'?e.message:'Cannot save images. Check browser storage.'}
 finally{choose.disabled=false;root.busy=false;controls.forEach(b=>b.disabled=false)}
 }
}
async function draftImages(){
 const root=$('draftGallery')
 if(!root)return []
 if(root.busy||root.saving)return null
 root.saving=true;submitBtn.disabled=true
 try{return await root.commit()}catch{root.querySelector('.uploadError').textContent='Storage unavailable. Remove images or free up space and try again.';return null}
 finally{submitBtn.disabled=false;root.saving=false}
}
