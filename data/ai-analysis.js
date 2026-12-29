// Phần chữ của mục "Nhận định từ ATB Commodity". Tác vụ hẹn giờ "nhan-dinh-atb" của Claude viết lại mỗi sáng thứ 3 đến thứ 7, không qua duyệt; phải qua check_ai_analysis.py mới được đăng.
// Giá, biểu đồ, hỗ trợ/kháng cự, xu hướng: tự cập nhật trong data/ai-prices.js theo mã "price". Vì vậy không viết mức giá vào note/risk.
// date: ngày viết phần chữ, hiện cạnh "Tin tác động". items rỗng thì cả mục tự ẩn.
// manualPrice: dùng cho Robusta, tác vụ đọc từ Barchart vì Yahoo không có mã này.
window.AI_ANALYSIS = {
  "draft": false,
  "date": "2026-12-29",
  "items": [
    {
      "group": "Kim loại",
      "name": "Bạc Micro",
      "price": "SI",
      "unit": "USD/oz",
      "decimals": 2,
      "note": "Lãi suất Mỹ cao, USD mạnh lên và nhu cầu công nghiệp kém khả quan tại Trung Quốc gây sức ép lên giá bạc.",
      "risk": "Thị trường đã nghiêng nhiều về khả năng Fed tăng lãi suất cuối tháng 1. Nếu dữ liệu Mỹ yếu đi làm kỳ vọng này giảm, giá bạc có thể hồi phục.",
      "sources": [
        {
          "name": "MXV 29/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/sac-do-bao-trum-thi-truong-hang-hoa-phien-mo-cua-lai-gia-bac-va-bong-cung-lao-doc"
        }
      ]
    },
    {
      "group": "Kim loại",
      "name": "Đồng Micro",
      "price": "HG",
      "unit": "USD/lb",
      "decimals": 4,
      "note": "USD mạnh lên và lợi suất trái phiếu Mỹ ở mức cao khiến đồng đắt hơn với người mua ngoài Mỹ, kéo giá giảm.",
      "risk": "Một mỏ của Anglo American tại Chile tạm ngừng khai thác 15 ngày làm việc từ 24/12. Gián đoạn kéo dài có thể hỗ trợ giá.",
      "sources": [
        {
          "name": "Rio Times 28/12",
          "url": "https://www.riotimesonline.com/copper-markets-latam-monday-december-28-2026/"
        },
        {
          "name": "DailyForex 28/12",
          "url": "https://www.dailyforex.com/forex-technical-analysis/2026/12/copper-forecast-28-december-2026/253207"
        }
      ]
    },
    {
      "group": "Kim loại",
      "name": "Bạch Kim",
      "price": "PL",
      "unit": "USD/oz",
      "decimals": 1,
      "note": "Hội đồng Đầu tư Bạch kim Thế giới (WPIC) ước tính năm 2026 dư cung 468.000 ounce, trái với dự báo thiếu hụt hồi tháng 5. Kỳ vọng Fed tăng lãi suất cũng gây áp lực.",
      "risk": "WPIC dự báo thị trường thiếu hụt trở lại 279.000 ounce trong năm 2027, nhưng điều này phụ thuộc vào việc dòng tiền đầu tư quay lại.",
      "sources": [
        {
          "name": "Startup Fortune 29/12",
          "url": "https://startupfortune.com/platinum-is-ending-2026-under-half-its-peak-as-a-shortage-turns-to-surplus/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Ngô",
      "price": "ZC",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Quỹ bán ra và lo ngại thương mại Mỹ – Trung kéo giá ngô giảm. Ông Trump nói kế hoạch Trung Quốc tăng mua nông sản Mỹ đã đổ vỡ.",
      "risk": "Các quỹ đang bán ròng 227.812 hợp đồng, nhiều nhất từ tháng 8/2024, nên hoạt động mua bù có thể khiến giá bật lên.",
      "sources": [
        {
          "name": "Brownfield 28/12",
          "url": "https://brownfieldagnews.com/news/soybeans-corn-wheat-see-pressure-monday/"
        },
        {
          "name": "Barchart 28/12",
          "url": "https://finance.yahoo.com/markets/commodities/articles/grain-cotton-futures-hit-hard-154304474.html"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Đậu Tương",
      "price": "ZS",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Giá giảm do lo Trung Quốc bớt mua nông sản Mỹ và dự báo khả năng mưa ở Brazil cải thiện từ đầu tháng 1.",
      "risk": "Khô nóng có thể đã gây thiệt hại cho một phần vụ đậu Brazil. Chuyên gia Michael Cordonnier hạ dự báo sản lượng xuống 178 triệu tấn, thấp hơn mức 186 triệu tấn của USDA.",
      "sources": [
        {
          "name": "Total Farm Marketing 28/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-28-2026/"
        },
        {
          "name": "Brownfield 28/12",
          "url": "https://brownfieldagnews.com/news/soybeans-corn-wheat-see-pressure-monday/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Khô Đậu Tương",
      "price": "ZM",
      "unit": "USD/tấn ngắn",
      "decimals": 1,
      "note": "Khô đậu giảm cùng đậu tương, thêm áp lực khi nhà đầu tư điều chỉnh chênh lệch giá giữa khô đậu và dầu đậu.",
      "risk": "Cây trồng tại một số vùng Nam Mỹ vẫn có thể chịu khô nóng trước khi mưa về, đây là yếu tố có thể hỗ trợ giá.",
      "sources": [
        {
          "name": "Brownfield 28/12",
          "url": "https://brownfieldagnews.com/news/soybeans-corn-wheat-see-pressure-monday/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Dầu Đậu Tương",
      "price": "ZL",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Dầu đậu nhích nhẹ, đi ngược đậu tương, nhờ hoạt động điều chỉnh chênh lệch giá giữa dầu đậu và khô đậu.",
      "risk": "Dầu thô và đậu tương cùng giảm trong phiên 28/12. Nếu hai thị trường này yếu thêm, dầu đậu có thể khó giữ đà.",
      "sources": [
        {
          "name": "Brownfield 28/12",
          "url": "https://brownfieldagnews.com/news/soybeans-corn-wheat-see-pressure-monday/"
        },
        {
          "name": "Brownfield (giá đóng cửa 28/12)",
          "url": "https://brownfieldagnews.com/news/closing-grain-and-livestock-futures-december-28-2026/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Lúa Mỳ",
      "price": "ZW",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Lúa mỳ giảm theo ngô và đậu tương. USD mạnh lên và lượng kiểm định xuất khẩu Mỹ thấp hơn cả tuần trước lẫn cùng kỳ gây thêm áp lực.",
      "risk": "Xung đột Nga – Ukraine tiếp diễn sau đợt ngừng bắn Giáng sinh, tiếp tục hạn chế xuất khẩu qua Biển Đen và có thể hỗ trợ giá.",
      "sources": [
        {
          "name": "Brownfield 28/12",
          "url": "https://brownfieldagnews.com/news/soybeans-corn-wheat-see-pressure-monday/"
        },
        {
          "name": "Total Farm Marketing 28/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-28-2026/"
        }
      ]
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Robusta",
      "unit": "USD/tấn",
      "decimals": 0,
      "note": "London nghỉ lễ ngày 28/12. Trước kỳ nghỉ, giá tăng chủ yếu do lo ngại các quỹ mua bù, khi vị thế bán ròng ở mức cao nhất hơn 6 năm.",
      "risk": "Nguồn cung Việt Nam dồi dào: USDA dự báo sản lượng kỷ lục 33,2 triệu bao, xuất khẩu tháng 11 tăng 15%. Áp lực chốt lời có thể xuất hiện sau chuỗi phiên tăng.",
      "sources": [
        {
          "name": "MXV 24/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/nang-luong-gay-suc-ep-len-mxv-index-bat-chap-ca-phe-tang-hon-5percent"
        },
        {
          "name": "Reuters/Maritime Professional 28/12",
          "url": "https://maritimeprofessional.com/news/coffee-futures-fall-from-eight-425324"
        },
        {
          "name": "Barchart",
          "url": "https://www.barchart.com/futures/quotes/RMH27/technical-analysis"
        }
      ],
      "tradingview": "BLACKBULL:ROBUSTA",
      "manualPrice": {
        "contract": "3/2027",
        "date": "2026-12-24",
        "trend": "Trung tính",
        "close": 2889,
        "change": 1.12,
        "sma20": 2800,
        "sma50": 3007,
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
      "note": "Đồng real Brazil yếu đi khuyến khích xuất khẩu, trong khi sản lượng đường Brazil nửa cuối tháng 11 tăng 74% so với cùng kỳ, kéo giá giảm.",
      "risk": "Ấn Độ có thể nhập 2–3 triệu tấn đường trong niên vụ 2026/27 và El Niño mạnh đe dọa sản lượng, có thể hỗ trợ giá.",
      "sources": [
        {
          "name": "Barchart/Nasdaq 28/12",
          "url": "https://www.nasdaq.com/articles/sugar-prices-fall-brazilian-real-weakness"
        }
      ]
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Cotton",
      "price": "CT",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Bông giảm mạnh khi các quỹ đóng bớt vị thế mua, xuất khẩu Mỹ chậm lại và triển vọng thương mại Mỹ – Trung xấu đi.",
      "risk": "Tồn kho bông toàn cầu cuối kỳ được dự báo xuống thấp nhất 15 năm, có thể hỗ trợ giá về trung hạn.",
      "sources": [
        {
          "name": "MXV 29/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/sac-do-bao-trum-thi-truong-hang-hoa-phien-mo-cua-lai-gia-bac-va-bong-cung-lao-doc"
        },
        {
          "name": "Barchart 28/12",
          "url": "https://finance.yahoo.com/markets/commodities/articles/grain-cotton-futures-hit-hard-154304474.html"
        }
      ]
    }
  ]
};
