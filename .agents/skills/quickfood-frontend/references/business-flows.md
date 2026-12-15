# Luồng nghiệp vụ frontend QuickFood

## Xác thực và hồ sơ

- `src/features/auth/Register.jsx` gửi đăng ký rồi chuyển sang `/verify-otp` cùng email trong router state. `VerifyOtp.jsx` hỗ trợ gửi lại mã và chuyển về `/login` khi xác minh thành công. `ForgotPassword.jsx` chuyển email sang `/reset-password`, nơi `ResetPassword.jsx` gửi OTP cùng mật khẩu mới. Kiểm tra cả trường hợp người dùng mở trực tiếp trang nhận router state.
- `Login.jsx` gọi `authService`, lưu `user`, `token` và `refreshToken` qua `setCredentials`. Đăng nhập Google gọi thêm `userService.ensureProfile` sau khi đăng nhập. Nếu bước khởi tạo hồ sơ lỗi, phiên đăng nhập vẫn được giữ và trang hồ sơ có thể thử lại. `ensureProfile` gộp request đang chờ theo email.
- `src/features/customer/UserProfile.jsx` dùng danh tính trong `authSlice` để lấy hoặc khởi tạo hồ sơ, cập nhật thông tin và thêm địa chỉ. Đối chiếu `MapPicker`, dữ liệu tọa độ và payload địa chỉ khi thay các trường liên quan.
- Các request có access token hết hạn dùng chung một lần refresh và gửi lại tối đa một lần. Nếu refresh bị từ chối, xóa phiên và điều hướng `/login`. Kiểm tra đăng nhập sai, request đồng thời và thay đổi phiên khi sửa luồng.

## Khám phá món, giỏ hàng và đặt đơn

- `src/features/home/Home.jsx` lấy danh sách nhà hàng. `src/features/restaurant/RestaurantDetail.jsx` lấy nhà hàng và menu song song theo `:id`, sau đó dispatch `addToCart({ item, restaurantId })` khi thêm món.
- `src/store/slices/cartSlice.js` nhận diện dòng giỏ theo `item.id`, lưu số lượng và `restaurantId` ở `quickfood_cart`. `Cart.jsx` điều chỉnh số lượng hoặc xoá món. Giữ khả năng đọc cấu trúc đã lưu nếu sửa định dạng giỏ.
- `src/features/customer/Checkout.jsx` kiểm tra giỏ và người dùng, gửi `customerEmail`, `restaurantId`, `deliveryAddress`, `customerPhone`, `notes` và `items` gồm `menuItemId` và `quantity`. Tổng tiền trên màn hình là giá hiển thị từ giỏ, cộng phí giao hàng. Backend tính lại khi tạo đơn. Chỉ xóa giỏ sau `success`.
- Checkout lấy `restaurantId` từ dòng đầu, còn `cartSlice` hiện cho phép thêm món từ nhiều nhà hàng. Khi sửa quy tắc giỏ hoặc đặt đơn, kiểm tra dữ liệu giỏ cũ có nhiều `restaurantId` và đối chiếu kỳ vọng với backend trước khi thay đổi cách gửi.
- `src/services/orderService.js` gọi `/orders` qua Gateway. Checkout map `deliveryAddress` và `customerPhone` vào input. Lỗi món như `items[0].quantity` xuất hiện trong danh sách lỗi của form.

## Đăng ký, duyệt và quản lý nhà hàng

- `src/features/restaurant/RegisterRestaurant.jsx` tải ảnh lên qua `mediaService` nếu có, lấy URL và gửi đơn đăng ký nhà hàng. Thời gian mở và đóng cửa được gửi theo dạng `HH:mm:ss`.
- `src/features/admin/AdminApproval.jsx` lọc nhà hàng `PENDING`, cập nhật sang `ACTIVE`, rồi gọi `/auth/upgrade-vendor/{email}` nếu có email chủ quán. Đây là hai request độc lập. Khi sửa luồng duyệt, kiểm tra trường hợp cập nhật trạng thái thành công nhưng nâng vai trò thất bại.
- `src/features/vendor/VendorMenu.jsx` tìm nhà hàng theo email chủ quán, sau đó tải danh mục và món theo `restaurantId`. Các modal của vendor gọi `menuService` để thay đổi danh mục hoặc món. `ItemFormModal.jsx` có thể tải ảnh vào thư mục `menu_items` trước khi lưu món.
- `VendorMenu.jsx` hiện có email mẫu hard-code. Khi thay đổi định danh vendor, đối chiếu dữ liệu phiên và quyền ở backend. `AppRoutes.jsx` khai báo `/vendor` và `/admin` cùng layout tương ứng. Dùng router để xác nhận đường dẫn có màn hình, kể cả khi sidebar đã có mục điều hướng.
