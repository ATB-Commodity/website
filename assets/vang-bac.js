/* Giá vàng, giá bạc: khung trên trang chủ và trang gia-vang-bac.html. Dữ liệu: data/vang-bac/, do sync_vang_bac.py lấy từ Nhịp Số theo lịch. */
// Mỗi thương hiệu: mã nguồn, tên, và mẫu tìm sản phẩm đại diện trong bảng tóm tắt. SJC không có giá bạc nên bạc dùng Phú Quý.
const METALS={
  gold:{name:'vàng',hash:'#vang',brands:[['SJC','SJC',/SJC 1L/i],['DOJI','DOJI',/miếng SJC/i],['BTMC','Bảo Tín Minh Châu',/miếng SJC/i],['BTMH','Bảo Tín Mạnh Hải',/miếng SJC/i],['KITCO','Kitco (thế giới)',/./]]},
  silver:{name:'bạc',hash:'#bac',brands:[['PHUQUY','Phú Quý',/thỏi/i],['DOJI','DOJI',/1 lượng/i],['BTMC','Bảo Tín Minh Châu',/rồng thăng long/i],['BTMH','Bảo Tín Mạnh Hải',/thỏi/i],['KITCO','Kitco (thế giới)',/./]]},
};
const METAL_RANGES=[['7','7 ngày'],['30','1 tháng'],['91','3 tháng'],['182','6 tháng'],['366','1 năm']];
const METAL_ERROR='<p class="metal-message">Chưa tải được giá. Vui lòng thử lại sau ít phút.</p>';

const metalCache={};
function metalFetch(path){
  return metalCache[path]??=fetch(`data/vang-bac/${path}.json`).then(response=>{
    if(!response.ok)throw new Error(`${path}: HTTP ${response.status}`);
    return response.json();
  }).catch(error=>{delete metalCache[path];throw error});
}
async function metalHistory(type,range){
  const rows=await metalFetch(`lich-su/${type.id}`),from=new Date(Date.parse(rows.at(-1)[0])-range*864e5).toISOString().slice(0,10);
  return rows.filter(([date])=>date>=from).map(([date,buy,sell])=>({date,buy,sell}));
}

const isUsd=type=>type.unit.startsWith('USD');
const metalPrice=(type,value)=>value>0?value.toLocaleString('vi-VN',isUsd(type)?{minimumFractionDigits:2,maximumFractionDigits:2}:{maximumFractionDigits:0}):'-';
const metalTime=value=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});
const metalDay=value=>value.split('-').reverse().join('/');
function metalChange(type,value){
  if(!value)return '<span class="quote-change">0</span>';
  return `<span class="quote-change ${value>0?'up':'down'}">${value>0?'▲':'▼'} ${metalPrice(type,Math.abs(value))}</span>`;
}
function metalBrands(metal,types){
  return METALS[metal].brands.map(([code,label,pattern])=>{
    const list=types.filter(type=>type.code===code&&type.sell>0);
    return {code,label,type:list.find(type=>pattern.test(type.name.normalize('NFC')))||list[0]};
  }).filter(brand=>brand.type);
}
function metalBrandTable(metal,types){
  return `<table class="quote-table metal-table">
    <thead><tr><th>Thương hiệu</th><th>Mua vào</th><th>Bán ra</th><th>+/-</th></tr></thead>
    <tbody>${metalBrands(metal,types).map(({label,type})=>`<tr>
      <td><b>${label}</b><small>${escapeHTML(isUsd(type)?type.unit:type.name)}</small></td>
      <td><b>${metalPrice(type,type.buy)}</b></td><td><b>${metalPrice(type,type.sell)}</b></td><td>${metalChange(type,type.change)}</td></tr>`).join('')}</tbody>
  </table>`;
}

// Hai đường mua vào, bán ra. Vẽ lại theo bề rộng thật để chữ không bị méo.
function drawMetalChart(box,type,days){
  if(days.length<2){box.innerHTML='<p class="metal-message">Chưa đủ dữ liệu để vẽ biểu đồ.</p>';return}
  const W=Math.max(280,box.clientWidth),H=W<600?250:320,right=isUsd(type)?62:84,plotW=W-right,top=12,plotH=H-42;
  const values=days.flatMap(day=>[day.buy,day.sell]),low=Math.min(...values),high=Math.max(...values),pad=(high-low)*.06||high*.01;
  const x=index=>index/(days.length-1)*plotW,y=value=>top+(high+pad-value)/(high-low+2*pad)*plotH;
  const path=key=>'M'+days.map((day,index)=>`${x(index).toFixed(1)} ${y(day[key]).toFixed(1)}`).join('L');
  const last=days.length-1,unit=10**Math.floor(Math.log10((high-low||high*.01)/4)),step=[1,2,5,10].map(times=>times*unit).find(size=>(high-low)/size<=7)||unit*10,grid=[];
  for(let value=Math.ceil(low/step)*step;value<=high+step*1e-6;value+=step)grid.push(value);
  const ticks=W<600?3:6,dates=Array.from({length:ticks},(_,index)=>Math.round(index*last/(ticks-1)));
  const readout=day=>`<b>${metalDay(day.date)}</b><span class="is-buy">Mua vào ${metalPrice(type,day.buy)}</span><span class="is-sell">Bán ra ${metalPrice(type,day.sell)}</span>`;
  box.innerHTML=`<p class="metal-readout" aria-live="polite">${readout(days[last])}</p>
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" tabindex="0" role="img" aria-label="Biểu đồ ${escapeHTML(type.name)} từ ${metalDay(days[0].date)} đến ${metalDay(days[last].date)}, dùng phím mũi tên trái phải để xem từng ngày">
      ${grid.map(value=>`<path class="metal-grid" d="M0 ${y(value)}H${plotW}"/><text x="${plotW+8}" y="${y(value)+4}">${metalPrice(type,value)}</text>`).join('')}
      ${dates.map((index,order)=>`<text x="${x(index)}" y="${H-8}" text-anchor="${order?order===ticks-1?'end':'middle':'start'}">${metalDay(days[index].date).slice(0,5)}</text>`).join('')}
      <path class="metal-area" d="${path('buy')}V${top+plotH}H0Z"/><path class="metal-buy" d="${path('buy')}"/><path class="metal-sell" d="${path('sell')}"/>
      <path class="metal-cursor" d="M0 ${top}V${top+plotH}" visibility="hidden"/>
    </svg>`;
  const svg=box.querySelector('svg'),cursor=box.querySelector('.metal-cursor'),text=box.querySelector('.metal-readout');
  let index=last;
  const show=next=>{
    index=Math.max(0,Math.min(last,next));
    cursor.setAttribute('transform',`translate(${x(index)} 0)`);
    cursor.setAttribute('visibility','visible');
    text.innerHTML=readout(days[index]);
  };
  const reset=()=>{index=last;cursor.setAttribute('visibility','hidden');text.innerHTML=readout(days[last])};
  const point=event=>{const rect=svg.getBoundingClientRect();show(Math.round((event.clientX-rect.left)/rect.width*W/plotW*last))};
  svg.addEventListener('pointermove',point);
  svg.addEventListener('pointerdown',point);
  svg.addEventListener('pointerleave',reset);
  svg.addEventListener('blur',reset);
  svg.addEventListener('keydown',event=>{
    const move={ArrowLeft:-1,ArrowRight:1}[event.key];
    if(move){event.preventDefault();show(index+move)}
  });
}
// Khối biểu đồ dùng chung. show() trả về dữ liệu đã vẽ, hoặc null nếu khách đã chuyển sang lựa chọn khác.
function metalChart(box){
  let current=null,request=0,width=0;
  new ResizeObserver(()=>{
    if(current&&box.clientWidth!==width){width=box.clientWidth;drawMetalChart(box,...current)}
  }).observe(box);
  return async(type,range)=>{
    const id=++request;
    try{
      const days=type.buy>0&&type.sell>0?await metalHistory(type,range):[];
      if(id!==request)return null;
      current=[type,days];width=box.clientWidth;
      drawMetalChart(box,type,days);
      return days;
    }catch(error){
      console.warn(error);
      if(id===request){current=null;box.innerHTML=METAL_ERROR}
      return null;
    }
  };
}
const metalRangeButtons=range=>METAL_RANGES.map(([value,label])=>`<button type="button" data-range="${value}" aria-pressed="${value===range}">${label}</button>`).join('');
const pressOnly=(root,selector,button)=>root.querySelectorAll(selector).forEach(item=>item.setAttribute('aria-pressed',item===button));

/* ===== TRANG CHỦ: biểu đồ ở trên, bảng vàng và bảng bạc ở dưới ===== */
function renderMetalHome(){
  const root=document.getElementById('metalHome');
  if(!root)return;
  const draw=metalChart(root.querySelector('[data-metal-chart]')),loaded={};
  let metal='gold',range='182';
  root.querySelector('[data-metal-ranges]').innerHTML=metalRangeButtons(range);
  const update=()=>{
    const brand=loaded[metal]&&metalBrands(metal,loaded[metal])[0];
    root.querySelector('[data-metal-name]').textContent=brand?brand.type.name:'';
    if(brand)draw(brand.type,range);
    else if(loaded[metal]===null)root.querySelector('[data-metal-chart]').innerHTML=METAL_ERROR;
  };
  root.addEventListener('click',event=>{
    const tab=event.target.closest('[data-metal]'),button=event.target.closest('[data-range]');
    if(tab){metal=tab.dataset.metal;pressOnly(root,'[data-metal]',tab)}
    if(button){range=button.dataset.range;pressOnly(root,'[data-range]',button)}
    if(tab||button)update();
  });
  const load=()=>Object.keys(METALS).forEach(async name=>{
    const box=root.querySelector(`[data-metal-table="${name}"]`);
    try{
      loaded[name]=await metalFetch(name);
      box.innerHTML=metalBrandTable(name,loaded[name]);
    }catch(error){
      console.warn(error);
      loaded[name]=null;
      box.innerHTML=METAL_ERROR;
    }
    if(name===metal)update();
  });
  // Chỉ tải giá khi khách kéo gần tới khung này.
  new IntersectionObserver((entries,observer)=>{
    if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load()}
  },{rootMargin:'400px'}).observe(root);
}

/* ===== TRANG GIÁ VÀNG BẠC ===== */
function renderMetalPage(){
  const root=document.getElementById('metalPage');
  if(!root)return;
  const $=name=>root.querySelector(`[data-page="${name}"]`),draw=metalChart($('chart'));
  let metal='',types=[],type=null,range='182',brand='';
  $('ranges').innerHTML=metalRangeButtons(range);

  const renderType=async()=>{
    const unit=escapeHTML(type.unit);
    $('current').innerHTML=`<h3>${escapeHTML(type.name)}</h3><p class="metal-source">${escapeHTML(type.brand)}</p>
      <div class="metal-box is-sell"><span>Giá bán ra</span><b>${metalPrice(type,type.sell)}</b><small>${unit}</small></div>
      <div class="metal-pair"><div class="metal-box is-buy"><span>Giá mua vào</span><b>${metalPrice(type,type.buy)}</b><small>${unit}</small></div>
      <div class="metal-box"><span>Chênh lệch</span><b>${type.buy>0&&type.sell>0?metalPrice(type,type.sell-type.buy):'-'}</b><small>${unit}</small></div></div>
      <p class="metal-source">Cập nhật: ${metalTime(type.updatedAt)}</p>`;
    $('stats').innerHTML=$('recent').innerHTML='';
    const days=await draw(type,range);
    if(!days?.length)return;
    const sells=days.map(day=>day.sell),label=METAL_RANGES.find(([value])=>value===range)[1];
    $('stats').innerHTML=[['Thấp nhất',Math.min(...sells)],['Cao nhất',Math.max(...sells)],['Trung bình',sells.reduce((sum,value)=>sum+value,0)/sells.length]]
      .map(([name,value])=>`<div class="metal-box"><span>${name} (${label})</span><b>${metalPrice(type,value)}</b><small>Giá bán ra</small></div>`).join('');
    $('recent').innerHTML=days.slice(1).map((day,index)=>({...day,change:day.sell-days[index].sell})).slice(-7).reverse().map(day=>`<tr>
      <td><b>${metalDay(day.date)}</b></td><td>${metalPrice(type,day.buy)}</td><td><b>${metalPrice(type,day.sell)}</b></td><td>${metalPrice(type,day.sell-day.buy)}</td><td>${metalChange(type,day.change)}</td></tr>`).join('');
  };
  const renderDetail=()=>{
    const sources=[...new Map(types.map(item=>[item.code,item])).values()];
    brand=sources.some(source=>source.code===brand)?brand:sources[0].code;
    $('brands').innerHTML=sources.map(source=>`<button class="margin-chip${source.code===brand?' active':''}" type="button" data-brand="${escapeHTML(source.code)}" aria-pressed="${source.code===brand}">${escapeHTML(source.brand)}</button>`).join('');
    $('detail').innerHTML=types.filter(item=>item.code===brand).map(item=>`<tr>
      <td><button class="metal-pick" type="button" data-type="${escapeHTML(item.id)}">${escapeHTML(item.name)}</button><small>${escapeHTML(item.unit)}</small></td>
      <td><b>${metalPrice(item,item.buy)}</b></td><td><b>${metalPrice(item,item.sell)}</b></td><td>${metalChange(item,item.change)}</td><td>${metalTime(item.updatedAt)}</td></tr>`).join('');
  };
  const choose=id=>{
    type=types.find(item=>item.id===id);
    $('type').value=id;
    renderType();
  };
  const open=async name=>{
    if(name===metal)return;
    metal=name;
    const {name:label}=METALS[metal];
    pressOnly(root,'[data-metal]',root.querySelector(`[data-metal="${metal}"]`));
    root.querySelectorAll('[data-metal-label]').forEach(item=>{item.textContent=label});
    document.title=`Giá ${label} hôm nay — ATB Commodity`;
    try{
      const list=await metalFetch(name);
      if(name!==metal)return; // khách đã chuyển tab
      types=list;
      const main=metalBrands(metal,types),world=main.find(item=>item.code==='KITCO');
      $('type').innerHTML=main.map(item=>`<optgroup label="${item.label}">${types.filter(entry=>entry.code===item.code)
        .map(entry=>`<option value="${escapeHTML(entry.id)}">${escapeHTML(entry.name)}</option>`).join('')}</optgroup>`).join('');
      $('summary').innerHTML=metalBrandTable(metal,types);
      $('world').innerHTML=world?`<div class="metal-box is-sell"><span>Bán ra</span><b>${metalPrice(world.type,world.type.sell)}</b><small>USD/ounce</small></div>
        <div class="metal-box is-buy"><span>Mua vào</span><b>${metalPrice(world.type,world.type.buy)}</b><small>USD/ounce</small></div>
        <p class="metal-source">Kitco · Cập nhật: ${metalTime(world.type.updatedAt)}</p>
        <button class="metal-pick" type="button" data-type="${escapeHTML(world.type.id)}">Xem biểu đồ giá thế giới →</button>`:METAL_ERROR;
      renderDetail();
      choose(main[0].type.id);
    }catch(error){
      console.warn(error);
      if(name!==metal)return;
      metal=''; // cho phép bấm lại tab để thử lại
      ['chart','summary','world'].forEach(part=>{$(part).innerHTML=METAL_ERROR});
      ['type','current','stats','recent','brands','detail'].forEach(part=>{$(part).innerHTML=''});
    }
  };
  const fromHash=()=>open(location.hash===METALS.silver.hash?'silver':'gold');

  $('type').addEventListener('change',event=>choose(event.target.value));
  root.addEventListener('click',event=>{
    const tab=event.target.closest('[data-metal]'),button=event.target.closest('[data-range]'),chip=event.target.closest('[data-brand]'),pick=event.target.closest('[data-type]');
    if(tab){history.replaceState(null,'',METALS[tab.dataset.metal].hash);open(tab.dataset.metal)}
    if(button&&type){range=button.dataset.range;pressOnly(root,'[data-range]',button);renderType()}
    if(chip){brand=chip.dataset.brand;renderDetail();root.querySelector(`[data-brand="${CSS.escape(brand)}"]`).focus()}
    if(pick){
      choose(pick.dataset.type);
      $('chart').scrollIntoView({block:'center'});
    }
  });
  window.addEventListener('hashchange',fromHash);
  fromHash();
}

renderMetalHome();
renderMetalPage();
