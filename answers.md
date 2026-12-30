# Trả lời bài tập Ex06: Hủy được cả cuộc họp đã diễn ra

## 1. Vòng Red (Đỏ)

- **Test qua ngay:** `hủy lịch trong tương lai thì được` qua ngay vì chức năng hủy lịch hiện tại vốn đã cho hủy mọi lịch `booked`, bao gồm lịch trong tương lai.
- **Hai test đỏ:**
  1. `hủy lịch đã bắt đầu hoặc đã qua bị từ chối 409, lịch vẫn booked`: nhận `200` thay vì `409` vì `server/index.js` chưa kiểm tra thời điểm bắt đầu của lịch.
  2. `hủy các buổi còn lại chỉ hủy những buổi chưa bắt đầu`: chưa có kiểm tra thời điểm nên buổi đã qua vẫn bị hủy.
- Đã commit riêng tệp `tests/cancel-future-only.test.js` (`9d9d2d3`).

## 2. Vòng Green (Xanh) & Refactor (Dọn)

- **Xanh (`c6da862`):** Thêm kiểm tra `date` và `start_time` theo giờ máy chủ trong `PATCH /api/bookings/:id/cancel` của `server/index.js` (trả `409` nếu lịch đơn đã bắt đầu/đã qua; với `scope: 'following'` chỉ hủy các buổi chưa bắt đầu). `npm test` đạt `11/11`.
- **Dọn (`76d3111`):** Tách hàm `isBookingNotStarted(dateStr, startTimeStr)` ở đầu `server/index.js` cho gọn và tránh lặp logic; chạy lại `npm test` vẫn đạt `11/11` (`evidence/test-refactor.txt`).
