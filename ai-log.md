# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Viết 3 test cho 3 tiêu chí trong `docs/criteria.md` vào `tests/cancel-future-only.test.js` rồi dừng, chưa sửa code. | Tạo `tests/cancel-future-only.test.js` gồm 3 test. | Chạy `npm test` thấy test 9 qua ngay, test 10–11 đỏ; commit riêng tệp test (`9d9d2d3`). |
| 2 | Sửa `server/index.js` để 3 test mới xanh, không sửa tệp test. | Cập nhật `PATCH /api/bookings/:id/cancel` kiểm tra giờ máy chủ. | Chạy `npm test` đạt `11/11`, `git diff --stat` chỉ đổi `server/index.js`; commit (`c6da862`). |
| 3 | Dọn phần vừa thêm trong `server/index.js`, không đổi hành vi, chạy lại `npm test`. | Tách hàm `isBookingNotStarted(dateStr, startTimeStr)`. | Chạy `npm test` đạt `11/11` (`evidence/test-refactor.txt`); commit (`76d3111`). |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 8, pass 8, fail 0` | Không có | `efbd36a` |
| Đỏ (nếu bài có) | `npm test` | `tests 11, pass 9, fail 2` | `200 !== 409` | `9d9d2d3` |
| Xanh | `npm test` | `tests 11, pass 11, fail 0` | Không có | `c6da862` |
| Dọn | `npm test` | `tests 11, pass 11, fail 0` | Không có | `76d3111` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Bỏ kiểm tra `isBookingNotStarted` ở `PATCH /api/bookings/:id/cancel` | Đỏ (test 10 trượt `200 !== 409`) | Giữ nguyên hàm `isBookingNotStarted`. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không có; mỗi vòng Red, Green, Refactor đều chạy đúng phạm vi.
- Phát hiện bằng cách nào: Kiểm tra `git diff --stat` và `npm test` sau từng bước.
- Đã xử lý và kiểm lại ra sao: Chạy lại `npm test` đạt `11/11` (`evidence/test-refactor.txt`).

## 5. Giải thích bằng lời của mình

- Test nào canh quy tắc, nó gửi gì và mong gì? `tests/cancel-future-only.test.js` gửi `PATCH /api/bookings/:id/cancel` cho lịch tương lai (mong `200`), lịch quá khứ (mong `409`), và chuỗi 2 buổi gồm 1 quá khứ + 1 tương lai với `scope: 'following'` (mong chỉ buổi tương lai bị hủy).
- Bộ test còn chưa canh điều gì? Chưa có test kiểm tra biên đúng phút bắt đầu của lịch trong ngày hôm nay.
