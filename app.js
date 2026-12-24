// Verger Órdenes: elaborar órdenes y enviarlas como archivo .vto.
const $=id=>document.getElementById(id);
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
let appLanguage='es';try{appLanguage=localStorage.getItem('vergerOrdersLanguage')||'es'}catch(e){}
function allReports(){return []}
function saveReport(){}
const KEY='vergerCreated';
const VARS=['PAU','JERSEY','LOBO','MC','SP','CORT','EMP','SUN','GALA','ALL'];
const FIELDS=[['orchard','Huerta','Orchard'],['date','Fecha de aplicación','Application date','date'],['operator','Trabajador asignado','Assigned worker'],['author','Elaboró la orden','Order prepared by'],['block','Bloque a tratar','Block to treat'],['tractor','Tractor','Tractor'],['sprinkler','Modelo de aspersor','Sprayer model'],['calibration','Calibración y chorros','Calibration and nozzles','area'],['water','Fuente de agua','Water source'],['notes','Instrucciones','Instructions','area']];
const t=(es,en)=>appLanguage==='es'?es:en;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}};
const store=l=>{try{localStorage.setItem(KEY,JSON.stringify(l));return true}catch(e){alert(t('No se pudo guardar.','Could not save.'));return false}};
function button(label,fn,secondary){const b=document.createElement('button');b.type='button';b.textContent=label;if(secondary)b.className='secondary';b.onclick=fn;return b}
function bar(...buttons){const d=document.createElement('div');d.className='actions';d.append(...buttons);panel.appendChild(d)}
const back=()=>button(t('Volver a órdenes','Back to orders'),()=>show({name:'list'}),true);
const lines=o=>{const out=[];FIELDS.forEach(([k,es,en])=>{if(o[k])out.push([t(es,en),o[k]])});if(o.variety.length)out.push([t('Variedades','Varieties'),o.variety.join(', ')]);o.products.forEach((p,i)=>{if(p.name||p.mix||p.qty)out.push([t('Producto ','Product ')+(i+1),[p.name,p.mix&&t('mezcla en tanque: ','tank mix: ')+p.mix,p.qty&&t('por hectárea: ','per hectare: ')+p.qty].filter(Boolean).join(' · ')])});return out};
const detail=o=>'<h2>'+t('Orden de fumigación','Spray order')+'</h2>'+lines(o).map(([a,b])=>'<p style="margin:0 0 10px;white-space:pre-wrap"><b>'+esc(a)+':</b> '+esc(b)+'</p>').join('');
function listOrders(){const list=load();if(!list.length)panel.insertAdjacentHTML('beforeend','<p class="muted">'+t('Todavía no hay órdenes.','There are no orders yet.')+'</p>');
 list.forEach(o=>{const d=document.createElement('div');d.className='report';d.innerHTML='<div><strong>'+esc(o.orchard)+'</strong><small>'+esc(o.date)+(o.operator?' · '+esc(o.operator):'')+'</small></div>';const a=document.createElement('div');a.className='report-actions';a.appendChild(button(t('Abrir','Open'),()=>show({name:'detail',order:o})));d.appendChild(a);panel.appendChild(d)})}
const panel=$('ordersPanel');let view={name:'list'};
function show(v){view=v;render();window.scrollTo(0,0)}
async function send(o){
 const f=new File([JSON.stringify({app:'Verger Thompson',type:'order',version:1,order:{...o,issuedAt:Date.now()}})],'Orden-'+(o.date||today())+'-'+o.orchard.replace(/[^a-z0-9_-]/gi,'_').slice(0,30)+'.vto',{type:'application/octet-stream'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
 const url=URL.createObjectURL(f),a=document.createElement('a');a.href=url;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 alert(t('Se descargó ','Downloaded ')+f.name+'.');
}
function render(){
 document.documentElement.lang=appLanguage;$('langToggle').textContent=t('EN English','ES Español');$('status').textContent=t('Órdenes de fumigación','Spray orders');
 if(view.name==='edit'){
  const o=view.order;
  panel.innerHTML='<h2>'+t('Elaborar orden','Create order')+'</h2><div class="grid">'+FIELDS.map(([k,es,en,type])=>'<label class="field'+(type==='area'?' full':'')+'">'+t(es,en)+(type==='area'?'<textarea id="or-'+k+'">'+esc(o[k])+'</textarea>':'<input id="or-'+k+'" type="'+(type||'text')+'" value="'+esc(o[k])+'">')+'</label>').join('')+'</div><div class="field" style="margin-top:12px">'+t('Variedades','Varieties')+'<div class="checks">'+VARS.map(v=>'<label><input type="checkbox" name="or-variety" value="'+v+'"'+((o.variety||[]).includes(v)?' checked':'')+'> '+v+'</label>').join('')+'</div></div>'+[0,1,2,3,4].map(i=>{const p=(o.products||[])[i]||{};return '<h2 style="margin:16px 0 8px">'+t('Producto ','Product ')+(i+1)+'</h2><div class="grid">'+[['name','Nombre','Name'],['mix','Mezcla en tanque','Tank mix'],['qty','Cantidad por hectárea','Quantity per hectare']].map(([k,es,en])=>'<label class="field">'+t(es,en)+'<input id="or-'+k+i+'" value="'+esc(p[k])+'"></label>').join('')+'</div>'}).join('');
  bar(button(t('Guardar orden','Save order'),()=>{const n={id:o.id};FIELDS.forEach(([k])=>n[k]=$('or-'+k).value.trim());if(!n.orchard){alert(t('Escribe el nombre de la huerta.','Enter the orchard name.'));$('or-orchard').focus();return}n.variety=[...document.querySelectorAll('input[name="or-variety"]:checked')].map(x=>x.value);n.products=[0,1,2,3,4].map(i=>({name:$('or-name'+i).value.trim(),mix:$('or-mix'+i).value.trim(),qty:$('or-qty'+i).value.trim()}));window.rememberValues?.(n);if(store([n,...load().filter(x=>x.id!==n.id)]))show({name:'detail',order:n})}),back());
 }else if(view.name==='detail'){const o=view.order;panel.innerHTML=detail(o);
  bar(button(t('Enviar orden','Send order'),()=>send(o)));
  bar(button(t('Editar','Edit'),()=>show({name:'edit',order:o}),true),button(t('Duplicar','Duplicate'),()=>show({name:'edit',order:{...o,id:'o'+Date.now(),date:today()}}),true),button(t('Borrar','Delete'),()=>{if(confirm(t('¿Borrar esta orden?','Delete this order?'))){store(load().filter(x=>x.id!==o.id));show({name:'list'})}},true),back());
 }else{panel.innerHTML='<h2>'+t('Órdenes de fumigación','Spray orders')+'</h2>';bar(button(t('＋ Elaborar orden','＋ Create order'),()=>show({name:'edit',order:{id:'o'+Date.now(),date:today(),variety:[],products:[]}})));listOrders()}
}
$('langToggle').onclick=()=>{if(view.name==='edit'&&!confirm(t('Se perderán los cambios sin guardar. ¿Cambiar idioma?','Unsaved changes will be lost. Change language?')))return;appLanguage=appLanguage==='es'?'en':'es';try{localStorage.setItem('vergerOrdersLanguage',appLanguage)}catch(e){}render()};
render();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
