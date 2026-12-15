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
 const palettes={
 'jawa-klasik':['#174536','#d8b76c','#f8f0dc','#e9d8ad'],
 'jawa-wayang':['#35251d','#d5a34e','#f5e4bd','#9b4b31'],
 'jawa-gebyok':['#68412d','#d6b477','#f8ecd2','#b36b3d'],
 'batik-parang':['#632b36','#d7ad65','#f8e8d4','#a94f55'],
 'jawa-keraton':['#203b32','#c6a15b','#f8efd9','#a47b42'],
 'jawa-jogja':['#1c5548','#d8bd7c','#f7edda','#b56f45'],
 'sunda':['#80523e','#e6c99b','#f8f0df','#78916b'],
 'bali':['#8c342d','#e4b65f','#f8ead2','#d16a3c'],
 'islami':['#17483d','#d6bd77','#fff8e8','#70a28a'],
 'minimal':['#65796b','#d8cbb4','#fffaf1','#b9a48d']
 };
 const p=palettes[theme]||palettes.minimal,bg=inside?p[2]:p[0],fg=inside?p[0]:p[2],gold=p[1],accent=p[3];
 const title=eventTitle().replace(/&/g,'&amp;');
 const name=eventTypeNow()==='wedding'?'Ayu &amp; Bima':eventTypeNow()==='khitan'?'Muhammad Rizky':eventTypeNow()==='birthday'?'Aisyah':eventTypeNow()==='aqiqah'?'Ahmad Fathan':'Nama Acara';
 const pattern=theme==='batik-parang'
  ?'<pattern id="pat" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M0 17 L17 0 L34 17 L17 34Z" fill="none" stroke="'+gold+'" stroke-width="2" opacity=".6"/></pattern>'
  :'<pattern id="pat" width="42" height="42" patternUnits="userSpaceOnUse"><circle cx="21" cy="21" r="12" fill="none" stroke="'+gold+'" stroke-width="1.5" opacity=".38"/><path d="M21 0V42M0 21H42" stroke="'+gold+'" opacity=".22"/></pattern>';
 const floral='<g fill="none" stroke="'+gold+'" stroke-width="2" opacity=".9"><path d="M18 120 Q65 85 92 125 Q62 160 18 120M282 120 Q235 85 208 125 Q238 160 282 120M18 380 Q65 340 92 380 Q62 420 18 380M282 380 Q235 340 208 380 Q238 420 282 380"/><circle cx="55" cy="120" r="7" fill="'+gold+'"/><circle cx="245" cy="120" r="7" fill="'+gold+'"/></g>';
 const arch='<path d="M28 470V160 Q28 28 150 28 Q272 28 272 160V470" fill="none" stroke="'+gold+'" stroke-width="'+(design==='2'?9:4)+'"/><path d="M42 470V162 Q42 45 150 45 Q258 45 258 162V470" fill="none" stroke="'+gold+'" stroke-width="1.5" opacity=".7"/>';
 const coverPhoto='<rect x="73" y="105" width="154" height="170" rx="'+(design==='4'?76:8)+'" fill="'+accent+'" stroke="'+gold+'" stroke-width="5"/><circle cx="150" cy="158" r="35" fill="'+p[2]+'" opacity=".75"/><path d="M91 258 Q102 205 150 205 Q198 205 209 258Z" fill="'+p[2]+'" opacity=".75"/><path d="M85 119 Q150 82 215 119" fill="none" stroke="#fff" stroke-width="2" opacity=".4"/>';
 const insidePhoto='<rect x="48" y="75" width="204" height="112" rx="7" fill="'+accent+'" stroke="'+gold+'" stroke-width="4"/><path d="M48 166 L105 118 L142 150 L176 111 L252 170" fill="none" stroke="'+p[2]+'" stroke-width="5" opacity=".75"/>';
 const coverContent='<text x="150" y="92" font-size="12" letter-spacing="3">'+title+'</text>'+coverPhoto+'<text x="150" y="320" font-size="26" font-weight="bold">'+name+'</text><path d="M82 340H218" stroke="'+gold+'" stroke-width="2"/><text x="150" y="367" font-size="12">MINGGU, 20 JUNI 2027</text><text x="150" y="405" font-size="11">Kepada Yth. Bapak / Ibu</text><text x="150" y="425" font-size="12">Nama Tamu</text>';
 const insideContent=insidePhoto+'<text x="150" y="225" font-size="12" letter-spacing="2">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</text><text x="150" y="260" font-size="13">Dengan hormat kami mengundang</text><text x="150" y="295" font-size="23" font-weight="bold">'+name+'</text><path d="M65 315H235" stroke="'+gold+'" stroke-width="2"/><text x="150" y="345" font-size="13">Hari / Tanggal</text><text x="150" y="368" font-size="12">Waktu dan tempat acara</text><rect x="65" y="390" width="170" height="34" rx="17" fill="'+gold+'" opacity=".85"/><text x="150" y="412" font-size="10" fill="'+p[0]+'">LIHAT DETAIL ACARA</text>';
 const frame=design==='3'?'<rect x="17" y="17" width="266" height="466" rx="4" fill="none" stroke="'+gold+'" stroke-width="6"/><path d="M17 70L70 17M230 17L283 70M17 430L70 483M230 483L283 430" stroke="'+accent+'" stroke-width="8"/>':design==='4'?'<rect x="12" y="12" width="276" height="476" rx="135" fill="none" stroke="'+gold+'" stroke-width="4"/>':arch;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500"><defs>'+pattern+'<linearGradient id="shade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+bg+'"/><stop offset="1" stop-color="'+(inside?p[3]:p[0])+'"/></linearGradient></defs><rect width="300" height="500" rx="14" fill="url(#shade)"/><rect x="8" y="8" width="284" height="484" rx="12" fill="url(#pat)" opacity=".55"/>'+frame+floral+'<g fill="'+fg+'" text-anchor="middle" font-family="Georgia,serif">'+(inside?insideContent:coverContent)+'</g><text x="150" y="470" fill="'+gold+'" text-anchor="middle" font-size="10" letter-spacing="2">✦ UNYIL INVITATION ✦</text></svg>';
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
