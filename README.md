# Niềm Tin Số Đông Giang

Ứng dụng web gồm các chức năng gửi tin báo ẩn danh, cẩm nang và trạm quản trị. Khách truy cập không cần tài khoản; trạm quản trị dùng một tài khoản cấu hình qua biến môi trường. Tin báo và phiên đăng nhập trên môi trường triển khai được lưu trong PostgreSQL để nhiều người có thể truy cập đồng thời.

## Chạy trên máy để phát triển

Yêu cầu Node.js 20.19 trở lên.

1. Cài các gói: `npm install`
2. Sao chép `.env.example` thành `.env`.
3. Đặt `ADMIN_USERNAME`, `ADMIN_PASSWORD` (ít nhất 14 ký tự) và `SESSION_SECRET` (chuỗi ngẫu nhiên dài ít nhất 32 ký tự). `GEMINI_API_KEY` là tùy chọn.
4. Chạy `npm run dev`, sau đó mở `http://localhost:3000`.

Nếu không cấu hình `DATABASE_URL`, môi trường phát triển dùng các tệp JSON trong `data/`. Không sử dụng chế độ tệp JSON cho hosting có nhiều phiên bản hoặc cần dữ liệu bền vững.

## Triển khai lên Render

Tệp `render.yaml` mô tả một Free Node Web Service và PostgreSQL ở Singapore. Chỉ dùng cấu hình này để thử nghiệm với dữ liệu giả. Trong Render:

1. Đưa mã nguồn lên một Git repository riêng tư, không công khai.
2. Tạo Blueprint từ repository, kiểm tra cả hai tài nguyên đều hiện gói `Free`, xác nhận chi phí là 0, rồi mới tạo.
3. Nhập `ADMIN_USERNAME` và một mật khẩu mạnh duy nhất cho quản trị viên vào phần Environment của Render. Không đưa các giá trị bí mật vào Git. Không cấu hình `GEMINI_API_KEY` nếu không muốn bật gọi Gemini API.
4. Sau khi triển khai, mở URL do Render cấp; endpoint `/health` được dùng để kiểm tra tình trạng dịch vụ.

Blueprint không tự triển khai commit mới (`autoDeploy: false`). Sau khi kiểm tra thay đổi, cần chủ động triển khai từ Render.

### Giới hạn bản demo miễn phí

- Render Free Web Service ngủ khi không có hoạt động và cần thời gian khởi động lại khi có truy cập; không phù hợp yêu cầu phục vụ liên tục.
- Render Free PostgreSQL hiện có giới hạn lưu trữ và tự hết hạn 30 ngày sau khi tạo. Sau thời gian gia hạn 14 ngày, Render sẽ xóa database và dữ liệu; gói miễn phí không có backup.
- Vì vậy chỉ dùng dữ liệu giả, không gửi tin báo thật, không dùng làm hệ thống trực ban và không coi đây là dịch vụ sẵn sàng production.
- Nếu không đặt `GEMINI_API_KEY`, các chức năng AI dùng câu trả lời/quy tắc dự phòng. Nếu đặt khóa, yêu cầu sẽ được gửi tới Gemini và có thể chịu giới hạn hoặc chi phí theo tài khoản Google; kiểm tra giá và billing trực tiếp với Google trước khi bật.

### Dữ liệu và quyền riêng tư

- Tệp `data/reports.json` bị loại khỏi Git; giữ tệp cục bộ an toàn nếu cần tra cứu.
- Các tin báo có sẵn trong ZIP **không được tự động chuyển** lên PostgreSQL. Cơ sở dữ liệu mới bắt đầu với sổ tin báo trống.
- Cẩm nang ban đầu có thể được nạp vào PostgreSQL một lần từ `data/handbook.json`; những chỉnh sửa sau đó được lưu tại cơ sở dữ liệu.
- Tin báo mới gửi từ ứng dụng sẽ được lưu bền vững trong PostgreSQL và chỉ tài khoản quản trị đã đăng nhập mới xem, sửa hoặc xóa được.
- Khi được cấu hình, nội dung trò chuyện và tin báo được gửi tới Gemini API để tạo phản hồi/phân loại; hãy xem điều khoản và chính sách xử lý dữ liệu của Google trước khi đưa thông tin thật vào dịch vụ.
- Trước khi dùng với thông tin thật của học sinh hoặc người dân, đơn vị vận hành cần chuyển sang hosting/database bền vững có sao lưu và rà soát quyền xử lý, thông báo quyền riêng tư, việc gửi nội dung cho nhà cung cấp AI, thời hạn lưu/xóa dữ liệu và quyền truy cập. Không coi tính năng ẩn danh của biểu mẫu là biện pháp bảo đảm ẩn danh tuyệt đối.
- `ADMIN_USERNAME`/`ADMIN_PASSWORD` hiện cấu hình một tài khoản quản trị dùng chung; ứng dụng chưa có tài khoản riêng cho từng cán bộ hay chức năng phân quyền.

## Kiểm tra mã nguồn

- `npm run lint`
- `npm run build`
