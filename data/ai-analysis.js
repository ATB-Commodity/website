// Phần chữ của mục "Nhận định từ ATB Commodity". Tác vụ hẹn giờ "nhan-dinh-atb" của Claude viết lại mỗi sáng thứ 3 đến thứ 7, không qua duyệt; phải qua check_ai_analysis.py mới được đăng.
// Giá, biểu đồ, hỗ trợ/kháng cự, xu hướng: tự cập nhật trong data/ai-prices.js theo mã "price". Vì vậy không viết mức giá vào note/risk.
// date: ngày viết phần chữ, hiện cạnh "Tin tác động". items rỗng thì cả mục tự ẩn.
// manualPrice: dùng cho Robusta, tác vụ đọc từ Barchart vì Yahoo không có mã này.
window.AI_ANALYSIS = {
  "draft": false,
  "date": "2026-12-31",
  "items": [
    {
      "group": "Kim loại",
      "name": "Bạc Micro",
      "price": "SI",
      "unit": "USD/oz",
      "decimals": 2,
      "note": "Biên bản họp Fed cho thấy khả năng tiếp tục tăng lãi suất trong năm 2027, cùng USD gần mức cao nhất năm, kéo giá bạc giảm trong phiên 30/12.",
      "risk": "Bạc hồi phục trong phiên 31/12 sau khi Mỹ công bố thuế nhập khẩu đồng. Kỳ vọng Fed tăng lãi suất hạ nhiệt cũng có thể hỗ trợ giá.",
      "sources": [
        {
          "name": "GoldStockCanada 30/12",
          "url": "https://goldstockcanada.com/news/post-market-summary-for-precious-metals-december-30-2026-3528"
        },
        {
          "name": "Yahoo Finance 30/12",
          "url": "https://finance.yahoo.com/personal-finance/investing/article/silver-price-today-wednesday-december-30-2026-silver-continues-to-lose-momentum-as-year-end-nears-145338201.html"
        },
        {
          "name": "ZeroHedge 31/12",
          "url": "https://www.zerohedge.com/commodities/copper-surges-trump-unleashes-surprise-tariffs-threatening-another-global-squeeze"
        }
      ]
    },
    {
      "group": "Kim loại",
      "name": "Đồng Micro",
      "price": "HG",
      "unit": "USD/lb",
      "decimals": 4,
      "note": "Đồng nhích lên trong phiên 30/12. Sau phiên này, Mỹ công bố thuế 15% với đồng tinh luyện nhập khẩu từ 1/1/2027, khiến giá COMEX tăng vọt trong phiên 31/12.",
      "risk": "Giá đã thu hẹp một phần mức tăng sau tin thuế nên có thể còn biến động mạnh. USD mạnh và khả năng Fed tăng lãi suất vẫn là sức ép.",
      "sources": [
        {
          "name": "Seoul Economic Daily 31/12",
          "url": "https://en.sedaily.com/world/2026/12/31/copper-futures-surge-18-percent-as-trump-imposes-15-percent"
        },
        {
          "name": "Rio Times 30/12",
          "url": "https://www.riotimesonline.com/copper-markets-latam-wednesday-december-30-2026/"
        }
      ]
    },
    {
      "group": "Kim loại",
      "name": "Bạch Kim",
      "price": "PL",
      "unit": "USD/oz",
      "decimals": 1,
      "note": "Bạch kim giảm trong phiên 30/12 khi biên bản họp Fed củng cố khả năng tiếp tục tăng lãi suất, gây bất lợi cho nhóm kim loại quý.",
      "risk": "Giá bật tăng trong phiên 31/12. Hội đồng Đầu tư Bạch kim Thế giới (WPIC) dự báo thị trường chuyển từ dư cung năm 2026 sang thiếu hụt 279.000 ounce năm 2027.",
      "sources": [
        {
          "name": "GoldStockCanada 30/12",
          "url": "https://goldstockcanada.com/news/post-market-summary-for-precious-metals-december-30-2026-3528"
        },
        {
          "name": "Trading Economics 31/12",
          "url": "https://tradingeconomics.com/commodity/platinum"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Ngô",
      "price": "ZC",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Ngô giảm nhẹ do hoạt động chốt lời, bán kỹ thuật và giá dầu thô đi xuống. Tồn kho ethanol Mỹ tăng 708.000 thùng so với tuần trước.",
      "risk": "Mỹ vừa bán 100.000 tấn ngô cho khách hàng chưa công bố. Thời tiết tại một số vùng Argentina và Brazil vẫn cần theo dõi.",
      "sources": [
        {
          "name": "Brownfield 30/12",
          "url": "https://brownfieldagnews.com/news/wheat-manages-firm-wednesday-finish/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Đậu Tương",
      "price": "ZS",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Đậu tương giảm nhẹ dù Trung Quốc mua 339.000 tấn đậu Mỹ. Thị trường còn hoài nghi nhu cầu này có bền không, trong khi dầu đậu và dầu thô đi xuống.",
      "risk": "Báo cáo cung cầu ngày 12/1 của USDA có thể làm thay đổi kỳ vọng. Thời tiết bất lợi kéo dài ở Nam Mỹ trong giai đoạn cây phát triển cũng có thể hỗ trợ giá.",
      "sources": [
        {
          "name": "Brownfield 30/12",
          "url": "https://brownfieldagnews.com/news/wheat-manages-firm-wednesday-finish/"
        },
        {
          "name": "Total Farm Marketing 30/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-30-2026/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Khô Đậu Tương",
      "price": "ZM",
      "unit": "USD/tấn ngắn",
      "decimals": 1,
      "note": "Khô đậu tăng nhờ nhà đầu tư điều chỉnh chênh lệch giá giữa khô đậu và dầu đậu, cùng lực mua xuất hiện cuối phiên.",
      "risk": "Dự báo mưa nhiều hơn tại Brazil từ cuối tuần này có thể giúp ổn định sản lượng đậu tương và gây áp lực lên giá khô đậu.",
      "sources": [
        {
          "name": "Brownfield 30/12",
          "url": "https://brownfieldagnews.com/news/wheat-manages-firm-wednesday-finish/"
        },
        {
          "name": "Pro Farmer 30/12",
          "url": "https://www.profarmer.com/news/after-bell/after-bell-wheat-holds-pressure-moves-lower-corn-soybeans"
        },
        {
          "name": "Total Farm Marketing 30/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-30-2026/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Dầu Đậu Tương",
      "price": "ZL",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Dầu đậu giảm khi dầu thô xuống mức thấp nhất hai tuần và nhà đầu tư điều chỉnh chênh lệch giá giữa dầu đậu và khô đậu.",
      "risk": "Dầu đậu đang chịu ảnh hưởng nhiều từ dầu thô, nên nếu dầu thô hồi phục, giá có thể đảo chiều.",
      "sources": [
        {
          "name": "Pro Farmer 30/12",
          "url": "https://www.profarmer.com/news/after-bell/after-bell-wheat-holds-pressure-moves-lower-corn-soybeans"
        },
        {
          "name": "Brownfield 30/12",
          "url": "https://brownfieldagnews.com/news/wheat-manages-firm-wednesday-finish/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Lúa Mỳ",
      "price": "ZW",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Lúa mỳ nhích lên cuối phiên nhờ hoạt động mua bù và mua kỹ thuật, bất chấp USD mạnh lên.",
      "risk": "Nhu cầu với lúa mỳ Mỹ còn chậm và USD ở mức cao nhất 21 tháng làm giảm sức cạnh tranh xuất khẩu. Đây là yếu tố có thể khiến giá suy yếu trở lại.",
      "sources": [
        {
          "name": "Brownfield 30/12",
          "url": "https://brownfieldagnews.com/news/wheat-manages-firm-wednesday-finish/"
        },
        {
          "name": "Total Farm Marketing 30/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-30-2026/"
        }
      ]
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Robusta",
      "unit": "USD/tấn",
      "decimals": 0,
      "note": "Robusta giảm phiên thứ hai liên tiếp. Nguồn cung Việt Nam dồi dào vẫn là sức ép: USDA dự báo sản lượng kỷ lục 33,2 triệu bao, xuất khẩu tháng 11 tăng 15%.",
      "risk": "Tồn kho Robusta trên sàn ICE xuống thấp nhất một tháng. El Niño có thể gây khô hạn ở Tây Nguyên đầu năm 2027 và hỗ trợ giá.",
      "sources": [
        {
          "name": "Barchart/Nasdaq 30/12",
          "url": "https://www.nasdaq.com/articles/arabica-coffee-rebounds-pending-brazil-coffee-gradings-fall"
        },
        {
          "name": "Barchart (giá)",
          "url": "https://www.barchart.com/futures/quotes/RMH27/technical-analysis"
        }
      ],
      "tradingview": "BLACKBULL:ROBUSTA",
      "manualPrice": {
        "contract": "3/2027",
        "date": "2026-12-30",
        "trend": "Trung tính",
        "close": 2834,
        "change": -1.05,
        "sma20": 2792,
        "sma50": 2984,
        "support": 2564,
        "resistance": 2962
      }
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Đường 11",
      "price": "SB",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Đường xuống mức thấp nhất 6 tuần khi đồng real Brazil yếu đi khuyến khích xuất khẩu. Dầu thô giảm cũng có thể khiến các nhà máy chuyển thêm mía sang làm đường.",
      "risk": "Ấn Độ có thể nhập tới 3 triệu tấn đường trong niên vụ 2026/27, còn sản lượng vùng Trung Nam Brazil đến giữa tháng 12 giảm 7,7% so với cùng kỳ.",
      "sources": [
        {
          "name": "Barchart 30/12",
          "url": "https://www.barchart.com/story/news/9483710/sugar-prices-fall-on-weakness-in-the-brazilian-real-and-crude-oil"
        }
      ]
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Cotton",
      "price": "CT",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Bông hồi phục kỹ thuật sau đợt giảm mạnh những phiên trước, dù dầu thô giảm và USD mạnh lên.",
      "risk": "Nhịp tăng có thể chỉ là điều chỉnh ngắn trong xu hướng yếu. Các quỹ tiếp tục giảm vị thế mua ròng, bớt 1.756 hợp đồng trong tuần đến 28/12.",
      "sources": [
        {
          "name": "Pro Farmer 30/12",
          "url": "https://www.profarmer.com/news/after-bell/after-bell-wheat-holds-pressure-moves-lower-corn-soybeans"
        },
        {
          "name": "Barchart 30/12",
          "url": "https://www.barchart.com/story/news/9486340/cotton-rallies-back-on-wednesday"
        }
      ]
    }
  ]
};
