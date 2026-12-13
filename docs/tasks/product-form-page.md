# [Admin] Products — form tạo sản phẩm: đơn vị tính theo loại + chuyển sang trang riêng

> Bản nháp 11/12/2026, cập nhật 13/12/2026 — **ticket: SRM-2144 (Task 1), SRM-2145 (Task 2, bị chặn bởi SRM-2144)**, cả hai TODO. Ticket là bản chính; file này là bản nháp nguồn.
> Mockup + audit: https://claude.ai/artifact/2X2oWnRUQiDkDtGHv3PTCv
> 2 task, **làm cùng đợt** (chị Thu chốt 13/12): **Task 1** sửa dữ liệu in trên báo giá · **Task 2** đổi popup thành trang — **chỉ đổi giao diện**. Hai task sửa cùng các file → cùng một dev, Task 1 merge trước.
> Đã chốt 13/12: Slot giữ "Slot / slot" (chữ tiếng Việt trên hoá đơn không đổi) · không thêm Tuần / Tháng · thêm đơn vị "Lần · time" cho Manual service.
> Giao: Phạm Tùng · Reviewer: Thu. Không gắn epic: SRM-23 (Products & Packages) đã DONE và bị lưu trữ 13/12.
> Hình trong ticket: `public/tickets/product-form-page/` (vẽ từ trang Page của canvas).

---

## Task 1 (SRM-2144) — Đơn vị tính bắt buộc theo loại, tên tiếng Anh, Add-on chỉ cho Job posting, đổi tên Boosting

**Tóm lại:** Báo giá đang in "—" ở cột Đơn vị tính vì 54/128 sản phẩm (staging) chưa có đơn vị, và "Slot", "Bài đăng" không có dòng tiếng Anh. Task này bắt buộc đơn vị tính và chỉ cho chọn đơn vị hợp với loại, bổ sung tên tiếng Anh, chỉ cho Add-on ở Job posting, đổi tên "Placement booking" → "Boosting".

### 1. Đơn vị tính (Selling unit)

- Bắt buộc khi **tạo** và khi **sửa**.
- Ô chọn chỉ hiện đơn vị của loại đang chọn. Đổi loại trên form → tự chọn đơn vị mặc định của loại mới.
- Mỗi lựa chọn hiện cả 2 tên: `Tin · post`.

| Loại | Được chọn | Mặc định |
|---|---|---|
| Job posting (Main và Add-on) | Tin · post, Gói · package | Tin |
| CV search | Gói · package | Gói |
| Boosting | Slot · slot | Slot |
| Manual service | Bài đăng · article, **Lần · time** (mới), Gói · package | Bài đăng |

- "Lần · time" là đơn vị mới (chị Thu duyệt 13/12): cho dịch vụ tính theo lần làm, VD gửi email marketing. Đội vận hành đã đếm việc theo "lần" sẵn trong hệ thống.
- Backend từ chối lưu (lỗi 400) khi thiếu đơn vị hoặc đơn vị không thuộc loại.
- **Dữ liệu cũ:** điền đơn vị mặc định cho sản phẩm đang trống thuộc Job posting, CV search, Boosting. **Manual service không tự điền** — xuất danh sách (staging: 21 dòng) cho chị Thu chọn. Sản phẩm đang có đơn vị sai loại (staging: 1 CV search "Tin", 1 Boosting "Tin", 1 Manual service "Tin") — cũng vào danh sách, không tự sửa.

### 2. Tên tiếng Anh của đơn vị

| Tiếng Việt (in hoá đơn, không đổi) | Tiếng Anh (dòng nhỏ trên báo giá, PO) | Hiện nay |
|---|---|---|
| Tin | post | Có |
| Gói | package | Có |
| Slot | slot | **Thiếu** |
| Bài đăng | article | **Thiếu** |
| Lần | time | **Mới** |

- Slot: giữ chữ tiếng Việt "Slot", thêm tiếng Anh "slot" (chốt 13/12).
- PDF báo giá và PO in 2 dòng cho **mọi** đơn vị.
- Báo giá cũ đã có dòng "Slot" / "Bài đăng": tải lại PDF cũng có dòng tiếng Anh.

### 3. Vai trò Main / Add-on

- Ô Role chỉ hiện khi Type = **Job posting**. CV search, Boosting, Manual service: ẩn ô, luôn lưu Main.
- Job posting đang chọn Add-on → đổi sang loại khác → vai trò về Main, bỏ Add-on type và Label.
- Backend từ chối Add-on cho loại khác Job posting (lỗi 400).
- **Dữ liệu cũ:** liệt kê sản phẩm Add-on không phải Job posting (staging: 1 — "CV SEARCH NEW TEST"). Kiểm tra production trước khi bật chặn. Không tự sửa.

### 4. Đổi tên "Placement booking" → "Boosting"

- Mọi chỗ hiển thị trên Admin: form sản phẩm, bộ lọc và cột Type ở danh sách Products, Legacy product mapping, chọn sản phẩm khi làm báo giá.
- Giá trị lưu bên trong giữ nguyên. Mã sản phẩm mới vẫn bắt đầu bằng `PLB`.

### Khi nào chặn Save

| Trường | Bắt buộc | Chặn khi | Thông báo (Admin, tiếng Anh) |
|---|---|---|---|
| Selling unit | Có | Trống | Pick a selling unit |
| Selling unit | — | Không thuộc loại đang chọn | This unit isn't used for {type} — pick another |
| Role = Add-on | — | Type khác Job posting | Ô bị ẩn; gọi thẳng API → 400 |

### Tiêu chí nghiệm thu

- [ ] Tạo CV search: ô đơn vị chỉ có "Gói · package", đã chọn sẵn.
- [ ] Tạo Boosting: chỉ có "Slot · slot", đã chọn sẵn.
- [ ] Tạo Job posting: "Tin · post" (chọn sẵn) và "Gói · package".
- [ ] Tạo Manual service: "Bài đăng · article" (chọn sẵn), "Lần · time" và "Gói · package".
- [ ] Đổi loại trên form → đơn vị nhảy về mặc định của loại mới.
- [ ] Xoá đơn vị rồi Save → báo lỗi, không lưu.
- [ ] Báo giá có dòng Boosting → PDF in "Slot" và dòng nhỏ "slot"; Manual service → "Bài đăng" / "article".
- [ ] Báo giá cũ có dòng "Slot" tải lại PDF → có dòng "slot".
- [ ] Chọn CV search / Boosting / Manual service → không thấy ô Role; lưu xong vai trò = Main.
- [ ] Job posting → Add-on → đổi sang CV search → lưu: vai trò Main, không còn Add-on type.
- [ ] Gọi API tạo CV search với vai trò Add-on → lỗi 400.
- [ ] Admin không còn chữ "Placement booking"; hiện "Boosting".
- [ ] Sau khi chạy dữ liệu: không còn Job posting / CV search / Boosting thiếu đơn vị; danh sách Manual service + sai loại đã gửi chị Thu.

### Không làm

- Không đổi chữ tiếng Việt in trên hoá đơn (Slot vẫn là "Slot").
- Không thêm đơn vị Tuần / Tháng: mỗi sản phẩm Boosting đã có số ngày của nó, thêm đơn vị thời gian là nói một điều hai lần và có thể mâu thuẫn (VD đơn vị "Tháng" trên sản phẩm 7 ngày).
- Không làm trang tự quản lý đơn vị trong Admin — để sau go-live nếu cần.
- Không sửa báo giá, PO, hoá đơn đã tạo (giữ chữ đã lưu).
- Không tự sửa Manual service trống đơn vị và sản phẩm Add-on sai loại — chỉ xuất danh sách.

### Ghi chú cho dev

- Dòng tiếng Anh trên PDF hiện là bảng tra theo chữ tiếng Việt đã lưu trên dòng báo giá (chỉ có "tin", "gói"). Thêm "slot" và "bài đăng" vào đó thì báo giá cũ cũng có dòng tiếng Anh.
- Nên để tên tiếng Anh cạnh tên tiếng Việt trong danh sách đơn vị (một chỗ), để ô chọn trên Admin và PDF đọc cùng nguồn.
- Danh sách "loại → đơn vị được chọn" cần có ở cả Admin (lọc ô chọn) và backend (chặn lưu).
- "Lần" là giá trị mới trong danh sách đơn vị đóng: thêm ở cả backend (chữ in hoá đơn "Lần") và Admin, cùng tên tiếng Anh "time".

---

## Task 2 (SRM-2145) — Chuyển popup tạo / sửa sản phẩm sang trang riêng (chỉ đổi giao diện)

**Tóm lại:** Popup hiện cao 1.854px trong khung 582px (cuộn hơn 3 màn), nhóm "Identity" gom 7 trường không liên quan, Giá và Đơn vị tính cách nhau ~1.300px. Đổi thành trang riêng, 5 nhóm + cột phải như mockup. Làm cùng đợt với Task 1, sau khi Task 1 đã merge.

> **Quan trọng — task này CHỈ đổi giao diện.**
> - Không đổi API, không đổi tên trường gửi lên, không đổi trường nào bắt buộc / bị khoá, không đổi dữ liệu lưu.
> - Cách làm: **chuyển nguyên form hiện tại vào trang, rồi sắp xếp lại chỗ đặt.** Giữ nguyên phần tạo dữ liệu gửi lên, phần nạp dữ liệu sản phẩm, các trường ẩn và các quy tắc kiểm tra. Không viết lại form từ đầu.
> - Sau khi đổi, bấm Save một sản phẩm mà không sửa gì → dữ liệu gửi lên phải **giống hệt** bản popup (xem "Cách kiểm" bên dưới).
> - **Thay** popup, không để song song: trước đây Packages từng có một trang sửa thứ hai bị xoá vì là "front end thứ hai" (SRM-655). Sau task này, tạo / sửa / nhân bản sản phẩm chỉ còn trên trang.

**Vì sao đổi lại thành trang:** tháng 8/2026 trang chi tiết sản phẩm được đổi thành popup vì "một sản phẩm không đủ nội dung để lấp một trang". Nay form đã cao 1.854px (thêm vai trò, Add-on, Trial, Free, hiệu lực, vị trí trên ladder, placement slots…), nên lý do đó không còn đúng.

### Đường dẫn

| Việc | Đường dẫn |
|---|---|
| Tạo mới | `/system/products/new` |
| Sửa | `/system/products/<id>` |
| Nhân bản | `/system/products/new?from=<id>` |
| Link cũ `?product=<id>` | Chuyển sang `/system/products/<id>` |

### Bố cục (xem mockup, bảng 2)

- **Đầu trang:** ← Back to products · tiêu đề · Cancel / Save product (luôn thấy khi cuộn).
- **Cột trái, 5 nhóm:** 1 Product type · 2 Basics · 3 Price & unit · 4 Validity · 5 theo loại (Display / CV access / Booking / Delivery).
- **Cột phải (dính khi cuộn):** Status · Trial product · On the quotation (xem trước dòng báo giá) · Summary.
- Màn hẹp hơn 1024px: cột phải xuống dưới cột trái.

### Thay đổi từng trường

| Trường | Hiện tại | Mới |
|---|---|---|
| Type | 4 thẻ to, mỗi thẻ 3 dòng | 1 hàng 4 nút + 1 dòng mô tả đổi theo lựa chọn |
| Role | Thẻ, mọi loại | "Sold as", 2 nút, chỉ Job posting (Task 1) |
| Add-on type, Label | Thẻ to | Nút nhỏ, cùng một hàng |
| Selling unit | Ô chọn trong Identity | Cạnh Price, cùng một hàng; ≤ 3 đơn vị → hiện dạng nút |
| Free product | Nhóm Pricing | Ngay dưới Price |
| Status | Thẻ giữa form | Cột phải, 2 nút Active / Inactive |
| Trial product | Thẻ checkbox | Cột phải, checkbox thường |
| Mô tả | 1 ô có tab VI / EN | 2 ô cạnh nhau |
| Manual service "Unit" | "Unit" | "Delivered as" (khỏi nhầm với Selling unit) |
| Chữ giải thích | Thuật ngữ kỹ thuật | Câu ngắn như mockup |

Mô tả mới cho Type (một dòng dưới hàng nút):

| Type | Dòng mô tả |
|---|---|
| Job posting | Publishes a job ad. e.g. Basic · Distinction · Top Job · Hot job label |
| CV search | Opens candidate CVs. e.g. Combo search 50 / 100 / 300 CV |
| Boosting | Books a display spot for a set number of days. e.g. Main banner · Featured company · Popup |
| Manual service | Done by the Saramin team by hand. e.g. Fanpage post · Email marketing |

**Giữ nguyên:** mã tự sinh từ loại + tên · khoá Type / Role / Add-on type khi đã xuất hoá đơn (SRM-2044) · mọi trường bắt buộc hiện có · popup chọn Ladder position · chọn Placement slots · Includes.

### Hành vi

- Rời trang khi chưa lưu → hỏi "Discard changes?" (dùng cơ chế cảnh báo rời trang đã có ở trang tạo job, trang công ty).
- Save thành công → về danh sách Products **với đúng bộ lọc và trang đang xem trước đó**, hiện thông báo đã lưu. Lỗi → cuộn tới trường lỗi đầu tiên.
- Khung "On the quotation" cập nhật khi gõ tên, giá, đổi đơn vị.

### Có thể gây bug ở đâu

Phần dễ vỡ không nằm ở bố cục nhìn thấy, mà ở những việc form đang âm thầm làm. Mỗi dòng dưới đây đã có sẵn trong code popup — chuyển sang trang phải giữ nguyên.

| # | Rủi ro | Vì sao | Cách tránh |
|---|---|---|---|
| 1 | **Mất dữ liệu khi lưu** | Form giữ ẩn và gửi lại: tên / mô tả tiếng Hàn, giá gốc, loại B2B/B2C, số CV mở được, trạng thái gốc. Không hiện trên form nhưng vẫn phải gửi lên. | Giữ nguyên các trường ẩn. Riêng trạng thái gốc: bỏ sót → sửa giá một sản phẩm Draft sẽ chuyển nó sang Archived (đã từng xảy ra). |
| 2 | **Hiện nhầm dữ liệu sản phẩm trước** | Popup xoá sạch form mỗi lần mở. Trang thì giữ nguyên khi đi từ sản phẩm A sang B (VD bấm thẻ "granted with this"). | Tạo lại form khi id sản phẩm đổi. |
| 3 | **Mở link trực tiếp / F5 ra trang trống** | Popup lấy sản phẩm từ danh sách đã tải sẵn. Trang mở thẳng thì chưa có danh sách. | Tải sản phẩm theo id; có màn "Không tìm thấy" và "Thử lại". |
| 4 | **Lỗi 409 khi lưu** | Vị trí trên ladder chỉ được gửi khi đổi; gửi lại vị trí cũ trên ladder đang trùng sẽ bị từ chối. | Giữ nguyên cách tạo dữ liệu gửi khi sửa. |
| 5 | **Khoá sau khi xuất hoá đơn bị lệch** | Type, Role, Add-on type bị khoá; Ladder position thì vẫn sửa được. Sản phẩm cũ không có số ngày hiển thị vẫn phải lưu được. | Khi chuyển Role / Status sang chỗ mới, mang theo đúng khoá và ngoại lệ. |
| 6 | **Cảnh báo rời trang sai lúc** | Popup không có cảnh báo này. | Không hỏi sau khi Save thành công; không hỏi khi chưa sửa gì. |
| 7 | **Mất bộ lọc danh sách** | Popup để danh sách nằm phía sau; trang thì quay về một danh sách mới. | Back / Save / Cancel trả về đúng URL danh sách cũ. |
| 8 | **Link cũ không vào đúng chỗ** | Đang có: `/system/products/<id>`, `?product=<id>`, `?edit=<id>` cũ, link từ trang Manual services, thẻ "granted with this", ⌘-click một dòng. | Tất cả dẫn tới trang mới của đúng sản phẩm. |
| 9 | **Hai nơi sửa cùng một form** | Như trang Packages trước đây (SRM-655). | Bỏ hẳn popup tạo / sửa sản phẩm. |
| 10 | **Mất test** | Popup có 26 test bảo vệ các quy tắc trên (mã tự sinh, ladder, khoá hoá đơn, giá 0…). | Chuyển test sang trang, không xoá; tất cả phải chạy qua. |

**Đánh giá:** rủi ro **thấp** nếu chuyển nguyên form và chỉ sắp xếp lại; **trung bình đến cao** nếu viết lại form — lỗi kiểu 1 và 2 không báo lỗi gì, chỉ âm thầm ghi sai dữ liệu.

### Cách kiểm "không đổi gì" (dev tự làm trước khi chuyển review)

Trên staging, với mỗi sản phẩm dưới đây: mở ở bản popup (đã có Task 1) và ở bản trang, bấm **Save không sửa gì**, so sánh dữ liệu gửi lên trong tab Network — phải giống hệt.

- Job posting Main · Job posting Add-on Label · Job posting Add-on Display placement
- CV search · Boosting · Manual service
- 1 sản phẩm đang Draft · 1 sản phẩm đã xuất hoá đơn · 1 sản phẩm có tên tiếng Hàn

Thêm: tạo mới 1 sản phẩm mỗi loại ở cả hai bản với cùng dữ liệu → dữ liệu gửi lên giống nhau. Nhân bản 1 sản phẩm → giống nhau. Ghi kết quả (đạt / không đạt từng dòng) vào ticket.

### Tiêu chí nghiệm thu

- [ ] Bấm New product → mở trang `/system/products/new`, không phải popup.
- [ ] Màn 1440×900: thấy nhóm 1 và 2 mà không cần cuộn.
- [ ] Price và Selling unit nằm cùng một hàng.
- [ ] Đổi Type → nhóm 5 đổi tên và đổi trường.
- [ ] Mở link cũ `?product=<id>` → vào trang sửa sản phẩm đó.
- [ ] Sửa sản phẩm đã xuất hoá đơn → Type bị khoá, có thông báo như hiện tại.
- [ ] Duplicate → trang mới, mã trống, trạng thái Inactive.
- [ ] Rời trang khi có thay đổi → hỏi xác nhận.
- [ ] Màn 768px: cột phải xuống dưới, không cuộn ngang.
- [ ] F5 hoặc dán link `/system/products/<id>` → mở đúng sản phẩm; id không tồn tại → màn "Không tìm thấy".
- [ ] Đi từ sản phẩm A sang B (thẻ "granted with this") → form hiện dữ liệu của B, không còn dữ liệu A.
- [ ] Save xong quay về danh sách với đúng bộ lọc và trang đang xem.
- [ ] Bảng "Cách kiểm" ở trên: tất cả dòng đạt (dữ liệu gửi lên giống hệt).
- [ ] 26 test cũ của form đã chuyển sang trang và chạy qua.
- [ ] Không còn popup tạo / sửa sản phẩm ở đâu trong Admin.

### Không làm

- Không đổi API, không đổi quy tắc lưu, không đổi dữ liệu gửi lên.
- Không đổi form Packages (task riêng nếu cần).
- Không làm thêm đơn vị tính hay trang quản lý đơn vị.
