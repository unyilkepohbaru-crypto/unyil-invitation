const form=document.getElementById('maker'),statusBox=document.getElementById('status'),results=document.getElementById('results'),linksBox=document.getElementById('links');let allLinks=[];
const photoInput=document.getElementById('coverPhoto'),photoPreview=document.getElementById('coverPreview');
const qrisInput=document.getElementById('qrisPhoto'),qrisPreview=document.getElementById('qrisPreview');
photoInput?.addEventListener('change',()=>{const file=photoInput.files?.[0];if(!file){photoPreview.hidden=true;return;}photoPreview.src=URL.createObjectURL(file);photoPreview.hidden=false;});
qrisInput?.addEventListener('change',()=>{const file=qrisInput.files?.[0];if(!file){qrisPreview.hidden=true;return;}if(!file.type.startsWith('image/')){statusBox.textContent='Pilih gambar QRIS dari galeri.';qrisInput.value='';return;}qrisPreview.src=URL.createObjectURL(file);qrisPreview.hidden=false;});
async function preparePhoto(file){if(!file)return '';if(!file.type.startsWith('image/'))throw new Error('File sampul harus berupa foto.');const bitmap=await createImageBitmap(file);const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',0.82);}
async function prepareQris(file){if(!file)return '';if(!file.type.startsWith('image/'))throw new Error('File QRIS harus berupa gambar.');const bitmap=await createImageBitmap(file);const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/png');}
form.addEventListener('submit',async e=>{e.preventDefault();statusBox.textContent='Menyiapkan foto dan membuat tautan...';const data=Object.fromEntries(new FormData(form).entries());try{data.photo=await preparePhoto(photoInput?.files?.[0]);data.qris=await prepareQris(qrisInput?.files?.[0]);const r=await fetch('/api/invitations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const out=await r.json();if(!r.ok)throw new Error(out.error||'Gagal membuat undangan');allLinks=out.links;document.getElementById('count').textContent=out.count+' tautan undangan unik berhasil dibuat.';linksBox.innerHTML='';out.links.forEach(x=>{const p=document.createElement('p'),a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener';a.textContent=x.name+' — '+x.url;p.appendChild(a);linksBox.appendChild(p)});results.classList.remove('hidden');statusBox.textContent='Berhasil! Simpan atau salin tautan di bawah.';results.scrollIntoView({behavior:'smooth'});}catch(err){statusBox.textContent=err.message}});
document.getElementById('copyAll').addEventListener('click',async()=>{await navigator.clipboard.writeText(allLinks.map(x=>x.name+' : '+x.url).join('\n'));document.getElementById('copyAll').textContent='Tautan berhasil disalin';});

/* Setiap kategori memiliki beberapa desain yang dapat dipilih dan dipratinjau. */
const themeOverlay=document.getElementById('themeOverlay');
const themeArt=document.getElementById('themePreviewArt');
const themeTitle=document.getElementById('themePreviewTitle');
const themeDescription=document.getElementById('themePreviewDescription');
const designGrid=document.getElementById('themeDesignGrid');
const selectedPreview=document.getElementById('themeSelectedPreview');
const selectedDesignName=document.getElementById('selectedDesignName');
const designInput=document.getElementById('themeDesign');
const themeNames={'jawa-klasik':'Jawa Klasik','jawa-wayang':'Jawa Wayang','jawa-gebyok':'Jawa Gebyok','batik-parang':'Batik Parang','jawa-keraton':'Jawa Keraton','jawa-jogja':'Jawa Jogja','sunda':'Sunda','bali':'Bali','islami':'Islami','minimal':'Minimal Modern'};
const designNames=['Elegan','Mewah','Tradisional','Romantis'];
let activeTheme='jawa-klasik',activeDesign='1';
const eventTitles={wedding:'THE WEDDING OF',khitan:'WALIMATUL KHITAN',birthday:'HAPPY BIRTHDAY',aqiqah:'TASYAKURAN AQIQAH',graduation:'SELAMAT WISUDA',thanksgiving:'UNDANGAN TASYAKURAN',reunion:'TEMU KANGEN / REUNI',pengajian:'UNDANGAN PENGAJIAN',housewarming:'SYUKURAN RUMAH',other:'UNDANGAN ACARA'};
const eventTypeNow=()=>document.getElementById('eventType')?.value||'wedding';
const eventTitle=()=>eventTitles[eventTypeNow()]||'UNDANGAN ACARA';
function pageArtwork(theme,design,inside){
 const palettes={'jawa-klasik':['#174536','#d8b76c','#f8f0dc'],'jawa-wayang':['#35251d','#d5a34e','#f5e4bd'],'jawa-gebyok':['#68412d','#d6b477','#f8ecd2'],'batik-parang':['#632b36','#d7ad65','#f8e8d4'],'jawa-keraton':['#203b32','#c6a15b','#f8efd9'],'jawa-jogja':['#1c5548','#d8bd7c','#f7edda'],'sunda':['#80523e','#e6c99b','#f8f0df'],'bali':['#8c342d','#e4b65f','#f8ead2'],'islami':['#17483d','#d6bd77','#fff8e8'],'minimal':['#65796b','#d8cbb4','#fffaf1']};
 const p=palettes[theme]||palettes.minimal, bg=inside?p[2]:p[0], fg=inside?p[0]:p[2], accent=p[1];
 const title=eventTitle().replace(/&/g,'&amp;');
 const name=eventTypeNow()==='wedding'?'Ayu &amp; Bima':eventTypeNow()==='khitan'?'Muhammad Rizky':eventTypeNow()==='birthday'?'Aisyah':eventTypeNow()==='aqiqah'?'Ahmad Fathan':'Nama Acara';
 const decoration=design==='3'?'<path d="M12 80 L150 20 L288 80 M12 420 L150 480 L288 420" stroke="'+accent+'" stroke-width="5" fill="none"/>':design==='4'?'<g fill="none" stroke="'+accent+'" stroke-width="3"><circle cx="150" cy="78" r="42"/><circle cx="150" cy="78" r="32"/><path d="M150 18 Q210 78 150 138 Q90 78 150 18"/></g>':'<path d="M35 105 Q35 25 150 25 Q265 25 265 105 L265 390 Q265 455 150 455 Q35 455 35 390 Z" fill="none" stroke="'+accent+'" stroke-width="'+(design==='2'?10:4)+'"/>';
 const content=inside?'<text x="150" y="145" font-size="12" letter-spacing="2">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</text><text x="150" y="205" font-size="14">Dengan hormat kami mengundang</text><text x="150" y="245" font-size="24" font-weight="bold">'+name+'</text><path d="M65 275 H235" stroke="'+accent+'" stroke-width="2"/><text x="150" y="315" font-size="13">Hari / Tanggal</text><text x="150" y="342" font-size="13">Waktu dan tempat acara</text><text x="150" y="390" font-size="11">Merupakan kebahagiaan bagi kami</text>':'<text x="150" y="170" font-size="13" letter-spacing="2">'+title+'</text><text x="150" y="245" font-size="29" font-family="Georgia" font-weight="bold">'+name+'</text><path d="M85 280 H215" stroke="'+accent+'" stroke-width="2"/><text x="150" y="320" font-size="13">MINGGU, 20 JUNI 2027</text><text x="150" y="365" font-size="11">Kepada Yth. Bapak / Ibu</text><text x="150" y="390" font-size="11">Nama Tamu</text>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500"><rect width="300" height="500" rx="12" fill="'+bg+'"/><rect x="8" y="8" width="284" height="484" rx="9" fill="none" stroke="'+accent+'" stroke-width="2"/>'+decoration+'<g fill="'+fg+'" text-anchor="middle" font-family="Georgia,serif">'+content+'</g><text x="150" y="465" fill="'+accent+'" text-anchor="middle" font-size="10" letter-spacing="2">✦ UNYIL INVITATION ✦</text></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function openThemeGallery(theme){
 activeTheme=theme;selectedPreview.classList.add('hidden');designGrid.classList.remove('hidden');
 themeTitle.textContent='Desain '+(themeNames[theme]||theme);
 themeDescription.textContent='Lihat gambar sampul depan dan isi undangan untuk setiap desain.';
 designGrid.innerHTML='';
 for(let n=1;n<=4;n++){
  const card=document.createElement('button');card.type='button';card.className='theme-design-card';
  const art=document.createElement('span');art.className='theme-design-art';
  const cover=document.createElement('img');cover.className='design-image';cover.alt='Contoh sampul depan';cover.src=pageArtwork(theme,String(n),false);
  const inside=document.createElement('img');inside.className='design-image';inside.alt='Contoh isi undangan';inside.src=pageArtwork(theme,String(n),true);
  art.append(cover,inside);
  const labels=document.createElement('span');labels.className='sample-labels';
  const l1=document.createElement('small');l1.textContent='SAMPUL DEPAN';
  const l2=document.createElement('small');l2.textContent='ISI UNDANGAN';
  labels.append(l1,l2);
  const label=document.createElement('b');label.textContent=(themeNames[theme]||theme)+' '+designNames[n-1];
  card.append(art,labels,label);card.addEventListener('click',()=>previewDesign(n));designGrid.append(card);
 }
 themeOverlay.classList.remove('hidden');
}
function previewDesign(n){
 activeDesign=String(n);designGrid.classList.add('hidden');selectedPreview.classList.remove('hidden');
 themeArt.dataset.theme=activeTheme;themeArt.dataset.design=activeDesign;
 themeArt.innerHTML='<div class="preview-spread"><div class="sample-page"><img class="design-image-large" alt="Sampul depan" src="'+pageArtwork(activeTheme,activeDesign,false)+'"><em>SAMPUL DEPAN</em></div><div class="sample-page"><img class="design-image-large" alt="Isi undangan" src="'+pageArtwork(activeTheme,activeDesign,true)+'"><em>ISI UNDANGAN</em></div></div>';
 themeTitle.textContent='Pratinjau desain';
 themeDescription.textContent='Ini contoh tampilan sampul dan bagian dalam undangan.';
 selectedDesignName.textContent=(themeNames[activeTheme]||activeTheme)+' — '+designNames[n-1];
}
document.querySelectorAll('input[name="theme"]').forEach(input=>input.addEventListener('change',()=>openThemeGallery(input.value)));
document.getElementById('closeThemePreview')?.addEventListener('click',()=>themeOverlay.classList.add('hidden'));
document.getElementById('chooseTheme')?.addEventListener('click',()=>{
 const radio=document.querySelector('input[name="theme"][value="'+activeTheme+'"]');
 if(radio)radio.checked=true;designInput.value=activeDesign;themeOverlay.classList.add('hidden');
});
themeOverlay?.addEventListener('click',e=>{if(e.target===themeOverlay)themeOverlay.classList.add('hidden')});


// Buka galeri saat kartu tema disentuh, termasuk tema pertama yang sudah terpilih.
document.querySelectorAll('.theme').forEach(card=>{
 card.addEventListener('click',()=>{
  const radio=card.querySelector('input[name="theme"]');
  if(!radio)return;
  radio.checked=true;
  openThemeGallery(radio.value);
 });
});

const eventTypeSelect=document.getElementById('eventType');
const eventConfig={
wedding:{themes:['jawa-klasik','jawa-wayang','jawa-gebyok','batik-parang','jawa-keraton','jawa-jogja','sunda','bali','islami','minimal'],person:'Nama pasangan',placeholder:'Contoh: Andi & Sinta',photo:'Foto sampul pengantin',story:'Cerita pasangan'},
khitan:{themes:['islami','jawa-klasik','jawa-keraton','minimal','jawa-jogja'],person:'Nama anak yang dikhitan',placeholder:'Contoh: Muhammad Rizky',photo:'Foto anak',story:'Pesan keluarga'},
birthday:{themes:['minimal','bali','sunda','jawa-klasik'],person:'Nama yang berulang tahun',placeholder:'Contoh: Aisyah',photo:'Foto yang berulang tahun',story:'Cerita singkat'},
aqiqah:{themes:['islami','jawa-klasik','minimal','jawa-gebyok'],person:'Nama bayi',placeholder:'Contoh: Ahmad Fathan',photo:'Foto bayi',story:'Pesan keluarga'},
graduation:{themes:['minimal','jawa-keraton','jawa-klasik','batik-parang'],person:'Nama wisudawan',placeholder:'Contoh: Putri Amelia',photo:'Foto wisudawan',story:'Cerita perjalanan'},
thanksgiving:{themes:['islami','jawa-klasik','jawa-gebyok','batik-parang','minimal'],person:'Nama keluarga / tuan rumah',placeholder:'Contoh: Keluarga Bapak Ahmad',photo:'Foto acara (opsional)',story:'Pesan keluarga'},
reunion:{themes:['minimal','batik-parang','jawa-klasik','sunda'],person:'Nama angkatan / komunitas',placeholder:'Contoh: Alumni SMP 1 Angkatan 2005',photo:'Foto angkatan (opsional)',story:'Cerita kebersamaan'},
pengajian:{themes:['islami','jawa-klasik','minimal','jawa-gebyok'],person:'Nama acara pengajian',placeholder:'Contoh: Pengajian Akbar Desa',photo:'Foto acara (opsional)',story:'Keterangan acara'},
housewarming:{themes:['jawa-klasik','jawa-gebyok','islami','minimal'],person:'Nama keluarga / pemilik rumah',placeholder:'Contoh: Keluarga Bapak Budi',photo:'Foto rumah (opsional)',story:'Pesan keluarga'},
other:{themes:['minimal','islami','jawa-klasik','batik-parang','sunda','bali'],person:'Nama acara',placeholder:'Contoh: Perayaan Keluarga',photo:'Foto acara (opsional)',story:'Keterangan acara'}
};
function applyEventType(){const c=eventConfig[eventTypeSelect.value]||eventConfig.wedding;const label=document.getElementById('eventNameLabel');label.childNodes[0].textContent=c.person;form.elements.couple.placeholder=c.placeholder;document.getElementById('coverPhotoLabel').childNodes[0].textContent=c.photo;document.getElementById('storyLabel').childNodes[0].textContent=c.story;document.querySelectorAll('.theme').forEach(card=>{card.hidden=!c.themes.includes(card.querySelector('input[name="theme"]').value)});const current=document.querySelector('input[name="theme"]:checked');if(!current||!c.themes.includes(current.value)){const first=document.querySelector('.theme:not([hidden]) input[name="theme"]');if(first){first.checked=true;designInput.value='1';}}}
eventTypeSelect.addEventListener('change',applyEventType);applyEventType();
