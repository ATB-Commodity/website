// Cloudflare Worker: lấy bảng giá Saigon Futures cho trang chủ ATB.
// SFI đã đồng ý cho lấy giá qua máy chủ của ATB (1/1/2027).
// Sửa file này xong phải dán lại vào Worker "gia-hang-hoa" trên Cloudflare và bấm Deploy.
const SITE='https://atb-commodity.github.io';
const SOURCE='https://saigonfutures.com/api/market-movers?category=';
const GROUPS=['','Nông sản','Nguyên liệu công nghiệp','Kim loại'];
const REFRESH_SECONDS=15;
// shortcut: bộ nhớ đệm riêng từng trung tâm dữ liệu Cloudflare, nên khách ở nhiều nước thì SFI nhận nhiều hơn 4 lượt mỗi 15 giây; cần ít hơn thì bật Workers Cache bằng Wrangler.

async function loadGroup(group){
  const response=await fetch(SOURCE+encodeURIComponent(group),{signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw new Error(`SFI trả HTTP ${response.status}`);
  const rows=await response.json();
  if(!Array.isArray(rows)||!rows.length)throw new Error('SFI không trả dữ liệu');
  return [group,rows];
}

export default {
  async fetch(request){
    const headers={'Access-Control-Allow-Origin':SITE,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
    if(request.method!=='GET')return new Response('{"error":"method"}',{status:405,headers});
    // Khóa cố định, bỏ qua tham số trên địa chỉ để không ai ép gọi SFI liên tục.
    const key=new URL('/sfi-prices',request.url).href;
    const saved=await caches.default.match(key);
    if(saved)return new Response(saved.body,{headers});
    try{
      const groups=Object.fromEntries(await Promise.all(GROUPS.map(loadGroup)));
      const body=JSON.stringify({time:Date.now(),groups});
      await caches.default.put(key,new Response(body,{headers:{'Cache-Control':`public, max-age=${REFRESH_SECONDS}`}}));
      return new Response(body,{headers});
    }catch(error){
      console.error(error);
      return new Response('{"error":"source"}',{status:502,headers});
    }
  },
};
