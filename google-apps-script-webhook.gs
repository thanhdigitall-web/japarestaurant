/**
 * JAPA RESTAURANT — GOOGLE APPS SCRIPT WEBHOOK (MIỄN PHÍ 100%)
 * Nhận tự động đơn đặt bàn & đơn gọi món từ website tĩnh (GitHub Pages)
 * Ghi vào Google Sheet và gửi thông báo tức thì về Telegram của nhà hàng.
 *
 * HƯỚNG DẪN CÀI ĐẶT TRONG 2 PHÚT:
 * 1. Tạo một Google Sheet mới (đặt tên: "JAPA - Đặt bàn & Đơn món").
 * 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa code mặc định, dán toàn bộ file này vào và bấm Lưu (Ctrl+S).
 * 4. (Tùy chọn báo qua Telegram):
 *    - Nhắn @BotFather trên Telegram tạo bot -> lấy TELEGRAM_BOT_TOKEN.
 *    - Nhắn @userinfobot (hoặc thêm bot vào nhóm quản lý) -> lấy TELEGRAM_CHAT_ID.
 *    - Điền 2 giá trị đó vào bên dưới. Nếu chưa dùng Telegram thì để trống "".
 * 5. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment):
 *    - Chọn loại: "Ứng dụng web" (Web app)
 *    - Thực thi dưới tên (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 6. Cấp quyền Google Sheet -> Sao chép URL dạng:
 *    https://script.google.com/macros/s/...../exec
 * 7. Mở file app.js trên website, dán URL đó vào dòng:
 *    webhookUrl: "https://script.google.com/macros/s/...../exec",
 */

var SHEET_NAME = "DonHang_DatBan";
var TELEGRAM_BOT_TOKEN = ""; // VD: "1234567890:AAF..."
var TELEGRAM_CHAT_ID = "";   // VD: "-1001234567890" hoặc "987654321"

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var data = JSON.parse(raw);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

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

    var nowStr = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss");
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

    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID && data.message) {
      sendTelegramMessage_(
        "🔔 *" + typeLabel.toUpperCase() + " MỚI* (" + (data.code || "") + ")\n" +
        "Kênh: " + (data.channel || "web") + "\n\n" +
        data.message
      );
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, code: data.code || "" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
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
