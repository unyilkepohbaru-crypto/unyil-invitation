const express = require('express');
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');
const QRCode = require('qrcode');
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'invitations.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
app.use(express.json({ limit: '12mb' }));
app.use(express.static(path.join(__dirname, 'public')));
function readDB(){ try { return JSON.parse(fs.readFileSync(DB_FILE,'utf8')); } catch(e){ return {}; } }
function writeDB(db){ fs.writeFileSync(DB_FILE, JSON.stringify(db,null,2)); }
app.get('/health', (req,res)=>res.json({status:'ok',app:'UNYIL INVITATION'}));
app.post('/api/invitations', (req,res)=>{
  const b=req.body||{};
  const required=['couple','date','venue'];
  if(required.some(k=>!String(b[k]||'').trim())) return res.status(400).json({error:'Nama pasangan, tanggal, dan lokasi wajib diisi.'});
  const names=[...new Set(String(b.recipients||'').split(/\r?\n|,/).map(x=>x.trim()).filter(Boolean))];
  if(!names.length) return res.status(400).json({error:'Masukkan minimal satu nama tamu.'});
  if(names.length>1000) return res.status(400).json({error:'Maksimal 1000 nama tamu per undangan.'});
  const id=nanoid(10), db=readDB();
  const recipients=names.map(name=>({id:nanoid(9),name}));
  db[id]={id,createdAt:new Date().toISOString(),eventType:b.eventType||'wedding',theme:b.theme||'jawa-klasik',themeDesign:b.themeDesign||'1',couple:b.couple,date:b.date,time:b.time||'',venue:b.venue,address:b.address||'',maps:b.maps||'',story:b.story||'',message:b.message||'',photo:b.photo||'',qris:b.qris||'',bankName:b.bankName||'',accountName:b.accountName||'',accountNumber:b.accountNumber||'',walletOwner:b.walletOwner||'',walletDANA:b.walletDANA||'',walletOVO:b.walletOVO||'',walletShopeePay:b.walletShopeePay||'',recipients};
  writeDB(db);
  const base=req.protocol+'://'+req.get('host');
  res.json({ok:true,count:recipients.length,links:recipients.map(r=>({name:r.name,url:base+'/i/'+id+'/'+r.id}))});
});
app.get('/api/invitations/:id/:guest', async (req,res)=>{
  const db=readDB(), inv=db[req.params.id];
  if(!inv) return res.status(404).json({error:'Undangan tidak ditemukan.'});
  const guest=inv.recipients.find(x=>x.id===req.params.guest);
  if(!guest) return res.status(404).json({error:'Tamu tidak ditemukan.'});
  const url=req.protocol+'://'+req.get('host')+req.originalUrl;
  const qr=await QRCode.toDataURL(url,{width:320,margin:1});
  res.json({...inv,guest,qr});
});
app.get('/api/invitations/:id/:guest/rsvp',(req,res)=>{const db=readDB(),inv=db[req.params.id];if(!inv)return res.status(404).json({error:'Undangan tidak ditemukan.'});const guest=(inv.recipients||[]).find(x=>x.id===req.params.guest);if(!guest)return res.status(404).json({error:'Tamu tidak ditemukan.'});res.json({entries:inv.rsvps||[]});});
app.post('/api/invitations/:id/:guest/rsvp',(req,res)=>{const db=readDB(),inv=db[req.params.id];if(!inv)return res.status(404).json({error:'Undangan tidak ditemukan.'});const guest=(inv.recipients||[]).find(x=>x.id===req.params.guest);if(!guest)return res.status(404).json({error:'Tamu tidak ditemukan.'});const attendance=String(req.body?.attendance||'');if(!['Hadir','Tidak hadir'].includes(attendance))return res.status(400).json({error:'Pilih konfirmasi kehadiran.'});inv.rsvps=inv.rsvps||[];const entry={guestId:guest.id,name:guest.name,attendance,wish:String(req.body?.wish||'').slice(0,500),createdAt:new Date().toISOString()};const old=inv.rsvps.findIndex(x=>x.guestId===guest.id);if(old>=0)inv.rsvps[old]=entry;else inv.rsvps.push(entry);writeDB(db);res.json({ok:true});});
app.get('/i/:id/:guest',(req,res)=>res.sendFile(path.join(__dirname,'public','invitation.html')));
app.listen(PORT,()=>console.log('UNYIL INVITATION berjalan di port '+PORT));