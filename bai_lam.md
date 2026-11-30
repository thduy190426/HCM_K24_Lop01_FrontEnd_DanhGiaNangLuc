# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Trần Hoàng Duy
- **Lớp:** HCM_K24_Lop01
- **Link repository:** https://github.com/thduy190426/HCM_K24_Lop01_FrontEnd_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** afc1eee P2: hoan thanh CRUD san pham qua API
- **Phiên bản Node.js (gõ `node -v`):** v23.5.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm: npm run api:cham
2. Gắn hook useProductSearch_ai.js vào trang danh sách và mở http://localhost:5173/products
3. Gõ "tieu" vào ô tìm kiếm, chờ hơn 0,5 giây để request q=tieu được gửi đi.
4. Ngay sau đó (trước 2,5 giây), xoá nhanh ô tìm kiếm rồi gõ "truyen" và chờ thêm 0,5 giây.
```

Kết quả hiển thị:

```text
Lúc đầu bảng hiện đúng các sách có chữ "truyen" (vì request q=truyen chỉ mất 0,1 giây). Nhưng khoảng 2 giây sau, bảng tự nhảy sang danh sách sách "Tiểu thuyết..." trong khi ô tìm kiếm vẫn đang ghi "truyen".
```

Kết quả đúng:

```text
Bảng phải giữ nguyên danh sách khớp với từ khoá mới nhất ("truyen"), không bị kết quả của từ khoá cũ ("tieu") ghi đè lên.
```

#### b) Vì sao hook hiển thị sai

Trong file useProductSearch_ai.js, mỗi lần tham số đổi hook gọi API mới nhưng không huỷ request cũ và cũng không kiểm tra xem phản hồi vừa về có phải của lần gọi mới nhất hay không. Khi chạy api:cham, request "tieu" (trễ 2,5 giây) về sau request "truyen" (trễ 0,1 giây) nên hàm setData của request cũ chạy sau và ghi đè lên kết quả mới.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook useDebounce 500ms và cách đồng bộ ô tìm kiếm với useSearchParams khi bấm Back/Forward | Tạo src/hooks/useDebounce.js dùng setTimeout 500ms và đồng bộ URL trong src/pages/ProductListPage.jsx | Sửa | Đoạn đồng bộ ban đầu chỉ so sánh debouncedSearch !== qParam nên khi bấm Back trên trình duyệt, giá trị debounce cũ chưa kịp đổi đã ghi đè lại URL. Mình thêm điều kiện kiểm tra giá trị debounce đã khớp với ô nhập hiện tại rồi mới cập nhật URL. | Chạy npm run dev và npm run api, gõ "tieu" thấy tab Network chỉ gửi 1 request sau 500ms; mở URL ?q=truyen&page=2 rồi bấm Back thấy ô tìm kiếm và bảng cập nhật đúng. |
| 2 | Sửa hook useProductSearch dùng AbortController để huỷ request cũ khi đổi từ khoá hoặc bộ lọc | Đoạn hook mẫu trong src/hooks/useProductSearch.js dùng new AbortController(), truyền signal vào api.get và return () => controller.abort() | Sửa | Bản AI gợi ý lúc đầu vẫn chạy setLoading(false) trong finally kể cả khi request vừa bị abort, làm tắt trạng thái đang tải của request mới. Mình thêm kiểm tra !controller.signal.aborted trước khi setLoading(false) và bỏ qua lỗi ERR_CANCELED. | Chạy npm run api:cham, gõ "tieu" rồi đổi sang "truyen" ngay lập tức: tab Network báo request q=tieu bị canceled, bảng chỉ hiện kết quả của "truyen" và không bị ghi đè sau 2,5 giây. |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng (ví dụ `"   "`): dùng `.trim()` trước khi đưa lên URL và gọi API nên không bị lọc nhầm hay sinh tham số rỗng.
- Tham số `page` âm hoặc không phải số (ví dụ `page=-3`, `page=abc`): kiểm tra `Number.isInteger(rawPage) && rawPage >= 1`, nếu sai thì ép về trang 1.
- Tham số `page` vượt quá tổng số trang (ví dụ `page=999`): trang hiển thị thông báo không có sản phẩm (`empty-state`), khoá nút Sau và vẫn cho bấm nút Trước để quay lại.
