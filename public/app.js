const form=document.getElementById('maker'),statusBox=document.getElementById('status'),results=document.getElementById('results'),linksBox=document.getElementById('links');let allLinks=[];
const photoInput=document.getElementById('coverPhoto'),photoPreview=document.getElementById('coverPreview');
photoInput?.addEventListener('change',()=>{const file=photoInput.files?.[0];if(!file){photoPreview.hidden=true;return;}photoPreview.src=URL.createObjectURL(file);photoPreview.hidden=false;});
async function preparePhoto(file){if(!file)return '';if(!file.type.startsWith('image/'))throw new Error('File sampul harus berupa foto.');const bitmap=await createImageBitmap(file);const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',0.82);}
form.addEventListener('submit',async e=>{e.preventDefault();statusBox.textContent='Menyiapkan foto dan membuat tautan...';const data=Object.fromEntries(new FormData(form).entries());try{data.photo=await preparePhoto(photoInput?.files?.[0]);const r=await fetch('/api/invitations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const out=await r.json();if(!r.ok)throw new Error(out.error||'Gagal membuat undangan');allLinks=out.links;document.getElementById('count').textContent=out.count+' tautan undangan unik berhasil dibuat.';linksBox.innerHTML='';out.links.forEach(x=>{const p=document.createElement('p'),a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener';a.textContent=x.name+' — '+x.url;p.appendChild(a);linksBox.appendChild(p)});results.classList.remove('hidden');statusBox.textContent='Berhasil! Simpan atau salin tautan di bawah.';results.scrollIntoView({behavior:'smooth'});}catch(err){statusBox.textContent=err.message}});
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
function openThemeGallery(theme){
 activeTheme=theme;selectedPreview.classList.add('hidden');designGrid.classList.remove('hidden');
 themeTitle.textContent='Desain '+(themeNames[theme]||theme);
 themeDescription.textContent='Pilih salah satu dari 4 desain '+(themeNames[theme]||theme)+'. Ketuk gambar untuk melihat pratinjau besar.';
 designGrid.innerHTML='';
 for(let n=1;n<=4;n++){
  const card=document.createElement('button');card.type='button';card.className='theme-design-card';
  const art=document.createElement('span');art.className='theme-design-art theme-art theme-art-'+n;art.dataset.theme=theme;art.dataset.design=String(n);
  const samples=document.createElement('span');samples.className='theme-samples';
  const cover=document.createElement('span');cover.className='sample-page sample-cover';
  const coverTop=document.createElement('i');coverTop.textContent='THE WEDDING OF';
  const coverNames=document.createElement('strong');coverNames.textContent='Ayu & Bima';
  const coverDate=document.createElement('small');coverDate.textContent='MINGGU, 20 JUNI 2027';
  cover.append(coverTop,coverNames,coverDate);
  const inside=document.createElement('span');inside.className='sample-page sample-inside';
  const insideTop=document.createElement('i');insideTop.textContent='بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم';
  const insideNames=document.createElement('strong');insideNames.textContent='Ayu & Bima';
  const insideText=document.createElement('small');insideText.textContent='Dengan memohon rahmat dan restu, kami mengundang Anda.';
  inside.append(insideTop,insideNames,insideText);
  samples.append(cover,inside);art.append(samples);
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
 themeArt.innerHTML='<div class="preview-spread"><div class="sample-page sample-cover"><i>THE WEDDING OF</i><strong>Ayu &amp; Bima</strong><small>MINGGU, 20 JUNI 2027</small><em>SAMPUL DEPAN</em></div><div class="sample-page sample-inside"><i>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</i><strong>Ayu &amp; Bima</strong><small>Dengan memohon rahmat dan restu, kami mengundang Anda.</small><em>ISI UNDANGAN</em></div></div>';
 themeTitle.textContent='Pratinjau desain';
 themeDescription.textContent='Pastikan desain ini sesuai sebelum digunakan.';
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
