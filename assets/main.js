/* ===== POPUP: MỞ TÀI KHOẢN ===== */
function openModal(){
  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('modalForm').style.display='block';
  document.getElementById('modalSuccess').style.display='none';
  document.getElementById('fName').focus();
}
function closeModal(){
  document.getElementById('modalOverlay').classList.remove('open');
}

/* ===== MENU MOBILE (HAMBURGER) ===== */
function toggleMenu(){
  const menu=document.getElementById('mainMenu');
  const btn=document.getElementById('menuToggle');
  const open=menu.classList.toggle('open');
  btn.setAttribute('aria-expanded',open?'true':'false');
}
function closeMenu(){
  document.getElementById('mainMenu').classList.remove('open');
  document.getElementById('menuToggle').setAttribute('aria-expanded','false');
}
document.getElementById('mainMenu').addEventListener('click',e=>{if(e.target.tagName==='A')closeMenu()});

document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeMenu()}});

/* ===== FORM ĐĂNG KÝ TƯ VẤN (Formspree) ===== */
async function submitLead(){
  const name=document.getElementById('fName');
  const email=document.getElementById('fEmail');
  const phone=document.getElementById('fPhone');
  const errorEl=document.getElementById('formError');
  const submitBtn=document.getElementById('submitBtn');
  let ok=true;
  [name,email,phone].forEach(f=>f.classList.remove('err'));
  errorEl.style.display='none';
  if(!name.value.trim()){name.classList.add('err');ok=false}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())){email.classList.add('err');ok=false}
  if(!/^(0|\+84)\d{8,10}$/.test(phone.value.replace(/\s/g,''))){phone.classList.add('err');ok=false}
  if(!ok)return;

  submitBtn.disabled=true;
  submitBtn.textContent='Đang gửi...';

  try{
    const res=await fetch('https://formspree.io/f/xykrbakb',{
      method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({name:name.value.trim(),email:email.value.trim(),phone:phone.value.trim()})
    });
    if(!res.ok)throw new Error('submit failed');
    document.getElementById('modalForm').style.display='none';
    document.getElementById('modalSuccess').style.display='block';
  }catch(err){
    errorEl.textContent='Gửi không thành công, vui lòng thử lại';
    errorEl.style.display='block';
  }finally{
    submitBtn.disabled=false;
    submitBtn.textContent='Gửi thông tin';
  }
}

/* ===== TIỆN ÍCH DÙNG CHUNG CHO DỮ LIỆU BÀI VIẾT ===== */
function splitDate(d){
  const parts=d.split('/'); // "dd/mm/yyyy" -> ["dd","mm","yyyy"]
  return {day:parts[0], monthYear:parts[1]+'/'+parts[2]};
}
function parseDate(d){
  const [dd,mm,yyyy]=d.split('/').map(Number);
  return new Date(yyyy,mm-1,dd);
}

/* ===== TIỆN ÍCH DÙNG CHUNG: ĐỌC GOOGLE SHEET CÔNG KHAI QUA JSONP =====
   Google Sheets gviz endpoint không trả header CORS nên fetch() từ trình
   duyệt sẽ bị chặn âm thầm. Dùng JSONP (nạp qua thẻ <script>) thay vì
   fetch() — cách chính thức endpoint này được thiết kế để dùng, không bị
   CORS chặn vì script tag load cross-origin không chịu ràng buộc CORS.
   opts: { sheetName, gid, headers } — dùng sheetName HOẶC gid, headers là
   số dòng tiêu đề (bỏ qua nếu để trình duyệt/Google tự nhận diện). */
function loadGvizJSONP(sheetId, opts, onData, onError){
  window.google = window.google || {};
  window.google.visualization = window.google.visualization || {};
  window.google.visualization.Query = window.google.visualization.Query || {};
  window.google.visualization.Query.setResponse = function(json){
    try{ onData(json); }catch(e){ onError && onError(e); }
  };
  const parts=['tqx=out:json'];
  if(opts.headers)parts.push(`headers=${opts.headers}`);
  parts.push(opts.sheetName ? `sheet=${encodeURIComponent(opts.sheetName)}` : `gid=${opts.gid}`);
  parts.push(`_=${Date.now()}`);
  const script=document.createElement('script');
  script.src=`https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?${parts.join('&')}`;
  script.onerror=()=>onError && onError(new Error('script load failed'));
  document.body.appendChild(script);
}

/* ===== TIN THỊ TRƯỜNG (data/market-news.js) ===== */
function renderMarketNews(){
  const list=document.getElementById('marketNews');
  if(!list)return;

  const articles=typeof MARKET_NEWS==='undefined'?[]:MARKET_NEWS;
  if(!articles.length){
    list.innerHTML='<p class="market-empty">Chưa tải được tin thị trường.</p>';
    return;
  }

  list.innerHTML=articles.slice(0,9).map(article=>{
    const [year,month,day]=(article.date||'').split('-');
    const date=year&&month&&day?`${day}/${month}/${year}`:'';
    const image=article.image
      ? `<img src="${escapeHTML(article.image)}" alt="" loading="lazy">`
      : '';
    return `<a class="market-card" href="${escapeHTML(article.url)}" target="_blank" rel="noopener noreferrer">
      <div class="market-card-image">${image}</div>
      <div class="market-card-body">
        <div class="market-card-meta"><span>${escapeHTML(article.category)}</span><time>${escapeHTML(date)}</time></div>
        <h3>${escapeHTML(article.title)}</h3>
      </div>
    </a>`;
  }).join('');
  bindCardSlider(list,document.getElementById('marketControls'))();
}

/* ===== SLIDE GIỚI THIỆU (data/promos.js) ===== */
function renderPromos(){
  const slider=document.getElementById('promoSlider');
  if(!slider)return;
  const promos=typeof PROMOS==='undefined'?[]:PROMOS;
  if(!promos.length){slider.closest('.promo').hidden=true;return}
  slider.innerHTML=promos.map(promo=>`<article class="promo-slide">
    <h3>${escapeHTML(promo.title)}</h3>
    ${promo.image?`<img src="${escapeHTML(promo.image)}" alt="" loading="lazy">`
      :promo.points?`<ul>${promo.points.map(([mark,label])=>`<li><b>${escapeHTML(mark)}</b><span>${escapeHTML(label)}</span></li>`).join('')}</ul>`:''}
    <p>${escapeHTML(promo.text)}</p>
    ${!promo.button?'':promo.url
      ? `<a class="promo-btn" href="${escapeHTML(promo.url)}"${/^https:/.test(promo.url)?' target="_blank" rel="noopener noreferrer"':''}>${escapeHTML(promo.button)}</a>`
      : `<button class="promo-btn" type="button" onclick="openModal()">${escapeHTML(promo.button)}</button>`}
  </article>`).join('');
  bindCardSlider(slider,document.getElementById('promoControls'))();
}

/* ===== SLIDE THẺ DÙNG CHUNG (tin, giới thiệu, nhận định, video) ===== */
function bindCardSlider(slider,controls){
  const previous=controls.querySelector('[data-slider-prev]'),next=controls.querySelector('[data-slider-next]');
  const updateControls=()=>{
    const end=slider.scrollWidth-slider.clientWidth;
    controls.hidden=end<=1;
    previous.disabled=slider.scrollLeft<=1;
    next.disabled=slider.scrollLeft>=end-1;
  };
  const scrollByCard=direction=>{
    const gap=parseFloat(getComputedStyle(slider).columnGap)||0;
    slider.scrollBy({left:direction*(slider.firstElementChild.getBoundingClientRect().width+gap),behavior:'smooth'});
  };
  previous.addEventListener('click',()=>scrollByCard(-1));
  next.addEventListener('click',()=>scrollByCard(1));
  slider.addEventListener('scroll',updateControls,{passive:true});
  window.addEventListener('resize',updateControls);
  return updateControls;
}

/* ===== VIDEO YOUTUBE (data/youtube-videos.js) ===== */
function videoThumbHTML(video){
  return `<button class="video-thumb" type="button" aria-label="Phát video: ${escapeHTML(video.title)}">
    <img src="https://i.ytimg.com/vi/${escapeHTML(video.id)}/hqdefault.jpg" alt="" loading="lazy">
    <span aria-hidden="true">▶</span>
  </button>`;
}
function renderVideos(){
  const section=document.getElementById('video');
  if(!section || typeof YOUTUBE_VIDEOS==='undefined' || !YOUTUBE_VIDEOS.length)return;
  const slider=document.getElementById('videoSlider');
  slider.innerHTML=YOUTUBE_VIDEOS.map(video=>`<article class="video-card">
    <div class="video-head">
      <div class="video-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5M22 10v6"/></svg></div>
      <h3 title="${escapeHTML(video.title)}">${escapeHTML(video.title.split(' | ')[0])}</h3>
    </div>
    <div class="video-media">${videoThumbHTML(video)}</div>
  </article>`).join('');
  const media=[...slider.querySelectorAll('.video-media')];
  let playing=-1;
  slider.addEventListener('click',event=>{
    const thumb=event.target.closest('.video-thumb');
    if(!thumb)return;
    // Chỉ phát một video: trả video đang phát về ảnh bìa.
    if(playing>=0)media[playing].innerHTML=videoThumbHTML(YOUTUBE_VIDEOS[playing]);
    playing=media.indexOf(thumb.parentElement);
    const video=YOUTUBE_VIDEOS[playing];
    media[playing].innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0" title="${escapeHTML(video.title)}" allow="autoplay; encrypted-media; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    media[playing].firstElementChild.focus();
  });
  section.hidden=false;
  bindCardSlider(slider,document.getElementById('videoControls'))();
}

/* ===== NHẬN ĐỊNH TỪ ATB COMMODITY (chữ: data/ai-analysis.js, giá: data/ai-prices.js) ===== */
function aiPrice(item,value){
  return value.toLocaleString('vi-VN',{minimumFractionDigits:item.decimals,maximumFractionDigits:item.decimals});
}
function aiDate(value){
  return value.split('-').reverse().join('/');
}
function aiPriceSummary(item){
  const change=item.change===0?'không đổi':`${item.change>0?'tăng':'giảm'} ${Math.abs(item.change).toLocaleString('vi-VN',{minimumFractionDigits:2})}%`;
  const side=average=>item.close>average?'trên':item.close<average?'dưới':'ngang';
  return `Phiên ${aiDate(item.date)}: giá ${change}, ở mức ${aiPrice(item,item.close)} ${item.unit}. Giá đang ${side(item.sma20)} trung bình 20 phiên (${aiPrice(item,item.sma20)}) và ${side(item.sma50)} trung bình 50 phiên (${aiPrice(item,item.sma50)}).`;
}
function aiReadout(item,bar){
  const [,month,day]=bar[0].split('-');
  if(bar.length<5)return `${day}/${month} · Đóng ${aiPrice(item,bar[1])}`;
  const [open,high,low,close]=bar.slice(1).map(v=>aiPrice(item,v));
  return `${day}/${month} · Mở ${open} · Cao ${high} · Thấp ${low} · Đóng ${close}`;
}
// Nến 40 phiên. Nến tăng rỗng, nến giảm đặc để không chỉ phân biệt bằng màu.
// Phiên chỉ có giá đóng cửa (Robusta từ SFI) vẽ gạch ngang; cả biểu đồ đều vậy thì vẽ đường.
function aiChartHTML(item){
  const W=320,H=190,plotW=256,top=10,plotH=156,step=plotW/item.bars.length,line=item.bars.every(b=>b.length<5);
  const high=Math.max(item.resistance,...item.bars.map(b=>b.length<5?b[1]:b[2]));
  const low=Math.min(item.support,...item.bars.map(b=>b.length<5?b[1]:b[3]));
  const y=v=>top+(high-v)/(high-low)*plotH;
  const candles=line?`<path class="ai-line" d="M${item.bars.map((b,i)=>`${(i+.5)*step} ${y(b[1])}`).join('L')}"/>`:item.bars.map((bar,i)=>{
    const x=(i+.5)*step,[,o,h,l,c]=bar;
    if(bar.length<5)return `<path class="ai-line" d="M${x-3} ${y(o)}h6"/>`;
    const bodyTop=y(Math.max(o,c)),bodyBottom=y(Math.min(o,c));
    return `<g class="${c>=o?'up':'down'}"><path d="M${x} ${y(h)}V${bodyTop}M${x} ${bodyBottom}V${y(l)}"/><rect x="${x-2}" y="${bodyTop}" width="4" height="${Math.max(1,bodyBottom-bodyTop)}"/></g>`;
  }).join('');
  const level=(name,value)=>`<path class="ai-level" d="M0 ${y(value)}H${plotW}"/><text x="${plotW+5}" y="${y(value)-2}">${name}</text><text class="ai-level-value" x="${plotW+5}" y="${y(value)+10}">${aiPrice(item,value)}</text>`;
  const dayMonth=bar=>bar[0].split('-').reverse().slice(0,2).join('/');
  const last=item.bars.at(-1);
  return `<div class="ai-chart" tabindex="0" role="group" aria-label="Biểu đồ ${line?'đường':'nến'} ${escapeHTML(item.symbol)}, dùng phím mũi tên trái phải để xem từng phiên">
    <p class="ai-readout" aria-live="polite">${aiReadout(item,last)}</p>
    <svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
      ${candles}${level('Kháng cự',item.resistance)}${level('Hỗ trợ',item.support)}
      <path class="ai-cursor" d="M0 ${top}V${top+plotH}" visibility="hidden"/>
      <text x="0" y="${H-4}">${dayMonth(item.bars[0])}</text><text x="${plotW}" y="${H-4}" text-anchor="end">${dayMonth(last)}</text>
    </svg>
  </div>`;
}
function bindAiChart(chart,item){
  const svg=chart.querySelector('svg'),cursor=chart.querySelector('.ai-cursor'),readout=chart.querySelector('.ai-readout');
  const count=item.bars.length;
  let index=count-1;
  const show=next=>{
    index=Math.max(0,Math.min(count-1,next));
    cursor.setAttribute('transform',`translate(${(index+.5)*256/count} 0)`);
    cursor.setAttribute('visibility','visible');
    readout.textContent=aiReadout(item,item.bars[index]);
  };
  const reset=()=>{
    index=count-1;
    cursor.setAttribute('visibility','hidden');
    readout.textContent=aiReadout(item,item.bars[index]);
  };
  const point=event=>{
    const box=svg.getBoundingClientRect();
    show(Math.floor((event.clientX-box.left)/box.width*320/256*count));
  };
  svg.addEventListener('pointermove',point);
  svg.addEventListener('pointerdown',point);
  svg.addEventListener('pointerleave',reset);
  chart.addEventListener('blur',reset);
  chart.addEventListener('keydown',event=>{
    const move={ArrowLeft:-1,ArrowRight:1}[event.key];
    if(!move)return;
    event.preventDefault();
    show(index+move);
  });
}
function aiCardHTML(item){
  const tone={'Tăng':'green','Giảm':'red'}[item.trend]||'navy';
  const chart=item.bars
    ? aiChartHTML(item)
    : `<div class="ai-tv"><tv-advanced-chart symbol="${escapeHTML(item.tradingview)}" interval="D" timezone="Asia/Ho_Chi_Minh" theme="dark" hide-top-toolbar hide-side-toolbar></tv-advanced-chart></div>
    <p class="ai-card-note">Biểu đồ là giá CFD từ TradingView, có thể lệch với giá kỳ hạn dùng trong nhận định.</p>`;
  return `<article class="ai-card">
    <div class="ai-card-head"><span class="ai-code" aria-hidden="true">${escapeHTML(item.price||item.name.slice(0,2).toUpperCase())}</span><span class="tag ${tone}">${escapeHTML(item.trend)}</span></div>
    <h3>${escapeHTML(item.symbol)}</h3>
    ${chart}
    <dl>
      <div><dt>Giá đóng cửa</dt><dd>${aiPrice(item,item.close)}</dd></div>
      <div><dt>Hỗ trợ (đáy 20 phiên)</dt><dd>${aiPrice(item,item.support)}</dd></div>
      <div><dt>Kháng cự (đỉnh 20 phiên)</dt><dd>${aiPrice(item,item.resistance)}</dd></div>
      <div class="ai-unit">Đơn vị: ${escapeHTML(item.unit)}</div>
    </dl>
    <p>${escapeHTML(aiPriceSummary(item))}</p>
    <p><b>Tin tác động (${escapeHTML(aiDate(AI_ANALYSIS.date))}):</b> ${escapeHTML(item.note)}</p>
    <p><b>Rủi ro:</b> ${escapeHTML(item.risk)}</p>
  </article>`;
}
// Ghép chữ với giá. Thiếu giá thì bỏ mặt hàng đó, không hiện mục trống.
// Robusta: giá đóng cửa tích lũy từ SFI (sync_robusta.py). Chưa đủ 20 phiên của kỳ hạn thì thẻ dùng biểu đồ TradingView.
function robustaCloses(contract){
  const [month,year]=contract.split('/');
  const closes=(typeof ROBUSTA_CLOSES==='undefined'?{}:ROBUSTA_CLOSES)[`LRC${'FGHJKMNQUVXZ'[month-1]}${year.slice(-2)}`]||[];
  return closes.length>=20?closes.slice(-40):undefined;
}
function getAiItems(){
  const prices=typeof AI_PRICES==='undefined'?{}:AI_PRICES;
  return AI_ANALYSIS.items
    .map(item=>({...item,...(item.manualPrice?{...item.manualPrice,bars:robustaCloses(item.manualPrice.contract)}:prices[item.price])}))
    .filter(item=>item.date);
}
function renderAiAnalysis(){
  const section=document.getElementById('nhan-dinh');
  if(!section || typeof AI_ANALYSIS==='undefined')return;
  const allItems=getAiItems().map(item=>({...item,symbol:`${item.name} ${item.contract}`}));
  if(!allItems.length)return;
  const tabs=document.getElementById('aiTabs'),grid=document.getElementById('aiGrid');
  const groups=[...new Set(allItems.map(item=>item.group))];
  const date=aiDate(allItems.map(item=>item.date).sort().at(-1));
  document.getElementById('aiMeta').innerHTML=(AI_ANALYSIS.draft?'<b class="tag amber">Bản nháp chờ duyệt</b> ':'')+`Số liệu đến hết phiên ${escapeHTML(date)}`;
  tabs.innerHTML=groups.map(group=>`<button class="margin-chip" type="button" role="tab" aria-controls="aiGrid" data-ai-group="${escapeHTML(group)}">${escapeHTML(group)}</button>`).join('');
  const updateControls=bindCardSlider(grid,document.getElementById('aiControls'));
  const select=group=>{
    tabs.querySelectorAll('button').forEach(button=>{
      const active=button.dataset.aiGroup===group;
      button.classList.toggle('active',active);
      button.setAttribute('aria-selected',active);
    });
    const items=allItems.filter(item=>item.group===group);
    grid.setAttribute('aria-label',group);
    grid.innerHTML=items.map(aiCardHTML).join('');
    grid.querySelectorAll('.ai-card').forEach((card,i)=>{
      if(items[i].bars)bindAiChart(card.querySelector('.ai-chart'),items[i]);
    });
    grid.scrollLeft=0;
    updateControls();
  };
  tabs.addEventListener('click',event=>{
    const button=event.target.closest('[data-ai-group]');
    if(button)select(button.dataset.aiGroup);
  });
  section.hidden=false; // hiện trước để đo được bề rộng slide
  select(groups[0]);
}

/* ===== TRANG BẢNG KÝ QUỸ (ky-quy.html) ===== */
let MARGIN_ROWS_CACHE = [];
let MARGIN_ACTIVE_GROUP = '';

function marginGroupLabel(group){
  return group==='Nguyên liệu công nghiệp'?'NLCN':group;
}

function marginRowHTML(r){
  return `<tr>
    <td>${r.stt}</td>
    <td class="code">${escapeHTML(r.code)}</td>
    <td><div class="margin-product"><span>${escapeHTML(r.name)}</span><small class="margin-group-badge">${escapeHTML(marginGroupLabel(r.group))}</small></div></td>
    <td class="num">${new Intl.NumberFormat('vi-VN').format(r.requiredMarginVnd)} đ</td>
    <td class="num">${new Intl.NumberFormat('vi-VN').format(r.feeVnd)} đ</td>
    <td class="num">$${new Intl.NumberFormat('en-US').format(r.usdPerPrice)}</td>
  </tr>`;
}

function marginTableRowsHTML(rows){
  const grouped=rows.reduce((groups,row)=>{
    (groups[row.exchange] ||= []).push(row);
    return groups;
  },{});
  const exchangeOrder=['ACM','ICE EU','ICE US','CBOT','COMEX','NYMEX'];
  return exchangeOrder.filter(exchange=>grouped[exchange]).map(exchange=>
    [exchange,grouped[exchange]]
  ).map(([exchange,products])=>
    `<tr class="margin-exchange-row"><td colspan="6">${escapeHTML(exchange)}</td></tr>${products.map(marginRowHTML).join('')}`
  ).join('');
}

function filterMarginTable(){
  const input=document.getElementById('marginSearch');
  const body=document.getElementById('marginTableBody');
  const count=document.getElementById('marginCount');
  if(!input || !body)return;
  const q=input.value.trim().toLowerCase();
  let filtered=MARGIN_ACTIVE_GROUP
    ? MARGIN_ROWS_CACHE.filter(r=>r.group===MARGIN_ACTIVE_GROUP)
    : MARGIN_ROWS_CACHE;
  if(q)filtered=filtered.filter(r=>(r.name+' '+r.code+' '+r.group+' '+r.exchange).toLowerCase().includes(q));

  body.innerHTML=filtered.length
    ? marginTableRowsHTML(filtered)
    : `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px">Không tìm thấy hàng hóa phù hợp.</td></tr>`;
  if(count)count.textContent=filtered.length+' sản phẩm';
}

function setMarginGroup(group){
  MARGIN_ACTIVE_GROUP=group;
  document.querySelectorAll('.margin-chip').forEach(btn=>{
    btn.classList.toggle('active', btn.dataset.group===group);
  });
  filterMarginTable();
}

function renderMarginTable(){
  const root=document.getElementById('marginTableRoot');
  if(!root)return;
  if(typeof MXV_TRADING_INFO==='undefined' || !MXV_TRADING_INFO.items?.length){
    root.innerHTML=`<p style="color:var(--red)">Chưa tải được dữ liệu giao dịch MXV.</p>`;
    return;
  }

  const sequenceByExchange={};
  MARGIN_ROWS_CACHE=MXV_TRADING_INFO.items.map(item=>({
    ...item,
    stt:sequenceByExchange[item.exchange]=(sequenceByExchange[item.exchange]||0)+1
  }));
  MARGIN_ACTIVE_GROUP='';
  const groups=[...new Set(MARGIN_ROWS_CACHE.map(row=>row.group).filter(Boolean))];
  const chipsHTML=[`<button class="margin-chip active" data-group="" onclick="setMarginGroup('')">Tất cả</button>`]
    .concat(groups.map(group=>`<button class="margin-chip" data-group="${escapeHTML(group)}" onclick="setMarginGroup('${escapeHTML(group)}')">${escapeHTML(marginGroupLabel(group))}</button>`))
    .join('');
  root.innerHTML=`
    <div class="margin-toolbar">
      <div class="margin-toolbar-left">
        <b>Biểu ký quỹ &amp; phí Futures</b>
        <span id="marginCount">${MARGIN_ROWS_CACHE.length} sản phẩm</span>
      </div>
      <div class="margin-toolbar-right">
        <div class="margin-filters">${chipsHTML}</div>
        <input type="text" id="marginSearch" class="margin-search" placeholder="Tìm mã / tên / sàn...">
      </div>
    </div>
    <div class="margin-table-wrap">
      <table class="margin-table">
        <thead><tr>
          <th>STT</th><th>Mã HH</th><th>Tên hàng hóa</th><th>Ký quỹ yêu cầu</th>
          <th>Phí giao dịch</th><th>Biến động 1 giá</th>
        </tr></thead>
        <tbody id="marginTableBody">${marginTableRowsHTML(MARGIN_ROWS_CACHE)}</tbody>
      </table>
    </div>`;

  document.getElementById('marginSearch').addEventListener('input',filterMarginTable);
}

/* ===== TIN ĐIỀU HÀNH MXV: DỮ LIỆU ĐỒNG BỘ TỪ VĂN BẢN GỐC ===== */
function escapeHTML(value){
  return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function getMxvDocuments(){
  return typeof MXV_DOCUMENTS==='undefined'?[]:MXV_DOCUMENTS.documents||[];
}
function mxvDocumentHTML(item){
  const [year,month,day]=item.date.split('-');
  const category=item.category==='ky-quy'?'Ký quỹ':'Lịch nghỉ';
  const details=[category,item.number,item.summary].filter(Boolean).map(escapeHTML).join(' · ');
  return `<a class="mxv-item" href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">
    <div class="mxv-date"><b>${escapeHTML(day)}</b>${escapeHTML(month+'/'+year)}</div>
    <div><h3>${escapeHTML(item.title)}</h3><small>${details}</small></div>
  </a>`;
}
function renderMxvList(){
  const el=document.getElementById('mxvList');
  if(!el)return;
  const documents=getMxvDocuments();
  const items=['ky-quy','lich-nghi']
    .flatMap(category=>documents.filter(item=>item.category===category).slice(0,3))
    .sort((a,b)=>b.date.localeCompare(a.date));
  el.innerHTML=items.length
    ? items.map(mxvDocumentHTML).join('')
    : '<p style="color:var(--muted)">Chưa tải được thông báo MXV.</p>';
}

/* ===== TRANG CHI TIẾT BÀI VIẾT (bai-viet.html) ===== */
function renderArticlePage(){
  const el=document.getElementById('articleRoot');
  if(!el || typeof ARTICLES==='undefined')return;

  const slug=new URLSearchParams(location.search).get('slug');
  const a=ARTICLES.find(x=>x.slug===slug);

  if(!a){
    el.innerHTML=`
      <div class="article-detail">
        <h1>Không tìm thấy bài viết</h1>
        <p style="margin-top:12px;color:var(--muted)">Bài viết bạn tìm không tồn tại hoặc đã bị gỡ bỏ.</p>
        <a class="btn" style="margin-top:20px;display:inline-block" href="index.html">← Về trang chủ</a>
      </div>`;
    return;
  }

  document.title=a.title+' — ATB Commodity';
  const metaDesc=document.querySelector('meta[name="description"]');
  if(metaDesc)metaDesc.setAttribute('content',a.note||a.title);

  const metaLine=`<span>${a.date}</span>${a.note?`<span>·</span><span>${a.note}</span>`:''}`;

  const attachment=a.attachment
    ? `<div class="article-attachment">
        <div class="icon">📎</div>
        <div class="info"><b>${a.attachment.name}</b><span>Mở trong tab mới</span></div>
        <a class="btn" href="${a.attachment.url}" target="_blank" rel="noopener">Xem</a>
      </div>`
    : '';

  el.innerHTML=`
    <div class="breadcrumb"><a href="index.html">Trang chủ</a> / <span>Tin điều hành MXV</span></div>
    <article class="article-detail">
      <span class="tag">Tin điều hành MXV</span>
      <h1>${a.title}</h1>
      <div class="meta">${metaLine}</div>
      <div class="article-body">${a.body}</div>
      ${attachment}
    </article>
    <a class="btn ghost article-back" href="index.html">← Quay lại trang chủ</a>`;
}

/* ===== TRANG DANH SÁCH (danh-sach.html) ===== */
function renderListPage(){
  const el=document.getElementById('listRoot');
  if(!el)return;

  const items=getMxvDocuments();
  const pageTitle='Tin điều hành MXV';
  document.title=pageTitle+' — ATB Commodity';

  const listHTML=!items.length
    ? '<p style="color:var(--muted)">Chưa có bài viết nào.</p>'
    : `<div class="mxv-list">${items.map(mxvDocumentHTML).join('')}</div>`;

  el.innerHTML=`
    <div class="breadcrumb"><a href="index.html">Trang chủ</a> / <span>${pageTitle}</span></div>
    <div class="sec-head"><div><h2>Tin điều hành <span>MXV</span></h2></div></div>
    ${listHTML}
    <a class="btn ghost article-back" style="margin-top:30px" href="index.html">← Quay lại trang chủ</a>`;
}

/* ===== LỊCH KINH TẾ HÀNG HÓA (data/commodity-calendar.js) ===== */
function renderCommodityCalendar(){
  const root=document.getElementById('commodityCalendar');
  if(!root || typeof COMMODITY_CALENDAR==='undefined')return;
  const {reports,rows,timeZone,detailedUntil}=COMMODITY_CALENDAR;
  const impactLabels={3:'Cao',2:'Trung bình',1:'Thấp'};
  const $=name=>root.querySelector(`[data-cal="${name}"]`);

  const partsFor=(date,zone)=>Object.fromEntries(
    new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
      .formatToParts(date).map(part=>[part.type,part.value])
  );
  const toInstant=(day,time,zone)=>{
    const wall=Date.parse(`${day}T${time}:00Z`);
    let guess=wall;
    for(let attempt=0;attempt<3;attempt++){
      const p=partsFor(new Date(guess),zone);
      guess+=wall-Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
    }
    return guess;
  };
  const vietnam=instant=>{
    const p=partsFor(new Date(instant),'Asia/Ho_Chi_Minh');
    return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};
  };
  const addDays=(day,count)=>new Date(Date.parse(day+'T00:00:00Z')+count*864e5).toISOString().slice(0,10);
  const format=(day,options)=>new Intl.DateTimeFormat('vi-VN',{...options,timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));
  const shortDate=day=>day.slice(8)+'/'+day.slice(5,7);

  const order=Object.keys(reports);
  const events=rows.map(row=>{
    const [day,time,code]=row.split('|');
    const report={...reports[code],order:order.indexOf(code)};
    if(report.allDay)return {...report,date:day,time:'Cả ngày',at:Date.parse(day+'T00:00:00+07:00')};
    const at=toInstant(day,time,report.zone||timeZone);
    return {...report,...vietnam(at),at};
  }).sort((a,b)=>a.at-b.at||(b.impact||0)-(a.impact||0)||a.order-b.order);
  const firstMonth=events[0].date.slice(0,7),lastMonth=events.at(-1).date.slice(0,7);
  const addMonths=(month,count)=>{
    const [year,number]=month.split('-').map(Number);
    return new Date(Date.UTC(year,number-1+count)).toISOString().slice(0,7);
  };
  const clampMonth=month=>month<firstMonth?firstMonth:month>lastMonth?lastMonth:month;
  let today=vietnam(Date.now()).date,selected=today,month=clampMonth(today.slice(0,7));

  const renderNext=()=>{
    const next=events.find(event=>event.impact===3&&event.at>Date.now());
    $('next').hidden=!next;
    if(!next)return;
    const minutes=Math.ceil((next.at-Date.now())/6e4),days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60);
    const left=days?`${days} ngày ${hours} giờ`:hours?`${hours} giờ ${minutes%60} phút`:`${minutes} phút`;
    $('next').dataset.date=next.date;
    $('next').innerHTML=`<span>Báo cáo quan trọng sắp tới</span><b>${escapeHTML(next.name)}</b><span>${next.allDay?'':next.time+' '}ngày ${shortDate(next.date)} · còn ${left}</span>`;
  };
  const eventHTML=event=>{
    if(event.holiday)return `<article class="cal-event"><h4>${escapeHTML(event.name)}</h4><p>${escapeHTML(event.note)}</p><div class="cal-meta"><time>${event.time}</time></div></article>`;
    const done=event.allDay?event.date<today:event.at<=Date.now();
    return `<article class="cal-event${done?' is-done':''}">
      <h4>${escapeHTML(event.name)}</h4>
      <p>${escapeHTML(event.note)}</p>
      <p class="cal-affects"><b>Ảnh hưởng:</b> ${escapeHTML(event.affects)}${event.url?` · <a href="${escapeHTML(event.url)}" target="_blank" rel="noopener noreferrer">Xem số liệu →</a>`:''}</p>
      <div class="cal-meta">
        <time>${event.time}</time>${done?'Đã qua':event.allDay&&event.date===today?'Hôm nay':'Sắp tới'}
        <span class="cal-impact cal-impact-${event.impact}">${impactLabels[event.impact]}</span>
        <span class="cal-tags">${event.tags.map(tag=>`<span class="cal-tag" data-tag="${escapeHTML(tag)}">${escapeHTML(tag)}</span>`).join('')}</span>
      </div>
    </article>`;
  };
  const listHTML=list=>`<div class="cal-list">${list.map(eventHTML).join('')}</div>`;
  const monthButton=(target,label,attributes='')=>`<button type="button" data-month="${target}"${target<firstMonth||target>lastMonth?' disabled':''} ${attributes}>${label}</button>`;
  const monthLabel=value=>`Th${Number(value.slice(5))}/${value.slice(2,4)}`;
  const render=()=>{
    renderNext();
    const before=addMonths(month,-1),after=addMonths(month,1);
    $('months').innerHTML=monthButton(before,'‹','class="cal-arrow" aria-label="Tháng trước"')+monthButton(before,monthLabel(before))
      +monthButton(month,monthLabel(month),'aria-current="true"')+monthButton(after,monthLabel(after))+monthButton(after,'›','class="cal-arrow" aria-label="Tháng sau"');
    const first=month+'-01',length=new Date(Date.parse(after+'-01T00:00:00Z')-1).getUTCDate();
    const offset=(new Date(first+'T00:00:00Z').getUTCDay()+6)%7;
    $('days').innerHTML=Array.from({length},(_,index)=>{
      const day=addDays(first,index),list=events.filter(event=>event.date===day&&!event.holiday);
      const holiday=events.find(event=>event.date===day&&event.holiday),high=list.some(event=>event.impact===3);
      const style=`${(index+offset)%7>4?' is-weekend':''}${holiday?' is-holiday':''}${day===today?' is-today':''}`;
      return `<button type="button" class="cal-day${style}" data-date="${day}"${index?'':` style="grid-column:${offset+1}"`} aria-pressed="${day===selected}" aria-label="${format(day,{weekday:'long',day:'numeric',month:'long'})}${day===today?', hôm nay':''}${holiday?`, nghỉ ${escapeHTML(holiday.name)}`:''}, ${list.length} sự kiện${high?', có tin quan trọng':''}">
        <b>${index+1}</b><span class="cal-count${high?' is-high':holiday&&!list.length?' is-off':''}">${list.length||(holiday?'Nghỉ':'')}</span></button>`;
    }).join('');
    const list=events.filter(event=>event.date===selected);
    $('title').textContent=(selected===today?'Hôm nay, ':'')+format(selected,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    // Ngày trống: hiện luôn ngày kế tiếp có báo cáo.
    const following=list.length?null:events.find(event=>event.date>selected)?.date;
    $('events').innerHTML=(list.length?listHTML(list):'<p class="cal-empty">Không có báo cáo nào trong ngày này.</p>')
      +(following?`<h3 class="cal-following">Tiếp theo: ${format(following,{weekday:'long',day:'numeric',month:'long'})}</h3>${listHTML(events.filter(event=>event.date===following))}`:'')
      +(selected>detailedUntil?`<p class="cal-empty">Lịch chi tiết hiện có đến ${shortDate(detailedUntil)}/${detailedUntil.slice(0,4)}. Sau ngày này chưa có bán hàng xuất khẩu, NOPA, ISM, CCI và một số tin khác.</p>`:'');
  };
  const goTo=day=>{selected=day;month=clampMonth(day.slice(0,7));render();root.querySelector('.cal-panel').scrollTop=0};
  $('today').addEventListener('click',()=>goTo(today));
  $('next').addEventListener('click',event=>goTo(event.currentTarget.dataset.date));
  root.addEventListener('click',event=>{
    const target=event.target.closest('[data-month]')?.dataset.month,day=event.target.closest('.cal-day');
    if(target&&target!==month){
      goTo(today.startsWith(target)?today:events.find(event=>event.date.startsWith(target))?.date||target+'-01');
      root.querySelector('[data-month][aria-current]').focus();
    }
    if(day){
      goTo(day.dataset.date);
      root.querySelector(`.cal-day[data-date="${selected}"]`).focus();
    }
  });
  // Trang mở lâu: cập nhật đếm ngược, và tự sang ngày mới sau nửa đêm.
  setInterval(()=>{
    const now=vietnam(Date.now()).date;
    if(now===today)return renderNext();
    const follow=selected===today;
    today=now;
    follow?goTo(today):render();
  },6e4);
  render();
}

/* ===== BẢNG GIÁ TRANG CHỦ: giá Saigon Futures; chưa bật hoặc chưa tải được thì dùng giá cuối phiên của mục Nhận định ===== */
// Địa chỉ Worker (worker/sfi-prices.js). Để trống là tắt, bảng dùng giá cuối phiên.
const SFI_PRICES_URL='https://gia-hang-hoa.cskh-t4u.workers.dev/';
function quoteRowHTML({name,detail,price,volume,change,locale}){
  const tone=change>0?'up':change<0?'down':'',arrow={up:'▲ ',down:'▼ '}[tone]||'';
  const badge=Number.isFinite(change)
    ? `<span class="quote-change ${tone}">${arrow}${Math.abs(change).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2})}%</span>`
    : '-';
  const amount=volume?volume.toLocaleString(locale):'-';
  return `<tr><td><b>${escapeHTML(name)}</b><small>${escapeHTML(detail)}</small></td>
    <td class="quote-wide"><b>${price}</b></td><td class="quote-wide">${amount}</td><td class="quote-wide">${badge}</td>
    <td class="quote-narrow"><b>${price}</b><small>KL ${amount}</small>${badge}</td></tr>`;
}
// Đầu tên hàng -> biểu tượng trong assets/icon-san-pham.svg. Tên dài đứng trước: "bạch kim" trước "bạc".
const QUOTE_ICONS=[['bạch kim','bach-kim'],['bạc','bac'],['đồng','dong'],['nhôm','nhom'],['niken','niken'],['thép','thep'],
  ['ngô','ngo'],['lúa mỳ kansas','lua-my-kansas'],['lúa mỳ','lua-my'],['đậu tương','dau-tuong'],['khô đậu','kho-dau'],['dầu đậu','dau-dau'],
  ['cà phê arabica','arabica'],['cà phê robusta','robusta'],['robusta','robusta'],['bông','bong'],['cotton','bong'],['đường','duong'],['cao su','cao-su'],['ca cao','ca-cao']];
function quoteIconHTML(name){
  const text=name.normalize('NFC').toLowerCase(),icon=QUOTE_ICONS.find(([start])=>text.startsWith(start));
  return icon?`<svg aria-hidden="true"><use href="assets/icon-san-pham.svg#${icon[1]}"></use></svg>`:'';
}
function tapeItemHTML({name,price,change,locale}){
  const percent=Number.isFinite(change)?`${change>0?'+':''}${change.toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2})}%`:'';
  return `<div class="tape-item">${quoteIconHTML(name)}<div><b>${escapeHTML(name)}</b>${price} <span class="${change>0?'up':change<0?'down':''}">${percent}</span></div></div>`;
}
// Giá cuối phiên của ATB. Giá và khối lượng là của hợp đồng chuẩn, không phải Micro.
function closingQuotes(group){
  const items=getAiItems().filter(item=>!group||item.group===group).sort((a,b)=>(b.volume||0)-(a.volume||0)).slice(0,6);
  const date=items.map(item=>item.date).sort().at(-1);
  return {
    date:date?`Giá phiên ${aiDate(date)}`:'',price:'Giá đóng cửa',volume:'KL TB 20 phiên',source:'Giá đóng cửa, không phải trực tuyến.',
    rows:items.map(item=>({
      name:`${item.name.replace(' Micro','')} ${item.contract}`,
      detail:[item.source?.split('.')[0],item.group.replace('công nghiệp','CN'),item.date===date?'':`phiên ${aiDate(item.date).slice(0,5)}`].filter(Boolean).join(' · '),
      price:aiPrice(item,item.close),volume:item.volume,change:item.change,locale:'vi-VN',
    })),
  };
}
function sfiQuotes(data,group){
  return {
    date:`Cập nhật: ${new Date(data.time).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} (GMT+7)`,
    price:'Giá khớp',volume:'Khối lượng',source:'Nguồn: SFI Research.',
    rows:data.groups[group].map(row=>({
      name:row.description||row.symbol,
      detail:`${row.symbol} · ${String(row.category??'').replace('công nghiệp','CN')}`,
      price:Number.isFinite(row.lastPrice)?row.lastPrice.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:4}):'-',
      volume:row.volume,change:row.priceChangePercent,locale:'en-US',
    })),
  };
}
function renderQuoteBoard(){
  const board=document.getElementById('quoteBoard');
  if(!board || typeof AI_ANALYSIS==='undefined')return;
  const tabs=document.getElementById('quoteTabs');
  let group='',sfi=null;
  const quotes=name=>sfi?sfiQuotes(sfi,name):closingQuotes(name);
  const renderTape=()=>{
    const rows=[...tabs.querySelectorAll('button')].flatMap(tab=>quotes(tab.dataset.quoteGroup).rows);
    const items=[...new Map(rows.map(row=>[row.name,row])).values()].map(tapeItemHTML).join('');
    document.getElementById('quoteTapeTrack').innerHTML=`<div class="tape-set">${items}</div><div class="tape-set" aria-hidden="true">${items}</div>`;
    document.getElementById('quoteTape').hidden=!items;
  };
  const render=()=>{
    const view=quotes(group);
    document.getElementById('quoteDate').textContent=view.date;
    document.getElementById('quoteSource').textContent=view.source;
    board.querySelector('[data-quote-price]').textContent=view.price;
    board.querySelector('[data-quote-volume]').textContent=view.volume;
    board.querySelector('[data-quote-narrow]').textContent=`${view.price} / ${view.volume}`;
    document.getElementById('quoteRows').innerHTML=view.rows.map(quoteRowHTML).join('')||'<tr><td colspan="5">Chưa có dữ liệu.</td></tr>';
    tabs.querySelectorAll('button').forEach(tab=>tab.setAttribute('aria-selected',tab.dataset.quoteGroup===group));
  };
  const load=async()=>{
    if(document.hidden)return;
    try{
      const response=await fetch(SFI_PRICES_URL);
      if(!response.ok)throw new Error(`HTTP ${response.status}`);
      sfi=await response.json();
    }catch(error){
      console.warn('Chưa đọc được giá Saigon Futures:',error);
      // Mất kết nối quá 5 phút thì về giá cuối phiên, không để giá cũ như giá mới.
      if(sfi&&Date.now()-sfi.time>3e5)sfi=null;
    }
    render();
    renderTape();
  };
  tabs.addEventListener('click',event=>{
    const button=event.target.closest('[data-quote-group]');
    if(button){group=button.dataset.quoteGroup;render();}
  });
  render();
  renderTape();
  board.hidden=false;
  if(!SFI_PRICES_URL)return;
  load();
  setInterval(load,15e3);
  document.addEventListener('visibilitychange',load);
}

renderCommodityCalendar();
renderQuoteBoard();
renderMarketNews();
renderPromos();
renderAiAnalysis();
renderVideos();
renderMxvList();
renderArticlePage();
renderListPage();
renderMarginTable();
