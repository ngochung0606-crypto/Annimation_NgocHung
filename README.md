# Niềm Tin Số Đông Giang

Ứng dụng web gồm các chức năng gửi tin báo ẩn danh, cẩm nang và trạm quản trị. Khách truy cập không cần tài khoản; trạm quản trị hỗ trợ một quản trị viên chính và các tài khoản cán bộ có quyền giới hạn. Tin báo, tài khoản và phiên đăng nhập trên môi trường triển khai được lưu trong PostgreSQL để nhiều người có thể truy cập đồng thời.

## Chạy trên máy để phát triển

Yêu cầu Node.js 20.19 trở lên.

1. Cài các gói: `npm install`
2. Sao chép `.env.example` thành `.env`.
3. Đặt `ADMIN_USERNAME`, `ADMIN_PASSWORD` (ít nhất 14 ký tự) và `SESSION_SECRET` (chuỗi ngẫu nhiên dài ít nhất 32 ký tự). `GEMINI_API_KEY` là tùy chọn.
4. Chạy `npm run dev`, sau đó mở `http://localhost:3000`.

Nếu không cấu hình `DATABASE_URL`, môi trường phát triển dùng các tệp JSON trong `data/`. Không sử dụng chế độ tệp JSON cho hosting có nhiều phiên bản hoặc cần dữ liệu bền vững.

## Triển khai bản thử nghiệm miễn phí (chỉ dữ liệu giả)

Blueprint tạo một Render Free Web Service; cơ sở dữ liệu PostgreSQL được tạo riêng trên Neon Free để tránh Render Free PostgreSQL hết hạn sau 30 ngày. Cấu hình này chỉ dành cho thử nghiệm với dữ liệu giả/đã ẩn danh, không dùng cho hệ thống nghiệp vụ hay dữ liệu thật. Trước khi tạo tài nguyên, kiểm tra lại điều khoản, hạn mức và giá hiện hành trên trang chính thức của [Render](https://render.com/docs/free) và [Neon](https://neon.com/pricing).

1. Đưa mã nguồn lên một Git repository riêng tư, không công khai.
2. Tạo một project PostgreSQL trên Neon Free ở cùng region với ứng dụng Render (Ohio theo Blueprint hiện tại); lưu connection string dạng pooled, có `sslmode=require`, và giữ bí mật.
3. Tạo Blueprint từ repository trên Render. Chỉ tạo Web Service Free; xác nhận không có dịch vụ trả phí trước khi tiếp tục.
4. Trong Environment của Render, nhập `DATABASE_URL` bằng connection string Neon. Blueprint đặt tên đăng nhập là `admin` và tự tạo mật khẩu quản trị ngẫu nhiên cùng `SESSION_SECRET`; lưu mật khẩu từ Render vào trình quản lý mật khẩu an toàn sau khi tạo. Không gửi các giá trị bí mật qua cuộc trò chuyện hoặc đưa chúng vào Git.
5. Không cấu hình `GEMINI_API_KEY` để tránh gửi nội dung tới Gemini hoặc phát sinh phí AI.
6. Sau khi triển khai, mở URL do Render cấp; endpoint `/health` dùng để kiểm tra tình trạng dịch vụ.

Blueprint không tự triển khai commit mới (`autoDeploy: false`). Sau khi kiểm tra thay đổi, cần chủ động triển khai từ Render.

### Giới hạn bản demo miễn phí

- Render Free Web Service ngủ sau 15 phút không hoạt động; lần truy cập kế tiếp có thể phải đợi khoảng một phút. Dịch vụ có filesystem tạm thời nên không lưu dữ liệu ở ổ đĩa ứng dụng.
- Neon Free hiện có hạn mức sử dụng và lưu trữ; compute tự tạm dừng khi không hoạt động, và cửa sổ khôi phục lịch sử ngắn (hiện 6 giờ). Đây không phải bản sao lưu độc lập, không đảm bảo khôi phục dữ liệu sau sự cố hoặc duy trì liên tục trong 2–4 tháng. Theo dõi hạn mức/điều khoản trên bảng điều khiển nhà cung cấp.
- Xuất dữ liệu thử nghiệm định kỳ về thiết bị thuộc quyền quản lý của bạn, mã hóa bản sao lưu, và thử khôi phục trước khi dựa vào dữ liệu. Không coi lịch sử khôi phục Neon là bản sao lưu.
- Chỉ dùng dữ liệu giả/đã ẩn danh; không gửi tin báo thật, dữ liệu học sinh/người dân, thông tin nhận diện, hoặc dùng làm hệ thống trực ban.
- Không thêm phương thức thanh toán nếu muốn tránh phát sinh phí; nếu nhà cung cấp yêu cầu hoặc hạn mức thay đổi, dừng lại và xác minh trước khi tiếp tục.
- Nếu không đặt `GEMINI_API_KEY`, các chức năng AI dùng câu trả lời/quy tắc dự phòng. Nếu đặt khóa, yêu cầu sẽ được gửi tới Gemini và có thể chịu giới hạn hoặc chi phí theo tài khoản Google; kiểm tra giá và billing trực tiếp với Google trước khi bật.

### Dữ liệu và quyền riêng tư

- Tệp `data/reports.json` bị loại khỏi Git; giữ tệp cục bộ an toàn nếu cần tra cứu.
- Các tin báo có sẵn trong ZIP **không được tự động chuyển** lên PostgreSQL. Cơ sở dữ liệu mới bắt đầu với sổ tin báo trống.
- Cẩm nang ban đầu có thể được nạp vào PostgreSQL một lần từ `data/handbook.json`; những chỉnh sửa sau đó được lưu tại cơ sở dữ liệu.
- Tin báo mới gửi từ ứng dụng sẽ được lưu bền vững trong PostgreSQL và chỉ tài khoản quản trị đã đăng nhập mới xem, sửa hoặc xóa được.
- Tài khoản cán bộ chỉ xem thống kê tổng hợp và cẩm nang; không được xem nội dung tin báo hoặc sửa tài liệu. Quản trị viên chính tạo, khóa/mở khóa và đặt lại mật khẩu tài khoản cán bộ.
- Mật khẩu tài khoản được lưu dưới dạng băm có salt. Mật khẩu tạm do hệ thống tạo chỉ hiển thị một lần và người dùng phải đổi mật khẩu trước khi tiếp tục. Quản trị viên chính và cán bộ đều có thể tự đổi mật khẩu. Tài khoản và đổi mật khẩu cần PostgreSQL; tài khoản chính ban đầu được tạo từ `ADMIN_USERNAME`/`ADMIN_PASSWORD` khi cơ sở dữ liệu chưa có quản trị viên.
- Khi được cấu hình, nội dung trò chuyện và tin báo được gửi tới Gemini API để tạo phản hồi/phân loại; hãy xem điều khoản và chính sách xử lý dữ liệu của Google trước khi đưa thông tin thật vào dịch vụ.
- Trước khi dùng với thông tin thật của học sinh hoặc người dân, đơn vị vận hành cần chuyển sang hosting/database bền vững có sao lưu và rà soát quyền xử lý, thông báo quyền riêng tư, việc gửi nội dung cho nhà cung cấp AI, thời hạn lưu/xóa dữ liệu và quyền truy cập. Không coi tính năng ẩn danh của biểu mẫu là biện pháp bảo đảm ẩn danh tuyệt đối.

## Kiểm tra mã nguồn

- `npm run lint`
- `npm run build`
