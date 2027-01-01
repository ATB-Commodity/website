// Phần chữ của mục "Nhận định từ ATB Commodity". Tác vụ hẹn giờ "nhan-dinh-atb" của Claude viết lại mỗi sáng thứ 3 đến thứ 7, không qua duyệt; phải qua check_ai_analysis.py mới được đăng.
// Giá, biểu đồ, hỗ trợ/kháng cự, xu hướng: tự cập nhật trong data/ai-prices.js theo mã "price". Vì vậy không viết mức giá vào note/risk.
// date: ngày viết phần chữ, hiện cạnh "Tin tác động". items rỗng thì cả mục tự ẩn.
// manualPrice: dùng cho Robusta, tác vụ đọc từ Barchart vì Yahoo không có mã này.
window.AI_ANALYSIS = {
  "draft": false,
  "date": "2027-01-01",
  "items": [
    {
      "group": "Kim loại",
      "name": "Bạc Micro",
      "price": "SI",
      "unit": "USD/oz",
      "decimals": 2,
      "note": "Bạc bật tăng mạnh trong phiên 31/12 cùng nhịp hồi phục của vàng, vốn được hỗ trợ bởi lực mua kỹ thuật và điều chỉnh vị thế cuối năm, dù USD mạnh lên.",
      "risk": "Thị trường đang tính đến khả năng Fed tăng thêm 0,25 điểm % trong tháng 1. Lo ngại kinh tế chậm lại cũng có thể làm yếu nhu cầu bạc công nghiệp.",
      "sources": [
        {
          "name": "GoldStockCanada 31/12",
          "url": "https://goldstockcanada.com/news/post-market-summary-for-precious-metals-december-31-2026-3531"
        },
        {
          "name": "Trading Economics 31/12",
          "url": "https://tradingeconomics.com/commodity/silver"
        }
      ]
    },
    {
      "group": "Kim loại",
      "name": "Đồng Micro",
      "price": "HG",
      "unit": "USD/lb",
      "decimals": 4,
      "note": "Đồng COMEX tăng vọt trong phiên 31/12 sau khi Mỹ công bố thuế 15% với đồng tinh luyện nhập khẩu từ 1/1/2027, dự kiến lên 30% từ đầu năm 2028.",
      "risk": "Mỹ đang có khoảng 1,7 triệu tấn đồng tinh luyện tồn kho, tương đương một năm tiêu thụ. Nếu lượng hàng này được bán ra, đà tăng của giá có thể bị kìm lại.",
      "sources": [
        {
          "name": "CTOL Digital 31/12",
          "url": "https://www.ctol.digital/news/trump-refined-copper-tariffs-comex-lme-premium-us-stockpiles/"
        }
      ]
    },
    {
      "group": "Kim loại",
      "name": "Bạch Kim",
      "price": "PL",
      "unit": "USD/oz",
      "decimals": 1,
      "note": "Bạch kim tăng mạnh trong phiên 31/12 nhờ kỳ vọng thiếu cung trở lại: WPIC dự báo thị trường thiếu 279.000 ounce năm 2027, sau khi dư 468.000 ounce năm 2026.",
      "risk": "Chỉ báo RSI cho thấy giá đã vào vùng quá mua, còn thanh khoản cuối năm mỏng. Lãi suất Mỹ cao, USD mạnh và doanh số ô tô Trung Quốc yếu cũng là sức ép.",
      "sources": [
        {
          "name": "Trading Economics 31/12",
          "url": "https://tradingeconomics.com/commodity/platinum"
        },
        {
          "name": "GoldStockCanada 31/12",
          "url": "https://goldstockcanada.com/news/post-market-summary-for-precious-metals-december-31-2026-3531"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Ngô",
      "price": "ZC",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Ngô giảm nhẹ trong phiên 31/12 do quỹ đầu tư bán ra và lực bán kỹ thuật. Doanh số xuất khẩu tuần của Mỹ đạt 1,32 triệu tấn, giảm 35% so với tuần trước.",
      "risk": "Thời tiết ở một số vùng Nam Mỹ gây lo ngại cho diện tích ngô vụ hai của Brazil. Báo cáo cung cầu ngày 12/1 của USDA có thể làm giá biến động.",
      "sources": [
        {
          "name": "Brownfield 31/12",
          "url": "https://brownfieldagnews.com/news/soybeans-see-gains-in-last-session-of-2026/"
        },
        {
          "name": "Total Farm Marketing 31/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-31-2026/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Đậu Tương",
      "price": "ZS",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Đậu tương tăng trong phiên 31/12 nhờ dầu đậu và dầu thô đi lên. Mỹ bán thêm 123.000 tấn cho khách chưa công bố, doanh số xuất khẩu tuần cũng hồi phục.",
      "risk": "Tổng lượng bán công bố trong hai ngày là 462.000 tấn, thấp hơn mức 700.000 tấn thị trường đồn đoán. USD mạnh cũng có thể cản trở xuất khẩu của Mỹ.",
      "sources": [
        {
          "name": "Brownfield 31/12",
          "url": "https://brownfieldagnews.com/news/soybeans-see-gains-in-last-session-of-2026/"
        },
        {
          "name": "Pro Farmer 31/12",
          "url": "https://www.profarmer.com/news/after-bell/after-bell-soybeans-notch-gains-supported-soy-oil"
        },
        {
          "name": "Total Farm Marketing 31/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-31-2026/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Khô Đậu Tương",
      "price": "ZM",
      "unit": "USD/tấn ngắn",
      "decimals": 1,
      "note": "Khô đậu gần như đi ngang trong phiên 31/12 khi nhà đầu tư điều chỉnh vị thế cuối năm, không theo đà tăng của đậu tương và dầu đậu.",
      "risk": "Một số vùng miền Đông và Đông Bắc Brazil được dự báo ít mưa sang tuần tới. Nếu thời tiết cải thiện, nỗi lo nguồn cung sẽ giảm và gây áp lực lên giá.",
      "sources": [
        {
          "name": "Brownfield 31/12",
          "url": "https://brownfieldagnews.com/news/soybeans-see-gains-in-last-session-of-2026/"
        },
        {
          "name": "Pro Farmer 31/12",
          "url": "https://www.profarmer.com/news/after-bell/after-bell-soybeans-notch-gains-supported-soy-oil"
        },
        {
          "name": "Total Farm Marketing 31/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-31-2026/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Dầu Đậu Tương",
      "price": "ZL",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Dầu đậu tăng trong phiên 31/12 theo dầu thô, khi dầu WTI tăng gần 6% sau tin Mỹ cân nhắc nối lại các cuộc tấn công Iran.",
      "risk": "Đà tăng dựa nhiều vào dầu thô và tin địa chính trị, nên giá có thể đảo chiều nếu căng thẳng hạ nhiệt. USD mạnh lên cũng là yếu tố bất lợi.",
      "sources": [
        {
          "name": "Pro Farmer 31/12",
          "url": "https://www.profarmer.com/news/after-bell/after-bell-soybeans-notch-gains-supported-soy-oil"
        },
        {
          "name": "Brownfield 31/12",
          "url": "https://brownfieldagnews.com/news/soybeans-see-gains-in-last-session-of-2026/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Lúa Mỳ",
      "price": "ZW",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Lúa mỳ giảm trong phiên 31/12 do USD mạnh lên, lệnh ngừng bắn dịp năm mới ở Biển Đen và doanh số xuất khẩu tuần của Mỹ giảm 35%.",
      "risk": "Lệnh ngừng bắn chỉ là tạm thời và được đánh giá ít tác động tới thương mại nông sản Biển Đen. Giá một số loại lúa mỳ Mỹ cũng đã cạnh tranh hơn.",
      "sources": [
        {
          "name": "Brownfield 31/12",
          "url": "https://brownfieldagnews.com/news/soybeans-see-gains-in-last-session-of-2026/"
        },
        {
          "name": "Pro Farmer 31/12",
          "url": "https://www.profarmer.com/news/after-bell/after-bell-soybeans-notch-gains-supported-soy-oil"
        },
        {
          "name": "Total Farm Marketing 31/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-31-2026/"
        }
      ]
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Robusta",
      "unit": "USD/tấn",
      "decimals": 0,
      "note": "Robusta hồi phục trong phiên 31/12 nhờ hoạt động mua bù, khi tồn kho trên sàn ICE xuống thấp nhất một tháng, còn 5.862 lô.",
      "risk": "Nguồn cung Việt Nam vẫn là sức ép: USDA dự báo sản lượng kỷ lục 33,2 triệu bao, xuất khẩu 11 tháng tăng 18,3%. Mưa nhiều gần đây ở Tây Nguyên cũng có lợi cho cây.",
      "sources": [
        {
          "name": "Barchart 31/12",
          "url": "https://www.barchart.com/story/news/9497815/robusta-coffee-rebounds-as-ice-inventories-fall"
        },
        {
          "name": "Barchart (giá)",
          "url": "https://www.barchart.com/futures/quotes/RMH27/technical-analysis"
        }
      ],
      "tradingview": "BLACKBULL:ROBUSTA",
      "manualPrice": {
        "contract": "3/2027",
        "date": "2026-12-31",
        "trend": "Trung tính",
        "close": 2849,
        "change": 0.53,
        "sma20": 2790,
        "sma50": 2973,
        "support": 2564,
        "resistance": 2937
      }
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Đường 11",
      "price": "SB",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Đường nhích lên trong phiên 31/12 nhờ mua bù khi dầu thô tăng mạnh. Dầu cao hơn khuyến khích nhà máy dùng thêm mía để sản xuất ethanol thay vì đường.",
      "risk": "Sản lượng đường Ấn Độ từ tháng 10 đến hết tháng 12 đạt 14,16 triệu tấn, tăng 19% so với cùng kỳ. Nguồn cung tốt hơn có thể gây áp lực lên giá.",
      "sources": [
        {
          "name": "Barchart 31/12",
          "url": "https://www.barchart.com/story/news/9497837/sugar-prices-supported-by-strength-in-crude-oil"
        }
      ]
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Cotton",
      "price": "CT",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Bông giảm nhẹ trong phiên 31/12 sau khi doanh số xuất khẩu tuần của Mỹ chỉ đạt khoảng 24.400 kiện, thấp nhất từ đầu niên vụ.",
      "risk": "Lượng bông Mỹ giao đi trong tuần tăng 5,32% so với tuần trước và dầu thô tăng mạnh. Đây là các yếu tố có thể hỗ trợ giá.",
      "sources": [
        {
          "name": "Barchart 31/12",
          "url": "https://www.barchart.com/story/news/9499813/cotton-posts-mixed-trade-to-close-the-year"
        },
        {
          "name": "Pro Farmer 31/12",
          "url": "https://www.profarmer.com/news/after-bell/after-bell-soybeans-notch-gains-supported-soy-oil"
        }
      ]
    }
  ]
};
