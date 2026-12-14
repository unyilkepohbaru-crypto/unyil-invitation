const form=document.getElementById('maker'),statusBox=document.getElementById('status'),results=document.getElementById('results'),linksBox=document.getElementById('links');let allLinks=[];
const photoInput=document.getElementById('coverPhoto'),photoPreview=document.getElementById('coverPreview');
photoInput?.addEventListener('change',()=>{const file=photoInput.files?.[0];if(!file){photoPreview.hidden=true;return;}photoPreview.src=URL.createObjectURL(file);photoPreview.hidden=false;});
async function preparePhoto(file){if(!file)return '';if(!file.type.startsWith('image/'))throw new Error('File sampul harus berupa foto.');const bitmap=await createImageBitmap(file);const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',0.82);}
form.addEventListener('submit',async e=>{e.preventDefault();statusBox.textContent='Menyiapkan foto dan membuat tautan...';const data=Object.fromEntries(new FormData(form).entries());try{data.photo=await preparePhoto(photoInput?.files?.[0]);const r=await fetch('/api/invitations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const out=await r.json();if(!r.ok)throw new Error(out.error||'Gagal membuat undangan');allLinks=out.links;document.getElementById('count').textContent=out.count+' tautan undangan unik berhasil dibuat.';linksBox.innerHTML='';out.links.forEach(x=>{const p=document.createElement('p'),a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener';a.textContent=x.name+' — '+x.url;p.appendChild(a);linksBox.appendChild(p)});results.classList.remove('hidden');statusBox.textContent='Berhasil! Simpan atau salin tautan di bawah.';results.scrollIntoView({behavior:'smooth'});}catch(err){statusBox.textContent=err.message}});
document.getElementById('copyAll').addEventListener('click',async()=>{await navigator.clipboard.writeText(allLinks.map(x=>x.name+' : '+x.url).join('\n'));document.getElementById('copyAll').textContent='Tautan berhasil disalin';});
/* Klik kartu tema untuk membuka pratinjau overlay */
const themeOverlay=document.getElementById('themeOverlay');
const themeArt=document.getElementById('themePreviewArt');
const themeTitle=document.getElementById('themePreviewTitle');
const themeDescription=document.getElementById('themePreviewDescription');
const themeNames={'jawa-klasik':'Jawa Klasik','jawa-wayang':'Jawa Wayang','jawa-gebyok':'Jawa Gebyok','batik-parang':'Batik Parang','jawa-keraton':'Jawa Keraton','jawa-jogja':'Jawa Jogja','sunda':'Sunda','bali':'Bali','islami':'Islami','minimal':'Minimal Modern'};
let previewTheme='';
document.querySelectorAll('input[name="theme"]').forEach(input=>{
 input.addEventListener('change',()=>{
  previewTheme=input.value;
  themeArt.dataset.theme=input.value;
  themeTitle.textContent=themeNames[input.value]||input.value;
  themeDescription.textContent='Pratinjau desain '+(themeNames[input.value]||input.value)+'. Tekan PILIH TEMA INI untuk menggunakan desain ini.';
  themeOverlay.classList.remove('hidden');
 });
});
document.getElementById('closeThemePreview')?.addEventListener('click',()=>themeOverlay.classList.add('hidden'));
document.getElementById('chooseTheme')?.addEventListener('click',()=>themeOverlay.classList.add('hidden'));
themeOverlay?.addEventListener('click',e=>{if(e.target===themeOverlay)themeOverlay.classList.add('hidden')});
