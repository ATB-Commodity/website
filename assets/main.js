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

/* ===== TRANG CHỦ: RENDER "TIN TỨC NỔI BẬT" (RSS Investing.com qua rss2json) =====
   rss2json.com đọc RSS hộ trình duyệt vì investing.com không bật CORS cho
   fetch() trực tiếp. Free tier không cần API key nhưng bị giới hạn lượt gọi
   dùng chung toàn rss2json — nếu cần ổn định hơn, đăng ký API key miễn phí
   tại rss2json.com rồi gán vào NEWS_API_KEY bên dưới. */
const NEWS_RSS_URL = "https://vn.investing.com/rss/news_11.rss";
const NEWS_API_KEY = ""; // để trống nếu chưa có key riêng
const NEWS_MAX_COUNT = 6;

// Dữ liệu dự phòng khi không tải được RSS (mất mạng, rss2json chặn quota…).
const NEWS_FALLBACK = [
  { title:"Chỉ số hàng hải Baltic tăng nhẹ nhờ tàu capesize khởi sắc", pubDate:"2026-09-08 12:49:56", author:"Investing.com", link:"https://vn.investing.com/news/commodities-news/chi-so-hang-hai-baltic-tang-nhe-nho-tau-capesize-khoi-sac-93CH-2708017", thumbnail:"https://content-media.investing.com/news/LYNXNPEC9611I_M.jpg" },
  { title:"Giá khí đốt châu Âu tăng vọt lên mức cao nhất kể từ năm 2023 do căng thẳng Iran", pubDate:"2026-09-08 11:10:36", author:"Investing.com", link:"https://vn.investing.com/news/commodities-news/gia-khi-dot-chau-au-tang-vot-len-muc-cao-nhat-ke-tu-nam-2023-do-cang-thang-iran-2707826", thumbnail:"https://content-media.investing.com/news/NaturalGas_800x533_L_1744805528.jpg" },
  { title:"Vì sao giá vàng nhẫn cao hơn vàng SJC?", pubDate:"2026-09-08 09:46:22", author:"Vietstock", link:"https://vn.investing.com/news/commodities-news/vi-sao-gia-vang-nhan-cao-hon-vang-sjc-2707698", thumbnail:"https://content-media.investing.com/vn/content/pic7eb5890a578f6ae703c074b30252a1bd.png" },
  { title:"Nhu cầu nhiên liệu của Ấn Độ giảm 2,8% trong tháng 8", pubDate:"2026-09-08 08:57:12", author:"Investing.com", link:"https://vn.investing.com/news/commodities-news/nhu-cau-nhien-lieu-cua-an-do-giam-28-trong-thang-8-93CH-2707650", thumbnail:"https://content-media.investing.com/news/OilwellinColorado_800x533_L_1645345712.jpg" },
  { title:"Goldman Sachs nâng dự báo giá dầu khi gián đoạn Trung Đông kéo dài đến 2027", pubDate:"2026-09-08 07:27:48", author:"Investing.com", link:"https://vn.investing.com/news/commodities-news/goldman-sachs-nang-du-bao-gia-dau-khi-gian-doan-trung-dong-keo-dai-den-2027-2707596", thumbnail:"https://content-media.investing.com/news/moved_LYNXNPEKB40PZ_L.jpg" },
  { title:"PBoC mua 20,2 tấn vàng trong tháng 8, kéo dài chuỗi mua ròng 22 tháng", pubDate:"2026-09-08 04:52:08", author:"Investing.com", link:"https://vn.investing.com/news/commodities-news/pboc-mua-202-tan-vang-trong-thang-8-keo-dai-chuoi-mua-rong-22-thang-2707517", thumbnail:"https://content-media.investing.com/news/moved_LYNXMPEHAF0OM-ORUBS_L.jpg" }
];

function formatNewsDate(pubDate){
  // rss2json chuẩn hóa pubDate về dạng "YYYY-MM-DD HH:mm:ss".
  const m=/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(pubDate||'');
  return m ? `${m[3]}/${m[2]} ${m[4]}:${m[5]}` : (pubDate||'');
}

function newsCardHTML(n){
  const thumb=n.thumbnail||'';
  return `
    <a class="news-card" href="${n.link}" target="_blank" rel="noopener">
      <div class="news-thumb" style="${thumb?`background-image:url('${thumb}')`:''}"></div>
      <div class="news-body">
        <div class="news-meta"><span>${n.author||'Investing.com'}</span><span>·</span><span>${formatNewsDate(n.pubDate)}</span></div>
        <h3>${n.title}</h3>
      </div>
    </a>`;
}

function renderNews(){
  const el=document.getElementById('newsGrid');
  if(!el)return;

  const showFallback=()=>{ el.innerHTML=NEWS_FALLBACK.slice(0,NEWS_MAX_COUNT).map(newsCardHTML).join(''); };

  el.innerHTML=`<p class="loading">Đang tải tin tức…</p>`;

  // "count" là tham số trả phí trên rss2json (báo lỗi nếu không có api_key)
  // nên cắt bớt danh sách ở client bằng slice() thay vì gửi count= lên API.
  const apiUrl=`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(NEWS_RSS_URL)}${NEWS_API_KEY?`&api_key=${NEWS_API_KEY}`:''}`;

  fetch(apiUrl)
    .then(res=>res.json())
    .then(json=>{
      if(json.status!=='ok' || !json.items || !json.items.length){ showFallback(); return; }
      const items=json.items.slice(0,NEWS_MAX_COUNT).map(it=>({
        title:it.title, pubDate:it.pubDate, link:it.link, author:it.author,
        thumbnail:(it.enclosure&&it.enclosure.link) || it.thumbnail || ''
      }));
      el.innerHTML=items.map(newsCardHTML).join('');
    })
    .catch(showFallback);
}

/* ===== SLIDER: TIN THỊ TRƯỜNG MXV ===== */
function renderMxvMarketNews(){
  const slider=document.getElementById('marketSlider');
  const track=document.getElementById('marketNews');
  if(!slider || !track)return;

  const articles=typeof MXV_MARKET_NEWS==='undefined'?[]:MXV_MARKET_NEWS.articles||[];
  if(!articles.length){
    track.innerHTML='<p class="market-empty">Chưa tải được tin thị trường MXV.</p>';
    return;
  }

  track.innerHTML=articles.slice(0,5).map(article=>{
    const [year,month,day]=(article.date||'').split('-');
    const date=year&&month&&day?`${day}/${month}/${year}`:'';
    const image=article.image
      ? `<img class="market-card-image" src="${escapeHTML(article.image)}" alt="" loading="lazy">`
      : '<div class="market-card-image market-card-image-empty"></div>';
    return `<a class="market-card" href="${escapeHTML(article.url)}" target="_blank" rel="noopener noreferrer">
      ${image}
      <div class="market-card-body">
        <div class="market-card-meta"><span>${escapeHTML(article.category)}</span><time>${escapeHTML(date)}</time></div>
        <h3>${escapeHTML(article.title)}</h3>
      </div>
    </a>`;
  }).join('');

  const previous=document.querySelector('[data-market-prev]');
  const next=document.querySelector('[data-market-next]');
  const updateControls=()=>{
    previous.disabled=slider.scrollLeft<=1;
    next.disabled=slider.scrollLeft+slider.clientWidth>=slider.scrollWidth-1;
  };
  const scrollByCard=direction=>{
    const card=track.querySelector('.market-card');
    const gap=parseFloat(getComputedStyle(track).columnGap)||0;
    slider.scrollBy({left:direction*(card.getBoundingClientRect().width+gap),behavior:'smooth'});
  };
  previous.addEventListener('click',()=>scrollByCard(-1));
  next.addEventListener('click',()=>scrollByCard(1));
  slider.addEventListener('scroll',updateControls,{passive:true});
  window.addEventListener('resize',updateControls);
  updateControls();
}

/* ===== SLIDE THẺ DÙNG CHUNG (nhận định, video) ===== */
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
    <div class="video-media">${videoThumbHTML(video)}</div>
    <h3>${escapeHTML(video.title)}</h3>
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
  const [open,high,low,close]=bar.slice(1).map(v=>aiPrice(item,v));
  return `${day}/${month} · Mở ${open} · Cao ${high} · Thấp ${low} · Đóng ${close}`;
}
// Nến 40 phiên. Nến tăng rỗng, nến giảm đặc để không chỉ phân biệt bằng màu.
function aiChartHTML(item){
  const W=320,H=190,plotW=256,top=10,plotH=156,step=plotW/item.bars.length;
  const high=Math.max(item.resistance,...item.bars.map(b=>b[2]));
  const low=Math.min(item.support,...item.bars.map(b=>b[3]));
  const y=v=>top+(high-v)/(high-low)*plotH;
  const candles=item.bars.map(([,o,h,l,c],i)=>{
    const x=(i+.5)*step,bodyTop=y(Math.max(o,c)),bodyBottom=y(Math.min(o,c));
    return `<g class="${c>=o?'up':'down'}"><path d="M${x} ${y(h)}V${bodyTop}M${x} ${bodyBottom}V${y(l)}"/><rect x="${x-2}" y="${bodyTop}" width="4" height="${Math.max(1,bodyBottom-bodyTop)}"/></g>`;
  }).join('');
  const level=(name,value)=>`<path class="ai-level" d="M0 ${y(value)}H${plotW}"/><text x="${plotW+5}" y="${y(value)-2}">${name}</text><text class="ai-level-value" x="${plotW+5}" y="${y(value)+10}">${aiPrice(item,value)}</text>`;
  const dayMonth=bar=>bar[0].split('-').reverse().slice(0,2).join('/');
  const last=item.bars.at(-1);
  return `<div class="ai-chart" tabindex="0" role="group" aria-label="Biểu đồ nến ${escapeHTML(item.symbol)}, dùng phím mũi tên trái phải để xem từng phiên">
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
  // Dữ liệu do AI viết: chỉ nhận link https để chặn javascript: và link lạ kiểu khác.
  const priceSource=item.source?[{name:'Yahoo Finance',url:`https://finance.yahoo.com/quote/${item.source}/history`}]:[];
  const sources=[...(item.sources||[]),...priceSource].filter(s=>/^https:\/\//i.test(s.url))
    .map(s=>`<a href="${escapeHTML(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(s.name)}</a>`).join(', ');
  const chart=item.bars
    ? aiChartHTML(item)
    : `<div class="ai-tv"><tv-advanced-chart symbol="${escapeHTML(item.tradingview)}" interval="D" timezone="Asia/Ho_Chi_Minh" hide-top-toolbar hide-side-toolbar></tv-advanced-chart></div>
    <p class="ai-card-note">Biểu đồ là giá CFD từ TradingView, có thể lệch với giá kỳ hạn dùng trong nhận định.</p>`;
  return `<article class="ai-card">
    <div class="ai-card-head"><h3>${escapeHTML(item.symbol)}</h3><span class="tag ${tone}">${escapeHTML(item.trend)}</span></div>
    ${chart}
    <dl>
      <div><dt>Hỗ trợ (đáy 20 phiên)</dt><dd>${aiPrice(item,item.support)}</dd></div>
      <div><dt>Kháng cự (đỉnh 20 phiên)</dt><dd>${aiPrice(item,item.resistance)}</dd></div>
      <div class="ai-unit">Đơn vị: ${escapeHTML(item.unit)}</div>
    </dl>
    <p>${escapeHTML(aiPriceSummary(item))}</p>
    <p><b>Tin tác động (${escapeHTML(aiDate(AI_ANALYSIS.date))}):</b> ${escapeHTML(item.note)}</p>
    <p><b>Rủi ro:</b> ${escapeHTML(item.risk)}</p>
    ${sources?`<p class="ai-card-sources">Nguồn: ${sources}</p>`:''}
  </article>`;
}
function renderAiAnalysis(){
  const section=document.getElementById('nhan-dinh');
  if(!section || typeof AI_ANALYSIS==='undefined')return;
  const prices=typeof AI_PRICES==='undefined'?{}:AI_PRICES;
  // Thiếu giá thì bỏ thẻ đó, không hiện thẻ trống.
  const allItems=AI_ANALYSIS.items
    .map(item=>({...item,...(item.manualPrice||prices[item.price])}))
    .filter(item=>item.date)
    .map(item=>({...item,symbol:`${item.name} ${item.contract}`}));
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

/* ===== BARCHART CALENDAR: CONVERT SOURCE TIMES TO VIETNAM ===== */
function renderBarchartCalendar(){
  const root=document.getElementById('barchartCalendar');
  if(!root || typeof BARCHART_CALENDAR==='undefined')return;

  const sourceZone=BARCHART_CALENDAR.sourceTimeZone;
  const localZone='Asia/Ho_Chi_Minh';
  const pad=value=>String(value).padStart(2,'0');
  const partsFor=(date,timeZone)=>Object.fromEntries(
    new Intl.DateTimeFormat('en-CA',{
      timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
    }).formatToParts(date).filter(part=>part.type!=='literal').map(part=>[part.type,part.value])
  );
  const convertSourceTime=(sourceDate,sourceTime)=>{
    const [year,month,day]=sourceDate.split('-').map(Number);
    const [hour,minute]=sourceTime.split(':').map(Number);
    const sourceWall=Date.UTC(year,month-1,day,hour,minute);
    let utcGuess=sourceWall;
    for(let attempt=0;attempt<3;attempt++){
      const sourceParts=partsFor(new Date(utcGuess),sourceZone);
      const renderedWall=Date.UTC(Number(sourceParts.year),Number(sourceParts.month)-1,Number(sourceParts.day),Number(sourceParts.hour),Number(sourceParts.minute));
      utcGuess=sourceWall-(renderedWall-utcGuess);
    }
    const localParts=partsFor(new Date(utcGuess),localZone);
    return {
      date:`${localParts.year}-${localParts.month}-${localParts.day}`,
      time:`${localParts.hour}:${localParts.minute}`
    };
  };
  const allDayEvents=new Set([
    'Ash Wednesday','Australia Day','Boxing Day Observed (Canada)','Christmas','Christmas Eve',
    'Coming of Age Day (Japan)','Easter','Easter Monday','Emperor\'s Birthday (Japan)','Golden Week (China)',
    'Good Friday','Holiday: New Year\'s Day','Lincoln\'s Birthday','Lunar New Year (China)',
    'Martin Luther King, Jr. Day','National Foundation Day (Japan)','New Years Eve','Presidents\' Day',
    'Ramadan Begins','Spring Equinox Day Observed (Japan)','St. Patrick\'s Day','Washington\'s Birthday',
    'FOMC Meeting (first day)'
  ]);
  const events=BARCHART_CALENDAR.rows.map(row=>{
    const localized=allDayEvents.has(row.title)
      ? {date:row.date,time:'Cả ngày'}
      : row.title.includes('(no time listed)')
        ? {date:row.date,time:'Chưa công bố giờ'}
        : convertSourceTime(row.date,row.time);
    return {...row,localizedTitle:BARCHART_CALENDAR.translations[row.title]||row.title,localDate:localized.date,localTime:localized.time};
  }).sort((a,b)=>a.localDate.localeCompare(b.localDate)||a.localTime.localeCompare(b.localTime)||a.title.localeCompare(b.title));
  const eventsByDate=events.reduce((groups,event)=>{
    (groups[event.localDate] ||= []).push(event);
    return groups;
  },{});

  const titleEl=root.querySelector('#calendarMonthTitle');
  const tabsEl=root.querySelector('#calendarMonthTabs');
  const gridEl=root.querySelector('#calendarGrid');
  const dayTitleEl=root.querySelector('#calendarDayTitle');
  const dayCountEl=root.querySelector('#calendarDayCount');
  const eventsEl=root.querySelector('#calendarEvents');
  const previous=root.querySelector('[data-calendar-prev]');
  const next=root.querySelector('[data-calendar-next]');
  let monthIndex=Math.max(0,BARCHART_CALENDAR.months.indexOf(BARCHART_CALENDAR.snapshotDate.slice(0,7)));
  let selectedDate=BARCHART_CALENDAR.snapshotDate;

  if(!eventsByDate[selectedDate])selectedDate=Object.keys(eventsByDate).find(date=>date.startsWith(BARCHART_CALENDAR.months[monthIndex]))||selectedDate;

  const monthLabel=month=>{
    const [year,monthNumber]=month.split('-').map(Number);
    return new Intl.DateTimeFormat('vi-VN',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(year,monthNumber-1,1)));
  };
  const dateLabel=date=>new Intl.DateTimeFormat('vi-VN',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(`${date}T12:00:00Z`));
  const renderSelectedDay=()=>{
    const selectedEvents=eventsByDate[selectedDate]||[];
    dayTitleEl.textContent=dateLabel(selectedDate);
    dayCountEl.textContent=selectedEvents.length?`${selectedEvents.length} sự kiện`:'Không có sự kiện';
    eventsEl.innerHTML=selectedEvents.length
      ? selectedEvents.map(event=>`<div class="calendar-event"><time>${escapeHTML(event.localTime)}</time><span class="calendar-event-title">${escapeHTML(event.localizedTitle)}</span></div>`).join('')
      : '<p class="calendar-no-events">Không có sự kiện trong ngày này.</p>';
  };
  const renderMonth=()=>{
    const month=BARCHART_CALENDAR.months[monthIndex];
    const [year,monthNumber]=month.split('-').map(Number);
    const firstWeekday=new Date(Date.UTC(year,monthNumber-1,1)).getUTCDay();
    const mondayOffset=(firstWeekday+6)%7;
    const daysInMonth=new Date(Date.UTC(year,monthNumber,0)).getUTCDate();
    titleEl.textContent=monthLabel(month);
    previous.disabled=monthIndex===0;
    next.disabled=monthIndex===BARCHART_CALENDAR.months.length-1;
    tabsEl.innerHTML=BARCHART_CALENDAR.months.map((item,index)=>`<button class="calendar-month-tab" type="button" role="tab" aria-selected="${index===monthIndex}" data-month-index="${index}">${escapeHTML(monthLabel(item))}</button>`).join('');

    const cells=[];
    for(let blank=0;blank<mondayOffset;blank++)cells.push('<div class="calendar-day is-empty" aria-hidden="true"></div>');
    for(let day=1;day<=daysInMonth;day++){
      const date=`${year}-${pad(monthNumber)}-${pad(day)}`;
      const dayEvents=eventsByDate[date]||[];
      const classes=['calendar-day',dayEvents.length?'has-events':'',date===BARCHART_CALENDAR.snapshotDate?'is-today':''].filter(Boolean).join(' ');
      cells.push(`<button class="${classes}" type="button" role="gridcell" data-date="${date}" aria-pressed="${date===selectedDate}" aria-label="${escapeHTML(dateLabel(date))}${dayEvents.length?`, ${dayEvents.length} sự kiện`:''}"><span class="calendar-day-number">${day}</span>${dayEvents.length?`<span class="calendar-day-count">${dayEvents.length}</span>`:''}</button>`);
    }
    while(cells.length%7)cells.push('<div class="calendar-day is-empty" aria-hidden="true"></div>');
    gridEl.innerHTML=cells.join('');
    renderSelectedDay();
  };

  previous.addEventListener('click',()=>{if(monthIndex>0){monthIndex--;renderMonth()}});
  next.addEventListener('click',()=>{if(monthIndex<BARCHART_CALENDAR.months.length-1){monthIndex++;renderMonth()}});
  tabsEl.addEventListener('click',event=>{
    const tab=event.target.closest('[data-month-index]');
    if(!tab)return;
    monthIndex=Number(tab.dataset.monthIndex);
    renderMonth();
  });
  gridEl.addEventListener('click',event=>{
    const day=event.target.closest('[data-date]');
    if(!day)return;
    selectedDate=day.dataset.date;
    renderMonth();
  });
  renderMonth();
}

renderNews();
renderBarchartCalendar();
renderMxvMarketNews();
renderAiAnalysis();
renderVideos();
renderMxvList();
renderArticlePage();
renderListPage();
renderMarginTable();
