(() => {
const root=document.querySelector('main'), panels=[...root.querySelectorAll('.result')];
const keyControls=[...root.querySelectorAll('button[data-show],form')].filter(e=>!e.closest('.result')&&!e.closest('form button'));
const initial=keyControls[0]; const find=id=>document.getElementById(id);
function display(id){const panel=id&&find(id);panels.forEach(p=>p.hidden=p!==panel);keyControls.forEach(e=>e.hidden=!!panel);if(!panel)return;
root.querySelectorAll('[data-value]').forEach(e=>{e.textContent=find(e.dataset.value).value});
if(id==='opcion')root.querySelector('[data-option]').textContent=({'Mandarinas':'Mandarinas Oronules en palé','Naranjas':'Naranjas Navel en cajas','Limones':'Limones Fino en palé'})[find('fruta').value];
if(id==='respuesta')root.querySelector('[data-reply]').textContent=find('duda').selectedIndex===0?'Está en cajas sobre palé.':'Sí, se podría recoger también por la tarde.';panel.focus();}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.show)display(b.dataset.show);if(b.hasAttribute('data-reset')){display(null);(initial?.matches('form')?initial.querySelector('select'):initial)?.focus();}});
find('buscar')?.addEventListener('submit',e=>{e.preventDefault();display('opcion')});display(null);
})();