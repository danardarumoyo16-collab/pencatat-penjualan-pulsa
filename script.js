// WarungKonter Pro - Full version
// keys in localStorage
const KEY_TX = 'wk_transactions_v3';
const KEY_CONTACTS = 'wk_contacts_v3';

let transactions = JSON.parse(localStorage.getItem(KEY_TX) || '[]');
let contacts = JSON.parse(localStorage.getItem(KEY_CONTACTS) || '[]');

// --- Helpers ---
const el = id => document.getElementById(id);
const money = v => 'Rp ' + (Number(v)||0).toLocaleString('id-ID');
const nowString = () => new Date().toLocaleString('id-ID');

// --- Navigation wiring ---
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('nav-home').addEventListener('click', (e)=>{e.preventDefault(); renderHome();});
  document.getElementById('nav-add').addEventListener('click', (e)=>{e.preventDefault(); renderAdd();});
  document.getElementById('nav-list').addEventListener('click', (e)=>{e.preventDefault(); renderList();});
  renderHome();
});

// --- RENDER: Home / Dashboard ---
function renderHome(){
  const totalSell = sumField('sellPrice');
  const totalBuy = sumField('buyPrice');
  const totalProfit = totalSell - totalBuy;

  // today's sales/profit
  const today = new Date().toLocaleDateString('id-ID');
  const todayTx = transactions.filter(t => t.dateShort === today);
  const todaySell = todayTx.reduce((s,t)=> s + (Number(t.sellPrice)||0), 0);
  const todayBuy = todayTx.reduce((s,t)=> s + (Number(t.buyPrice)||0), 0);
  const todayProfit = todaySell - todayBuy;

  document.getElementById('app').innerHTML = `
    <div>
      <h4 class="mb-3">📊 Ringkasan Keuangan</h4>
      <div class="row g-3 mb-3">
        <div class="col-6 col-md-3">
          <div class="card p-3 text-center">
            <small class="text-muted">Total Modal</small>
            <h5 class="mt-2">${money(totalBuy)}</h5>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card p-3 text-center">
            <small class="text-muted">Total Penjualan</small>
            <h5 class="mt-2">${money(totalSell)}</h5>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card p-3 text-center">
            <small class="text-muted">Total Keuntungan</small>
            <h5 class="mt-2 text-success">${money(totalProfit)}</h5>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card p-3 text-center">
            <small class="text-muted">Penjualan Hari Ini</small>
            <h5 class="mt-2">${money(todaySell)}</h5>
            <small class="d-block text-muted">Untung ${money(todayProfit)}</small>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-md-8">
          <div class="card p-3">
            <h6>Transaksi Terakhir</h6>
            ${transactions.slice().reverse().slice(0,8).map(t => tplRowTiny(t)).join('') || '<div class="text-muted">Belum ada transaksi</div>'}
          </div>
        </div>
        <div class="col-md-4">
          <div class="card p-3">
            <h6>Kontak Tersimpan</h6>
            ${contacts.length ? contacts.slice().reverse().map(c => `<div class="mb-2"><strong>${escapeHtml(c.name)}</strong><div class="text-muted small">${c.number}</div></div>`).join('') : '<div class="text-muted">Belum ada kontak tersimpan</div>'}
          </div>
        </div>
      </div>
    </div>
  `;
}

function tplRowTiny(t){
  const cat = t.type === 'Pulsa' ? (t.provider || '-') : (t.type === 'Topup Ewallet' ? (t.ewallet || '-') : (t.type === 'Pembayaran' ? (t.paymentType||'-') : '-'));
  const profit = Number(t.sellPrice||0) - Number(t.buyPrice||0);
  return `
    <div class="d-flex gap-3 align-items-start mb-2">
      <div class="flex-grow-1">
        <div class="fw-semibold">${t.type} · ${escapeHtml(cat)}</div>
        <div class="small text-muted">${escapeHtml(t.name || '')} ${escapeHtml(t.number || '')}</div>
      </div>
      <div class="text-end">
        <div>${money(t.sellPrice)}</div>
        <div class="small text-success">+${money(profit)}</div>
      </div>
    </div>
  `;
}

// --- RENDER: Add Transaction (form) ---
function renderAdd(){
  document.getElementById('app').innerHTML = `
    <div class="card p-3">
      <h5 class="mb-3">➕ Tambah Transaksi</h5>
      <form id="formTx">
        <div class="row gx-2">
          <div class="col-12 col-md-6 mb-2">
            <label class="form-label">Tipe Transaksi</label>
            <select id="type" class="form-select" required>
              <option value="Pulsa">Pulsa</option>
              <option value="Transfer">Transfer</option>
              <option value="Topup Ewallet">Topup E-Wallet</option>
              <option value="Tarik Tunai">Tarik Tunai</option>
              <option value="Pembayaran">Pembayaran</option>
            </select>
          </div>

          <div class="col-12 col-md-6 mb-2" id="providerWrap">
            <label class="form-label">Provider Pulsa</label>
            <select id="provider" class="form-select">
              <option>Telkomsel</option>
              <option>XL</option>
              <option>Tri</option>
              <option>Indosat</option>
            </select>
          </div>

          <div class="col-12 mb-2 d-none" id="ewalletWrap">
            <label class="form-label">E-Wallet</label>
            <select id="ewallet" class="form-select">
              <option>Dana</option>
              <option>OVO</option>
              <option>GoPay</option>
              <option>ShopeePay</option>
            </select>
          </div>

          <div class="col-12 mb-2 d-none" id="paymentWrap">
            <label class="form-label">Jenis Pembayaran</label>
            <select id="paymentType" class="form-select">
              <option>Token Listrik</option>
              <option>PDAM</option>
            </select>
          </div>

          <div class="col-12 mb-2 position-relative">
            <label class="form-label">Nomor HP / Rekening</label>
            <input id="number" class="form-control" type="text" autocomplete="off" placeholder="contoh: 0812xxxx" />
            <div id="suggestions" class=""></div>
          </div>

          <div class="col-12 mb-2">
            <label class="form-label">Nama (opsional, akan tersimpan untuk nomor ini)</label>
            <input id="contactName" class="form-control" type="text" placeholder="Nama pemilik nomor (mis. Budi)" />
          </div>

          <div class="col-6 mb-2">
            <label class="form-label">Harga Beli (modal) Rp</label>
            <input id="buyPrice" class="form-control" type="number" min="0" value="0" required />
          </div>
          <div class="col-6 mb-2">
            <label class="form-label">Harga Jual Rp</label>
            <input id="sellPrice" class="form-control" type="number" min="0" value="0" required />
          </div>

          <div class="col-12 mt-2">
            <div class="d-flex gap-2">
              <button class="btn btn-success" type="submit">Simpan</button>
              <button class="btn btn-secondary" type="button" id="btnCancel">Batal</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  `;

  // events
  document.getElementById('type').addEventListener('change', onTypeChange);
  document.getElementById('number').addEventListener('input', onNumberInput);
  document.getElementById('btnCancel').addEventListener('click', ()=> renderHome());
  document.getElementById('formTx').addEventListener('submit', onSaveTx);

  // init visibility
  onTypeChange();
}

// --- RENDER: List / History ---
function renderList(){
  document.getElementById('app').innerHTML = `
    <div class="card p-3">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="mb-0">📋 Riwayat Transaksi</h5>
        <div>
          <button class="btn btn-outline-success btn-sm me-2" id="btnExport">Ekspor CSV</button>
          <button class="btn btn-outline-danger btn-sm" id="btnClear">Hapus Semua</button>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-striped align-middle">
          <thead class="table-light"><tr>
            <th>#</th><th>Tgl</th><th>Tipe</th><th>Kategori</th><th>Nama</th><th>No</th><th>Beli</th><th>Jual</th><th>Untung</th>
          </tr></thead>
          <tbody>
            ${transactions.length ? transactions.map((t,i) => {
              const cat = t.type==='Pulsa' ? (t.provider||'-') : (t.type==='Topup Ewallet' ? (t.ewallet||'-') : (t.type==='Pembayaran' ? (t.paymentType||'-') : '-'));
              const profit = Number(t.sellPrice||0) - Number(t.buyPrice||0);
              return `<tr>
                <td>${i+1}</td>
                <td>${t.date}</td>
                <td>${t.type}</td>
                <td>${escapeHtml(cat)}</td>
                <td>${escapeHtml(t.name||'-')}</td>
                <td>${escapeHtml(t.number)}</td>
                <td>${money(t.buyPrice)}</td>
                <td>${money(t.sellPrice)}</td>
                <td class="text-success fw-bold">${money(profit)}</td>
              </tr>`;
            }).join('') : `<tr><td colspan="9" class="text-center text-muted">Belum ada transaksi</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // bind export / clear
  document.getElementById('btnExport').addEventListener('click', exportCSV);
  document.getElementById('btnClear').addEventListener('click', clearAllData);
}

// --- Events & Logic ---
function onTypeChange(){
  const type = document.getElementById('type').value;
  // show/hide blocks
  document.getElementById('providerWrap').classList.toggle('d-none', type !== 'Pulsa');
  document.getElementById('ewalletWrap').classList.toggle('d-none', type !== 'Topup Ewallet');
  document.getElementById('paymentWrap').classList.toggle('d-none', type !== 'Pembayaran');
  // if number exists and contact present fill name
  syncNameByNumber();
}

function onNumberInput(e){
  const q = e.target.value.trim();
  showSuggestions(q);
  syncNameByNumber();
}

function syncNameByNumber(){
  const num = document.getElementById('number')?.value?.trim();
  const nameInput = document.getElementById('contactName');
  if(!num || !nameInput) return;
  const c = contacts.find(c => c.number === num);
  if(c){
    nameInput.value = c.name;
  } else {
    // keep user's manual input (do not clear)
  }
}

function onSaveTx(evt){
  evt.preventDefault();
  const type = document.getElementById('type').value;
  const provider = document.getElementById('provider')?.value || '';
  const ewallet = document.getElementById('ewallet')?.value || '';
  const paymentType = document.getElementById('paymentType')?.value || '';
  const number = document.getElementById('number').value.trim();
  const name = document.getElementById('contactName').value.trim();
  const buyPrice = Number(document.getElementById('buyPrice').value) || 0;
  const sellPrice = Number(document.getElementById('sellPrice').value) || 0;

  if(!number){
    alert('Masukkan nomor HP atau rekening.');
    return;
  }
  if(sellPrice <= 0){
    alert('Harga jual harus lebih besar dari 0.');
    return;
  }

  // transaction object
  const tx = {
    id: 'tx_' + Date.now(),
    type,
    provider,
    ewallet,
    paymentType,
    number,
    name,
    buyPrice,
    sellPrice,
    profit: sellPrice - buyPrice,
    date: nowString(),
    dateShort: new Date().toLocaleDateString('id-ID')
  };
  transactions.push(tx);
  localStorage.setItem(KEY_TX, JSON.stringify(transactions));

  // save contact if provided or not yet exists
  if(number){
    const existing = contacts.find(c => c.number === number);
    if(!existing){
      const contactName = name || prompt('Nama kontak untuk nomor ini (kosong = tidak disimpan):','') || '';
      if(contactName.trim()){
        contacts.push({ number, name: contactName.trim() });
        localStorage.setItem(KEY_CONTACTS, JSON.stringify(contacts));
      }
    } else {
      // optionally update name if user edited
      if(name && existing.name !== name){
        existing.name = name;
        localStorage.setItem(KEY_CONTACTS, JSON.stringify(contacts));
      }
    }
  }

  // reset form and go to list
  alert('Transaksi tersimpan ✅');
  renderList();
}

// --- Contacts suggestion ---
function showSuggestions(q){
  const box = document.getElementById('suggestions');
  if(!box) return;
  if(!q){
    box.innerHTML = '';
    return;
  }
  const qlow = q.toLowerCase();
  const filtered = contacts.filter(c => c.number.includes(q) || c.name.toLowerCase().includes(qlow));
  if(filtered.length === 0){
    box.innerHTML = '';
    return;
  }
  box.innerHTML = filtered.map(c => `<div class="item" data-number="${escapeHtml(c.number)}" data-name="${escapeHtml(c.name)}">${escapeHtml(c.name)} · <small class="text-muted">${escapeHtml(c.number)}</small></div>`).join('');
  // attach click
  box.querySelectorAll('.item').forEach(el => {
    el.addEventListener('click', () => {
      document.getElementById('number').value = el.dataset.number;
      document.getElementById('contactName').value = el.dataset.name;
      box.innerHTML = '';
    });
  });
}

// --- Utilities ---
function sumField(field){
  return transactions.reduce((s,t)=> s + (Number(t[field]) || 0), 0);
}

function exportCSV(){
  if(transactions.length === 0){ alert('Belum ada transaksi.'); return; }
  const headers = ['id','date','type','category','name','number','buyPrice','sellPrice','profit'];
  const rows = transactions.map(t => {
    const cat = t.type==='Pulsa' ? t.provider : (t.type==='Topup Ewallet' ? t.ewallet : (t.type==='Pembayaran' ? t.paymentType : ''));
    return [t.id, t.date, t.type, cat, (t.name||''), t.number, t.buyPrice, t.sellPrice, t.profit];
  });
  const csv = [headers, ...rows].map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `wk_export_${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function clearAllData(){
  if(!confirm('Hapus semua transaksi dan kontak? Tindakan tidak dapat dibatalkan.')) return;
  transactions = [];
  contacts = [];
  localStorage.removeItem(KEY_TX);
  localStorage.removeItem(KEY_CONTACTS);
  renderHome();
}

// small escape to avoid injection in tiny app
function escapeHtml(s){
  if(!s) return '';
  return String(s).replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
