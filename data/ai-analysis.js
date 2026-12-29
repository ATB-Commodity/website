// Phần chữ của mục "Nhận định từ ATB Commodity". Tác vụ hẹn giờ "nhan-dinh-atb" của Claude viết lại mỗi sáng thứ 3 đến thứ 7, không qua duyệt; phải qua check_ai_analysis.py mới được đăng.
// Giá, biểu đồ, hỗ trợ/kháng cự, xu hướng: tự cập nhật trong data/ai-prices.js theo mã "price". Vì vậy không viết mức giá vào note/risk.
// date: ngày viết phần chữ, hiện cạnh "Tin tác động". items rỗng thì cả mục tự ẩn.
// manualPrice: dùng cho Robusta, tác vụ đọc từ Barchart vì Yahoo không có mã này.
window.AI_ANALYSIS = {
  "draft": false,
  "date": "2026-12-24",
  "items": [
    {
      "group": "Kim loại",
      "name": "Bạc Micro",
      "price": "SI",
      "unit": "USD/oz",
      "decimals": 2,
      "note": "USD suy yếu và Mỹ – Trung gia hạn đình chiến thương mại hỗ trợ giá bạc.",
      "risk": "Thanh khoản mỏng dịp lễ có thể khuếch đại biến động. USD yếu thêm có thể kéo dài nhịp hồi.",
      "sources": [
        {
          "name": "MXV 25/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/gia-bac-bat-tang-23percent-bong-truot-day-hai-tuan-truoc-ky-nghi-giang-sinh"
        }
      ]
    },
    {
      "group": "Kim loại",
      "name": "Đồng Micro",
      "price": "HG",
      "unit": "USD/lb",
      "decimals": 4,
      "note": "Đồng dồn về Mỹ trước khả năng áp thuế đã đưa tồn kho tại Mỹ vượt 1 triệu tấn.",
      "risk": "Tồn kho Thượng Hải rất thấp (khoảng 30.000 tấn đầu tháng 12) có thể đẩy giá tăng.",
      "sources": [
        {
          "name": "MXV 10/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/thi-truong-hang-hoa-phan-hoa-gia-dong-tang-manh-lua-mi-cham-day"
        },
        {
          "name": "MXV 25/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/gia-bac-bat-tang-23percent-bong-truot-day-hai-tuan-truoc-ky-nghi-giang-sinh"
        }
      ]
    },
    {
      "group": "Kim loại",
      "name": "Bạch Kim",
      "price": "PL",
      "unit": "USD/oz",
      "decimals": 1,
      "note": "Bạch kim đi cùng chiều với phần lớn nhóm kim loại khi USD hạ nhiệt.",
      "risk": "Lợi suất trái phiếu Mỹ 10 năm quanh 5,04% vẫn gây sức ép lên kim loại quý.",
      "sources": [
        {
          "name": "MXV 25/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/gia-bac-bat-tang-23percent-bong-truot-day-hai-tuan-truoc-ky-nghi-giang-sinh"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Ngô",
      "price": "ZC",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "USDA hạ dự báo xuất khẩu ngô Mỹ và nâng tồn kho cuối vụ lên 1,858 tỷ giạ.",
      "risk": "Bán hàng xuất khẩu tuần đến 17/12 đạt 80,2 triệu giạ, vượt dự đoán. Nhu cầu tiếp tục mạnh có thể giúp giá hồi phục.",
      "sources": [
        {
          "name": "Total Farm Marketing 24/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-24-2026/"
        },
        {
          "name": "AgriNews 26/12",
          "url": "https://www.agrinews-pubs.com/business/2026/12/26/usda-lowers-corn-export-projection/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Đậu Tương",
      "price": "ZS",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "Khô nóng tại miền Trung và Đông Bắc Brazil khiến nhiều tổ chức hạ dự báo sản lượng.",
      "risk": "Mưa được dự báo cải thiện ở miền Bắc Brazil. Nhu cầu Trung Quốc còn yếu, nhập khẩu tháng 11 giảm 2 triệu tấn so với cùng kỳ.",
      "sources": [
        {
          "name": "MXV 22/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/sac-xanh-bao-phu-nong-san-mxv-index-noi-dai-da-tang-4-phien-lien-tiep"
        },
        {
          "name": "Total Farm Marketing 24/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-24-2026/"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Khô Đậu Tương",
      "price": "ZM",
      "unit": "USD/tấn ngắn",
      "decimals": 1,
      "note": "Đơn hàng 232.000 tấn của Mỹ sang Philippines và thời tiết Brazil hỗ trợ giá.",
      "risk": "Giá phụ thuộc nhiều vào dự báo mưa tại Brazil và dễ biến động hai chiều khi thanh khoản mỏng.",
      "sources": [
        {
          "name": "MXV 22/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/sac-xanh-bao-phu-nong-san-mxv-index-noi-dai-da-tang-4-phien-lien-tiep"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Dầu Đậu Tương",
      "price": "ZL",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Tồn kho dầu đậu Mỹ tháng 11 ở mức cao nhất 5 tháng, kìm hãm đà tăng.",
      "risk": "Giá thường chịu ảnh hưởng từ dầu thô. Căng thẳng Trung Đông có thể làm giá đổi hướng nhanh.",
      "sources": [
        {
          "name": "MXV 22/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/sac-xanh-bao-phu-nong-san-mxv-index-noi-dai-da-tang-4-phien-lien-tiep"
        },
        {
          "name": "DTN 24/12",
          "url": "https://www.dtnpf.com/agriculture/web/ag/news/world-policy/article/2026/12/24/oil-ends-christmas-week-lower-amid"
        }
      ]
    },
    {
      "group": "Nông sản",
      "name": "Lúa Mỳ",
      "price": "ZW",
      "unit": "cent/giạ",
      "decimals": 2,
      "note": "IKAR nâng dự báo xuất khẩu lúa mỳ Nga lên 40,5 triệu tấn, làm tăng cạnh tranh từ Biển Đen.",
      "risk": "Các quỹ đang bán ròng lớn, nên mua bù có thể đẩy giá bật mạnh. Nga cũng chưa chốt thuế và hạn ngạch xuất khẩu 2027.",
      "sources": [
        {
          "name": "Total Farm Marketing 24/12",
          "url": "https://www.totalfarmmarketing.com/tfm-midday-update-12-24-2026/"
        },
        {
          "name": "Total Farm Marketing (sáng 24/12)",
          "url": "https://www.totalfarmmarketing.com/tfm-morning-update-12-24-2026/"
        },
        {
          "name": "MXV 21/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/nga-can-nhac-gia-han-thue-xuat-khau-ngu-coc-0percent-den-het-quy-i2027"
        }
      ]
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Robusta",
      "unit": "USD/tấn",
      "decimals": 0,
      "note": "Các quỹ đang bán ròng ở mức cao nhất hơn 6 năm, nên hoạt động mua bù có thể hỗ trợ giá.",
      "risk": "USDA dự báo sản lượng Việt Nam đạt kỷ lục 33,2 triệu bao. Sau chuỗi phiên tăng liên tiếp, áp lực chốt lời có thể xuất hiện.",
      "sources": [
        {
          "name": "MXV 24/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/nang-luong-gay-suc-ep-len-mxv-index-bat-chap-ca-phe-tang-hon-5percent"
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
      "note": "Ấn Độ cho nhập khẩu đường thô miễn thuế đến hết 7/2027, có thể làm tăng nhu cầu nhập khẩu.",
      "risk": "Sản lượng Ấn Độ được dự báo giảm 5,4% và El Niño mạnh có thể thắt chặt nguồn cung, kéo giá hồi phục.",
      "sources": [
        {
          "name": "MXV 15/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/gia-bac-lao-doc-gia-duong-khoi-sac-mxv-index-lui-ve-2443-diem"
        }
      ]
    },
    {
      "group": "Nguyên liệu công nghiệp",
      "name": "Cotton",
      "price": "CT",
      "unit": "cent/lb",
      "decimals": 2,
      "note": "Bán hàng xuất khẩu Mỹ trong tuần đến 17/12 chỉ đạt 55.668 kiện, thấp thứ hai từ đầu niên vụ.",
      "risk": "Tồn kho bông toàn cầu được dự báo xuống thấp nhất kể từ niên vụ 2011–2012, có thể hỗ trợ giá.",
      "sources": [
        {
          "name": "MXV 25/12",
          "url": "https://mxv.com.vn/vi/tin-tuc/gia-bac-bat-tang-23percent-bong-truot-day-hai-tuan-truoc-ky-nghi-giang-sinh"
        }
      ]
    }
  ]
};
