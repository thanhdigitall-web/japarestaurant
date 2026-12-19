(() => {
  "use strict";

  // =========================================================================
  // CẤU HÌNH NHÀ HÀNG JAPA (Chủ quán có thể sửa trực tiếp ở đây hoặc trong UI)
  // =========================================================================
  const DEFAULT_CONFIG = {
    restaurantName: "JAPA RESTAURANT",
    address: "187 Đường 30 Tháng 4, P. Hòa Cường Bắc, Q. Hải Châu, Đà Nẵng",
    hours: "10:00 – 23:00",
    zaloPhone: "0357752290",
    grabUrl: "https://dineout.grab.com/vn/vi/restaurants/sushi-japa--5-C7VHJCBVFEVKNT",
    shopeeUrl: "https://shopeefood.vn/da-nang/japa-sushi-187-duong-30-4",
    facebookUrl: "https://www.facebook.com/japarestaurantdanang",
    fanpageUtmUrl: "https://www.facebook.com/japarestaurantdanang?utm_source=website&utm_medium=reservation&utm_campaign=datban",
    messengerUrl: "https://m.me/japarestaurantdanang",
    fanpageBookingUrl: "https://m.me/japarestaurantdanang?ref=datban_web",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=JAPA+Restaurant+187+Duong+30+Thang+4+Hai+Chau+Da+Nang",
    googleMapsEmbedUrl: "https://maps.google.com/maps?q=187+Duong+30+Thang+4,+Hoa+Cuong+Bac,+Hai+Chau,+Da+Nang&hl=vi&z=17&output=embed",
    googleReviewUrl: "https://www.google.com/maps/search/?api=1&query=JAPA+Restaurant+187+Duong+30+Thang+4+Hai+Chau+Da+Nang", // Có thể dán trực tiếp link g.page/r/.../review từ Google Business Profile của quán
    tripadvisorUrl: "https://www.tripadvisor.com/Restaurant_Review-g298085-d34668738-Reviews-JAPA_Restaurant_Sushi_Nu_ng-Da_Nang.html",
    reviewRating: "5.0",
    reviewCountLabel: "320+",
    webhookUrl: "", // Dán URL Web App từ Google Apps Script (file google-apps-script-webhook.gs) để lưu đơn + đo lường click về Sheet & báo cáo hàng tháng qua email
    analyticsWebhookUrl: "", // Để trống nếu dùng chung URL với webhookUrl ở trên
    reportEmail: "japavn2025@gmail.com",
    bankId: "TCB",
    bankName: "Techcombank",
    accountNo: "11007788",
    accountName: "CONG TY TNHH JAPA HOLDINGS",
    fallbackQrImage: "./assets/qr-japa-techcombank.jpg",
    customQrDataUrl: ""
  };

  const BANK_LABELS = {
    VCB: "Vietcombank",
    TCB: "Techcombank",
    MB: "MB Bank",
    BIDV: "BIDV",
    ICB: "VietinBank",
    ACB: "ACB",
    TPB: "TPBank",
    VPB: "VPBank",
    STB: "Sacombank",
    VIB: "VIB",
    HDB: "HDBank",
    MSB: "MSB",
    SHB: "SHB",
    OCB: "OCB"
  };

  const STORAGE_CFG_KEY = "japa_restaurant_config_v2";
  const STORAGE_DRAFT_KEY = "japa_draft_state_v1";
  const STORAGE_VISITOR_KEY = "japa_visitor_id_v1";
  const STORAGE_ANALYTICS_KEY = "japa_analytics_stats_v1";
  const SESSION_PV_KEY = "japa_session_pv_v1";

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_CFG_KEY);
      if (!saved) return { ...DEFAULT_CONFIG };
      return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  }

  let restaurantConfig = loadConfig();

  // =========================================================================
  // ĐA NGÔN NGỮ GIAO DIỆN (VI / JP / EN)
  // =========================================================================
  const UI_TEXT = {
    vi: {
      nav_original: "Menu ảnh gốc",
      nav_map: "Bản đồ",
      nav_reserve: "Đặt bàn",
      nav_menu: "Thực đơn",
      hero_review_sub: "đánh giá thực khách · Xem bản đồ",
      hero_open_status: "Đang mở cửa · 10:00 – 23:00",
      ny_2027_badge: "Chúc Mừng Năm Mới 2027 · 迎春",
      qr_google_btn: "Mã QR Đánh giá GG",
      qr_tripadvisor_btn: "Mã QR TripAdvisor",
      map_btn_qr_reviews: "Mã QR Đánh giá",
      rev_qr_title: "Quét mã QR đánh giá JAPA Restaurant",
      rev_qr_gg_title: "Đánh giá Google Maps",
      rev_qr_gg_desc: "Quét mã QR bằng camera điện thoại để xem hoặc gửi đánh giá JAPA trên Google.",
      rev_qr_ta_title: "Đánh giá TripAdvisor",
      rev_qr_ta_desc: "Quét mã QR để tìm và gửi đánh giá JAPA Restaurant trên TripAdvisor.",
      rev_qr_open_gg: "Mở đánh giá Google ↗",
      rev_qr_open_ta: "Mở TripAdvisor ↗",
      jp_craft_fresh: "Tươi mỗi ngày",
      jp_craft_grill: "Than hoa & Wagyu A5",
      jp_craft_sake: "Sake & Cocktail",
      jp_craft_omotenashi: "Hiếu khách chuẩn Nhật",
      map_eyebrow: "アクセス · GOOGLE MAPS & ĐÁNH GIÁ",
      map_title: "Bản đồ & Đánh giá thực khách",
      map_sub: "Tọa lạc tại trung tâm Hải Châu, Đà Nẵng — dễ tìm, có chỗ đậu xe thuận tiện.",
      map_btn_directions: "Chỉ đường trên Google Maps ↗",
      map_btn_review: "Xem đánh giá ↗",
      map_highlight_1: "Sashimi cá hồi, cá ngừ & sò điệp cắt tươi mỗi ngày",
      map_highlight_2: "Không gian ấm cúng đậm chất Nhật cho gia đình & hẹn hò",
      map_highlight_3: "Phục vụ tận tâm theo tinh thần hiếu khách Omotenashi",
      hero_subline: "Sushi, Sashimi tươi sống, Wagyu A5 & Món nướng Nhật Bản",
      hero_desc:
        "Xem thực đơn đầy đủ kèm giá, chọn món thanh toán bằng mã QR tại bàn hoặc đặt bàn trực tiếp qua Fanpage của nhà hàng.",
      hero_cta_menu: "Xem thực đơn",
      hero_cta_reserve: "Đặt bàn qua Fanpage",
      hero_cta_pages: "24 trang menu gốc",
      hero_cta_map: "Bản đồ nhà hàng",
      fact_hours_lbl: "Giờ mở cửa",
      fact_hotline_lbl: "Hotline & Zalo",
      fact_pay_lbl: "Thanh toán",
      fact_pay_val: "QR tại bàn & Quầy",
      menu_title: "Thực đơn JAPA",
      menu_vat_note: "* Giá chưa bao gồm VAT",
      search_placeholder: "Tìm món ăn (sashimi, wagyu, cuộn, udon...)",
      btn_qr_quick: "Mã QR thanh toán",
      tab_all: "Tất cả",
      tab_appetizers: "Khai vị",
      tab_sashimi: "Sashimi & Set",
      tab_sushi_rolls: "Sushi, Cuộn & Nigiri",
      tab_japa_bowl: "Japa Bowl & Cơm/Mì",
      tab_wagyu_grill: "Wagyu, Nướng & Xiên",
      tab_hotpot: "Lẩu & Món nhậu",
      tab_salad_dessert: "Salad & Tráng miệng",
      tab_drinks: "Đồ uống & Rượu",
      res_title: "Đặt bàn qua Fanpage JAPA",
      res_sub:
        "Nhập thông tin bên cạnh để tạo nội dung đặt bàn (kèm danh sách món đặt trước nếu có) và gửi trực tiếp về Fanpage Facebook của JAPA Restaurant.",
      res_addr_label: "Địa chỉ",
      res_hours_label: "Giờ mở cửa",
      res_fanpage_label: "Fanpage Facebook",
      res_zalo_label: "Zalo & Điện thoại",
      res_open_zalo_direct: "Mở Zalo (0357 752 290)",
      res_open_messenger_direct: "Nhắn Fanpage đặt bàn",
      form_name: "Họ và tên *",
      form_phone: "Số điện thoại *",
      form_date: "Ngày đến *",
      form_time: "Giờ đến *",
      form_guests: "Số khách *",
      form_area: "Khu vực bàn",
      form_note: "Ghi chú",
      form_submit_fanpage: "Gửi đặt bàn qua Fanpage",
      form_submit_zalo_alt: "Gửi qua Zalo",
      res_ready_title: "Đã lưu & sao chép thông tin đặt bàn",
      res_ready_hint: "Fanpage/Zalo không tự điền sẵn chữ — hãy bấm Dán (Ctrl+V) vào khung chat vừa mở để gửi cho nhà hàng.",
      btn_copy_msg: "Sao chép lại",
      btn_share_app: "Chia sẻ sang app",
      btn_open_zalo: "Mở Zalo",
      btn_open_messenger: "Nhắn Fanpage",
      btn_open_fanpage: "Mở Fanpage",
      orig_title: "Quyển menu ảnh gốc (24 trang)",
      orig_sub: "Nhấn vào mép trang hoặc nút điều hướng để lật xem từng trang như menu thật.",
      orig_open_viewer: "Phóng to",
      book_prev: "Trang trước",
      book_next: "Trang sau",
      tray_btn: "Món đã chọn",
      tray_title: "Đơn gọi món",
      tray_sub: "Kiểm tra món đã chọn và thanh toán qua QR",
      mode_dinein: "Tại bàn",
      mode_takeaway: "Mang về",
      mode_delivery: "Giao hàng",
      tray_est_total: "Tổng cộng",
      vat_short: "Giá chưa bao gồm VAT.",
      tray_pay_qr: "Thanh toán bằng mã QR",
      tray_clear: "Xóa hết",
      tray_copy: "Sao chép",
      tray_zalo: "Gửi Zalo",
      tray_messenger: "Messenger",
      pay_title: "Thanh toán đơn hàng",
      pay_tab_qr: "Chuyển khoản QR",
      pay_tab_cash: "Thanh toán tại quầy",
      pay_amount: "Số tiền",
      pay_order_code: "Mã đơn",
      pay_mode: "Hình thức",
      pay_confirm_zalo: "Đã chuyển khoản — Gửi bill qua Zalo",
      pay_confirm_messenger: "Gửi bill qua Messenger",
      pay_copy_receipt: "Sao chép chi tiết hóa đơn",
      cash_title: "Thanh toán tại quầy thu ngân",
      cash_desc:
        "Quý khách có thể thanh toán tiền mặt, thẻ hoặc quét QR trực tiếp tại quầy sau bữa ăn. Bấm nút bên dưới để gửi order trước cho nhân viên qua Zalo.",
      cash_send_zalo: "Gửi order qua Zalo",
      cash_send_messenger: "Gửi qua Messenger",
      back_top: "Lên đầu trang",
      add_btn: "+ Chọn món",
      empty_search: "Không tìm thấy món phù hợp."
    },
    jp: {
      nav_original: "原本メニュー",
      nav_map: "アクセス",
      nav_reserve: "席予約",
      nav_menu: "メニュー",
      hero_review_sub: "件の口コミ · マップを見る",
      hero_open_status: "営業中 · 10:00 – 23:00",
      ny_2027_badge: "謹賀新年 2027 · 明けましておめでとう",
      qr_google_btn: "Google口コミQR",
      qr_tripadvisor_btn: "TripAdvisor QR",
      map_btn_qr_reviews: "口コミQRコード",
      rev_qr_title: "JAPA Restaurant 口コミQRコード",
      rev_qr_gg_title: "Googleマップで評価",
      rev_qr_gg_desc: "スマホのカメラで読み取り、Googleマップの口コミ投稿・閲覧ができます。",
      rev_qr_ta_title: "TripAdvisorで評価",
      rev_qr_ta_desc: "QRコードを読み取り、TripAdvisorでJAPAを検索・評価できます。",
      rev_qr_open_gg: "Googleを開く ↗",
      rev_qr_open_ta: "TripAdvisorを開く ↗",
      jp_craft_fresh: "毎日直送",
      jp_craft_grill: "炭火・A5和牛",
      jp_craft_sake: "地酒・カクテル",
      jp_craft_omotenashi: "おもてなし",
      map_eyebrow: "アクセス · マップ＆評価",
      map_title: "アクセス・お客様の声",
      map_sub: "ダナン中心部ハイチャウ区、アクセス便利な好立地。",
      map_btn_directions: "Googleマップでルート検索 ↗",
      map_btn_review: "口コミを見る ↗",
      map_highlight_1: "サーモン・マグロ・ホタテの鮮度抜群な刺身",
      map_highlight_2: "ご家族やデートに最適な和のくつろぎ空間",
      map_highlight_3: "真心込めたおもてなしの接客",
      hero_subline: "新鮮な刺身・寿司・A5和牛・日本料理",
      hero_desc:
        "ダナン187 Đường 30 Tháng 4の日本料理店。QRコード決済でのご注文・Facebookページでの席予約に対応しています。",
      hero_cta_menu: "メニューを見る",
      hero_cta_reserve: "Facebookで予約する",
      hero_cta_pages: "原本メニュー24ページ",
      hero_cta_map: "アクセスマップ",
      fact_hours_lbl: "営業時間",
      fact_hotline_lbl: "Zalo・電話",
      fact_pay_lbl: "お支払い",
      fact_pay_val: "QR決済・レジ",
      menu_title: "メニュー",
      menu_vat_note: "※表示価格はVAT（付加価値税）別です",
      search_placeholder: "料理を検索 (刺身, 和牛, 寿司, うどん...)",
      btn_qr_quick: "QR決済",
      tab_all: "すべて",
      tab_appetizers: "前菜",
      tab_sashimi: "刺身 & セット",
      tab_sushi_rolls: "寿司・巻物・握り",
      tab_japa_bowl: "丼・ご飯・麺",
      tab_wagyu_grill: "和牛・焼肉・串焼き",
      tab_hotpot: "鍋・おつまみ",
      tab_salad_dessert: "サラダ・デザート",
      tab_drinks: "ドリンク・お酒",
      res_title: "Facebookページで席予約",
      res_sub:
        "必要事項をご入力いただくと、予約内容（事前注文含む）を作成し、JAPA RestaurantのFacebookページへ送信できます。",
      res_addr_label: "住所",
      res_hours_label: "営業時間",
      res_fanpage_label: "Facebookページ",
      res_zalo_label: "Zalo・電話",
      res_open_zalo_direct: "Zaloを開く (0357 752 290)",
      res_open_messenger_direct: "Facebookで予約メッセージ",
      form_name: "お名前 *",
      form_phone: "電話番号 *",
      form_date: "ご来店日 *",
      form_time: "ご来店時間 *",
      form_guests: "人数 *",
      form_area: "ご希望のお席",
      form_note: "備考",
      form_submit_fanpage: "Facebookページで予約を送信",
      form_submit_zalo_alt: "Zaloで送信",
      res_ready_title: "予約内容を保存・コピーしました",
      res_ready_hint: "開いたFacebook・Zaloチャットに貼り付けて送信してください。",
      btn_copy_msg: "再コピー",
      btn_share_app: "アプリへ共有",
      btn_open_zalo: "Zaloを開く",
      btn_open_messenger: "Messengerを開く",
      btn_open_fanpage: "Facebookページを開く",
      orig_title: "原本メニューブック（24ページ）",
      orig_sub: "ページをクリックまたはボタン操作で、本のようにめくってご覧いただけます。",
      orig_open_viewer: "拡大表示",
      book_prev: "前のページ",
      book_next: "次のページ",
      tray_btn: "注文リスト",
      tray_title: "ご注文内容",
      tray_sub: "ご注文の確認・QR決済",
      mode_dinein: "店内",
      mode_takeaway: "お持ち帰り",
      mode_delivery: "デリバリー",
      tray_est_total: "合計",
      vat_short: "表示価格にはVATが含まれません。",
      tray_pay_qr: "QRコードで支払う",
      tray_clear: "クリア",
      tray_copy: "コピー",
      tray_zalo: "Zalo送信",
      tray_messenger: "Messenger",
      pay_title: "お支払い",
      pay_tab_qr: "QR振込",
      pay_tab_cash: "レジでお支払い",
      pay_amount: "金額",
      pay_order_code: "注文番号",
      pay_mode: "ご利用形態",
      pay_confirm_zalo: "振込完了 — Zaloで連絡",
      pay_confirm_messenger: "Messengerで連絡",
      pay_copy_receipt: "明細をコピー",
      cash_title: "レジでのお支払い",
      cash_desc: "お食事後にレジにて現金・カード・QRでお支払いいただけます。",
      cash_send_zalo: "Zaloで注文を送信",
      cash_send_messenger: "Messengerで送信",
      back_top: "トップへ",
      add_btn: "+ 追加",
      empty_search: "該当する料理が見つかりません。"
    },
    en: {
      nav_original: "Original menu",
      nav_map: "Map",
      nav_reserve: "Reserve",
      nav_menu: "Menu",
      hero_review_sub: "guest reviews · View map",
      hero_open_status: "Open daily · 10:00 – 23:00",
      ny_2027_badge: "Happy New Year 2027 · 迎春",
      qr_google_btn: "Google Review QR",
      qr_tripadvisor_btn: "TripAdvisor QR",
      map_btn_qr_reviews: "Review QR Codes",
      rev_qr_title: "Scan QR to Review JAPA Restaurant",
      rev_qr_gg_title: "Review on Google Maps",
      rev_qr_gg_desc: "Scan with your phone camera to view or leave a Google review.",
      rev_qr_ta_title: "Review on TripAdvisor",
      rev_qr_ta_desc: "Scan to find and review JAPA Restaurant on TripAdvisor.",
      rev_qr_open_gg: "Open Google Reviews ↗",
      rev_qr_open_ta: "Open TripAdvisor ↗",
      jp_craft_fresh: "Fresh daily",
      jp_craft_grill: "Charcoal & A5 Wagyu",
      jp_craft_sake: "Sake & Cocktails",
      jp_craft_omotenashi: "Omotenashi",
      map_eyebrow: "LOCATION · GOOGLE MAPS & REVIEWS",
      map_title: "Directions & Guest Reviews",
      map_sub: "Located in central Hai Chau, Da Nang — easy access & convenient parking.",
      map_btn_directions: "Get Google Maps Directions ↗",
      map_btn_review: "Read Reviews ↗",
      map_highlight_1: "Daily fresh-cut Salmon, Tuna & Scallop Sashimi",
      map_highlight_2: "Warm Japanese ambiance for family dinners & dates",
      map_highlight_3: "Attentive Omotenashi hospitality",
      hero_subline: "Fresh Sashimi, Sushi, A5 Wagyu & Japanese Grill",
      hero_desc:
        "Browse our full menu with prices, pay at your table via QR code, or book a table directly via our Facebook Fanpage.",
      hero_cta_menu: "View menu",
      hero_cta_reserve: "Book via Fanpage",
      hero_cta_pages: "24 original pages",
      hero_cta_map: "Location & Map",
      fact_hours_lbl: "Hours",
      fact_hotline_lbl: "Hotline & Zalo",
      fact_pay_lbl: "Payment",
      fact_pay_val: "Table QR & Counter",
      menu_title: "JAPA Menu",
      menu_vat_note: "* Prices exclude VAT",
      search_placeholder: "Search dishes (sashimi, wagyu, roll, udon...)",
      btn_qr_quick: "Payment QR",
      tab_all: "All",
      tab_appetizers: "Appetizers",
      tab_sashimi: "Sashimi & Sets",
      tab_sushi_rolls: "Sushi, Rolls & Nigiri",
      tab_japa_bowl: "Japa Bowl & Noodles",
      tab_wagyu_grill: "Wagyu, BBQ & Skewers",
      tab_hotpot: "Hotpot & Izakaya",
      tab_salad_dessert: "Salad & Dessert",
      tab_drinks: "Drinks & Sake",
      res_title: "Reserve via Facebook Fanpage",
      res_sub:
        "Fill in your booking details to format a reservation message (including selected dishes) and send directly to JAPA Restaurant's Facebook Fanpage.",
      res_addr_label: "Address",
      res_hours_label: "Hours",
      res_fanpage_label: "Facebook Fanpage",
      res_zalo_label: "Zalo & Phone",
      res_open_zalo_direct: "Open Zalo (0357 752 290)",
      res_open_messenger_direct: "Message Fanpage",
      form_name: "Full name *",
      form_phone: "Phone number *",
      form_date: "Date *",
      form_time: "Time *",
      form_guests: "Guests *",
      form_area: "Seating",
      form_note: "Notes",
      form_submit_fanpage: "Send booking to Fanpage",
      form_submit_zalo_alt: "Send via Zalo",
      res_ready_title: "Booking details saved & copied",
      res_ready_hint: "Fanpage/Zalo does not prefill text automatically — paste (Ctrl+V) into the chat window to send.",
      btn_copy_msg: "Copy again",
      btn_share_app: "Share to app",
      btn_open_zalo: "Open Zalo",
      btn_open_messenger: "Message Fanpage",
      btn_open_fanpage: "Open Fanpage",
      orig_title: "Original menu book (24 pages)",
      orig_sub: "Click a page edge or use the controls to flip through the menu like a real book.",
      orig_open_viewer: "Zoom",
      book_prev: "Prev page",
      book_next: "Next page",
      tray_btn: "Order",
      tray_title: "Your order",
      tray_sub: "Review selected dishes and pay via QR",
      mode_dinein: "Dine-in",
      mode_takeaway: "Takeaway",
      mode_delivery: "Delivery",
      tray_est_total: "Total",
      vat_short: "Prices exclude VAT.",
      tray_pay_qr: "Pay via QR code",
      tray_clear: "Clear",
      tray_copy: "Copy",
      tray_zalo: "Send Zalo",
      tray_messenger: "Messenger",
      pay_title: "Checkout",
      pay_tab_qr: "QR transfer",
      pay_tab_cash: "Pay at counter",
      pay_amount: "Amount",
      pay_order_code: "Order ID",
      pay_mode: "Mode",
      pay_confirm_zalo: "Transferred — Notify on Zalo",
      pay_confirm_messenger: "Notify on Messenger",
      pay_copy_receipt: "Copy receipt",
      cash_title: "Pay at cashier counter",
      cash_desc: "Pay by cash, card, or QR at the counter after your meal.",
      cash_send_zalo: "Send order via Zalo",
      cash_send_messenger: "Send via Messenger",
      back_top: "Back to top",
      add_btn: "+ Add",
      empty_search: "No matching dishes found."
    }
  };

  // =========================================================================
  // TOÀN BỘ DỮ LIỆU THỰC ĐƠN JAPA (TRÍCH XUẤT ĐẦY ĐỦ TỪ 20 TRANG MENU GỐC)
  // =========================================================================
  const MENU_GROUPS = [
    {
      id: "cat-appetizers",
      tab: "appetizers",
      title: {"vi":"Khai Vị & Canh","jp":"前菜・汁物","en":"Appetizers & Soups"},
      sub: {"vi":"Món khai vị, món chiên giòn và canh nóng mở đầu bữa ăn kiểu Nhật","jp":"お食事の始まりにぴったりの前菜・揚げ物・汁物","en":"Japanese starters, crispy bites and warm soups"},
      cols: 3,
      items: [
        { id: "j4", code: "04", vi: "Đậu Nành Nhật Luộc", en: "Edamame", jp: "枝豆", price: 40000, image: "./assets/dishes/edamame.jpg?v=20261205-4" },
        { id: "j5", code: "05", vi: "Mực Chiên Mắm", en: "Fried Squid with Fish Sauce", jp: "イカのヌクマム揚げ", price: 150000, image: "./assets/dishes/muc-chien-mam.jpg?v=20261205-4" },
        { id: "j6", code: "06", vi: "Cánh Gà Rán", en: "Fried Chicken Wings", jp: "手羽先の唐揚げ", price: 69000, image: "./assets/dishes/canh-ga-ran.jpg?v=20261205-4" },
        { id: "j7", code: "07", vi: "Bánh Xếp Nhật", en: "Dumplings (Gyoza)", jp: "餃子", price: 45000, image: "./assets/dishes/banh-xep-nhat.jpg?v=20261205-4" },
        { id: "j8", code: "08", vi: "Rong Biển Trứng Cá Chuồn", en: "Seaweed With Tobiko", jp: "とびこのせ海藻サラダ", price: 40000, image: "./assets/dishes/rong-bien-tobiko.jpg?v=20261205-4" },
        { id: "j11", code: "11", vi: "Khoai Chiên", en: "French Fries", jp: "フライドポテト", price: 40000, image: "./assets/dishes/khoai-chien.jpg?v=20261205-4" },
        { id: "j12", code: "12", vi: "Tôm Chiên Cốm", en: "Shrimp Tempura", jp: "エビフライ", price: 110000, image: "./assets/dishes/tom-chien-com.jpg?v=20261205-4" },
        { id: "j13", code: "13", vi: "Sụn Gà Chiên Mắm", en: "Fried Chicken Cartilage", jp: "鶏軟骨のナンプラー揚げ", price: 89000, image: "./assets/dishes/sun-ga-chien-mam.jpg?v=20261205-4" },
        { id: "j1", code: "01", vi: "Canh Miso", en: "Miso Soup", jp: "味噌汁", price: 25000, image: "./assets/dishes/canh-miso.jpg?v=20261205-4" }
      ],
      compactItems: [
        { id: "j2", code: "02", vi: "Canh Chua Tôm", en: "Sour Shrimp Soup", jp: "エビの酸味スープ", price: 35000 },
        { id: "j3", code: "03", vi: "Canh Chua Cá Hồi", en: "Sour Salmon Soup", jp: "サーモンの酸味スープ", price: 35000 },
        { id: "j9", code: "09", vi: "Há Cảo Tôm", en: "Shrimp Dumplings", jp: "エビ蒸し餃子", price: 40000 },
        { id: "j10", code: "10", vi: "Kim Chi", en: "Kimchi", jp: "キムチ", price: 30000 }
      ]
    },
    {
      id: "cat-sashimi",
      tab: "sashimi",
      title: {"vi":"Sashimi Tươi (6 miếng)","jp":"刺身 6切れ","en":"Fresh Sashimi (6 pcs)"},
      sub: {"vi":"Cá hồi, cá ngừ, sò điệp Nhật cắt lát tươi mỗi ngày","jp":"毎日仕入れる新鮮な刺身","en":"Freshly sliced every day"},
      cols: 3,
      banner: {"image":"./assets/dishes/banner-sashimi.jpg?v=20261205-4","strong":"SASHIMI 6PCS & SET","text":"Phi lê tươi mỗi ngày bởi đầu bếp JAPA Restaurant"},
      items: [
        { id: "j20", code: "20", vi: "Sashimi Cá Hồi (6pcs)", en: "Salmon Sashimi", jp: "サーモンの刺身", price: 125000, image: "./assets/dishes/sashimi-ca-hoi.jpg?v=20261205-4" },
        { id: "j21", code: "21", vi: "Bụng Cá Hồi (6pcs)", en: "Salmon Belly Sashimi", jp: "サーモンハラス刺身", price: 125000, image: "./assets/dishes/bung-ca-hoi.jpg?v=20261205-4" },
        { id: "j22", code: "22", vi: "Sashimi Cá Ngừ (6pcs)", en: "Tuna Sashimi", jp: "マグロの刺身", price: 120000, image: "./assets/dishes/sashimi-ca-ngu.jpg?v=20261205-4" },
        { id: "j23", code: "23", vi: "Sashimi Cá Trích (6pcs)", en: "Herring Sashimi", jp: "ニシンの刺身", price: 125000, image: "./assets/dishes/sashimi-ca-trich.jpg?v=20261205-4" },
        { id: "j24", code: "24", vi: "Sashimi Hàu Nhật (2pcs)", en: "Japanese Oyster Sashimi", jp: "生牡蠣の刺身 2個", price: 180000, image: "./assets/dishes/sashimi-hau-nhat.jpg?v=20261205-4" },
        { id: "j25", code: "25", vi: "Sashimi Bạch Tuộc (6pcs)", en: "Octopus Sashimi", jp: "タコの刺身", price: 139000, image: "./assets/dishes/sashimi-bach-tuoc.jpg?v=20261205-4" },
        { id: "j26", code: "26", vi: "Sashimi Sò Đỏ (6pcs)", en: "Ark Shell Sashimi", jp: "赤貝の刺身", price: 135000, image: "./assets/dishes/sashimi-so-do.jpg?v=20261205-4" },
        { id: "j27", code: "27", vi: "Sò Điệp Nhật (6pcs)", en: "Japanese Scallop Sashimi", jp: "ホタテの刺身", price: 149000, image: "./assets/dishes/so-diep-nhat.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-set-sashimi",
      tab: "sashimi",
      title: {"vi":"Set Sashimi","jp":"刺身セット","en":"Sashimi Sets"},
      sub: {"vi":"Set sashimi tổng hợp cho 2-6 người, trình bày trên thuyền và khay đá","jp":"盛り合わせ刺身セット","en":"Assorted sashimi platters to share"},
      cols: 3,
      items: [
        { id: "j28", code: "28", vi: "Set Sashimi 1 — 18PC", en: "Sashimi Set 1 (18pcs)", jp: "刺身セット1 (18切れ)", desc: {vi: "Cá hồi 6pc, Bụng cá hồi 6pc, Cá trích 6pc, Rong biển", jp: "サーモン6・ハラス6・ニシン6・海藻サラダ", en: "Salmon 6pc, Salmon belly 6pc, Herring 6pc, Seaweed salad"}, price: 520000, image: "./assets/dishes/set-sashimi-1.jpg?v=20261205-4" },
        { id: "j29", code: "29", vi: "Set Sashimi 2 — 9PC", en: "Sashimi Set 2 (9pcs)", jp: "刺身セット2 (9切れ)", desc: {vi: "Cá hồi 3pc, Cá ngừ 3pc, Cá trích 3pc", jp: "サーモン3・マグロ3・ニシン3", en: "Salmon 3pc, Tuna 3pc, Herring 3pc"}, price: 249000, image: "./assets/dishes/set-sashimi-2.jpg?v=20261205-4" },
        { id: "j30", code: "30", vi: "Set Sashimi 3 — 9PC", en: "Sashimi Set 3 (9pcs)", jp: "刺身セット3 (9切れ)", desc: {vi: "Cá hồi 3pc, Bụng cá hồi 3pc, Cá ngừ 3pc", jp: "サーモン3・ハラス3・マグロ3", en: "Salmon 3pc, Salmon belly 3pc, Tuna 3pc"}, price: 290000, image: "./assets/dishes/set-sashimi-3.jpg?v=20261205-4" },
        { id: "j31", code: "31", vi: "Set Sashimi 4 — 12PC", en: "Sashimi Set 4 (12pcs)", jp: "刺身セット4 (12切れ)", desc: {vi: "Cá hồi 3pc, Bụng cá hồi 3pc, Cá ngừ 3pc, Sò đỏ 3pc", jp: "サーモン3・ハラス3・マグロ3・赤貝3", en: "Salmon 3pc, Salmon belly 3pc, Tuna 3pc, Ark Shell 3pc"}, price: 390000, image: "./assets/dishes/set-sashimi-4.jpg?v=20261205-4" },
        { id: "j32", code: "32", vi: "Set Sashimi 5 — 15PC", en: "Sashimi Set 5 (15pcs)", jp: "刺身セット5 (15切れ)", desc: {vi: "Cá hồi 3pc, Cá ngừ 3pc, Cá trích 3pc, Sò đỏ 3pc, Bạch tuộc 3pc", jp: "サーモン3・マグロ3・ニシン3・赤貝3・タコ3", en: "Salmon, Tuna, Herring, Ark Shell, Octopus (3pc each)"}, price: 420000, image: "./assets/dishes/set-sashimi-5.jpg?v=20261205-4" },
        { id: "j33", code: "33", badge: "PREMIUM", badgeType: "premium", vi: "Set Sashimi Đặc Biệt", en: "Special Sashimi Platter", jp: "特選刺身盛り合わせ", desc: {vi: "Cá hồi, Cá ngừ, Bụng cá hồi, Cá trích, Sò đỏ, Bạch tuộc, Sò điệp (mỗi loại 3pc), Hàu 2pc & Trứng cá hồi", jp: "豪華9種盛り合わせ（サーモン・マグロ・ホタテ・生牡蠣・いくら等）", en: "Salmon, Tuna, Belly, Herring, Ark Shell, Octopus, Scallop (3pc each), 2pc Oyster & Salmon Roe"}, price: 1200000, image: "./assets/dishes/set-sashimi-dac-biet.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-sushi-rolls",
      tab: "sushi-rolls",
      title: {"vi":"Combo Sushi","jp":"寿司コンボ","en":"Sushi Combos"},
      sub: {"vi":"Combo sushi tổng hợp, tiện gọi cho nhóm","jp":"盛り合わせ寿司","en":"Mixed sushi combos for sharing"},
      cols: 3,
      items: [
        { id: "j34", code: "34", vi: "Combo Sushi 2 Người", en: "Sushi Combo for 2", jp: "寿司コンボ（2名様）", desc: {vi: "Cuộn tôm phủ cá hồi, Cuộn cá ngừ, Sashimi cá trích, Sashimi cá hồi, Salad thanh cua", jp: "サーモンえびロール・ツナロール・ニシン刺身・サーモン刺身・カニカマサラダ", en: "Salmon-Topped Shrimp Roll, Tuna Roll, Herring & Salmon Sashimi, Crab Stick Salad"}, price: 420000, image: "./assets/dishes/combo-2-nguoi.jpg?v=20261205-4" },
        { id: "j35", code: "35", vi: "Combo 1 (10pcs)", en: "Sushi Combo 1", jp: "寿司コンボ 1", desc: {vi: "Salmon Nigiri 6pcs, Gunkan Cá Hồi 4pcs", jp: "サーモン握り 6貫・サーモン軍艦 4貫", en: "6pcs Salmon Nigiri & 4pcs Salmon Gunkan"}, price: 270000, image: "./assets/dishes/combo-1.jpg?v=20261205-4" },
        { id: "j36", code: "36", badge: "BEST SELLER", badgeType: "bestseller", vi: "Combo Tiger", en: "Combo Tiger", jp: "タイガーコンボ", desc: {vi: "Cuộn tôm phủ cá hồi, Cá hồi 3pc, Cá ngừ 3pc", jp: "サーモンのせエビロール・サーモン3切れ・マグロ3切れ", en: "Salmon-Topped Shrimp Roll, Salmon 3pc, Tuna 3pc"}, price: 195000, image: "./assets/dishes/combo-tiger.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-uramaki",
      tab: "sushi-rolls",
      title: {"vi":"Cuộn Inside-out (Uramaki)","jp":"裏巻き","en":"Inside-out Rolls (Uramaki)"},
      sub: {"vi":"Sushi cuộn đặc biệt của JAPA: cá hồi, cá ngừ, lươn, tôm tempura","jp":"JAPA特製の裏巻き寿司","en":"JAPA signature rolls"},
      cols: 3,
      items: [
        { id: "j50", code: "50", badge: "BEST SELLER", badgeType: "bestseller", vi: "Cuộn Japa Đặc Biệt", en: "I.O. Japa Freestyle", jp: "JAPA特製裏巻き", desc: {vi: "Cuộn đặc trưng nhà JAPA phủ lươn Nhật & bơ béo ngậy", jp: "JAPAオリジナル特製裏巻きロール", en: "JAPA Restaurant signature freestyle inside-out roll"}, price: 190000, image: "./assets/dishes/cuon-japa-dac-biet.jpg?v=20261205-4" },
        { id: "j51", code: "51", vi: "California Roll", en: "I.O. Crab Stick with Avocado", jp: "カニカマとアボカドの裏巻き", price: 99000, image: "./assets/dishes/california-roll.jpg?v=20261205-4" },
        { id: "j52", code: "52", vi: "Cuộn Cá Ngừ", en: "I.O. Tuna Spicy", jp: "スパイシーツナ裏巻き", price: 125000, image: "./assets/dishes/cuon-ca-ngu.jpg?v=20261205-4" },
        { id: "j53", code: "53", vi: "Cuộn Cá Hồi", en: "I.O. Alaska Salmon", jp: "アラスカロール", price: 129000, image: "./assets/dishes/cuon-ca-hoi.jpg?v=20261205-4" },
        { id: "j54", code: "54", vi: "Japa Kings", en: "Surimi Roll Topped with Salmon Belly", jp: "サーモンハラスのせエビロール", price: 220000, image: "./assets/dishes/japa-kings.jpg?v=20261205-4" },
        { id: "j55", code: "55", badge: "BEST SELLER", badgeType: "bestseller", vi: "Cuộn Crispy Tiger", en: "Flame-Seared Salmon & Shrimp Roll", jp: "クリスピータイガーロール", price: 149000, image: "./assets/dishes/cuon-crispy-tiger.jpg?v=20261205-4" },
        { id: "j56", code: "56", vi: "Cuộn Phủ Lươn", en: "I.O. Anago", jp: "アナゴのせ裏巻き", price: 175000, image: "./assets/dishes/cuon-phu-luon.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-gunkan",
      tab: "sushi-rolls",
      title: {"vi":"Gunkan","jp":"軍艦巻き","en":"Gunkan"},
      sub: {"vi":"Sushi thuyền rong biển với trứng cá, cá hồi, cá ngừ trộn và aburi khò lửa","jp":"軍艦巻き","en":"Battleship sushi"},
      cols: 3,
      media: "wide",
      items: [
        { id: "j60", code: "60", vi: "Set Tartar (4pcs)", en: "Roll Tartar 4pcs", jp: "タルタルロール 4個", price: 120000, image: "./assets/dishes/set-tartar.jpg?v=20261205-4" },
        { id: "j61", code: "61", vi: "Gunkan Cá Hồi Trộn", en: "Mixed Salmon Gunkan", jp: "サーモン和え軍艦", price: 45000, image: "./assets/dishes/gunkan-ca-hoi-tron.jpg?v=20261205-4" },
        { id: "j62", code: "62", vi: "Set Gunkan Aburi", en: "Set Tuna and Salmon Aburi", jp: "マグロとサーモンの和え物", price: 129000, image: "./assets/dishes/set-gunkan-aburi.jpg?v=20261205-4" },
        { id: "j63", code: "63", vi: "Gunkan Cá Ngừ Trộn", en: "Spicy Bluefin Tuna Gunkan", jp: "スパイシーマグロ軍艦", price: 39000, image: "./assets/dishes/gunkan-ca-ngu-tron.jpg?v=20261205-4" },
        { id: "j64", code: "64", vi: "Gunkan Aburi Cá Hồi", en: "Seared Salmon Gunkan", jp: "炙りサーモン軍艦", price: 75000, image: "./assets/dishes/gunkan-aburi-ca-hoi.jpg?v=20261205-4" },
        { id: "j65", code: "65", vi: "Gunkan Trứng Cá Chuồn", en: "Tobiko Gunkan", jp: "とびこ軍艦", price: 65000, image: "./assets/dishes/gunkan-trung-ca-chuon.jpg?v=20261205-4" },
        { id: "j66", code: "66", vi: "Gunkan Aburi Cá Ngừ", en: "Seared Tuna Gunkan", jp: "炙りマグロ軍艦", price: 75000, image: "./assets/dishes/gunkan-aburi-ca-ngu.jpg?v=20261205-4" },
        { id: "j67", code: "67", vi: "Gunkan Rong Biển", en: "Seaweed Gunkan", jp: "海藻軍艦", price: 35000, image: "./assets/dishes/gunkan-rong-bien.jpg?v=20261205-4" },
        { id: "j68", code: "68", vi: "Gunkan Trứng Cá Hồi", en: "Salmon Roe Gunkan", jp: "いくら軍艦", price: 190000, image: "./assets/dishes/gunkan-trung-ca-hoi.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-nigiri",
      tab: "sushi-rolls",
      title: {"vi":"Nigiri","jp":"握り寿司","en":"Nigiri"},
      sub: {"vi":"Cơm nắm phủ hải sản tươi, mỗi phần 2 miếng","jp":"握り寿司","en":"Hand-pressed nigiri, 2 pcs per order"},
      cols: 3,
      media: "wide",
      items: [
        { id: "j70", code: "70", vi: "Tamago Trứng Nhật", en: "Tamago Nigiri", jp: "玉子握り", price: 35000, image: "./assets/dishes/tamago-trung-nhat.jpg?v=20261205-4" },
        { id: "j71", code: "71", vi: "Nigiri Cá Ngừ", en: "Tuna Nigiri", jp: "マグロ握り", price: 39000, image: "./assets/dishes/nigiri-ca-ngu.jpg?v=20261205-4" },
        { id: "j72", code: "72", vi: "Nigiri Tôm", en: "Ebi Nigiri", jp: "エビ握り", price: 45000, image: "./assets/dishes/nigiri-tom.jpg?v=20261205-4" },
        { id: "j73", code: "73", vi: "Nigiri Cá Hồi Khò", en: "Aburi Salmon Nigiri", jp: "炙りサーモン握り", price: 49000, image: "./assets/dishes/nigiri-ca-hoi-kho.jpg?v=20261205-4" },
        { id: "j74", code: "74", vi: "Nigiri Lươn", en: "Unagi Nigiri", jp: "うなぎ握り", price: 45000, image: "./assets/dishes/nigiri-luon.jpg?v=20261205-4" },
        { id: "j75", code: "75", vi: "Nigiri Cá Hồi", en: "Salmon Nigiri", jp: "サーモン握り", price: 39000, image: "./assets/dishes/nigiri-ca-hoi.jpg?v=20261205-4" },
        { id: "j76", code: "76", vi: "Cá Trích Ép Trứng", en: "Herring Roe Nigiri", jp: "数の子ニシン握り", price: 39000, image: "./assets/dishes/ca-trich-ep-trung.jpg?v=20261205-4" },
        { id: "j77", code: "77", vi: "Nigiri Bạch Tuộc", en: "Octopus Nigiri", jp: "タコ握り", price: 45000, image: "./assets/dishes/nigiri-bach-tuoc.jpg?v=20261205-4" },
        { id: "j78", code: "78", vi: "Nigiri Sò Điệp Nhật", en: "Scallop Nigiri", jp: "ホタテ握り", price: 89000, image: "./assets/dishes/nigiri-so-diep-nhat.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-maki",
      tab: "sushi-rolls",
      title: {"vi":"Maki & Cuộn Chiên Tempura","jp":"巻き寿司・揚げロール","en":"Maki & Tempura Fried Rolls"},
      sub: {"vi":"Maki cuộn rong biển truyền thống và cuộn chiên tempura giòn (5 miếng)","jp":"細巻き・天ぷら揚げロール","en":"Classic maki and crispy tempura rolls"},
      cols: 3,
      media: "wide",
      compactBanner: {"image":"./assets/dishes/cuon-chien-tempura.jpg?v=20261205-4","strong":"Cuộn Chiên Tempura - 5 miếng","text":"Ảnh minh họa chung cho 4 loại cuộn chiên bên dưới"},
      items: [
        { id: "j80", code: "80", vi: "Cá Ngừ Maki", en: "Tuna Maki", jp: "鉄火巻き", price: 49000, image: "./assets/dishes/ca-ngu-maki.jpg?v=20261205-4" },
        { id: "j81", code: "81", vi: "Bơ Maki", en: "Avocado Maki", jp: "アボカド巻き", price: 39000, image: "./assets/dishes/bo-maki.jpg?v=20261205-4" },
        { id: "j82", code: "82", vi: "Tamago Maki", en: "Japanese Egg Maki", jp: "玉子焼き", price: 39000, image: "./assets/dishes/tamago-maki.jpg?v=20261205-4" },
        { id: "j83", code: "83", vi: "Thịt Cua Maki", en: "Surimi Maki", jp: "カニカマ巻き", price: 45000, image: "./assets/dishes/thit-cua-maki.jpg?v=20261205-4" },
        { id: "j84", code: "84", vi: "Tôm Maki", en: "Ebi Maki", jp: "エビ巻き", price: 55000, image: "./assets/dishes/tom-maki.jpg?v=20261205-4" },
        { id: "j85", code: "85", vi: "Cá Hồi Maki", en: "Sake Maki", jp: "サーモン巻き", price: 49000, image: "./assets/dishes/ca-hoi-maki.jpg?v=20261205-4" }
      ],
      compactItems: [
        { id: "j86", code: "86", vi: "Cuộn Chiên Cá Ngừ (5pcs)", en: "Fried Tuna Roll", jp: "マグロの揚げロール", price: 80000 },
        { id: "j87", code: "87", vi: "Cuộn Chiên Đặc Biệt (5pcs)", en: "Special Fried Roll", jp: "特製揚げロール", price: 110000 },
        { id: "j88", code: "88", vi: "Cuộn Chiên Cá Hồi (5pcs)", en: "Fried Salmon Roll", jp: "サーモンの揚げロール", price: 90000 },
        { id: "j89", code: "89", vi: "Cuộn Chiên Tôm (5pcs)", en: "Fried Shrimp Roll", jp: "エビの揚げロール", price: 90000 }
      ]
    },
    {
      id: "cat-japa-bowl",
      tab: "japa-bowl",
      title: {"vi":"Japa Bowl","jp":"ジャパ丼","en":"Japa Bowls"},
      sub: {"vi":"Bát cơm hải sản đặc trưng: cá hồi, cá ngừ, lươn, lòng đỏ trứng","jp":"海鮮丼","en":"Signature seafood rice bowls"},
      cols: 3,
      items: [
        { id: "j40", code: "40", badge: "BEST SELLER", badgeType: "bestseller", vi: "Natsu Bowl", en: "Natsu Bowl", jp: "うなぎ蒲焼き・サーモン・マグロ・アボカド", desc: {vi: "Lươn nướng, cá hồi, cá ngừ, bơ, trứng cá", jp: "うなぎ蒲焼き・サーモン・マグロ・アボカド", en: "Grilled eel, salmon, tuna, avocado & roe"}, price: 290000, image: "./assets/dishes/natsu-bowl.jpg?v=20261205-4" },
        { id: "j41", code: "41", vi: "Salmon Bowl", en: "Salmon & Avocado Bowl", jp: "サーモンとアボカド", desc: {vi: "Cá hồi trộn bơ & trứng cá", jp: "サーモンとアボカド丼", en: "Diced salmon & fresh avocado"}, price: 220000, image: "./assets/dishes/salmon-bowl.jpg?v=20261205-4" },
        { id: "j42", code: "42", vi: "Aki Bowl", en: "Aki Bowl", jp: "うなぎ蒲焼き・マグロ・炙りサーモン", desc: {vi: "Lươn nướng, cá ngừ, cá hồi khò lửa", jp: "うなぎ・マグロ・炙りサーモン", en: "Grilled eel, tuna & seared salmon"}, price: 250000, image: "./assets/dishes/aki-bowl.jpg?v=20261205-4" },
        { id: "j43", code: "43", vi: "Haru Bowl", en: "Haru Bowl", jp: "サーモン・うなぎ・ホタテ", desc: {vi: "Cá hồi, lươn, sò điệp", jp: "サーモン・うなぎ・ホタテ", en: "Salmon, grilled eel & Japanese scallop"}, price: 250000, image: "./assets/dishes/haru-bowl.jpg?v=20261205-4" },
        { id: "j44", code: "44", vi: "Samurai Bowl", en: "Samurai Bowl", jp: "マグロ・牛肉・卵焼き", desc: {vi: "Cá ngừ, thịt bò, trứng cuộn", jp: "マグロ・牛肉・卵焼き", en: "Tuna, seasoned beef & rolled egg"}, price: 150000, image: "./assets/dishes/samurai-bowl.jpg?v=20261205-4" },
        { id: "j45", code: "45", vi: "Tuna Bowl", en: "Seared Tuna Bowl", jp: "炙りマグロ", desc: {vi: "Cá ngừ khò tái", jp: "炙りマグロ丼", en: "Flame-seared tuna rice bowl"}, price: 150000, image: "./assets/dishes/tuna-bowl.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-com-mi",
      tab: "japa-bowl",
      title: {"vi":"Cơm & Mỳ Nhật","jp":"ご飯・麺類","en":"Rice & Noodles"},
      sub: {"vi":"Cơm lươn, cơm teriyaki, mỳ Udon, Ramen và cơm rang","jp":"鰻重・照り焼き丼・うどん・ラーメン","en":"Eel rice, teriyaki, udon, ramen & fried rice"},
      cols: 3,
      items: [
        { id: "j140", code: "140", vi: "Cơm Lươn Nướng", en: "Grilled Eel With Rice", jp: "うな重", price: 220000, image: "./assets/dishes/com-luon-nuong.jpg?v=20261205-4" },
        { id: "j147", code: "147", vi: "Cơm Cá Hồi Sốt Teriyaki", en: "Salmon Teriyaki Rice", jp: "サーモン照り焼き丼", price: 139000, image: "./assets/dishes/com-ca-hoi-teriyaki.jpg?v=20261205-4" },
        { id: "j148", code: "148", vi: "Cơm Gà Sốt Teriyaki", en: "Teriyaki Chicken Rice", jp: "鶏照り焼き丼", price: 99000, image: "./assets/dishes/com-ga-teriyaki.jpg?v=20261205-4" }
      ],
      compactItems: [
        { id: "j141", code: "141", vi: "Mỳ Udon Soup", en: "Udon Noodles Soup", jp: "うどん", price: 120000 },
        { id: "j142", code: "142", vi: "Mỳ Ramen Soup", en: "Ramen Noodles Soup", jp: "ラーメン", price: 120000 },
        { id: "j143", code: "143", vi: "Mỳ Udon Xào Bò", en: "Beef Stir-Fried Udon Noodles", jp: "牛肉焼きうどん", price: 120000 },
        { id: "j144", code: "144", vi: "Mỳ Udon Xào Hải Sản", en: "Seafood Stir-Fried Udon", jp: "海鮮焼きうどん", price: 125000 },
        { id: "j145a", code: "145a", vi: "Cơm Rang Hải Sản", en: "Seafood Fried Rice", jp: "海鮮チャーハン", price: 110000 },
        { id: "j145b", code: "145b", vi: "Cơm Rang Cá Hồi", en: "Salmon Fried Rice", jp: "サーモンチャーハン", price: 110000 },
        { id: "j145c", code: "145c", vi: "Cơm Rang Bò", en: "Beef Fried Rice", jp: "牛肉チャーハン", price: 110000 },
        { id: "j146", code: "146", vi: "Cơm Bò Xào Kiểu Nhật", en: "Stir-Fried Beef With Rice", jp: "和風牛肉炒めご飯", price: 110000 }
      ]
    },
    {
      id: "cat-wagyu-grill",
      tab: "wagyu-grill",
      title: {"vi":"Wagyu A5 & Steak","jp":"A5和牛・ステーキ","en":"Wagyu A5 & Steaks"},
      sub: {"vi":"Bò Wagyu A5 Nhật Bản và steak nướng chuẩn vị","jp":"A5和牛とステーキ","en":"Japanese A5 Wagyu and steaks"},
      cols: 3,
      banner: {"image":"./assets/dishes/banner-wagyu.jpg?v=20261205-4","strong":"TOP BLADE WAGYU A5","text":"Vân mỡ cẩm thạch tinh tế · Từng thớ thịt mềm tan thượng hạng"},
      items: [
        { id: "j90", code: "90", badge: "PREMIUM", badgeType: "premium", vi: "Wagyu A5 Steak (200g)", en: "Wagyu A5 Steak (200g)", jp: "A5和牛ステーキ (200g)", desc: {vi: "Thăn lưng thượng hạng với vân mỡ cẩm thạch tuyệt đẹp, kết cấu mềm tan", jp: "美しい霜降りととろけるような柔らかさ", en: "Prime marbling, melt-in-your-mouth texture & buttery umami"}, price: 890000, image: "./assets/dishes/wagyu-a5-steak.jpg?v=20261205-4" },
        { id: "j91", code: "91", badge: "PREMIUM", badgeType: "premium", vi: "Sườn Rút Xương Wagyu A5 (200g)", en: "A5 Boneless Wagyu Short Ribs (200g)", jp: "A5和牛骨なしカルビ (200g)", desc: {vi: "Rib cap Wagyu A5 Nhật Bản không xương, thơm béo tự nhiên", jp: "日本産A5和牛の贅沢な骨なしカルビ", en: "Japanese A5 boneless rib cap with rich natural aroma"}, price: 750000, image: "./assets/dishes/suon-rut-xuong-wagyu.jpg?v=20261205-4" },
        { id: "j101", code: "101", badge: "BEST SELLER", badgeType: "bestseller", vi: "Bò Aukobe Steak (200g)", en: "Aukobe Beef Steak 200g", jp: "Aukobe牛ステーキ", price: 250000, image: "./assets/dishes/bo-aukobe-steak.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-bbq",
      tab: "wagyu-grill",
      title: {"vi":"Combo Nướng & Thịt Nướng","jp":"焼肉コンボ","en":"BBQ Combos & Grill Meats"},
      sub: {"vi":"Combo nướng tại bàn và các phần thịt bò Mỹ, heo nướng","jp":"焼肉セット・単品","en":"Table-grill combos and meats"},
      cols: 3,
      items: [
        { id: "j95", code: "95", vi: "Combo Nướng 2 Người", en: "BBQ Combo for 2", jp: "焼肉コンボ（2名様）", desc: {vi: "Ba chỉ heo nướng 150g, Ba chỉ bò nướng 150g, Tôm sú, Xúc xích Đức", jp: "豚バラ150g・牛バラ150g・ブラックタイガーエビ・ソーセージ", en: "Grilled pork belly 150g, beef belly 150g, tiger shrimp, sausage"}, price: 345000, image: "./assets/dishes/combo-nuong-2-nguoi.jpg?v=20261205-4" },
        { id: "j96", code: "96", badge: "BEST SELLER", badgeType: "bestseller", vi: "Combo Nướng Hoàng Gia", en: "Royal BBQ Combo", jp: "ロイヤル焼肉コンボ", desc: {vi: "Bò Aukobe 150g, Ba chỉ heo 150g, Dẻ sườn bò 120g, Tôm sú 120g", jp: "オークベ牛150g・豚バラ150g・牛カルビ120g・ブラックタイガー120g", en: "Aukobe beef 150g, pork belly 150g, beef rib fingers 120g, tiger shrimp 120g"}, price: 590000, image: "./assets/dishes/combo-nuong-hoang-gia.jpg?v=20261205-4" },
        { id: "j97", code: "97", vi: "Ba Chỉ Heo", en: "Pork Belly", jp: "豚バラ肉", price: 99000, image: "./assets/dishes/ba-chi-heo.jpg?v=20261205-4" },
        { id: "j98", code: "98", vi: "Nọng Má Heo", en: "Pork Jowl", jp: "豚トントロ", price: 110000, image: "./assets/dishes/nong-ma-heo.jpg?v=20261205-4" },
        { id: "j99", code: "99", vi: "Dẻ Sườn Bò Mỹ", en: "American Beef Short Ribs", jp: "アメリカ産牛中落ちカルビ", price: 145000, image: "./assets/dishes/de-suon-bo-my.jpg?v=20261205-4" },
        { id: "j100", code: "100", vi: "Ba Chỉ Bò Mỹ", en: "US Beef Belly", jp: "アメリカ産牛バラ肉", price: 120000, image: "./assets/dishes/ba-chi-bo-my.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-seafood-grill",
      tab: "wagyu-grill",
      title: {"vi":"Hải Sản Nướng","jp":"海鮮焼き","en":"Grilled Seafood"},
      sub: {"vi":"Cá hồi, sò điệp Nhật và râu bạch tuộc nướng","jp":"鮭・ホタテ・タコの焼き物","en":"Grilled salmon, scallops and octopus"},
      cols: 3,
      items: [
        { id: "j102", code: "102", vi: "Cá Hồi Nướng", en: "Grilled Salmon", jp: "焼きサーモン", price: 149000, image: "./assets/dishes/ca-hoi-nuong.jpg?v=20261205-4" },
        { id: "j103", code: "103", vi: "Sò Điệp Nhật Nướng", en: "Grilled Japanese Scallops", jp: "ホタテ焼き", price: 290000, image: "./assets/dishes/so-diep-nhat-nuong.jpg?v=20261205-4" },
        { id: "j104", code: "104", vi: "Râu Bạch Tuộc Nướng", en: "Grilled Octopus Tentacles", jp: "タコ足焼き", price: 220000, image: "./assets/dishes/rau-bach-tuoc-nuong.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-skewers",
      tab: "wagyu-grill",
      title: {"vi":"Xiên Nướng (Kushiyaki)","jp":"串焼き","en":"Skewers (Kushiyaki)"},
      sub: {"vi":"Xiên nướng than: bò, heo, gà, mực, tôm, sò điệp và rau củ","jp":"炭火串焼き","en":"Charcoal-grilled skewers"},
      cols: 3,
      media: "wide",
      items: [
        { id: "j120", code: "120", vi: "Combo Xiên Nướng", en: "Grilled Skewer Combo", jp: "焼き串盛り合わせ", desc: {vi: "Xiên bò, Xiên heo, Xúc xích, Cà tím", jp: "牛串・豚串・ソーセージ・なす", en: "Beef skewer, Pork skewer, Sausage & Eggplant"}, price: 120000, image: "./assets/dishes/combo-xien-nuong.jpg?v=20261205-4" },
        { id: "j121", code: "121", vi: "Tôm Sú Xiên Nướng", en: "Grilled Tiger Prawns", jp: "ブラックタイガーエビ串焼き", price: 120000, image: "./assets/dishes/tom-su-xien-nuong.jpg?v=20261205-4" },
        { id: "j122", code: "122", vi: "Xiên Mực", en: "Grilled Squid Skewers", jp: "イカ串焼き", price: 40000, image: "./assets/dishes/xien-muc.jpg?v=20261205-4" },
        { id: "j123", code: "123", vi: "Cà Tím Nướng", en: "Grilled Eggplant", jp: "焼きナス", price: 27000, image: "./assets/dishes/ca-tim-nuong.jpg?v=20261205-4" },
        { id: "j124", code: "124", vi: "Sò Điệp Xiên", en: "Scallop Skewers", jp: "ホタテ串焼き", price: 40000, image: "./assets/dishes/so-diep-xien.jpg?v=20261205-4" },
        { id: "j125", code: "125", vi: "Bò Cuộn Măng Tây (3pcs)", en: "Asparagus Beef Rolls", jp: "牛肉のアスパラ巻き 3個", price: 60000, image: "./assets/dishes/bo-cuon-mang-tay.jpg?v=20261205-4" },
        { id: "j126", code: "126", vi: "Xiên Heo", en: "Grilled Pork Skewers", jp: "豚串焼き", price: 29000, image: "./assets/dishes/xien-heo.jpg?v=20261205-4" },
        { id: "j127", code: "127", vi: "Đùi Gà Xiên Nướng", en: "Grilled Chicken Thigh Skewers", jp: "鶏もも串焼き", price: 29000, image: "./assets/dishes/dui-ga-xien-nuong.jpg?v=20261205-4" },
        { id: "j128", code: "128", vi: "Xiên Bò", en: "Grilled Beef Skewers", jp: "牛串焼き", price: 39000, image: "./assets/dishes/xien-bo.jpg?v=20261205-4" },
        { id: "j129", code: "129", vi: "Bò Cuốn Nấm Kiểu Nhật (3pcs)", en: "Japanese Beef & Mushroom Rolls", jp: "和風牛肉のきのこ巻き 3個", price: 75000, image: "./assets/dishes/bo-cuon-nam.jpg?v=20261205-4" },
        { id: "j130", code: "130", vi: "Xúc Xích Đức Nướng", en: "Grilled German Sausage", jp: "ドイツソーセージ焼き", price: 75000, image: "./assets/dishes/xuc-xich-duc-nuong.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-hotpot-izakaya",
      tab: "hotpot-izakaya",
      title: {"vi":"Lẩu Nhật","jp":"鍋料理","en":"Japanese Hotpot"},
      sub: {"vi":"Lẩu cá hồi, lẩu bò, lẩu hải sản, dùng cho 2-4 người","jp":"鍋料理","en":"Hotpots for 2-4 people"},
      cols: 3,
      items: [
        { id: "j110", code: "110", vi: "Lẩu Cá Hồi", en: "Salmon Hotpot", jp: "サーモン鍋", desc: {vi: "Cá hồi sashimi, đầu cá hồi, rau, đậu hũ, bún", jp: "サーモン刺身・鮭の頭・野菜・豆腐・春雨", en: "Salmon sashimi, salmon head, vegetables, tofu, vermicelli"}, price: 450000, image: "./assets/dishes/lau-ca-hoi.jpg?v=20261205-4" },
        { id: "j111", code: "111", vi: "Lẩu Bò", en: "Beef Hotpot", jp: "牛鍋", desc: {vi: "Thịt bò, xương bò, mì udon, rau, nước lẩu", jp: "牛肉・牛骨・うどん・野菜・鍋スープ", en: "Beef, beef bones, udon noodles, vegetables, hotpot broth"}, price: 350000, image: "./assets/dishes/lau-bo.jpg?v=20261205-4" },
        { id: "j112", code: "112", vi: "Lẩu Hải Sản", en: "Seafood Hotpot", jp: "海鮮鍋", desc: {vi: "Cá hồi, mực, tôm, rau, cá viên", jp: "サーモン・イカ・エビ・野菜・つみれ", en: "Salmon, squid, shrimp, vegetables, fish balls"}, price: 390000, image: "./assets/dishes/lau-hai-san.jpg?v=20261205-4" }
      ],
      compactItems: [
        { id: "j113a", code: "Lẩu+", vi: "Lá Rong Biển (Ăn kèm lẩu)", en: "Seaweed Sheet", jp: "焼き海苔", price: 20000, image: "./assets/dishes/la-rong-bien.jpg?v=20261205-4" },
        { id: "j113b", code: "Lẩu+", vi: "Kim Chi (Ăn kèm lẩu)", en: "Kimchi", jp: "キムチ", price: 25000, image: "./assets/dishes/kim-chi-lau.jpg?v=20261205-4" },
        { id: "j113c", code: "Lẩu+", vi: "Rau Cải (Ăn kèm lẩu)", en: "Mustard Greens", jp: "からし菜", price: 20000, image: "./assets/dishes/rau-cai.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-izakaya",
      tab: "hotpot-izakaya",
      title: {"vi":"Món Nhậu Kiểu Nhật (Izakaya)","jp":"居酒屋メニュー","en":"Izakaya Dishes"},
      sub: {"vi":"Lươn nướng, cá thu đao, lườn ngỗng, đầu cá hồi và hàu nướng phô mai","jp":"居酒屋のおつまみ","en":"Classic Izakaya plates"},
      cols: 3,
      items: [
        { id: "j115", code: "115", vi: "Lươn Nướng (Kabayaki)", en: "Grilled Eel Kabayaki", jp: "うなぎの蒲焼", price: 190000, image: "./assets/dishes/luon-nuong.jpg?v=20261205-4" },
        { id: "j116", code: "116", vi: "Cá Thu Đao Nhật Nướng", en: "Grilled Salted Pacific Saury", jp: "サンマ塩焼き", price: 95000, image: "./assets/dishes/ca-thu-dao-nuong.jpg?v=20261205-4" },
        { id: "j117", code: "117", badge: "BEST SELLER", badgeType: "bestseller", vi: "Lườn Ngỗng Nướng", en: "Grilled Goose Breast", jp: "ガチョウ胸肉のグリル", price: 120000, image: "./assets/dishes/luon-ngong-nuong.jpg?v=20261205-4" },
        { id: "j118", code: "118", vi: "Đầu Cá Hồi Nướng", en: "Grilled Salmon Head", jp: "鮭の兜焼き", price: 90000, image: "./assets/dishes/dau-ca-hoi-nuong.jpg?v=20261205-4" },
        { id: "j119", code: "119", vi: "Hàu Nướng Phô Mai (2pcs)", en: "Grilled Oysters with Cheese", jp: "牡蠣のチーズ焼き 2個", price: 90000, image: "./assets/dishes/hau-nuong-pho-mai.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-salad-dessert",
      tab: "salad-dessert",
      title: {"vi":"Salad","jp":"サラダ","en":"Salads"},
      sub: {"vi":"Salad tươi trộn cá hồi, cá ngừ, gà teriyaki, da cá giòn","jp":"サラダ","en":"Fresh salads"},
      cols: 3,
      items: [
        { id: "j135", code: "135", vi: "Salad Da Cá Chiên Giòn", en: "Crispy Fish Skin Salad", jp: "魚皮のパリパリ揚げサラダ", price: 120000, image: "./assets/dishes/salad-da-ca.jpg?v=20261205-4" },
        { id: "j136", code: "136", vi: "Salad Gà Sốt Teriyaki", en: "Teriyaki Chicken Salad", jp: "照り焼きチキンサラダ", price: 99000, image: "./assets/dishes/salad-ga-teriyaki.jpg?v=20261205-4" },
        { id: "j137", code: "137", vi: "Salad Trộn Cá Ngừ", en: "Tuna Salad", jp: "ツナサラダ", price: 110000, image: "./assets/dishes/salad-ca-ngu.jpg?v=20261205-4" },
        { id: "j138", code: "138", vi: "Salad Trộn Cá Hồi", en: "Salmon Salad", jp: "サーモンサラダ", price: 120000, image: "./assets/dishes/salad-ca-hoi.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-dessert",
      tab: "salad-dessert",
      title: {"vi":"Tráng Miệng","jp":"デザート","en":"Desserts"},
      sub: {"vi":"Kem chiên, chuối chiên, dứa chiên và trái cây theo mùa","jp":"デザート","en":"Fried ice cream, fried fruit & seasonal fruit"},
      cols: 3,
      items: [
        { id: "j150", code: "150", vi: "Kem Chiên", en: "Fried Ice Cream", jp: "揚げアイスクリーム", price: 39000, image: "./assets/dishes/kem-chien.jpg?v=20261205-4" },
        { id: "j151", code: "151", vi: "Chuối Chiên", en: "Fried Bananas", jp: "揚げバナナ", price: 35000, image: "./assets/dishes/chuoi-chien.jpg?v=20261205-4" },
        { id: "j152", code: "152", vi: "Dứa Chiên", en: "Fried Pineapple", jp: "揚げパイナップル", price: 35000, image: "./assets/dishes/dua-chien.jpg?v=20261205-4" },
        { id: "j153", code: "153", vi: "Trái Cây", en: "Fresh Fruit Platter", jp: "フルーツ盛り合わせ", price: 79000, image: "./assets/dishes/trai-cay.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-drinks",
      tab: "drinks",
      title: {"vi":"Cocktail & Mocktail","jp":"カクテル・モクテル","en":"Cocktails & Mocktails"},
      sub: {"vi":"Cocktail pha chế riêng của JAPA và mocktail không cồn","jp":"オリジナルカクテル","en":"Signature cocktails and alcohol-free mocktails"},
      cols: 3,
      media: "tall",
      items: [
        { id: "j154", code: "154", vi: "Cocktail Aviation", en: "Aviation (Gin, Violet, Maraschino, Lime)", jp: "アビエーション", price: 99000, image: "./assets/dishes/drink-aviation.jpg?v=20261205-4" },
        { id: "j155", code: "155", vi: "Cocktail Rosa Fuego", en: "Rosa Fuego (Tequila, Grapefruit, Lime)", jp: "ロサ・フエゴ", price: 79000, image: "./assets/dishes/drink-rosa-fuego.jpg?v=20261205-4" },
        { id: "j156", code: "156", badge: "BEST SELLER", badgeType: "bestseller", vi: "Cocktail Japa Sunset", en: "Japa Sunset (Rum, Malibu, Pineapple, Grenadine)", jp: "ジャパ・サンセット", price: 89000, image: "./assets/dishes/drink-japa-sunset.jpg?v=20261205-4" },
        { id: "j157", code: "157", vi: "Mocktail Ginger Mojito", en: "Ginger Mojito (Ginger, Mint, Lime, Soda)", jp: "ジンジャーモヒート", price: 39000, image: "./assets/dishes/drink-ginger-mojito.jpg?v=20261205-4" },
        { id: "j158", code: "158", badge: "BEST SELLER", badgeType: "bestseller", vi: "Mocktail Blue Tropical", en: "Blue Tropical (Orange, Pineapple, Coconut)", jp: "ブルートロピカル", price: 42000, image: "./assets/dishes/drink-blue-tropical.jpg?v=20261205-4" },
        { id: "j159", code: "159", vi: "Mocktail Salted Plum Lime", en: "Salted Plum Lime", jp: "梅塩ライム", price: 42000, image: "./assets/dishes/drink-salted-plum.jpg?v=20261205-4" },
        { id: "j160", code: "160", badge: "BEST SELLER", badgeType: "bestseller", vi: "Mocktail Japa Kyoto", en: "Japa Kyoto (Orange, Pineapple, Grenadine)", jp: "ジャパ京都", price: 42000, image: "./assets/dishes/drink-japa-kyoto.jpg?v=20261205-4" },
        { id: "j161", code: "161", vi: "Mocktail Japa Garden", en: "Japa Garden (Orange, Green Apple, Mint)", jp: "ジャパガーデン", price: 42000, image: "./assets/dishes/drink-japa-garden.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-soda",
      tab: "drinks",
      title: {"vi":"Soda Ý","jp":"イタリアンソーダ","en":"Italian Soda"},
      sub: {"vi":"Soda trái cây mát lạnh","jp":"フルーツソーダ","en":"Chilled fruit sodas"},
      cols: 3,
      media: "tall",
      items: [
        { id: "j162", code: "162", vi: "Soda Green Mint", en: "Green Mint Soda", jp: "グリーンミントソーダ", price: 37000, image: "./assets/dishes/drink-green-mint.jpg?v=20261205-4" },
        { id: "j163a", code: "163", vi: "Soda Mango Blue", en: "Mango Blue Soda", jp: "マンゴーブルーソーダ", price: 37000, image: "./assets/dishes/drink-mango-blue.jpg?v=20261205-4" },
        { id: "j163b", code: "163b", vi: "Soda Grapefruit", en: "Grapefruit Soda", jp: "グレープフルーツソーダ", price: 37000, image: "./assets/dishes/drink-grapefruit.jpg?v=20261205-4" }
      ]
    },
    {
      id: "cat-beer",
      tab: "drinks",
      title: {"vi":"Bia & Nước Giải Khát","jp":"ビール・ソフトドリンク","en":"Beer & Soft Drinks"},
      sub: {"vi":"Bia tươi Sapporo, tháp bia, bia chai và nước ngọt","jp":"生ビール・瓶ビール・ソフトドリンク","en":"Draft Sapporo, beer towers, bottled beer & soft drinks"},
      cols: 3,
      media: "tall",
      items: [
        { id: "j165", code: "165", vi: "Bia Tươi Sapporo", en: "Sapporo Draft Beer", jp: "サッポロ生ビール", price: 42000, image: "./assets/dishes/drink-sapporo-draft.jpg?v=20261205-4" },
        { id: "j164", code: "164", vi: "Tháp Bia", en: "Beer Tower", jp: "ビアタワー", price: 390000, image: "./assets/dishes/drink-beer-tower.jpg?v=20261205-4" }
      ],
      compactItems: [
        { id: "j166", code: "166", vi: "Bia Tiger", en: "Tiger Beer", jp: "タイガービール", price: 29000 },
        { id: "j167", code: "167", vi: "Bia Heineken", en: "Heineken Beer", jp: "ハイネケン", price: 35000 },
        { id: "j168", code: "168", vi: "Bia Sapporo Chai", en: "Sapporo Bottle", jp: "サッポロ瓶", price: 37000 },
        { id: "j169", code: "169", vi: "Bia Asahi", en: "Asahi Beer", jp: "アサヒスーパードライ", price: 55000 },
        { id: "j171", code: "171", vi: "Redbull", en: "Redbull", jp: "レッドブル", price: 25000 },
        { id: "j172", code: "172", vi: "Cocacola", en: "Cocacola", jp: "コカ・コーラ", price: 20000 },
        { id: "j173", code: "173", vi: "Cocacola Light", en: "Cocacola Light", jp: "コカ・コーラ ライト", price: 20000 },
        { id: "j174", code: "174", vi: "Nước suối", en: "Mineral Water", jp: "ミネラルウォーター", price: 20000 },
        { id: "j175", code: "175", vi: "Aquarius", en: "Aquarius", jp: "アクエリアス", price: 20000 },
        { id: "j176", code: "176", vi: "Sprite", en: "Sprite", jp: "スプライト", price: 20000 },
        { id: "j177", code: "177", vi: "Soda Schweppes", en: "Schweppes Soda", jp: "シュウェップス", price: 25000 }
      ]
    },
    {
      id: "cat-wine-sake",
      tab: "drinks",
      title: {"vi":"Rượu Sake, Vang & Soju","jp":"日本酒・ワイン・焼酎","en":"Sake, Wine & Soju"},
      sub: {"vi":"Sake Nhật, vang Pháp - Ý - Úc và soju Hàn Quốc","jp":"厳選日本酒・ワイン・焼酎","en":"Japanese sake, wine and Korean soju"},
      cols: 3,
      media: "tall",
      items: [
        { id: "j186", code: "186", vi: "Rượu Sake Nihonsakari (Hũ 240ml)", en: "Nihonsakari Sake 240ml", jp: "日本盛 (240ml)", price: 270000, image: "./assets/dishes/drink-sake.jpg?v=20261205-4" },
        { id: "j170", code: "170", vi: "Rượu Soju Hàn (Nho / Dâu / Truyền thống)", en: "Korean Soju", jp: "韓国焼酎", price: 110000, image: "./assets/dishes/drink-soju.jpg?v=20261205-4" },
        { id: "j180", code: "180", vi: "Ambal Méthode Traditionnelle (750ml)", en: "Sparkling Wine 750ml", jp: "スパークリングワイン", price: 759000, image: "./assets/dishes/drink-sparkling.jpg?v=20261205-4" }
      ],
      compactItems: [
        { id: "j186b", code: "186b", vi: "Nihonsakari Sake (Chai 1.8L)", en: "Nihonsakari 1.8L", jp: "日本盛 (1.8L)", price: 1200000 },
        { id: "j187", code: "187", vi: "Sake Deluxe Sawanotsuru (720ml)", en: "Sawanotsuru 720ml", jp: "沢の鶴 デラックス", price: 890000 },
        { id: "j188", code: "188", vi: "Hokkan Sake (300ml)", en: "Hokkan Sake 300ml", jp: "北冠 (300ml)", price: 250000 },
        { id: "j189a", code: "189a", vi: "Shochikubai Sake (300ml)", en: "Shochikubai 300ml", jp: "松竹梅 (300ml)", price: 420000 },
        { id: "j189b", code: "189b", vi: "Shochikubai Sake (720ml)", en: "Shochikubai 720ml", jp: "松竹梅 (720ml)", price: 850000 },
        { id: "j189c", code: "189c", vi: "Shochikubai Sake (1800ml)", en: "Shochikubai 1.8L", jp: "松竹梅 (1.8L)", price: 1550000 },
        { id: "j190", code: "190", vi: "Kubota Junmai Sake (720ml)", en: "Kubota Junmai 720ml", jp: "久保田 純米 (720ml)", price: 1600000 },
        { id: "j191", code: "191", vi: "Kagatobi Sake (720ml)", en: "Kagatobi Sake 720ml", jp: "加賀鳶 (720ml)", price: 1500000 },
        { id: "j181", code: "181", vi: "Freixenet Italian Rosé (750ml)", en: "Sparkling Rosé", jp: "フレシネ ロゼ", price: 890000 },
        { id: "j182", code: "182", vi: "Gladstone Brut (750ml)", en: "Sparkling Brut", jp: "グラッドストーン", price: 1200000 },
        { id: "j183", code: "183", vi: "Louis Latour Ardèche Chardonnay (750ml)", en: "White Wine", jp: "白ワイン", price: 799000 },
        { id: "j184a", code: "184", vi: "Château Lamothe Castéra (Ly)", en: "Red Wine (Glass)", jp: "赤ワイン (グラス)", price: 149000 },
        { id: "j184b", code: "184b", vi: "Château Lamothe Castéra (Chai 750ml)", en: "Red Wine (750ml)", jp: "赤ワイン (750ml)", price: 690000 },
        { id: "j185", code: "185", vi: "Talò Negroamaro (Chai 750ml)", en: "Red Wine 750ml", jp: "タロ ネグロアマーロ", price: 1150000 }
      ]
    }
  ];

  const ORIGINAL_PAGES = [
    { src: "./assets/menu-pages/page-01-khai-vi.jpg?v=20261205-4", label: "01 · Khai Vị (Appetizers)" },
    { src: "./assets/menu-pages/page-02-sashimi-1.jpg?v=20261205-4", label: "02 · Sashimi 6pcs (Phần 1)" },
    { src: "./assets/menu-pages/page-03-sashimi-2.jpg?v=20261205-4", label: "03 · Sashimi 6pcs (Phần 2)" },
    { src: "./assets/menu-pages/page-04-set-sashimi-1.jpg?v=20261205-4", label: "04 · Set Sashimi (Phần 1)" },
    { src: "./assets/menu-pages/page-05-set-sashimi-2.jpg?v=20261205-4", label: "05 · Set Sashimi (Phần 2)" },
    { src: "./assets/menu-pages/page-06-combo-sushi.jpg?v=20261205-4", label: "06 · Combo Sushi" },
    { src: "./assets/menu-pages/page-07-japa-bowl.jpg?v=20261205-4", label: "07 · Japa Bowl" },
    { src: "./assets/menu-pages/page-08-cuon-inside.jpg?v=20261205-4", label: "08 · Cuộn Inside" },
    { src: "./assets/menu-pages/page-09-gunkan.jpg?v=20261205-4", label: "09 · Gunkan" },
    { src: "./assets/menu-pages/page-10-nigiri.jpg?v=20261205-4", label: "10 · Nigiri" },
    { src: "./assets/menu-pages/page-11-maki.jpg?v=20261205-4", label: "11 · Maki & Tempura" },
    { src: "./assets/menu-pages/page-12-wagyu.jpg?v=20261205-4", label: "12 · Top Blade Wagyu A5" },
    { src: "./assets/menu-pages/page-13-combo-nuong.jpg?v=20261205-4", label: "13 · Combo Nướng" },
    { src: "./assets/menu-pages/page-14-steak-seafood.jpg?v=20261205-4", label: "14 · Steak & Hải Sản Nướng" },
    { src: "./assets/menu-pages/page-15-lau.jpg?v=20261205-4", label: "15 · Món Lẩu (Hotpot)" },
    { src: "./assets/menu-pages/page-16-mon-nhau.jpg?v=20261205-4", label: "16 · Món Nhậu Kiểu Nhật" },
    { src: "./assets/menu-pages/page-17-xien-nuong.jpg?v=20261205-4", label: "17 · Xiên Nướng" },
    { src: "./assets/menu-pages/page-18-salad.jpg?v=20261205-4", label: "18 · Salad" },
    { src: "./assets/menu-pages/page-19-noodles-rice.jpg?v=20261205-4", label: "19 · Mỳ & Cơm Nhật" },
    { src: "./assets/menu-pages/page-20-dessert.jpg?v=20261205-4", label: "20 · Món Tráng Miệng" },
    { src: "./assets/menu-pages/page-21-cocktails.jpg?v=20261205-4", label: "21 · Cocktail, Mocktail & Soda" },
    { src: "./assets/menu-pages/page-22-beer-drinks.jpg?v=20261205-4", label: "22 · Bia & Nước Ngọt" },
    { src: "./assets/menu-pages/page-23-wine-sake.jpg?v=20261205-4", label: "23 · Rượu Vang & Sake" },
    { src: "./assets/dishes/sushi-bar-chefs.jpg?v=20261205-4", label: "24 · Quầy Sushi Bar JAPA" }
  ];

  // =========================================================================
  // STATE
  // =========================================================================
  let currentLang = "vi";
  let activeCategory = "all";
  let searchQuery = "";
  let lightboxIndex = 0;
  let diningMode = "dinein";
  let currentOrderCode = generateOrderCode();
  const tray = new Map(); // id -> { id, code, name, price, qty }

  // DOM refs
  const menuContainer = document.getElementById("menuContainer");
  const searchInput = document.getElementById("menuSearchInput");
  const originalPagesGrid = document.getElementById("originalPagesGrid");
  const trayToggleBtn = document.getElementById("trayToggleBtn");
  const trayCountBadge = document.getElementById("trayCountBadge");
  const trayTotalBadge = document.getElementById("trayTotalBadge");
  const trayDrawer = document.getElementById("trayDrawer");
  const trayItemsList = document.getElementById("trayItemsList");
  const trayPanelTotal = document.getElementById("trayPanelTotal");
  const trayCopyBtn = document.getElementById("trayCopyBtn");
  const orderTableOrAddr = document.getElementById("orderTableOrAddr");
  const orderCustomerName = document.getElementById("orderCustomerName");
  const orderCustomerPhone = document.getElementById("orderCustomerPhone");
  const orderNoteInput = document.getElementById("orderNoteInput");
  const traySentBanner = document.getElementById("traySentBanner");
  const traySentText = document.getElementById("traySentText");
  const trayShareAgainBtn = document.getElementById("trayShareAgainBtn");

  // Payment modal refs
  const paymentModal = document.getElementById("paymentModal");
  const qrDisplayFrame = document.getElementById("qrDisplayFrame");
  const qrStatusNote = document.getElementById("qrStatusNote");
  const payAmountDisplay = document.getElementById("payAmountDisplay");
  const cashAmountDisplay = document.getElementById("cashAmountDisplay");
  const payOrderCode = document.getElementById("payOrderCode");
  const payModeDisplay = document.getElementById("payModeDisplay");
  const payItemsSummary = document.getElementById("payItemsSummary");
  const bankNameDisplay = document.getElementById("bankNameDisplay");
  const bankAccountDisplay = document.getElementById("bankAccountDisplay");
  const bankOwnerDisplay = document.getElementById("bankOwnerDisplay");
  const transferNoteDisplay = document.getElementById("transferNoteDisplay");

  // Reservation refs
  const resForm = document.getElementById("reservationForm");
  const resNameInput = document.getElementById("resName");
  const resPhoneInput = document.getElementById("resPhone");
  const resDateInput = document.getElementById("resDate");
  const resTimeInput = document.getElementById("resTime");
  const resGuestsInput = document.getElementById("resGuests");
  const resAreaInput = document.getElementById("resArea");
  const resNoteInput = document.getElementById("resNote");
  const resIncludeCartWrap = document.getElementById("resIncludeCartWrap");
  const resIncludeCart = document.getElementById("resIncludeCart");
  const resIncludeCartLabel = document.getElementById("resIncludeCartLabel");
  const resResultBox = document.getElementById("resResultBox");
  const resWebhookBadge = document.getElementById("resWebhookBadge");
  const resReadyTitle = document.getElementById("resReadyTitle");
  const resPreviewText = document.getElementById("resPreviewText");
  const resShareBtn = document.getElementById("resShareBtn");
  const resOpenZaloBtn = document.getElementById("resOpenZaloBtn");
  const resOpenMessengerBtn = document.getElementById("resOpenMessengerBtn");
  const directZaloLink = document.getElementById("directZaloLink");
  const directMessengerLink = document.getElementById("directMessengerLink");
  const resZaloDisplay = document.getElementById("resZaloDisplay");
  let lastReservationCode = "";
  let lastOrderSentMessage = "";
  let isRestoringDraft = false;

  // Lightbox refs
  const lightbox = document.getElementById("menuLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxThumbs = document.getElementById("lightboxThumbs");
  const toastEl = document.getElementById("toastEl");

  // =========================================================================
  // HELPERS
  // =========================================================================
  const formatVnd = (n) => Number(n || 0).toLocaleString("en-US") + "đ";
  const t = (key) => (UI_TEXT[currentLang] && UI_TEXT[currentLang][key]) || UI_TEXT.vi[key] || key;

  function escapeAttr(str) {
    return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function generateOrderCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `JAPA-${num}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function legacyCopySync(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  function copyTextSync(text, successMsg) {
    const syncOk = legacyCopySync(text);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (syncOk && successMsg) showToast(successMsg);
    return syncOk;
  }

  async function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        if (successMsg) showToast(successMsg);
        return true;
      } catch {
        // Fallback below
      }
    }
    const ok = legacyCopySync(text);
    if (ok && successMsg) showToast(successMsg);
    return ok;
  }

  function getZaloDigits() {
    return (restaurantConfig.zaloPhone || "0357752290").replace(/\D/g, "") || "0357752290";
  }

  function getZaloUrl() {
    return `https://zalo.me/${getZaloDigits()}`;
  }

  function getMessengerUrl(forBooking = false) {
    if (forBooking) {
      return (restaurantConfig.fanpageBookingUrl || "https://m.me/japarestaurantdanang?ref=datban_web").trim();
    }
    return (restaurantConfig.messengerUrl || "https://m.me/japarestaurantdanang").trim();
  }

  function getFanpageUtmUrl() {
    return (restaurantConfig.fanpageUtmUrl || restaurantConfig.facebookUrl || "https://www.facebook.com/japarestaurantdanang").trim();
  }

  function syncZaloLinks() {
    const zaloUrl = getZaloUrl();
    const bookingMessengerUrl = getMessengerUrl(true);
    const fanpageUtmUrl = getFanpageUtmUrl();
    const grabUrl = (restaurantConfig.grabUrl || DEFAULT_CONFIG.grabUrl).trim();
    const shopeeUrl = (restaurantConfig.shopeeUrl || DEFAULT_CONFIG.shopeeUrl).trim();
    const raw = restaurantConfig.zaloPhone || "0357 752 290";
    if (directZaloLink) directZaloLink.href = zaloUrl;
    if (resOpenZaloBtn) resOpenZaloBtn.href = zaloUrl;
    if (directMessengerLink) directMessengerLink.href = bookingMessengerUrl;
    if (resOpenMessengerBtn) resOpenMessengerBtn.href = bookingMessengerUrl;
    const directFanpageLink = document.getElementById("directFanpageLink");
    const resOpenFanpageBtn = document.getElementById("resOpenFanpageBtn");
    if (directFanpageLink) directFanpageLink.href = fanpageUtmUrl;
    if (resOpenFanpageBtn) resOpenFanpageBtn.href = fanpageUtmUrl;
    const sideGrabBtn = document.getElementById("sideGrabBtn");
    const sideShopeeBtn = document.getElementById("sideShopeeBtn");
    const sideZaloBtn = document.getElementById("sideZaloBtn");
    if (sideGrabBtn && grabUrl) sideGrabBtn.href = grabUrl;
    if (sideShopeeBtn && shopeeUrl) sideShopeeBtn.href = shopeeUrl;
    if (sideZaloBtn) sideZaloBtn.href = zaloUrl;
    if (resZaloDisplay) resZaloDisplay.textContent = raw;
  }

  function syncGoogleInfo() {
    const mapsUrl = (restaurantConfig.googleMapsUrl || DEFAULT_CONFIG.googleMapsUrl).trim();
    const googleReviewUrl = (restaurantConfig.googleReviewUrl || mapsUrl).trim();
    const tripadvisorUrl = (restaurantConfig.tripadvisorUrl || DEFAULT_CONFIG.tripadvisorUrl).trim();
    const embedUrl = (restaurantConfig.googleMapsEmbedUrl || DEFAULT_CONFIG.googleMapsEmbedUrl).trim();
    const rating = restaurantConfig.reviewRating || "5.0";
    const countLabel = restaurantConfig.reviewCountLabel || "320+";

    const heroScore = document.getElementById("heroReviewScore");
    const heroCount = document.getElementById("heroReviewCount");
    const mapScore = document.getElementById("mapReviewScore");
    const mapCount = document.getElementById("mapReviewCount");
    const heroMapLink = document.getElementById("heroMapLink");
    const mapOpenExternalBtn = document.getElementById("mapOpenExternalBtn");
    const mapReviewExternalBtn = document.getElementById("mapReviewExternalBtn");
    const resGoogleMapLink = document.getElementById("resGoogleMapLink");
    const mapFrameDirectLink = document.getElementById("mapFrameDirectLink");
    const googleReviewDirectLink = document.getElementById("googleReviewDirectLink");
    const tripadvisorDirectLink = document.getElementById("tripadvisorDirectLink");
    const mapFrame = document.getElementById("googleMapFrame");

    if (heroScore) heroScore.textContent = rating;
    if (heroCount) heroCount.textContent = countLabel;
    if (mapScore) mapScore.textContent = rating;
    if (mapCount) mapCount.textContent = countLabel;
    if (heroMapLink) heroMapLink.href = mapsUrl;
    if (mapOpenExternalBtn) mapOpenExternalBtn.href = mapsUrl;
    if (mapReviewExternalBtn) mapReviewExternalBtn.href = googleReviewUrl;
    if (resGoogleMapLink) resGoogleMapLink.href = mapsUrl;
    if (mapFrameDirectLink) mapFrameDirectLink.href = mapsUrl;
    if (googleReviewDirectLink) googleReviewDirectLink.href = googleReviewUrl;
    if (tripadvisorDirectLink) tripadvisorDirectLink.href = tripadvisorUrl;
    if (mapFrame && embedUrl && mapFrame.src !== embedUrl) {
      mapFrame.src = embedUrl;
    }
  }

  function renderExternalQrFrame(frameEl, targetUrl, fallbackLabel, altText) {
    if (!frameEl) return;
    const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(targetUrl)}`;
    frameEl.innerHTML = `<img src="${apiUrl}" alt="${escapeAttr(altText)}" loading="eager" />`;
    const img = frameEl.querySelector("img");
    if (img) {
      img.onerror = () => {
        frameEl.innerHTML = buildFallbackQrSvg(fallbackLabel);
      };
    }
  }

  const reviewQrModal = document.getElementById("reviewQrModal");

  function openReviewQrModal(highlight = "") {
    if (!reviewQrModal) return;
    const mapsUrl = (restaurantConfig.googleMapsUrl || DEFAULT_CONFIG.googleMapsUrl).trim();
    const googleReviewUrl = (restaurantConfig.googleReviewUrl || mapsUrl).trim();
    const tripadvisorUrl = (restaurantConfig.tripadvisorUrl || DEFAULT_CONFIG.tripadvisorUrl).trim();

    renderExternalQrFrame(
      document.getElementById("googleReviewQrFrame"),
      googleReviewUrl,
      "Google Reviews JAPA",
      "Mã QR đánh giá Google JAPA Restaurant"
    );
    renderExternalQrFrame(
      document.getElementById("tripadvisorQrFrame"),
      tripadvisorUrl,
      "TripAdvisor JAPA",
      "Mã QR đánh giá TripAdvisor JAPA Restaurant"
    );

    const ggCard = document.getElementById("reviewQrGoogleCard");
    const taCard = document.getElementById("reviewQrTripadvisorCard");
    if (ggCard) ggCard.classList.toggle("is-highlighted", highlight === "google");
    if (taCard) taCard.classList.toggle("is-highlighted", highlight === "tripadvisor");

    reviewQrModal.classList.add("open");
    reviewQrModal.setAttribute("aria-hidden", "false");
  }

  function closeReviewQrModal() {
    if (!reviewQrModal) return;
    reviewQrModal.classList.remove("open");
    reviewQrModal.setAttribute("aria-hidden", "true");
  }

  function canNativeShare() {
    return typeof navigator !== "undefined" && typeof navigator.share === "function";
  }

  async function shareTextNative(title, text) {
    if (!canNativeShare()) return false;
    try {
      await navigator.share({ title, text });
      return true;
    } catch {
      return false;
    }
  }

  function dispatchWebhook(url, payload, preferBeacon = false) {
    const cleanUrl = (url || "").trim();
    if (!cleanUrl) return { configured: false, sent: false };
    const body = JSON.stringify(payload);
    try {
      if (preferBeacon && navigator.sendBeacon) {
        const ok = navigator.sendBeacon(cleanUrl, new Blob([body], { type: "text/plain;charset=utf-8" }));
        if (ok) return { configured: true, sent: true };
      }
      if (typeof fetch === "function") {
        fetch(cleanUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body,
          keepalive: true
        }).catch(() => {});
        return { configured: true, sent: true };
      }
      if (navigator.sendBeacon) {
        const ok = navigator.sendBeacon(cleanUrl, new Blob([body], { type: "text/plain;charset=utf-8" }));
        return { configured: true, sent: ok };
      }
    } catch {
      // Ignore network errors while opening chat/map apps
    }
    return { configured: true, sent: false };
  }

  function sendWebhook(payload) {
    return dispatchWebhook(restaurantConfig.webhookUrl, payload, false);
  }

  // =========================================================================
  // ĐO LƯỜNG LƯỢT TRUY CẬP & CLICK -> GOOGLE SHEET + BÁO CÁO THÁNG
  // =========================================================================
  function getVisitorId() {
    try {
      let id = localStorage.getItem(STORAGE_VISITOR_KEY);
      if (!id) {
        id = "v_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
        localStorage.setItem(STORAGE_VISITOR_KEY, id);
      }
      return id;
    } catch {
      return "v_anon";
    }
  }

  function getDateKeys() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return { monthKey: `${yyyy}-${mm}`, dayKey: `${yyyy}-${mm}-${dd}` };
  }

  function getTrafficSource() {
    try {
      const params = new URLSearchParams(window.location.search);
      const utm = params.get("utm_source") || params.get("fbclid") && "Facebook" || params.get("zarsrc") && "Zalo";
      if (utm) return String(utm).slice(0, 60);
      if (document.referrer) {
        const host = new URL(document.referrer).hostname.replace(/^www\./, "");
        if (host && host !== window.location.hostname) return host;
      }
    } catch {
      // Ignore invalid referrer
    }
    return "Trực tiếp";
  }

  function getDeviceTag() {
    const w = window.innerWidth || 0;
    return `${w <= 768 ? "Mobile" : "Desktop"} (${w}x${window.innerHeight || 0})`;
  }

  function updateLocalAnalytics(monthKey, eventName) {
    try {
      const raw = localStorage.getItem(STORAGE_ANALYTICS_KEY);
      const store = raw ? JSON.parse(raw) : {};
      if (!store[monthKey]) store[monthKey] = {};
      store[monthKey][eventName] = Number(store[monthKey][eventName] || 0) + 1;
      localStorage.setItem(STORAGE_ANALYTICS_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage failures
    }
  }

  function getAnalyticsSummary() {
    try {
      const raw = localStorage.getItem(STORAGE_ANALYTICS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function trackSiteEvent(eventName, label = "") {
    const { monthKey, dayKey } = getDateKeys();
    updateLocalAnalytics(monthKey, eventName);

    const targetUrl = (restaurantConfig.analyticsWebhookUrl || restaurantConfig.webhookUrl || "").trim();
    if (!targetUrl) return;

    dispatchWebhook(
      targetUrl,
      {
        type: "analytics",
        event: eventName,
        label: String(label || "").slice(0, 120),
        monthKey,
        dayKey,
        source: getTrafficSource(),
        device: getDeviceTag(),
        lang: currentLang,
        visitorId: getVisitorId()
      },
      true
    );
  }

  function initAnalytics() {
    try {
      if (!sessionStorage.getItem(SESSION_PV_KEY)) {
        sessionStorage.setItem(SESSION_PV_KEY, "1");
        trackSiteEvent("page_view", window.location.pathname || "/");
      }
    } catch {
      trackSiteEvent("page_view", window.location.pathname || "/");
    }

    document.addEventListener("click", (e) => {
      const target = e.target.closest("a, button");
      if (!target) return;

      const id = target.id || "";
      const href = target.getAttribute("href") || "";

      if (target.dataset.addId) {
        trackSiteEvent("click_add_dish", target.dataset.addName || target.dataset.addId);
        return;
      }
      if (target.classList.contains("cat-tab") && target.dataset.category) {
        trackSiteEvent("click_menu_tab", target.dataset.category);
        return;
      }
      if (
        id === "bookNextBtn" ||
        id === "bookPrevBtn" ||
        id === "heroOriginalBtn" ||
        id === "openOriginalMenuBtn" ||
        id === "stripOpenAllBtn" ||
        target.dataset.pageIdx
      ) {
        trackSiteEvent("click_flipbook", id || `page_${target.dataset.pageIdx}`);
        return;
      }
      if (id === "openQrQuickBtn" || id === "trayPayQrBtn") {
        trackSiteEvent("click_open_qr", id);
        return;
      }
      if (
        id === "heroGoogleQrBtn" ||
        id === "heroTripadvisorQrBtn" ||
        id === "mapOpenReviewQrBtn" ||
        id === "googleReviewDirectLink" ||
        id === "tripadvisorDirectLink" ||
        href.includes("tripadvisor.com")
      ) {
        trackSiteEvent("click_review_qr", id || href);
        return;
      }
      if (
        id === "heroReviewBadge" ||
        id === "heroMapBtn" ||
        id === "headerMapBtn" ||
        id === "heroMapLink" ||
        id === "mapOpenExternalBtn" ||
        id === "mapReviewExternalBtn" ||
        id === "resGoogleMapLink" ||
        id === "mapFrameDirectLink" ||
        id === "footerMapLink" ||
        target.classList.contains("hero-loc-link") ||
        href.includes("google.com/maps")
      ) {
        trackSiteEvent("click_map", id || href);
        return;
      }
      if (
        id === "sideGrabBtn" ||
        href.includes("grab.com")
      ) {
        trackSiteEvent("click_grab", id || href);
        return;
      }
      if (
        id === "sideShopeeBtn" ||
        href.includes("shopeefood.vn")
      ) {
        trackSiteEvent("click_shopee", id || href);
        return;
      }
      if (
        id === "directZaloLink" ||
        id === "sideZaloBtn" ||
        id === "traySendZaloBtn" ||
        id === "resZaloSecondaryBtn" ||
        id === "resOpenZaloBtn" ||
        id === "confirmPaidZaloBtn" ||
        id === "sendCashOrderZaloBtn" ||
        href.includes("zalo.me")
      ) {
        trackSiteEvent("click_zalo", id || href);
        return;
      }
      if (
        id === "directMessengerLink" ||
        id === "resSubmitBtn" ||
        id === "resOpenMessengerBtn" ||
        id === "traySendMessengerBtn" ||
        id === "confirmPaidMessengerBtn" ||
        id === "sendCashOrderMessengerBtn" ||
        href.includes("m.me")
      ) {
        trackSiteEvent("click_messenger", id || href);
        return;
      }
      if (
        id === "headerFanpageBtn" ||
        id === "heroReserveBtn" ||
        id === "directFanpageLink" ||
        id === "resOpenFanpageBtn" ||
        id === "resFanpageTextLink" ||
        href.includes("facebook.com")
      ) {
        trackSiteEvent("click_facebook", id || href);
        return;
      }
      if (href.startsWith("tel:")) {
        trackSiteEvent("click_call", href);
      }
    });

    window.JAPA_ANALYTICS = {
      getStats: getAnalyticsSummary,
      track: trackSiteEvent
    };
  }

  function dishName(item) {
    if (currentLang === "jp") return item.jp || item.vi;
    if (currentLang === "en") return item.en || item.vi;
    return item.vi;
  }

  function dishSecondary(item) {
    if (currentLang === "jp") return item.vi;
    if (currentLang === "en") return item.jp || item.vi;
    return `${item.en}${item.jp ? " · " + item.jp : ""}`;
  }

  function matchesSearch(item) {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    const fields = [
      item.code,
      item.vi,
      item.en,
      item.jp,
      item.desc && item.desc.vi,
      item.desc && item.desc.en,
      item.desc && item.desc.jp
    ];
    return fields.some((f) => (f || "").toLowerCase().includes(q));
  }

  function applyStaticI18n() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      if (el.id === "resReadyTitle" && lastReservationCode) return;
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });
    if (searchInput) {
      searchInput.placeholder = t("search_placeholder");
    }
    const allCount = MENU_GROUPS.reduce(
      (sum, g) => sum + g.items.length + (g.compactItems ? g.compactItems.length : 0),
      0
    );
    const allTab = document.querySelector('.cat-tab[data-category="all"]');
    if (allTab) {
      allTab.textContent = `${t("tab_all")} (${allCount})`;
    }
  }

  // =========================================================================
  // RENDER MENU
  // =========================================================================
  function renderCard(item) {
    const qtyInCart = tray.get(item.id)?.qty || 0;
    const badgeHtml =
      item.badge === "PREMIUM"
        ? `<span class="dish-badge dish-badge-premium">PREMIUM</span>`
        : item.badge === "BEST SELLER"
        ? `<span class="dish-badge dish-badge-bestseller">BEST SELLER</span>`
        : "";
    const descHtml =
      item.desc && (item.desc[currentLang] || item.desc.vi)
        ? `<p class="dish-desc">${escapeHtml(item.desc[currentLang] || item.desc.vi)}</p>`
        : `<p class="dish-desc">${escapeHtml(dishSecondary(item))}</p>`;

    return `
      <article class="dish-card">
        <div class="dish-media">
          <img src="${item.image}" alt="${escapeAttr(item.vi)}" loading="lazy" />
          ${badgeHtml}
        </div>
        <div class="dish-body">
          <div class="dish-jp">${escapeHtml(item.jp || "")}</div>
          <h4 class="dish-title">${escapeHtml(item.code)}. ${escapeHtml(dishName(item))}</h4>
          ${descHtml}
          <div class="dish-footer">
            <div>
              <span class="dish-price">${formatVnd(item.price)}</span>
            </div>
            <button
              type="button"
              class="btn-add ${qtyInCart > 0 ? "in-cart" : ""}"
              data-add-id="${item.id}"
              data-add-code="${escapeAttr(item.code)}"
              data-add-name="${escapeAttr(item.code + ". " + dishName(item))}"
              data-add-price="${item.price}"
            >
              ${qtyInCart > 0 ? `${t("add_btn")} (${qtyInCart})` : t("add_btn")}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderCompactRow(item) {
    const qtyInCart = tray.get(item.id)?.qty || 0;
    const thumbHtml = item.image
      ? `<div class="compact-thumb"><img src="${item.image}" alt="${escapeAttr(item.vi)}" loading="lazy" /></div>`
      : `<div class="compact-thumb" style="display:flex;align-items:center;justify-content:center;color:var(--gold);font-weight:800;font-size:0.85rem">#${escapeHtml(item.code)}</div>`;

    return `
      <div class="compact-row">
        <div class="compact-left">
          ${thumbHtml}
          <div class="compact-info">
            <div class="dish-jp">${escapeHtml(item.jp || "")}</div>
            <h4>${escapeHtml(item.code)}. ${escapeHtml(dishName(item))}</h4>
            <div class="compact-sub">${escapeHtml(dishSecondary(item))}</div>
          </div>
        </div>
        <div class="compact-action">
          <span class="compact-price">${formatVnd(item.price)}</span>
          <button
            type="button"
            class="btn-add ${qtyInCart > 0 ? "in-cart" : ""}"
            data-add-id="${item.id}"
            data-add-code="${escapeAttr(item.code)}"
            data-add-name="${escapeAttr(item.code + ". " + dishName(item))}"
            data-add-price="${item.price}"
          >
            ${qtyInCart > 0 ? `${t("add_btn")} (${qtyInCart})` : t("add_btn")}
          </button>
        </div>
      </div>
    `;
  }

  function renderMenu() {
    const sections = [];

    MENU_GROUPS.forEach((group) => {
      if (activeCategory !== "all" && activeCategory !== group.tab) return;

      const visibleCards = group.items.filter(matchesSearch);
      const visibleCompact = (group.compactItems || []).filter(matchesSearch);
      if (!visibleCards.length && !visibleCompact.length) return;

      const bannerHtml =
        group.banner && !searchQuery.trim()
          ? `
            <div class="group-banner">
              <img src="${group.banner.image}" alt="${escapeAttr(group.banner.strong)}" loading="lazy" />
              <div class="group-banner-caption">
                <strong>${escapeHtml(group.banner.strong)}</strong>
                <span>${escapeHtml(group.banner.text)}</span>
              </div>
            </div>
          `
          : "";

      const gridClass = (group.cols === 2 ? "dish-grid-2" : "dish-grid-3") + (group.media ? " media-" + group.media : "");
      const cardsHtml = visibleCards.length ? `<div class="${gridClass}">${visibleCards.map(renderCard).join("")}</div>` : "";
      const compactBannerHtml = group.compactBanner && visibleCompact.length && !searchQuery.trim()
        ? `<figure class="compact-banner"><img src="${group.compactBanner.image}" alt="${escapeAttr(group.compactBanner.strong)}" loading="lazy" /><figcaption><strong>${escapeHtml(group.compactBanner.strong)}</strong><span>${escapeHtml(group.compactBanner.text)}</span></figcaption></figure>`
        : "";
      const compactHtml = visibleCompact.length
        ? `${compactBannerHtml}<div class="compact-grid">${visibleCompact.map(renderCompactRow).join("")}</div>`
        : "";

      sections.push(`
        <section class="menu-group" id="${group.id}">
          <div class="menu-group-header">
            <div>
              <h3 class="menu-group-title">
                ${escapeHtml(group.title[currentLang] || group.title.vi)}
                <span class="menu-group-jp">${escapeHtml(group.title.jp)}</span>
              </h3>
              <p class="menu-group-sub">${escapeHtml(group.sub[currentLang] || group.sub.vi)}</p>
            </div>
          </div>
          ${bannerHtml}
          ${cardsHtml}
          ${compactHtml}
        </section>
      `);
    });

    const html = sections.join("");
    menuContainer.innerHTML = html || `<div class="empty-state">${t("empty_search")}</div>`;
  }

  // =========================================================================
  // CART / TRAY LOGIC
  // =========================================================================
  function getCartSummary() {
    let totalCount = 0;
    let totalPrice = 0;
    tray.forEach((entry) => {
      totalCount += entry.qty;
      totalPrice += entry.price * entry.qty;
    });
    return { totalCount, totalPrice };
  }

  function renderTray() {
    const { totalCount, totalPrice } = getCartSummary();

    trayCountBadge.textContent = String(totalCount);
    trayTotalBadge.textContent = formatVnd(totalPrice);
    trayPanelTotal.textContent = formatVnd(totalPrice);
    trayToggleBtn.classList.toggle("hidden", totalCount === 0);

    // Sync reservation pre-order checkbox
    if (resIncludeCartWrap) {
      resIncludeCartWrap.classList.toggle("hidden", totalCount === 0);
      if (totalCount > 0 && resIncludeCartLabel) {
        resIncludeCartLabel.textContent = `Đính kèm ${totalCount} món đang chọn (${formatVnd(totalPrice)}) để quán chuẩn bị trước`;
      }
    }

    if (totalCount === 0) {
      trayItemsList.innerHTML = `<div class="empty-state">${t("tray_sub")}</div>`;
      if (traySentBanner) traySentBanner.classList.add("hidden");
      lastOrderSentMessage = "";
      saveDraftState();
      return;
    }

    trayItemsList.innerHTML = Array.from(tray.values())
      .map(
        (entry) => `
      <div class="tray-item-row">
        <div>
          <div class="tray-item-name">${escapeHtml(entry.name)}</div>
          <div class="tray-item-price">${formatVnd(entry.price)} × ${entry.qty} = ${formatVnd(entry.price * entry.qty)}</div>
        </div>
        <div class="tray-qty">
          <button type="button" class="qty-btn" data-qty-delta="-1" data-qty-id="${entry.id}">−</button>
          <span>${entry.qty}</span>
          <button type="button" class="qty-btn" data-qty-delta="1" data-qty-id="${entry.id}">+</button>
        </div>
      </div>
    `
      )
      .join("");
    saveDraftState();
  }

  function addToTray(id, code, name, price) {
    const existing = tray.get(id);
    if (existing) {
      existing.qty += 1;
    } else {
      tray.set(id, { id, code, name, price: Number(price), qty: 1 });
    }
    renderTray();
    renderMenu();
    showToast(`Đã thêm: ${name}`);
  }

  function openTray() {
    trayDrawer.classList.add("open");
    trayDrawer.setAttribute("aria-hidden", "false");
  }

  function closeTray() {
    trayDrawer.classList.remove("open");
    trayDrawer.setAttribute("aria-hidden", "true");
  }

  function getDiningModeLabel() {
    const extra = (orderTableOrAddr.value || "").trim();
    if (diningMode === "takeaway") return "Mang về (Takeaway)" + (extra ? ` — ${extra}` : "");
    if (diningMode === "delivery") return "Giao tận nơi" + (extra ? ` — ${extra}` : "");
    return "Dùng tại bàn" + (extra ? ` — ${extra}` : "");
  }

  function buildOrderMessage(isPaid = false) {
    const { totalPrice } = getCartSummary();
    const lines = [
      isPaid ? "XÁC NHẬN CHUYỂN KHOẢN — JAPA RESTAURANT" : "ĐƠN GỌI MÓN — JAPA RESTAURANT ĐÀ NẴNG",
      `- Mã đơn: ${currentOrderCode}`,
      `- Hình thức: ${getDiningModeLabel()}`
    ];
    if (orderCustomerName.value.trim()) lines.push(`- Khách hàng: ${orderCustomerName.value.trim()}`);
    if (orderCustomerPhone.value.trim()) lines.push(`- SĐT: ${orderCustomerPhone.value.trim()}`);
    if (orderNoteInput.value.trim()) lines.push(`- Ghi chú: ${orderNoteInput.value.trim()}`);

    if (tray.size > 0) {
      lines.push("- Danh sách món:");
      tray.forEach((entry) => {
        lines.push(`  + ${entry.name} x${entry.qty} (${formatVnd(entry.price * entry.qty)})`);
      });
      lines.push(`- Tổng cộng: ${formatVnd(totalPrice)}`);
    } else {
      lines.push("- (Quét QR thanh toán trực tiếp tại quán)");
    }

    if (isPaid) {
      lines.push("- Trạng thái: Đã chuyển khoản qua QR, nhờ nhà hàng kiểm tra giúp.");
    }
    return lines.join("\n");
  }

  // =========================================================================
  // QR CODE RENDERING & PAYMENT MODAL
  // =========================================================================
  function getVietQrUrl(amount, addInfo) {
    const bank = encodeURIComponent(restaurantConfig.bankId.trim());
    const acc = encodeURIComponent(restaurantConfig.accountNo.trim());
    const accName = encodeURIComponent((restaurantConfig.accountName || "JAPA RESTAURANT").trim());
    const info = encodeURIComponent(addInfo);
    const amtParam = amount > 0 ? `amount=${Math.round(amount)}&` : "";
    return `https://img.vietqr.io/image/${bank}-${acc}-compact2.png?${amtParam}addInfo=${info}&accountName=${accName}`;
  }

  function buildFallbackQrSvg(labelText) {
    // Decorative fallback badge when both VietQR and internet QR service are unavailable
    return `
      <div style="text-align:center;padding:12px;">
        <svg viewBox="0 0 100 100" width="150" height="150" style="margin:0 auto 8px;display:block">
          <rect width="100" height="100" fill="#fff"/>
          <rect x="6" y="6" width="28" height="28" fill="none" stroke="#111" stroke-width="5"/>
          <rect x="14" y="14" width="12" height="12" fill="#111"/>
          <rect x="66" y="6" width="28" height="28" fill="none" stroke="#111" stroke-width="5"/>
          <rect x="74" y="14" width="12" height="12" fill="#111"/>
          <rect x="6" y="66" width="28" height="28" fill="none" stroke="#111" stroke-width="5"/>
          <rect x="14" y="74" width="12" height="12" fill="#111"/>
          <rect x="42" y="10" width="8" height="8" fill="#c8372d"/>
          <rect x="42" y="24" width="16" height="8" fill="#111"/>
          <rect x="42" y="42" width="16" height="16" fill="#c8372d"/>
          <rect x="66" y="44" width="24" height="8" fill="#111"/>
          <rect x="44" y="66" width="10" height="24" fill="#111"/>
          <rect x="64" y="66" width="28" height="10" fill="#111"/>
          <rect x="74" y="82" width="18" height="12" fill="#111"/>
        </svg>
        <div style="font-size:11px;font-weight:700;color:#111">${escapeHtml(labelText)}</div>
      </div>
    `;
  }

  function renderPaymentModal() {
    const { totalPrice } = getCartSummary();
    const transferNote = currentOrderCode.replace("-", "");

    payAmountDisplay.textContent = formatVnd(totalPrice);
    cashAmountDisplay.textContent = formatVnd(totalPrice);
    payOrderCode.textContent = `#${currentOrderCode}`;
    payModeDisplay.textContent = getDiningModeLabel();
    transferNoteDisplay.textContent = transferNote;

    if (tray.size === 0) {
      payItemsSummary.innerHTML = `<span>Chưa chọn món — dùng để quét QR thanh toán trực tiếp tại quán.</span>`;
    } else {
      payItemsSummary.innerHTML = Array.from(tray.values())
        .map((e) => `<div>• ${escapeHtml(e.name)} × ${e.qty} — <strong>${formatVnd(e.price * e.qty)}</strong></div>`)
        .join("");
    }

    const hasCustomImg = Boolean(restaurantConfig.customQrDataUrl && restaurantConfig.customQrDataUrl.trim());
    const hasVietQr = Boolean(restaurantConfig.bankId && restaurantConfig.accountNo);

    if (hasVietQr) {
      const bankLabel = BANK_LABELS[restaurantConfig.bankId] || restaurantConfig.bankId;
      bankNameDisplay.textContent = bankLabel;
      bankAccountDisplay.textContent = restaurantConfig.accountNo;
      bankOwnerDisplay.textContent = restaurantConfig.accountName || "JAPA RESTAURANT";
    } else {
      bankNameDisplay.textContent = "Thanh toán tại quầy / Zalo";
      bankAccountDisplay.textContent = restaurantConfig.zaloPhone || "0357752290";
      bankOwnerDisplay.textContent = restaurantConfig.accountName || "JAPA RESTAURANT";
    }

    if (hasCustomImg) {
      qrDisplayFrame.innerHTML = `<img src="${escapeAttr(restaurantConfig.customQrDataUrl)}" alt="Mã QR thanh toán JAPA Restaurant" />`;
      qrStatusNote.textContent = "Quét mã QR để thanh toán đúng số tiền và ghi chú mã đơn.";
    } else if (hasVietQr) {
      const url = getVietQrUrl(totalPrice, transferNote);
      qrDisplayFrame.innerHTML = `<img id="vietQrImg" src="${url}" alt="VietQR Techcombank CONG TY TNHH JAPA HOLDINGS" />`;
      const img = document.getElementById("vietQrImg");
      if (img) {
        img.onerror = () => {
          if (restaurantConfig.fallbackQrImage) {
            qrDisplayFrame.innerHTML = `<img src="${escapeAttr(restaurantConfig.fallbackQrImage)}" alt="QR Techcombank JAPA Holdings" />`;
          } else {
            qrDisplayFrame.innerHTML = buildFallbackQrSvg(`VietQR: ${restaurantConfig.bankId} - ${restaurantConfig.accountNo}`);
          }
        };
      }
      qrStatusNote.textContent = "VietQR Techcombank tự động điền đúng số tiền & mã đơn hàng.";
    } else {
      const zaloQrData = encodeURIComponent(getZaloUrl());
      const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${zaloQrData}`;
      qrDisplayFrame.innerHTML = `<img id="fallbackQrImg" src="${qrApi}" alt="QR Zalo JAPA Restaurant" />`;
      const img = document.getElementById("fallbackQrImg");
      if (img) {
        img.onerror = () => {
          qrDisplayFrame.innerHTML = buildFallbackQrSvg(`JAPA Zalo: ${getZaloDigits()}`);
        };
      }
      qrStatusNote.textContent = "Quét mã để nhắn Zalo nhà hàng (0357 752 290) nhận QR chuyển khoản chính thức hoặc thanh toán tại quầy.";
    }
  }

  function openPaymentModal() {
    currentOrderCode = generateOrderCode();
    renderPaymentModal();
    closeTray();
    paymentModal.classList.add("open");
    paymentModal.setAttribute("aria-hidden", "false");
  }

  function closePaymentModal() {
    paymentModal.classList.remove("open");
    paymentModal.setAttribute("aria-hidden", "true");
  }

  // =========================================================================
  // DRAFT PERSISTENCE (GIỮ THÔNG TIN KHI TẢI LẠI / CHUYỂN ZALO-MESSENGER)
  // =========================================================================
  function collectTrayItemsText() {
    const parts = [];
    tray.forEach((entry) => {
      parts.push(`${entry.name} x${entry.qty} (${formatVnd(entry.price * entry.qty)})`);
    });
    return parts.join("; ");
  }

  function updateTrayModeUI(mode) {
    diningMode = mode || "dinein";
    document.querySelectorAll(".mode-tab").forEach((b) => b.classList.toggle("active", b.dataset.mode === diningMode));
    if (diningMode === "dinein") {
      orderTableOrAddr.placeholder = "Số bàn (VD: Bàn 05) hoặc bỏ trống";
    } else if (diningMode === "takeaway") {
      orderTableOrAddr.placeholder = "Giờ dự kiến đến lấy món (VD: 18:30)";
    } else {
      orderTableOrAddr.placeholder = "Địa chỉ giao hàng tại Đà Nẵng";
    }
  }

  function saveDraftState() {
    if (isRestoringDraft) return;
    try {
      const payload = {
        tray: Array.from(tray.values()),
        diningMode,
        currentOrderCode,
        orderMeta: {
          tableOrAddr: orderTableOrAddr ? orderTableOrAddr.value : "",
          customerName: orderCustomerName ? orderCustomerName.value : "",
          customerPhone: orderCustomerPhone ? orderCustomerPhone.value : "",
          note: orderNoteInput ? orderNoteInput.value : ""
        },
        resForm: {
          name: resNameInput ? resNameInput.value : "",
          phone: resPhoneInput ? resPhoneInput.value : "",
          date: resDateInput ? resDateInput.value : "",
          time: resTimeInput ? resTimeInput.value : "19:00",
          guests: resGuestsInput ? resGuestsInput.value : "4",
          area: resAreaInput ? resAreaInput.value : "",
          note: resNoteInput ? resNoteInput.value : "",
          includeCart: resIncludeCart ? Boolean(resIncludeCart.checked) : true
        },
        lastReservation: lastReservationCode && resPreviewText && !resResultBox.classList.contains("hidden")
          ? {
              code: lastReservationCode,
              text: resPreviewText.textContent,
              webhookSent: resWebhookBadge && !resWebhookBadge.classList.contains("hidden")
                ? resWebhookBadge.textContent
                : ""
            }
          : null,
        lastOrderBanner: lastOrderSentMessage && traySentBanner && !traySentBanner.classList.contains("hidden")
          ? {
              html: traySentText ? traySentText.innerHTML : "",
              text: lastOrderSentMessage
            }
          : null
      };
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function loadDraftState() {
    try {
      const raw = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;

      isRestoringDraft = true;
      if (Array.isArray(saved.tray)) {
        tray.clear();
        saved.tray.forEach((entry) => {
          if (entry && entry.id && Number(entry.qty) > 0) {
            tray.set(String(entry.id), {
              id: String(entry.id),
              code: String(entry.code || ""),
              name: String(entry.name || ""),
              price: Number(entry.price || 0),
              qty: Number(entry.qty || 1)
            });
          }
        });
      }
      if (saved.currentOrderCode) currentOrderCode = String(saved.currentOrderCode);
      if (saved.diningMode) updateTrayModeUI(saved.diningMode);

      if (saved.orderMeta) {
        if (orderTableOrAddr && saved.orderMeta.tableOrAddr) orderTableOrAddr.value = saved.orderMeta.tableOrAddr;
        if (orderCustomerName && saved.orderMeta.customerName) orderCustomerName.value = saved.orderMeta.customerName;
        if (orderCustomerPhone && saved.orderMeta.customerPhone) orderCustomerPhone.value = saved.orderMeta.customerPhone;
        if (orderNoteInput && saved.orderMeta.note) orderNoteInput.value = saved.orderMeta.note;
      }

      if (saved.resForm) {
        if (resNameInput && saved.resForm.name) resNameInput.value = saved.resForm.name;
        if (resPhoneInput && saved.resForm.phone) resPhoneInput.value = saved.resForm.phone;
        if (resDateInput && saved.resForm.date) resDateInput.value = saved.resForm.date;
        if (resTimeInput && saved.resForm.time) resTimeInput.value = saved.resForm.time;
        if (resGuestsInput && saved.resForm.guests) resGuestsInput.value = saved.resForm.guests;
        if (resAreaInput && saved.resForm.area) resAreaInput.value = saved.resForm.area;
        if (resNoteInput && saved.resForm.note) resNoteInput.value = saved.resForm.note;
        if (resIncludeCart && typeof saved.resForm.includeCart === "boolean") {
          resIncludeCart.checked = saved.resForm.includeCart;
        }
      }

      if (saved.lastReservation && saved.lastReservation.text && resResultBox && resPreviewText) {
        lastReservationCode = saved.lastReservation.code || "";
        resPreviewText.textContent = saved.lastReservation.text;
        resResultBox.classList.remove("hidden");
        if (resWebhookBadge && saved.lastReservation.webhookSent) {
          resWebhookBadge.textContent = saved.lastReservation.webhookSent;
          resWebhookBadge.classList.remove("hidden");
        }
        if (resShareBtn) resShareBtn.classList.toggle("hidden", !canNativeShare());
      }

      if (saved.lastOrderBanner && saved.lastOrderBanner.text && tray.size > 0 && traySentBanner && traySentText) {
        lastOrderSentMessage = saved.lastOrderBanner.text;
        traySentText.innerHTML = saved.lastOrderBanner.html || "";
        traySentBanner.classList.remove("hidden");
        if (trayShareAgainBtn) trayShareAgainBtn.classList.toggle("hidden", !canNativeShare());
      }
    } catch {
      // Ignore corrupt draft JSON
    } finally {
      isRestoringDraft = false;
    }
  }

  function syncMirrorInput(sourceEl, targetEl) {
    if (!sourceEl || !targetEl) return;
    const val = sourceEl.value;
    if (!targetEl.value.trim() || targetEl.dataset.autoSynced === "1") {
      targetEl.value = val;
      targetEl.dataset.autoSynced = val ? "1" : "";
    }
  }

  // =========================================================================
  // ZALO & MESSENGER RESERVATION / ORDER LOGIC
  // =========================================================================
  function initReservationDefaults() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayIso = `${yyyy}-${mm}-${dd}`;
    if (resDateInput) {
      resDateInput.min = todayIso;
      if (!resDateInput.value || resDateInput.value < todayIso) {
        resDateInput.value = todayIso;
      }
    }
  }

  function formatDateDisplay(isoDate) {
    if (!isoDate || !isoDate.includes("-")) return isoDate || "";
    const [y, m, d] = isoDate.split("-");
    return `${d}/${m}/${y}`;
  }

  function buildReservationMessage(bookingCode) {
    const code = bookingCode || lastReservationCode || generateOrderCode();
    const name = resNameInput.value.trim();
    const phone = resPhoneInput.value.trim();
    const date = formatDateDisplay(resDateInput.value);
    const time = resTimeInput.value;
    const guests = resGuestsInput.value;
    const area = resAreaInput.value;
    const note = resNoteInput.value.trim();

    const lines = [
      `ĐẶT BÀN — JAPA RESTAURANT ĐÀ NẴNG (${code})`,
      `- Khách hàng: ${name}`,
      `- SĐT: ${phone}`,
      `- Thời gian: ${time} — Ngày ${date}`,
      `- Số khách: ${guests} người`,
      `- Khu vực: ${area}`
    ];

    if (note) {
      lines.push(`- Ghi chú: ${note}`);
    }

    if (tray.size > 0 && resIncludeCart && resIncludeCart.checked) {
      const { totalPrice } = getCartSummary();
      lines.push("- Món đặt trước:");
      tray.forEach((entry) => {
        lines.push(`  + ${entry.name} x${entry.qty} (${formatVnd(entry.price * entry.qty)})`);
      });
      lines.push(`- Tạm tính món: ${formatVnd(totalPrice)}`);
    }

    lines.push("Nhờ nhà hàng xác nhận giúp mình.");
    return lines.join("\n");
  }

  function buildReservationPayload(channel, code, message) {
    const { totalPrice } = getCartSummary();
    const hasCart = tray.size > 0 && resIncludeCart && resIncludeCart.checked;
    return {
      type: "reservation",
      channel,
      code,
      customerName: resNameInput.value.trim(),
      customerPhone: resPhoneInput.value.trim(),
      date: formatDateDisplay(resDateInput.value),
      time: resTimeInput.value,
      guests: resGuestsInput.value,
      area: resAreaInput.value,
      note: resNoteInput.value.trim(),
      itemsText: hasCart ? collectTrayItemsText() : "",
      totalPrice: hasCart ? totalPrice : 0,
      message
    };
  }

  function buildOrderPayload(channel, type, message) {
    const { totalPrice } = getCartSummary();
    return {
      type,
      channel,
      code: currentOrderCode,
      diningModeLabel: getDiningModeLabel(),
      tableOrAddr: orderTableOrAddr ? orderTableOrAddr.value.trim() : "",
      customerName: orderCustomerName ? orderCustomerName.value.trim() : "",
      customerPhone: orderCustomerPhone ? orderCustomerPhone.value.trim() : "",
      note: orderNoteInput ? orderNoteInput.value.trim() : "",
      itemsText: collectTrayItemsText(),
      totalPrice,
      message
    };
  }

  function pushTextToChannel(channel, text, webhookPayload) {
    const copied = copyTextSync(text);
    const targetUrl = channel === "fanpage"
      ? getMessengerUrl(true)
      : (channel === "messenger" ? getMessengerUrl(false) : getZaloUrl());
    const webhookRes = webhookPayload ? sendWebhook(webhookPayload) : { configured: false, sent: false };
    window.open(targetUrl, "_blank", "noopener,noreferrer");
    return { copied, webhookRes, targetUrl };
  }

  function handleReservationSend(channel) {
    if (!resForm.checkValidity()) {
      resForm.reportValidity();
      return;
    }
    const bookingCode = generateOrderCode();
    lastReservationCode = bookingCode;
    const msg = buildReservationMessage(bookingCode);
    const payload = buildReservationPayload(channel, bookingCode, msg);
    const { copied, webhookRes } = pushTextToChannel(channel, msg, payload);

    resPreviewText.textContent = msg;
    resResultBox.classList.remove("hidden");
    if (resShareBtn) resShareBtn.classList.toggle("hidden", !canNativeShare());

    if (resWebhookBadge) {
      if (webhookRes.configured && webhookRes.sent) {
        resWebhookBadge.textContent = `Đã lưu đơn ${bookingCode} về hệ thống quán`;
        resWebhookBadge.classList.remove("hidden");
      } else {
        resWebhookBadge.classList.add("hidden");
      }
    }

    if (resReadyTitle) {
      resReadyTitle.textContent = webhookRes.configured && webhookRes.sent
        ? `Mã ${bookingCode} — Đã gửi về hệ thống & sao chép tin nhắn`
        : `Mã ${bookingCode} — Đã sao chép thông tin đặt bàn`;
    }

    saveDraftState();
    const channelLabel = channel === "zalo" ? "Zalo JAPA" : "Fanpage JAPA";
    showToast(
      copied
        ? `Đã sao chép (${bookingCode}) & mở ${channelLabel} — hãy bấm Dán để gửi!`
        : `Đã mở ${channelLabel} — hãy bấm Sao chép lại bên dưới nếu cần.`
    );
  }

  function handleOrderSend(channel, type = "order") {
    const isPaid = type === "paid_bill";
    const msg = buildOrderMessage(isPaid);
    lastOrderSentMessage = msg;
    const payload = buildOrderPayload(channel, type, msg);
    const { copied, webhookRes } = pushTextToChannel(channel, msg, payload);
    const channelLabel = channel === "messenger" ? "Messenger" : "Zalo JAPA";

    if (traySentBanner && traySentText && tray.size > 0) {
      const savedNote = webhookRes.configured && webhookRes.sent
        ? " &amp; đã lưu về hệ thống quán"
        : "";
      traySentText.innerHTML =
        `Đã sao chép đơn <strong>${escapeHtml(currentOrderCode)}</strong>${savedNote}. ` +
        `Trong khung chat ${channelLabel}, hãy bấm <strong>Dán (Ctrl+V)</strong> để gửi.`;
      traySentBanner.classList.remove("hidden");
      if (trayShareAgainBtn) trayShareAgainBtn.classList.toggle("hidden", !canNativeShare());
    }

    saveDraftState();
    showToast(
      copied
        ? `Đã sao chép đơn ${currentOrderCode} & mở ${channelLabel}!`
        : `Đã mở ${channelLabel} — vui lòng bấm Sao chép lại!`
    );
  }

  // =========================================================================
  // 3D BOOK FLIPBOOK & LIGHTBOX
  // =========================================================================
  let bookPageIdx = 0; // 0..19 (on desktop, always even spread start: 0, 2, 4, ..., 18)
  let bookIsTurning = false;

  const bookLeftPage = document.getElementById("bookLeftPage");
  const bookRightPage = document.getElementById("bookRightPage");
  const bookLeftImg = document.getElementById("bookLeftImg");
  const bookRightImg = document.getElementById("bookRightImg");
  const bookLeftLabel = document.getElementById("bookLeftLabel");
  const bookRightLabel = document.getElementById("bookRightLabel");
  const bookIndicator = document.getElementById("bookIndicator");
  const bookPrevBtn = document.getElementById("bookPrevBtn");
  const bookNextBtn = document.getElementById("bookNextBtn");
  const bookLeaf = document.getElementById("bookLeaf");
  const leafFrontImg = document.getElementById("leafFrontImg");
  const leafBackImg = document.getElementById("leafBackImg");
  const flipbookBook = document.getElementById("flipbookBook");

  const isSinglePageBook = () => window.innerWidth <= 768;

  function renderBookInstant() {
    const total = ORIGINAL_PAGES.length;
    if (isSinglePageBook()) {
      const p = ORIGINAL_PAGES[bookPageIdx];
      bookRightImg.src = p.src;
      bookRightImg.alt = p.label;
      bookRightLabel.textContent = p.label;
      bookIndicator.textContent = `Trang ${bookPageIdx + 1} / ${total}`;
      bookPrevBtn.disabled = bookPageIdx <= 0;
      bookNextBtn.disabled = bookPageIdx >= total - 1;
    } else {
      const leftIdx = bookPageIdx % 2 === 0 ? bookPageIdx : bookPageIdx - 1;
      bookPageIdx = leftIdx;
      const rightIdx = Math.min(leftIdx + 1, total - 1);
      const leftPage = ORIGINAL_PAGES[leftIdx];
      const rightPage = ORIGINAL_PAGES[rightIdx];

      bookLeftImg.src = leftPage.src;
      bookLeftImg.alt = leftPage.label;
      bookLeftLabel.textContent = leftPage.label;

      bookRightImg.src = rightPage.src;
      bookRightImg.alt = rightPage.label;
      bookRightLabel.textContent = rightPage.label;

      bookIndicator.textContent = `Trang ${leftIdx + 1} – ${rightIdx + 1} / ${total}`;
      bookPrevBtn.disabled = leftIdx <= 0;
      bookNextBtn.disabled = rightIdx >= total - 1;
    }

    originalPagesGrid.querySelectorAll(".page-thumb-btn").forEach((el, i) => {
      const isActive = isSinglePageBook()
        ? i === bookPageIdx
        : i === bookPageIdx || i === bookPageIdx + 1;
      el.classList.toggle("active", isActive);
    });
  }

  function flipBookTo(targetIdx) {
    const total = ORIGINAL_PAGES.length;
    const single = isSinglePageBook();
    const clamped = Math.max(0, Math.min(total - 1, targetIdx));
    const nextIdx = single ? clamped : clamped % 2 === 0 ? clamped : clamped - 1;

    if (nextIdx === bookPageIdx || bookIsTurning) return;

    const goingNext = nextIdx > bookPageIdx;
    bookIsTurning = true;

    if (single) {
      leafFrontImg.src = ORIGINAL_PAGES[goingNext ? bookPageIdx : nextIdx].src;
      leafBackImg.src = ORIGINAL_PAGES[goingNext ? nextIdx : bookPageIdx].src;
      if (goingNext) {
        bookRightImg.src = ORIGINAL_PAGES[nextIdx].src;
      }
      bookLeaf.classList.remove("is-turning-next", "is-turning-prev");
      void bookLeaf.offsetWidth;
      bookLeaf.classList.add(goingNext ? "is-turning-next" : "is-turning-prev");
    } else if (goingNext) {
      leafFrontImg.src = ORIGINAL_PAGES[bookPageIdx + 1].src;
      leafBackImg.src = ORIGINAL_PAGES[nextIdx].src;
      bookRightImg.src = ORIGINAL_PAGES[Math.min(nextIdx + 1, total - 1)].src;
      bookLeaf.classList.remove("is-turning-next", "is-turning-prev");
      void bookLeaf.offsetWidth;
      bookLeaf.classList.add("is-turning-next");
    } else {
      leafFrontImg.src = ORIGINAL_PAGES[nextIdx + 1].src;
      leafBackImg.src = ORIGINAL_PAGES[bookPageIdx].src;
      bookLeftImg.src = ORIGINAL_PAGES[nextIdx].src;
      bookLeaf.classList.remove("is-turning-next", "is-turning-prev");
      void bookLeaf.offsetWidth;
      bookLeaf.classList.add("is-turning-prev");
    }

    bookPageIdx = nextIdx;
    setTimeout(() => {
      bookLeaf.classList.remove("is-turning-next", "is-turning-prev");
      bookIsTurning = false;
      renderBookInstant();
    }, 590);
  }

  function stepBook(delta) {
    const step = isSinglePageBook() ? 1 : 2;
    flipBookTo(bookPageIdx + delta * step);
  }

  function renderOriginalPagesStrip() {
    originalPagesGrid.innerHTML = ORIGINAL_PAGES.map(
      (page, idx) => `
      <button type="button" class="page-thumb-btn" data-page-idx="${idx}">
        <img src="${page.src}" alt="${escapeAttr(page.label)}" loading="lazy" />
        <span class="page-thumb-label">${escapeHtml(page.label)}</span>
      </button>
    `
    ).join("");

    lightboxThumbs.innerHTML = ORIGINAL_PAGES.map(
      (page, idx) => `
      <button type="button" class="lightbox-thumb" data-lb-idx="${idx}" aria-label="${escapeAttr(page.label)}">
        <img src="${page.src}" alt="${escapeAttr(page.label)}" />
      </button>
    `
    ).join("");

    renderBookInstant();
  }

  function openLightbox(idx = 0) {
    lightboxIndex = (idx + ORIGINAL_PAGES.length) % ORIGINAL_PAGES.length;
    updateLightbox();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function updateLightbox() {
    const page = ORIGINAL_PAGES[lightboxIndex];
    lightboxImg.src = page.src;
    lightboxImg.alt = page.label;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${ORIGINAL_PAGES.length}`;
    lightboxCaption.textContent = page.label;
    lightboxThumbs.querySelectorAll(".lightbox-thumb").forEach((el, i) => {
      el.classList.toggle("active", i === lightboxIndex);
      if (i === lightboxIndex) {
        el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
  }

  // =========================================================================
  // EVENT LISTENERS
  // =========================================================================
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLang = btn.dataset.lang;
      document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b === btn));
      applyStaticI18n();
      renderMenu();
    });
  });

  document.querySelectorAll(".cat-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.category;
      document.querySelectorAll(".cat-tab").forEach((b) => b.classList.toggle("active", b === tab));
      renderMenu();
      const menuEl = document.getElementById("menu");
      if (menuEl) {
        const y = menuEl.getBoundingClientRect().top + window.scrollY - 68;
        if (window.scrollY > y) {
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      }
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderMenu();
  });

  menuContainer.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add-id]");
    if (!addBtn) return;
    addToTray(addBtn.dataset.addId, addBtn.dataset.addCode, addBtn.dataset.addName, addBtn.dataset.addPrice);
  });

  // Tray & Checkout events
  trayToggleBtn.addEventListener("click", openTray);
  document.getElementById("trayCloseBtn").addEventListener("click", closeTray);
  document.getElementById("trayBackdrop").addEventListener("click", closeTray);

  document.getElementById("trayClearBtn").addEventListener("click", () => {
    tray.clear();
    currentOrderCode = generateOrderCode();
    lastOrderSentMessage = "";
    if (traySentBanner) traySentBanner.classList.add("hidden");
    renderTray();
    renderMenu();
    closeTray();
  });

  trayItemsList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty-id]");
    if (!btn) return;
    const entry = tray.get(btn.dataset.qtyId);
    if (!entry) return;
    entry.qty += Number(btn.dataset.qtyDelta);
    if (entry.qty <= 0) tray.delete(entry.id);
    renderTray();
    renderMenu();
  });

  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      updateTrayModeUI(tab.dataset.mode);
      saveDraftState();
    });
  });

  [orderTableOrAddr, orderCustomerName, orderCustomerPhone, orderNoteInput].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => {
      if (el === orderCustomerName) {
        el.dataset.autoSynced = "";
        syncMirrorInput(orderCustomerName, resNameInput);
      } else if (el === orderCustomerPhone) {
        el.dataset.autoSynced = "";
        syncMirrorInput(orderCustomerPhone, resPhoneInput);
      }
      saveDraftState();
    });
  });

  trayCopyBtn.addEventListener("click", () => {
    if (tray.size === 0) return;
    const msg = buildOrderMessage(false);
    lastOrderSentMessage = msg;
    copyTextSync(msg, "Đã sao chép chi tiết đơn hàng!");
    saveDraftState();
  });

  document.getElementById("traySendZaloBtn").addEventListener("click", () => {
    if (tray.size === 0) return;
    handleOrderSend("zalo", "order");
  });

  const traySendMessengerBtn = document.getElementById("traySendMessengerBtn");
  if (traySendMessengerBtn) {
    traySendMessengerBtn.addEventListener("click", () => {
      if (tray.size === 0) return;
      handleOrderSend("messenger", "order");
    });
  }

  const trayCopyAgainBannerBtn = document.getElementById("trayCopyAgainBannerBtn");
  if (trayCopyAgainBannerBtn) {
    trayCopyAgainBannerBtn.addEventListener("click", () => {
      const msg = lastOrderSentMessage || buildOrderMessage(false);
      copyTextSync(msg, "Đã sao chép lại đơn hàng!");
    });
  }

  if (trayShareAgainBtn) {
    trayShareAgainBtn.addEventListener("click", () => {
      const msg = lastOrderSentMessage || buildOrderMessage(false);
      shareTextNative(`Đơn hàng JAPA ${currentOrderCode}`, msg);
    });
  }

  document.getElementById("trayPayQrBtn").addEventListener("click", openPaymentModal);
  document.getElementById("openQrQuickBtn").addEventListener("click", openPaymentModal);

  // Payment modal events
  document.getElementById("paymentCloseBtn").addEventListener("click", closePaymentModal);
  document.getElementById("paymentBackdrop").addEventListener("click", closePaymentModal);

  document.querySelectorAll(".pay-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const method = tab.dataset.payMethod;
      document.querySelectorAll(".pay-tab").forEach((tEl) => tEl.classList.toggle("active", tEl === tab));
      document.getElementById("paymentQrPane").classList.toggle("hidden", method !== "qr");
      document.getElementById("paymentCashPane").classList.toggle("hidden", method !== "cash");
    });
  });

  document.getElementById("copyStkBtn").addEventListener("click", () => {
    copyTextSync(bankAccountDisplay.textContent, "Đã sao chép số tài khoản!");
  });

  document.getElementById("copyNoteBtn").addEventListener("click", () => {
    copyTextSync(transferNoteDisplay.textContent, "Đã sao chép nội dung chuyển khoản!");
  });

  document.getElementById("copyFullReceiptBtn").addEventListener("click", () => {
    copyTextSync(buildOrderMessage(false), "Đã sao chép chi tiết hóa đơn!");
  });

  document.getElementById("confirmPaidZaloBtn").addEventListener("click", () => {
    handleOrderSend("zalo", "paid_bill");
  });

  const confirmPaidMessengerBtn = document.getElementById("confirmPaidMessengerBtn");
  if (confirmPaidMessengerBtn) {
    confirmPaidMessengerBtn.addEventListener("click", () => {
      handleOrderSend("messenger", "paid_bill");
    });
  }

  document.getElementById("sendCashOrderZaloBtn").addEventListener("click", () => {
    handleOrderSend("zalo", "order");
  });

  const sendCashOrderMessengerBtn = document.getElementById("sendCashOrderMessengerBtn");
  if (sendCashOrderMessengerBtn) {
    sendCashOrderMessengerBtn.addEventListener("click", () => {
      handleOrderSend("messenger", "order");
    });
  }

  // Reservation form events
  [resNameInput, resPhoneInput, resDateInput, resTimeInput, resGuestsInput, resAreaInput, resNoteInput, resIncludeCart].forEach((el) => {
    if (!el) return;
    const evtName = el.tagName === "SELECT" || el.type === "checkbox" || el.type === "date" || el.type === "time" ? "change" : "input";
    el.addEventListener(evtName, () => {
      if (el === resNameInput) {
        el.dataset.autoSynced = "";
        syncMirrorInput(resNameInput, orderCustomerName);
      } else if (el === resPhoneInput) {
        el.dataset.autoSynced = "";
        syncMirrorInput(resPhoneInput, orderCustomerPhone);
      }
      saveDraftState();
    });
  });

  document.getElementById("guestMinus").addEventListener("click", () => {
    const val = Math.max(1, Number(resGuestsInput.value || 1) - 1);
    resGuestsInput.value = String(val);
    saveDraftState();
  });

  document.getElementById("guestPlus").addEventListener("click", () => {
    const val = Math.min(50, Number(resGuestsInput.value || 1) + 1);
    resGuestsInput.value = String(val);
    saveDraftState();
  });

  resForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleReservationSend("fanpage");
  });

  const resZaloSecondaryBtn = document.getElementById("resZaloSecondaryBtn");
  if (resZaloSecondaryBtn) {
    resZaloSecondaryBtn.addEventListener("click", () => {
      handleReservationSend("zalo");
    });
  }

  document.getElementById("resCopyAgainBtn").addEventListener("click", () => {
    copyTextSync(resPreviewText.textContent, "Đã sao chép lại nội dung đặt bàn!");
  });

  if (resShareBtn) {
    resShareBtn.addEventListener("click", () => {
      shareTextNative(`Đặt bàn JAPA ${lastReservationCode || ""}`.trim(), resPreviewText.textContent);
    });
  }

  // Flipbook & Lightbox events
  bookPrevBtn.addEventListener("click", () => stepBook(-1));
  bookNextBtn.addEventListener("click", () => stepBook(1));

  bookLeftPage.addEventListener("click", (e) => {
    if (e.target.closest("#zoomLeftBtn")) {
      openLightbox(bookPageIdx);
      return;
    }
    stepBook(-1);
  });

  bookRightPage.addEventListener("click", (e) => {
    if (e.target.closest("#zoomRightBtn")) {
      openLightbox(isSinglePageBook() ? bookPageIdx : bookPageIdx + 1);
      return;
    }
    stepBook(1);
  });

  let touchStartX = 0;
  flipbookBook.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  flipbookBook.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
      stepBook(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  window.addEventListener("resize", () => {
    renderBookInstant();
  });

  originalPagesGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page-idx]");
    if (!btn) return;
    flipBookTo(Number(btn.dataset.pageIdx));
  });

  lightboxThumbs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lb-idx]");
    if (!btn) return;
    lightboxIndex = Number(btn.dataset.lbIdx);
    updateLightbox();
  });

  document.getElementById("openOriginalMenuBtn").addEventListener("click", () => openLightbox(bookPageIdx));
  document.getElementById("heroOriginalBtn").addEventListener("click", () => {
    const origEl = document.getElementById("original-pages");
    if (origEl) origEl.scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("stripOpenAllBtn").addEventListener("click", () => openLightbox(bookPageIdx));
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightboxBackdrop").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev").addEventListener("click", () => {
    lightboxIndex = (lightboxIndex - 1 + ORIGINAL_PAGES.length) % ORIGINAL_PAGES.length;
    updateLightbox();
  });
  document.getElementById("lightboxNext").addEventListener("click", () => {
    lightboxIndex = (lightboxIndex + 1) % ORIGINAL_PAGES.length;
    updateLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (reviewQrModal && reviewQrModal.classList.contains("open")) closeReviewQrModal();
      else if (paymentModal.classList.contains("open")) closePaymentModal();
      else if (lightbox.classList.contains("open")) closeLightbox();
      else if (trayDrawer.classList.contains("open")) closeTray();
    }
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "ArrowLeft") {
      lightboxIndex = (lightboxIndex - 1 + ORIGINAL_PAGES.length) % ORIGINAL_PAGES.length;
      updateLightbox();
    }
    if (e.key === "ArrowRight") {
      lightboxIndex = (lightboxIndex + 1) % ORIGINAL_PAGES.length;
      updateLightbox();
    }
  });

  const heroGoogleQrBtn = document.getElementById("heroGoogleQrBtn");
  const heroTripadvisorQrBtn = document.getElementById("heroTripadvisorQrBtn");
  const mapOpenReviewQrBtn = document.getElementById("mapOpenReviewQrBtn");
  const reviewQrCloseBtn = document.getElementById("reviewQrCloseBtn");
  const reviewQrBackdrop = document.getElementById("reviewQrBackdrop");
  if (heroGoogleQrBtn) heroGoogleQrBtn.addEventListener("click", () => openReviewQrModal("google"));
  if (heroTripadvisorQrBtn) heroTripadvisorQrBtn.addEventListener("click", () => openReviewQrModal("tripadvisor"));
  if (mapOpenReviewQrBtn) mapOpenReviewQrBtn.addEventListener("click", () => openReviewQrModal(""));
  if (reviewQrCloseBtn) reviewQrCloseBtn.addEventListener("click", closeReviewQrModal);
  if (reviewQrBackdrop) reviewQrBackdrop.addEventListener("click", closeReviewQrModal);

  // =========================================================================
  // HIỆU ỨNG MỪNG NĂM MỚI 2027 (KINPAKU GOLD DUST & HANABI)
  // =========================================================================
  function initNewYear2027Effect() {
    const canvas = document.getElementById("ny2027Canvas");
    const badge = document.getElementById("ny2027Badge");
    if (!canvas || !canvas.getContext) return;
    const prefersReduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTs = 0;
    let nextBurstAt = 450;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const motionScale = prefersReduced ? 0.2 : 1;
    const motes = Array.from({ length: 28 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 1.9,
      vy: -(0.14 + Math.random() * 0.24) * motionScale,
      vx: (Math.random() - 0.5) * 0.14 * motionScale,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.26,
      isStar: idx % 4 === 0,
      isCrimson: idx % 7 === 0
    }));

    const bursts = [];

    function spawnBurst(cx, cy, count, forceCrimson) {
      const rays = count || 16;
      const particles = [];
      for (let i = 0; i < rays; i++) {
        const angle = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.16;
        const speed = (0.75 + Math.random() * 1.05) * (prefersReduced ? 0.45 : 1);
        particles.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.1 + Math.random() * 1.0
        });
      }
      bursts.push({
        life: 0,
        maxLife: prefersReduced ? 1100 : 1450,
        particles,
        isCrimson: typeof forceCrimson === "boolean" ? forceCrimson : Math.random() > 0.5
      });
    }

    function drawFourPointStar(x, y, radius, fillStyle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      const inner = radius * 0.28;
      ctx.moveTo(0, -radius);
      ctx.lineTo(inner, -inner);
      ctx.lineTo(radius, 0);
      ctx.lineTo(inner, inner);
      ctx.lineTo(0, radius);
      ctx.lineTo(-inner, inner);
      ctx.lineTo(-radius, 0);
      ctx.lineTo(-inner, -inner);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (badge) {
      badge.addEventListener("click", () => {
        const rect = badge.getBoundingClientRect();
        spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 18, false);
        spawnBurst(Math.min(width - 90, width * 0.78), Math.max(95, height * 0.2), 16, true);
        const msg = currentLang === "jp"
          ? "謹賀新年 2027 — JAPAより新年のご多幸をお祈り申し上げます。"
          : currentLang === "en"
            ? "Happy New Year 2027 from JAPA Restaurant Da Nang!"
            : "Chúc Mừng Năm Mới 2027 — JAPA Restaurant kính chúc quý khách An Khang!";
        showToast(msg);
      });
    }

    function frame(ts) {
      if (document.hidden) {
        lastTs = ts;
        rafId = requestAnimationFrame(frame);
        return;
      }
      const dt = lastTs ? Math.min(48, ts - lastTs) : 16;
      lastTs = ts;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.phase += (prefersReduced ? 0.008 : 0.02) * (dt / 16);
        m.x += m.vx * (dt / 16) + (prefersReduced ? 0 : Math.sin(m.phase) * 0.08);
        m.y += m.vy * (dt / 16);
        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const twinkle = 0.65 + 0.35 * Math.sin(m.phase * 1.4);
        const opacity = (m.alpha * twinkle).toFixed(3);
        const color = m.isCrimson
          ? `rgba(222, 62, 50, ${opacity})`
          : `rgba(224, 190, 124, ${opacity})`;

        if (m.isStar) {
          drawFourPointStar(m.x, m.y, m.r * 2.3, color);
        } else {
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      }

      if (!prefersReduced && ts >= nextBurstAt) {
        const bx = width * (0.14 + Math.random() * 0.72);
        const by = height * (0.1 + Math.random() * 0.24);
        spawnBurst(bx, by, 16);
        nextBurstAt = ts + 3800 + Math.random() * 2400;
      }

      for (let b = bursts.length - 1; b >= 0; b--) {
        const burst = bursts[b];
        burst.life += dt;
        const p = burst.life / burst.maxLife;
        if (p >= 1) {
          bursts.splice(b, 1);
          continue;
        }
        const fade = p < 0.18 ? p / 0.18 : Math.pow(1 - (p - 0.18) / 0.82, 1.35);
        for (let k = 0; k < burst.particles.length; k++) {
          const pt = burst.particles[k];
          pt.px = pt.x;
          pt.py = pt.y;
          pt.vx *= 0.985;
          pt.vy = pt.vy * 0.985 + 0.008 * (dt / 16);
          pt.x += pt.vx * (dt / 16);
          pt.y += pt.vy * (dt / 16);

          ctx.strokeStyle = burst.isCrimson
            ? `rgba(220, 62, 50, ${(0.52 * fade).toFixed(3)})`
            : `rgba(224, 190, 124, ${(0.5 * fade).toFixed(3)})`;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(pt.px, pt.py);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();

          ctx.fillStyle = burst.isCrimson
            ? `rgba(255, 206, 158, ${(0.64 * fade).toFixed(3)})`
            : `rgba(250, 236, 206, ${(0.62 * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
  }

  // =========================================================================
  // INITIAL RENDER
  // =========================================================================
  loadDraftState();
  initReservationDefaults();
  syncZaloLinks();
  syncGoogleInfo();
  applyStaticI18n();
  renderMenu();
  renderOriginalPagesStrip();
  renderTray();
  initAnalytics();
  initNewYear2027Effect();
})();
