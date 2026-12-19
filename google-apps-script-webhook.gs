/**
 * JAPA RESTAURANT — GOOGLE APPS SCRIPT (ĐẶT BÀN + ĐO LƯỜNG CLICK + BÁO CÁO EMAIL HÀNG THÁNG)
 * Miễn phí 100%, chạy trực tiếp trong Google Sheet của nhà hàng.
 *
 * Gồm 3 sheet tự động trong cùng 1 file Google Sheet:
 *   1) DonHang_DatBan  : Lưu đặt bàn & đơn gọi món từ website (+ báo Telegram nếu cấu hình)
 *   2) DoLuong_Click   : Lưu từng lượt truy cập (page_view) & lượt click (Zalo, Messenger, Google Maps, Gọi điện, QR, Chọn món...)
 *   3) TongHop_Thang   : Bảng tổng hợp tự động theo từng tháng (YYYY-MM)
 *
 * HƯỚNG DẪN CÀI ĐẶT TRONG 3 PHÚT:
 * 1. Tạo một Google Sheet mới (đặt tên: "JAPA Restaurant - Đơn & Đo lường Web").
 * 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa hết code cũ, dán toàn bộ file này vào -> bấm Lưu (Ctrl+S).
 * 4. Kích hoạt gửi báo cáo hàng tháng về email japavn2025@gmail.com:
 *    - Ở thanh công cụ phía trên, chọn hàm "setupMonthlyReportTrigger" -> bấm "Chạy" (Run).
 *    - Cấp quyền truy cập Google Sheet & Gmail khi Google hỏi.
 *    - Hệ thống sẽ tự gửi báo cáo vào sáng ngày 01 hàng tháng về japavn2025@gmail.com.
 *    - (Muốn test nhận email ngay lập tức: chọn hàm "testSendCurrentMonthReport" -> bấm "Chạy").
 * 5. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment):
 *    - Loại: "Ứng dụng web" (Web app)
 *    - Thực thi dưới tên (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 6. Sao chép URL Web App dạng https://script.google.com/macros/s/...../exec
 * 7. Dán URL đó vào dòng `webhookUrl: "..."` ở đầu file app.js trên website rồi đẩy lên GitHub.
 */

var ORDERS_SHEET_NAME = "DonHang_DatBan";
var ANALYTICS_SHEET_NAME = "DoLuong_Click";
var MONTHLY_SHEET_NAME = "TongHop_Thang";

var REPORT_EMAIL = "japavn2025@gmail.com";
var TELEGRAM_BOT_TOKEN = ""; // Tùy chọn: Token bot Telegram báo đơn ngay lập tức
var TELEGRAM_CHAT_ID = "";   // Tùy chọn: Chat ID Telegram nhận thông báo

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: true,
      service: "JAPA Restaurant Orders & Analytics Webhook",
      reportEmail: REPORT_EMAIL
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var data = JSON.parse(raw);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (data && data.type === "analytics") {
      recordAnalyticsEvent_(ss, data);
      return jsonOut_({ ok: true, kind: "analytics", event: data.event || "" });
    }

    recordOrderOrReservation_(ss, data);
    return jsonOut_({ ok: true, kind: "order", code: data.code || "" });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function recordOrderOrReservation_(ss, data) {
  var sheet = ss.getSheetByName(ORDERS_SHEET_NAME) || ss.insertSheet(ORDERS_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Thời gian nhận",
      "Mã đơn / Đặt bàn",
      "Loại",
      "Kênh khách mở",
      "Khách hàng",
      "Số điện thoại",
      "Ngày / Giờ hoặc Hình thức",
      "Số khách / Bàn / Địa chỉ",
      "Khu vực",
      "Ghi chú",
      "Chi tiết món",
      "Tạm tính (VNĐ)",
      "Nội dung tin nhắn đầy đủ"
    ]);
    sheet.getRange(1, 1, 1, 13).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  var now = new Date();
  var nowStr = Utilities.formatDate(now, "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss");
  var monthKey = Utilities.formatDate(now, "Asia/Ho_Chi_Minh", "yyyy-MM");

  var typeLabel = data.type === "reservation"
    ? "Đặt bàn"
    : (data.type === "paid_bill" ? "Đã CK QR" : "Đơn gọi món");

  var scheduleOrMode = data.type === "reservation"
    ? ((data.time || "") + " - " + (data.date || ""))
    : (data.diningModeLabel || "");

  var guestsOrTable = data.type === "reservation"
    ? ((data.guests || "") + " khách")
    : (data.tableOrAddr || "");

  sheet.appendRow([
    nowStr,
    data.code || "",
    typeLabel,
    data.channel || "web",
    data.customerName || "",
    "'" + (data.customerPhone || ""),
    scheduleOrMode,
    guestsOrTable,
    data.area || "",
    data.note || "",
    data.itemsText || "",
    Number(data.totalPrice || 0),
    data.message || ""
  ]);

  incrementMonthlyColumn_(ss, monthKey, "orders_bookings");

  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID && data.message) {
    sendTelegramMessage_(
      "🔔 *" + typeLabel.toUpperCase() + " MỚI* (" + (data.code || "") + ")\n" +
      "Kênh: " + (data.channel || "web") + "\n\n" +
      data.message
    );
  }
}

function recordAnalyticsEvent_(ss, data) {
  var sheet = ss.getSheetByName(ANALYTICS_SHEET_NAME) || ss.insertSheet(ANALYTICS_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Thời gian",
      "Tháng (YYYY-MM)",
      "Ngày",
      "Sự kiện",
      "Chi tiết / Nút bấm",
      "Nguồn truy cập",
      "Thiết bị",
      "Ngôn ngữ",
      "Mã khách (ẩn danh)"
    ]);
    sheet.getRange(1, 1, 1, 9).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  var now = new Date();
  var nowStr = Utilities.formatDate(now, "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss");
  var monthKey = data.monthKey || Utilities.formatDate(now, "Asia/Ho_Chi_Minh", "yyyy-MM");
  var dayKey = data.dayKey || Utilities.formatDate(now, "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
  var evtName = String(data.event || "click_other");

  sheet.appendRow([
    nowStr,
    monthKey,
    dayKey,
    evtName,
    data.label || "",
    data.source || "Trực tiếp",
    data.device || "",
    data.lang || "vi",
    data.visitorId || ""
  ]);

  incrementMonthlyColumn_(ss, monthKey, evtName);
}

function ensureMonthlySheet_(ss) {
  var sheet = ss.getSheetByName(MONTHLY_SHEET_NAME) || ss.insertSheet(MONTHLY_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Tháng",
      "Lượt vào web",
      "Click Zalo",
      "Click Grab",
      "Click ShopeeFood",
      "Click Messenger / FB",
      "Click Bản đồ Google Maps",
      "Click Gọi điện",
      "Click Chọn món",
      "Click Mở QR",
      "Click Mã Đánh giá (GG/TA)",
      "Click Lật menu / Tab",
      "Đơn hàng & Đặt bàn"
    ]);
    sheet.getRange(1, 1, 1, 13).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function incrementMonthlyColumn_(ss, monthKey, evtName) {
  var colMap = {
    page_view: 2,
    click_zalo: 3,
    click_grab: 4,
    click_shopee: 5,
    click_messenger: 6,
    click_facebook: 6,
    click_map: 7,
    click_call: 8,
    click_add_dish: 9,
    click_open_qr: 10,
    click_review_qr: 11,
    click_flipbook: 12,
    click_menu_tab: 12,
    orders_bookings: 13
  };
  var col = colMap[evtName];
  if (!col) return;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    var sheet = ensureMonthlySheet_(ss);
    var lastRow = sheet.getLastRow();
    var targetRow = -1;
    if (lastRow >= 2) {
      var months = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < months.length; i++) {
        if (String(months[i][0]) === String(monthKey)) {
          targetRow = i + 2;
          break;
        }
      }
    }
    if (targetRow === -1) {
      sheet.appendRow([monthKey, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
      targetRow = sheet.getLastRow();
    }
    var cell = sheet.getRange(targetRow, col);
    cell.setValue(Number(cell.getValue() || 0) + 1);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Cài đặt lịch tự động gửi báo cáo vào ngày 01 hàng tháng lúc ~08:00 sáng (giờ VN)
 * Bấm Chạy (Run) hàm này 1 lần duy nhất trong Apps Script.
 */
function setupMonthlyReportTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "sendMonthlyReport") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("sendMonthlyReport")
    .timeBased()
    .onMonthDay(1)
    .atHour(8)
    .create();
}

/**
 * Gửi báo cáo của THÁNG TRƯỚC (được trigger chạy tự động ngày 01 hàng tháng).
 */
function sendMonthlyReport() {
  var now = new Date();
  var prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  var monthKey = Utilities.formatDate(prevMonthDate, "Asia/Ho_Chi_Minh", "yyyy-MM");
  sendReportForMonth_(monthKey);
}

/**
 * Chạy thử nghiệm ngay để gửi báo cáo của THÁNG HIỆN TẠI về japavn2025@gmail.com.
 */
function testSendCurrentMonthReport() {
  var now = new Date();
  var monthKey = Utilities.formatDate(now, "Asia/Ho_Chi_Minh", "yyyy-MM");
  sendReportForMonth_(monthKey);
}

function sendReportForMonth_(monthKey) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var analyticsSheet = ss.getSheetByName(ANALYTICS_SHEET_NAME);
  var ordersSheet = ss.getSheetByName(ORDERS_SHEET_NAME);

  var stats = {
    pageViews: 0,
    totalClicks: 0,
    zaloClicks: 0,
    grabClicks: 0,
    shopeeClicks: 0,
    messengerClicks: 0,
    mapClicks: 0,
    callClicks: 0,
    addDishClicks: 0,
    qrClicks: 0,
    reviewQrClicks: 0,
    menuFlipClicks: 0,
    ordersBookings: 0
  };
  var uniqueVisitors = {};
  var sourceCounts = {};
  var topActions = {};

  if (analyticsSheet && analyticsSheet.getLastRow() >= 2) {
    var rows = analyticsSheet.getRange(2, 1, analyticsSheet.getLastRow() - 1, 9).getValues();
    for (var i = 0; i < rows.length; i++) {
      var rowMonth = String(rows[i][1] || "");
      if (rowMonth !== monthKey) continue;

      var evt = String(rows[i][3] || "");
      var label = String(rows[i][4] || evt);
      var source = String(rows[i][5] || "Trực tiếp");
      var visitorId = String(rows[i][8] || "");

      if (visitorId) uniqueVisitors[visitorId] = true;
      if (evt === "page_view") {
        stats.pageViews++;
        sourceCounts[source] = (sourceCounts[source] || 0) + 1;
      } else {
        stats.totalClicks++;
        if (evt === "click_zalo") stats.zaloClicks++;
        else if (evt === "click_grab") stats.grabClicks++;
        else if (evt === "click_shopee") stats.shopeeClicks++;
        else if (evt === "click_messenger" || evt === "click_facebook") stats.messengerClicks++;
        else if (evt === "click_map") stats.mapClicks++;
        else if (evt === "click_call") stats.callClicks++;
        else if (evt === "click_add_dish") stats.addDishClicks++;
        else if (evt === "click_open_qr") stats.qrClicks++;
        else if (evt === "click_review_qr") stats.reviewQrClicks++;
        else if (evt === "click_flipbook" || evt === "click_menu_tab") stats.menuFlipClicks++;

        topActions[label] = (topActions[label] || 0) + 1;
      }
    }
  }

  if (ordersSheet && ordersSheet.getLastRow() >= 2) {
    var orderRows = ordersSheet.getRange(2, 1, ordersSheet.getLastRow() - 1, 1).getValues();
    var targetSuffix = "/" + monthKey.split("-")[1] + "/" + monthKey.split("-")[0];
    for (var j = 0; j < orderRows.length; j++) {
      var ts = String(orderRows[j][0] || "");
      if (ts.indexOf(targetSuffix) !== -1) {
        stats.ordersBookings++;
      }
    }
  }

  var uniqueCount = Object.keys(uniqueVisitors).length;
  var topSourcesHtml = formatTopMapHtml_(sourceCounts, 6);
  var topActionsHtml = formatTopMapHtml_(topActions, 8);
  var parts = monthKey.split("-");
  var displayMonth = parts.length === 2 ? (parts[1] + "/" + parts[0]) : monthKey;
  var sheetUrl = ss.getUrl();

  var subject = "[JAPA Restaurant] Báo cáo lượt truy cập & đặt bàn tháng " + displayMonth;
  var plainBody = [
    "BÁO CÁO THÁNG " + displayMonth + " — JAPA RESTAURANT ĐÀ NẴNG",
    "--------------------------------------------------",
    "- Tổng lượt vào web (Page Views): " + stats.pageViews,
    "- Khách truy cập duy nhất (ước tính): " + uniqueCount,
    "- Tổng lượt tương tác / click nút: " + stats.totalClicks,
    "  + Click Zalo: " + stats.zaloClicks,
    "  + Click Grab: " + stats.grabClicks,
    "  + Click ShopeeFood: " + stats.shopeeClicks,
    "  + Click Messenger / Facebook: " + stats.messengerClicks,
    "  + Click Bản đồ Google Maps: " + stats.mapClicks,
    "  + Click Gọi điện: " + stats.callClicks,
    "  + Click Chọn món: " + stats.addDishClicks,
    "  + Click Mở QR thanh toán: " + stats.qrClicks,
    "  + Click Mã QR Đánh giá (Google / TripAdvisor): " + stats.reviewQrClicks,
    "  + Click Lật menu 24 trang / Tab: " + stats.menuFlipClicks,
    "- Tổng đơn món & đặt bàn gửi qua web: " + stats.ordersBookings,
    "",
    "Xem chi tiết tại Google Sheet: " + sheetUrl
  ].join("\n");

  var htmlBody =
    '<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#1a1512;background:#f8f4ec;padding:24px;border-radius:10px;border:1px solid #d7b46a;">' +
    '<h2 style="margin:0 0 6px;color:#b82921;">JAPA Restaurant — Báo cáo tháng ' + displayMonth + '</h2>' +
    '<p style="margin:0 0 18px;color:#5e554c;font-size:13px;">Thống kê tự động từ website japadanang.com</p>' +
    '<table style="width:100%;border-collapse:collapse;background:#ffffff;border-radius:8px;overflow:hidden;font-size:14px;">' +
    rowHtml_("Lượt vào website (Page Views)", stats.pageViews) +
    rowHtml_("Khách truy cập duy nhất (ước tính)", uniqueCount) +
    rowHtml_("Tổng lượt click tương tác trên web", stats.totalClicks) +
    rowHtml_("Click đặt bàn / gửi qua Zalo", stats.zaloClicks) +
    rowHtml_("Click đặt qua Grab", stats.grabClicks) +
    rowHtml_("Click đặt món ShopeeFood", stats.shopeeClicks) +
    rowHtml_("Click Messenger / Fanpage", stats.messengerClicks) +
    rowHtml_("Click Bản đồ Google Maps / Chỉ đường", stats.mapClicks) +
    rowHtml_("Click Gọi hotline (0357 752 290)", stats.callClicks) +
    rowHtml_("Click Thêm món vào giỏ", stats.addDishClicks) +
    rowHtml_("Click Mở mã QR thanh toán", stats.qrClicks) +
    rowHtml_("Click Mã QR Đánh giá (Google / TripAdvisor)", stats.reviewQrClicks) +
    rowHtml_("Lượt lật trang / chọn danh mục", stats.menuFlipClicks) +
    rowHtml_("Đơn đặt bàn & đơn món gửi về Sheet", stats.ordersBookings) +
    '</table>' +
    '<h4 style="margin:18px 0 8px;color:#1a1512;">Nguồn truy cập chính</h4>' + topSourcesHtml +
    '<h4 style="margin:16px 0 8px;color:#1a1512;">Hành động được bấm nhiều nhất</h4>' + topActionsHtml +
    '<p style="margin:20px 0 0;"><a href="' + sheetUrl + '" style="display:inline-block;padding:10px 16px;background:#b82921;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;">Mở file Google Sheet chi tiết</a></p>' +
    '</div>';

  MailApp.sendEmail({
    to: REPORT_EMAIL,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody
  });
}

function rowHtml_(label, val) {
  return '<tr><td style="padding:9px 12px;border-bottom:1px solid #eee;">' + label +
    '</td><td style="padding:9px 12px;border-bottom:1px solid #eee;text-align:right;font-weight:bold;color:#1a1512;">' + val + '</td></tr>';
}

function formatTopMapHtml_(mapObj, limit) {
  var entries = [];
  for (var k in mapObj) {
    if (Object.prototype.hasOwnProperty.call(mapObj, k)) {
      entries.push([k, mapObj[k]]);
    }
  }
  entries.sort(function (a, b) { return b[1] - a[1]; });
  if (entries.length === 0) return '<p style="margin:0;color:#5e554c;font-size:13px;">Chưa có dữ liệu.</p>';
  var html = '<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.6;">';
  for (var i = 0; i < Math.min(entries.length, limit); i++) {
    html += '<li><strong>' + entries[i][0] + '</strong>: ' + entries[i][1] + ' lượt</li>';
  }
  return html + '</ul>';
}

function sendTelegramMessage_(text) {
  var url = "https://api.telegram.org/bot" + TELEGRAM_BOT_TOKEN + "/sendMessage";
  UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: text
    }),
    muteHttpExceptions: true
  });
}
