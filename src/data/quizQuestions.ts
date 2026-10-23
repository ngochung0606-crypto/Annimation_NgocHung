export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Khi bị một tài khoản lạ nhắn tin đe dọa tung ảnh nhạy cảm hoặc clip riêng tư và ép chuyển 2 triệu đồng, hành động ĐÚNG ĐẮN ĐẦU TIÊN là gì?',
    options: [
      'Lập tức vay mượn tiền để chuyển ngay cho đối tượng để giấu kín chuyện',
      'Tuyệt đối không chuyển tiền, chụp lại toàn bộ màn hình tin nhắn làm chứng cứ và báo cho người lớn/Công an',
      'Xin đối tượng giảm bớt số tiền chuộc rồi mới chuyển',
      'Đôi co, chửi bới thách thức kẻ tống tiền'
    ],
    correctAnswer: 1,
    explanation: 'Theo cẩm nang CAX Đông Giang, việc chuyển tiền sẽ khiến kẻ xấu tống tiền thêm nhiều lần. Cần lập tức dừng chuyển tiền, chụp màn hình và báo cơ quan chức năng.'
  },
  {
    id: 2,
    question: 'Thông điệp cốt lõi của Chiến dịch "Không Một Mình 2026" đối với học sinh là gì?',
    options: [
      'Em hoàn toàn có lỗi vì đã bất cẩn chụp ảnh nhạy cảm',
      'Em hoàn toàn không có lỗi, kẻ đe dọa cưỡng bức mới là người vi phạm pháp luật và các chú Công an luôn đồng hành bảo vệ em',
      'Hãy tự mình giải quyết âm thầm không để ai biết',
      'Nếu bị tống tiền thì tốt nhất là bỏ học chuyển trường'
    ],
    correctAnswer: 1,
    explanation: 'Chiến dịch khẳng định học sinh là nạn nhân, người thực hiện hành vi đe dọa mới là tội phạm cần bị xử lý trước pháp luật.'
  },
  {
    id: 3,
    question: 'Số điện thoại đường dây nóng của Công an xã Đông Giang là số nào?',
    options: [
      '0252.6277106',
      '0263.3822113',
      '1900.1008',
      '0909.111222'
    ],
    correctAnswer: 0,
    explanation: 'Số điện thoại trực ban 24/7 của Công an xã Đông Giang là 0252.6277106.'
  },
  {
    id: 4,
    question: 'Tổng đài Quốc gia Bảo vệ Trẻ em tại Việt Nam có đầu số là:',
    options: [
      '115',
      '111',
      '114',
      '112'
    ],
    correctAnswer: 1,
    explanation: 'Tổng đài 111 là đường dây nóng quốc gia bảo vệ trẻ em, hoạt động 24/7 và hoàn toàn miễn phí cước gọi.'
  },
  {
    id: 5,
    question: 'Quy trình 3 bước khẩn cấp khi bị tống tiền hoặc uy hiếp trên mạng gồm các bước nào?',
    options: [
      'Bước 1: Chuyển tiền -> Bước 2: Khóa nick -> Bước 3: Đổi số điện thoại',
      'Bước 1: Ngăn chặn thiệt hại tức thì -> Bước 2: Thu thập bằng chứng -> Bước 3: Cách ly và báo Công an can thiệp',
      'Bước 1: Tâm sự với bạn bè -> Bước 2: Trả lời đối tượng -> Bước 3: Tự xóa tài khoản',
      'Bước 1: Chửi đối tượng -> Bước 2: Đăng bài bóc phốt -> Bước 3: Khóa tài khoản'
    ],
    correctAnswer: 1,
    explanation: 'Quy trình 3 bước chuẩn nghiệp vụ: (1) Không chuyển tiền/ảnh; (2) Chụp bằng chứng số; (3) Chặn nick và báo Công an xã.'
  },
  {
    id: 6,
    question: 'Mã xác thực một lần (OTP) gửi về tin nhắn SMS của em có thể cung cấp cho ai?',
    options: [
      'Cung cấp cho bạn thân cùng lớp khi mượn tài khoản chơi game',
      'Cung cấp cho người tự xưng là nhân viên ngân hàng/viễn thông hỗ trợ đổi sim',
      'Cung cấp cho người quen nhờ bình chọn cuộc thi',
      'Tuyệt đối không cung cấp cho bất kỳ ai dưới bất kỳ hình thức nào'
    ],
    correctAnswer: 3,
    explanation: 'Mã OTP là chìa khóa truy cập bảo mật cấp 2, cung cấp OTP đồng nghĩa với việc trao quyền chiếm đoạt tài khoản cho kẻ lừa đảo.'
  },
  {
    id: 7,
    question: 'Phương thức bảo mật nào giúp tài khoản Zalo, Facebook an toàn nhất trước nguy cơ bị hack?',
    options: [
      'Đặt mật khẩu là ngày tháng năm sinh cho dễ nhớ',
      'Bật tính năng xác thực 2 lớp (2FA) qua ứng dụng xác thực hoặc SMS',
      'Dùng chung 1 mật khẩu cho tất cả tài khoản mạng xã hội',
      'Lưu mật khẩu vào mục ghi chú công khai trên trang cá nhân'
    ],
    correctAnswer: 1,
    explanation: 'Xác thực 2 yếu tố (2FA) ngăn chặn kẻ xấu đăng nhập ngay cả khi chúng biết được mật khẩu thông thường.'
  },
  {
    id: 8,
    question: 'Khi nhận được đường link "Xem video clip nóng của bạn cùng lớp" hoặc "Bình chọn học sinh tài năng nhận 500k", em nên làm gì?',
    options: [
      'Bấm vào ngay và nhập tài khoản, mật khẩu Facebook để xem',
      'Chuyển tiếp cho các nhóm bạn trong lớp cùng xem',
      'Không bấm vào link lạ, cảnh báo bạn bè và xóa tin nhắn lừa đảo (phishing)',
      'Tải ứng dụng đính kèm trong link về máy điện thoại'
    ],
    correctAnswer: 2,
    explanation: 'Đây là hình thức lừa đảo Phishing cài mã độc hoặc trang web giả mạo nhằm chiếm đoạt tài khoản mạng xã hội.'
  },
  {
    id: 9,
    question: 'Một người lạ trên mạng mời em tham gia "Làm nhiệm vụ like video TikTok được trả 50k/nhiệm vụ, sau đó nạp tiền để nhận hoa hồng 30%", đây là dấu hiệu của:',
    options: [
      'Công việc làm thêm bán thời gian uy tín cho học sinh',
      'Hành vi lừa đảo chiếm đoạt tài sản trên không gian mạng',
      'Chương trình hỗ trợ học sinh có hoàn cảnh khó khăn',
      'Chiến dịch quảng cáo hợp pháp của TikTok'
    ],
    correctAnswer: 1,
    explanation: 'Chiêu trò "làm nhiệm vụ nạp tiền nhận hoa hồng" là thủ đoạn lừa đảo kinh điển, ban đầu trả tiền nhỏ rồi lừa chiếm đoạt số tiền lớn.'
  },
  {
    id: 10,
    question: 'Nếu em bị kẻ xấu lập nhóm Facebook, Zalo để cắt ghép ảnh bôi nhọ, nói xấu, em KHÔNG NÊN làm điều gì sau đây?',
    options: [
      'Chụp ảnh màn hình các bài đăng và bình luận xúc phạm làm chứng cứ',
      'Nhờ người lớn, giáo viên can thiệp xử lý',
      'Vào nhóm đôi co chửi bới, dùng ngôn từ xúc phạm ngược lại kẻ bắt nạt',
      'Báo cáo (Report) nhóm và bài viết vi phạm lên nền tảng'
    ],
    correctAnswer: 2,
    explanation: 'Đôi co cãi vã trên mạng chỉ khiến kẻ xấu kích động leo thang, kéo theo nhiều người công kích và khiến tình hình thêm phức tạp.'
  },
  {
    id: 11,
    question: 'Theo pháp luật Việt Nam, hành vi đe dọa tống tiền người khác bằng hình ảnh riêng tư vi phạm quy định nào?',
    options: [
      'Chỉ bị nhắc nhở trong trường học',
      'Có thể bị truy cứu trách nhiệm hình sự về tội Cưỡng đoạt tài sản hoặc Làm nhục người khác',
      'Không vi phạm pháp luật nếu chỉ diễn ra trên mạng',
      'Chỉ bị khóa tài khoản Facebook 7 ngày'
    ],
    correctAnswer: 1,
    explanation: 'Tùy mức độ và tính chất, hành vi này có thể bị xử lý hình sự theo Điều 170 (Tội Cưỡng đoạt tài sản) hoặc Điều 155 (Tội Làm nhục người khác) Bộ luật Hình sự.'
  },
  {
    id: 12,
    question: 'Tại sao em không nên chia sẻ định vị thời gian thực (Live Location) hoặc lịch trình học tập công khai lên mạng xã hội?',
    options: [
      'Vì tốn dung lượng 4G/Wifi',
      'Vì kẻ xấu có thể theo dõi vị trí và tìm cách tiếp cận, gây nguy hiểm ngoài đời thực',
      'Vì bạn bè không thích xem',
      'Vì ứng dụng sẽ tự động khóa tài khoản'
    ],
    correctAnswer: 1,
    explanation: 'Chia sẻ vị trí công khai giúp đối tượng xấu nắm bắt quy luật đi lại, trường học và địa điểm sinh hoạt để thực hiện hành vi xấu.'
  },
  {
    id: 13,
    question: 'Khi chụp màn hình tin nhắn tống tiền làm bằng chứng, thông tin nào sau đây là quan trọng nhất cần lưu lại?',
    options: [
      'Tên nick, ảnh đại diện, đường link trang cá nhân (URL/ID), số tài khoản ngân hàng đối tượng yêu cầu chuyển tiền',
      'Hình nền điện thoại của em',
      'Đồng hồ hiển thị pin trên máy',
      'Tốc độ mạng wifi lúc đó'
    ],
    correctAnswer: 0,
    explanation: 'URL/ID trang cá nhân, nội dung tin nhắn và số tài khoản ngân hàng của đối tượng là chứng cứ sống còn giúp Công an điều tra, bóc gỡ đối tượng.'
  },
  {
    id: 14,
    question: 'Nếu vô tình gửi một hình ảnh riêng tư cho bạn quen qua mạng và ngay sau đó bị họ đổi thái độ uy hiếp, em nên:',
    options: [
      'Tuyệt đối giữ bình tĩnh, em không có tội, báo ngay cho người thân hoặc Công an xã Đông Giang can thiệp',
      'Tự làm đau bản thân vì cảm thấy quá xấu hổ',
      'Xóa sạch mọi tin nhắn để không ai biết',
      'Bỏ nhà đi khỏi địa phương'
    ],
    correctAnswer: 0,
    explanation: 'Cán bộ Công an xã Đông Giang luôn bảo mật danh tính, hỗ trợ tâm lý và áp dụng biện pháp nghiệp vụ bảo vệ em an toàn 100%.'
  },
  {
    id: 15,
    question: 'Đặc điểm nhận diện một cuộc gọi mạo danh Công an hoặc Viện Kiểm sát là:',
    options: [
      'Mời người dân đến trụ sở Công an xã Đông Giang làm việc trực tiếp',
      'Gọi điện đe dọa liên quan đường dây ma túy, rửa tiền và yêu cầu chuyển tiền vào "tài khoản an toàn để giám định"',
      'Gửi giấy mời bằng văn bản có dấu đỏ của cơ quan công an',
      'Cán bộ công an mặc sắc phục gặp gỡ tại Ủy ban nhân dân xã'
    ],
    correctAnswer: 1,
    explanation: 'Cơ quan Công an không bao giờ làm việc qua điện thoại và tuyệt đối không bao giờ yêu cầu công dân chuyển tiền vào bất kỳ tài khoản nào.'
  },
  {
    id: 16,
    question: 'Khi sử dụng máy tính công cộng tại quán net hoặc thư viện, điều gì quan trọng nhất cần làm sau khi dùng xong?',
    options: [
      'Tắt màn hình máy tính',
      'Đăng xuất (Logout) tất cả tài khoản mạng xã hội và xóa lịch sử duyệt web',
      'Để nguyên tài khoản cho bạn sau vào dùng',
      'Lưu mật khẩu vào trình duyệt Chrome để lần sau dùng tiếp'
    ],
    correctAnswer: 1,
    explanation: 'Không đăng xuất ở máy công cộng là nguyên nhân phổ biến khiến tài khoản học sinh bị kẻ khác chiếm quyền và mạo danh lừa đảo.'
  },
  {
    id: 17,
    question: 'Hành vi tự ý lấy ảnh của bạn cùng lớp rồi dùng ứng dụng AI "ghép mặt vào thân hình gợi cảm" hoặc clip phản cảm bị coi là:',
    options: [
      'Chỉ là trò đùa vui bình thường của lứa tuổi học sinh',
      'Hành vi xâm phạm danh dự, nhân phẩm và xúc phạm nghiêm trọng người khác, vi phạm pháp luật',
      'Tài năng sáng tạo công nghệ được khen thưởng',
      'Hành động không vi phạm vì ảnh AI không phải người thật'
    ],
    correctAnswer: 1,
    explanation: 'Luật An ninh mạng và Nghị định xử phạt nghiêm cấm việc dùng công cụ AI để bôi nhọ, xuyên tạc, xúc phạm danh dự nhân phẩm người khác.'
  },
  {
    id: 18,
    question: 'Ứng dụng "Niềm Tin Số Đông Giang" có chức năng gì nổi bật để bảo vệ quyền riêng tư của học sinh?',
    options: [
      'Công khai danh tính người báo tin lên mạng',
      'Bảo mật ẩn danh 100%, có nút gửi & xóa dấu vết tức thì, không lưu lịch sử trình duyệt',
      'Yêu cầu nộp lệ phí khi gửi tin báo',
      'Tự động gửi thông tin về tài khoản cho nhà mạng'
    ],
    correctAnswer: 1,
    explanation: 'Ứng dụng được thiết kế theo tiêu chí "Kết nối không tổn thương", bảo vệ học sinh hoàn toàn ẩn danh và xóa sạch lịch sử làm việc.'
  },
  {
    id: 19,
    question: 'Khi thấy một trang web yêu cầu nhập thông tin CCCD/CMND và chụp ảnh chân dung để "nhận quà miễn phí", em nên:',
    options: [
      'Chụp và gửi ngay để không bỏ lỡ quà',
      'Dừng lại ngay lập tức vì thông tin CCCD có thể bị dùng để mở tài khoản ngân hàng ảo hoặc vay tiền app rác',
      'Nhờ bố mẹ chụp ảnh CCCD gửi hộ',
      'Gửi ảnh CCCD của người khác'
    ],
    correctAnswer: 1,
    explanation: 'Kẻ xấu thu thập ảnh CCCD kèm sinh trắc khuôn mặt để đăng ký tài khoản ngân hàng phục vụ lừa đảo hoặc vay tiền trực tuyến bất hợp pháp.'
  },
  {
    id: 20,
    question: 'Bạn em đang rơi vào trạng thái hoảng loạn vì bị dọa đăng ảnh bóc phốt, lời khuyên và hành động nhân văn nhất của em là:',
    options: [
      'Trách bạn tại sao lại dại dột làm như thế',
      'Lắng nghe không phán xét, động viên bạn bình tĩnh và cùng bạn báo cho thầy cô hoặc Công an xã Đông Giang',
      'Đăng câu chuyện lên Facebook để mọi người vào bàn tán',
      'Lánh xa bạn vì sợ bị vạ lây'
    ],
    correctAnswer: 1,
    explanation: 'Chiến dịch Không Một Mình đề cao tinh thần đồng hành, sẻ chia; sự thấu hiểu từ bạn bè và thầy cô là điểm tựa an toàn cho nạn nhân.'
  },
  {
    id: 21,
    question: 'Một mật khẩu được coi là mạnh và khó bị bẻ khóa (brute-force) thường có đặc điểm:',
    options: [
      'Chỉ gồm 6 chữ số như 123456 hoặc ngày sinh',
      'Có từ 10-12 ký tự trở lên, kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt (@, #, $)',
      'Tên của thú cưng hoặc người yêu',
      'Tên đăng nhập viết liền không dấu'
    ],
    correctAnswer: 1,
    explanation: 'Mật khẩu phức tạp đa dạng ký tự giúp giảm thiểu nguy cơ bị các phần mềm dò quét mật khẩu tự động tấn công.'
  },
  {
    id: 22,
    question: 'Địa chỉ kho tài liệu trực tuyến chính thức của Chiến dịch Không Một Mình 2026 được lưu trữ tại đâu?',
    options: [
      'Một trang web mua bán trực tuyến',
      'Thư mục Google Drive chính thức do Ban Chỉ đạo chiến dịch chia sẻ công khai',
      'Chỉ lưu trong sổ tay cán bộ',
      'Không có tài liệu nào được cung cấp'
    ],
    correctAnswer: 1,
    explanation: 'Toàn bộ tài liệu tổng quan, cẩm nang nghiệp vụ và tài liệu tập huấn được cung cấp công khai tại Google Drive chiến dịch.'
  },
  {
    id: 23,
    question: 'Khi cài đặt một trò chơi mới trên điện thoại, nếu ứng dụng đòi quyền "Đọc tin nhắn SMS, Truy cập danh bạ, Ghi âm", em nên:',
    options: [
      'Bấm cho phép tất cả ngay để được chơi game',
      'Cảnh giác từ chối các quyền không cần thiết đối với một trò chơi và xem xét gỡ bỏ nếu có dấu hiệu độc hại',
      'Chia sẻ quyền cho cả máy của bố mẹ',
      'Cài thêm 5 ứng dụng tương tự'
    ],
    correctAnswer: 1,
    explanation: 'Quyền đọc SMS và Danh bạ thường bị các ứng dụng độc hại khai thác để đánh cắp mã OTP ngân hàng và danh sách liên hệ để tống tiền.'
  },
  {
    id: 24,
    question: 'Thuật ngữ "Cyberbullying" trong môi trường học đường có nghĩa là gì?',
    options: [
      'Học tập trực tuyến qua phần mềm Zoom',
      'Hành vi bắt nạt, đe dọa, chế giễu hoặc cô lập bạn bè thông qua các phương tiện kỹ thuật số và mạng xã hội',
      'Khen ngợi bạn bè trên Facebook',
      'Chơi game thể thao điện tử theo đội nhóm'
    ],
    correctAnswer: 1,
    explanation: 'Cyberbullying là bắt nạt trên không gian mạng, gây ảnh hưởng nghiêm trọng đến sức khỏe tinh thần và tâm lý của học sinh.'
  },
  {
    id: 25,
    question: 'Phụ huynh khi phát hiện con mình có biểu hiện lo âu, lén lút dùng điện thoại và bị đe dọa trực tuyến NÊN làm gì đầu tiên?',
    options: [
      'Đánh mắng và tịch thu điện thoại ngay lập tức',
      'Nhẹ nhàng trò chuyện, bảo đảm an toàn tâm lý cho con, cam kết cùng con giải quyết và liên hệ Công an xã Đông Giang',
      'Đăng bài chỉ trích nhà trường lên mạng',
      'Mặc kệ để con tự trưởng thành qua vấp ngã'
    ],
    correctAnswer: 1,
    explanation: 'Tâm lý của trẻ em khi bị hại rất mong manh; thái độ thấu hiểu và bảo bọc của cha mẹ là yếu tố quyết định ngăn ngừa hậu quả tiêu cực.'
  },
  {
    id: 26,
    question: 'Nếu tài khoản mạng xã hội của em bị khóa hoặc bị người khác chiếm quyền (hack), bước xử lý nhanh là:',
    options: [
      'Dùng chức năng "Quên mật khẩu" qua email/SĐT khôi phục đã xác minh, đồng thời báo cho bạn bè biết để không bị lừa',
      'Chấp nhận bỏ luôn tài khoản mà không thông báo cho ai',
      'Chuyển tiền cho kẻ tự xưng là "hacker lấy lại nick trong 5 phút"',
      'Mượn tài khoản của bố mẹ để tiếp tục chơi'
    ],
    correctAnswer: 0,
    explanation: 'Cần lập tức khôi phục qua kênh chính chủ và phát cảnh báo tới bạn bè để tránh kẻ mạo danh vay tiền người quen.'
  },
  {
    id: 27,
    question: 'Cán bộ Công an xã Đông Giang trực ban tiếp nhận thông tin bảo vệ trẻ em trong khung giờ nào?',
    options: [
      'Chỉ tiếp nhận trong giờ hành chính các ngày làm việc',
      'Trực ban 24/7 (24 giờ một ngày, 7 ngày trong tuần, kể cả ngày nghỉ lễ)',
      'Chỉ tiếp nhận vào các buổi tối cuối tuần',
      'Không tiếp nhận qua điện thoại'
    ],
    correctAnswer: 1,
    explanation: 'Lực lượng Công an xã Đông Giang duy trì chế độ trực ban sẵn sàng chiến đấu và tiếp nhận tin báo tố giác tội phạm 24/7.'
  },
  {
    id: 28,
    question: 'Điều nào sau đây là NGUYÊN TẮC VÀNG khi tham gia không gian mạng?',
    options: [
      'Những gì đã đăng lên mạng xã hội đều có thể bị chụp lại và phát tán, hãy cân nhắc kỹ trước khi bấm gửi',
      'Cứ đăng thoải mái vì có thể xóa đi bất cứ lúc nào',
      'Mạng xã hội là thế giới ảo nên làm gì cũng không phải chịu trách nhiệm pháp lý',
      'Ai xin thông tin cá nhân cũng nên cung cấp để kết nối bạn bè'
    ],
    correctAnswer: 0,
    explanation: 'Dấu chân kỹ thuật số (Digital Footprint) tồn tại vĩnh viễn trên Internet, một bức ảnh gửi đi có thể bị lưu giữ ngoài tầm kiểm soát của em.'
  },
  {
    id: 29,
    question: 'Khi nhận được tin nhắn mượn tiền từ tài khoản Facebook của thầy cô hoặc người thân, cách xác minh chuẩn nhất là:',
    options: [
      'Chuyển tiền ngay theo số tài khoản lạ được cung cấp trong tin nhắn',
      'Gọi điện thoại trực tiếp hoặc gặp mặt trực tiếp người thân để xác nhận lại trước khi chuyển tiền',
      'Nhắn tin lại hỏi mật khẩu tài khoản',
      'Chuyển một nửa số tiền được yêu cầu'
    ],
    correctAnswer: 1,
    explanation: 'Kẻ gian thường hack tài khoản rồi mạo danh nhắn tin mượn tiền hàng loạt; luôn phải gọi điện thoại xác thực danh tính.'
  },
  {
    id: 30,
    question: 'Tên đầy đủ của Chiến dịch bảo vệ trẻ em trên không gian mạng tại xã Đông Giang năm 2026 là:',
    options: [
      'Chiến dịch Mạng Xã Hội Xanh',
      'Chiến dịch "KHÔNG MỘT MÌNH – ĐÔNG GIANG 2026" (Kết nối không tổn thương)',
      'Chiến dịch Phòng Chống Tội Phạm Học Đường',
      'Chiến dịch An Toàn Không Gian Mạng Lâm Đồng 2025'
    ],
    correctAnswer: 1,
    explanation: 'Chiến dịch mang tên "KHÔNG MỘT MÌNH – ĐÔNG GIANG 2026" với thông điệp xuyên suốt "Kết nối không tổn thương".'
  }
];
