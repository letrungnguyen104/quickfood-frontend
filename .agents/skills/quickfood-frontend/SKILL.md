---
name: quickfood-frontend
description: Phát triển và review frontend QuickFood trong quickfood-frontend. Dùng khi sửa màn hình React, route, layout, component, Redux, tích hợp API hoặc luồng xác thực, nhà hàng, menu, giỏ hàng, đặt đơn và hồ sơ.
---

# QuickFood Frontend

Các đường dẫn `src/` bên dưới tính từ gốc repo `quickfood-frontend`. Dùng `package.json` và mã nguồn đang chạy để xác nhận công nghệ và điểm vào của tính năng.

## Kiến trúc và tổ chức code

- Ứng dụng dùng JavaScript/JSX, React, Vite, React Router, Redux Toolkit, Axios và Tailwind CSS. `src/main.jsx` gắn Redux Provider. `src/App.jsx` gắn Google OAuth Provider, Toaster và router.
- Khai báo URL và route lồng nhau ở `src/routes/AppRoutes.jsx`. Giữ khung trang và `Outlet` ở `src/layouts/`. Đặt trang, state cục bộ và điều phối thao tác người dùng ở `src/features/<nghiệp-vụ>/`.
- Dùng token Tailwind trong `src/index.css` khi thêm biến thể giao diện.
- Đặt lời gọi HTTP theo nghiệp vụ ở `src/services/*Service.js` và dùng chung `apiClient.js`. Giữ state dùng chung của phiên và giỏ hàng ở `src/store/slices/`. State form, modal, tải dữ liệu và gửi form thường thuộc component sở hữu chúng.

## Component dùng chung

- Trước khi viết UI mới, tìm component có cùng chức năng trong `src/components/` và thư mục của feature. Tái sử dụng `Button` cho biến thể nút và trạng thái loading, `InputField` cho ô nhập có nhãn và lỗi, `Modal` cho khung hộp thoại. Dùng `MapPicker` khi nhiều màn hình cần cùng thao tác chọn tọa độ.
- Khi nhiều màn hình lặp lại cùng cấu trúc và hành vi, tách phần đó thành một component và dùng component đó ở các chỗ trùng thuộc phạm vi thay đổi. Nếu dùng xuyên feature, đặt trong `src/components/`. Nếu chỉ dùng trong một nghiệp vụ, đặt trong `src/features/<nghiệp-vụ>/components/`, theo mẫu `features/vendor/components/`.
- Dùng props cho khác biệt thực tế như `variant`, `isLoading`, `error`, `children` và `onClose`. Để trang hoặc feature giữ dữ liệu, quyền và thao tác API riêng của luồng. Dùng `ConfirmDeleteModal` làm mẫu ghép `Modal` và `Button` để tái sử dụng cả giao diện xác nhận.

## Quy chuẩn viết code

- Component và tệp JSX dùng `PascalCase`, ví dụ `RestaurantDetail.jsx`. Hàm, biến, props và action dùng `camelCase`, ví dụ `restaurantId`, `addToCart` và `setCredentials`. Hằng số cấp module dùng `UPPER_SNAKE_CASE`, ví dụ `GOOGLE_CLIENT_ID`.
- Dùng tên theo trách nhiệm. Đặt handler nội bộ theo mẫu `handlePlaceOrder`, prop callback theo mẫu `onSuccess` hoặc `onClose`, cờ boolean theo mẫu `isLoading`, `isSubmitting`. Dùng `restaurantId`, `categoryId` và `menuItemId` khi cùng một phạm vi có nhiều loại ID.
- Giữ định dạng của tệp đang sửa. Tách trạng thái đang tải, danh sách rỗng và lỗi khi chúng cần cách hiển thị khác nhau. Với form ghi dữ liệu, dùng trạng thái đang gửi để chặn thao tác lặp và chỉ điều hướng hoặc xóa dữ liệu sau khi API xác nhận thành công.

## Contract API và cách kiểm tra

- Service gọi qua `apiClient` tại `http://localhost:8099/api`. Response thành công dùng JSON envelope. Client chuyển Problem Details thành `ApiError` với `status`, `code`, `traceId` và `errors`. Dùng `detail` cho thông báo chung và `errors` cho lỗi theo trường.
- Dùng `useApiFormErrors` để hiện các lỗi theo trường và `FormErrors` cho lỗi toàn request hoặc trường chưa có input. Interceptor chỉ refresh cho `401 AUTH_006` trên request có access token.
- Khi sửa contract, đối chiếu service frontend với route Gateway, controller và DTO trong repo `quickfood-platform`. `VITE_GOOGLE_CLIENT_ID` và `VITE_CARTO_API_KEY` là cấu hình công khai trong bundle.
- Chạy `npm run lint`, `npm test` và `npm run build` khi sửa mã frontend. Dùng `npm run dev` để kiểm tra route, trạng thái form và request của luồng liên quan khi có môi trường chạy.

Đọc [luồng nghiệp vụ frontend](references/business-flows.md) khi sửa hành vi người dùng hoặc tích hợp API trong các luồng đó.
