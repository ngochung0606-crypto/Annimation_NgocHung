export interface StoryChoice {
  id: string;
  text: string;
  isSafe: boolean;
  scoreChange: number;
  feedback: string;
  advice: string;
}

export interface StoryScene {
  id: string;
  step: number;
  character: string;
  characterRole: string;
  avatar: string;
  dialogue: string;
  contextNote: string;
  choices: StoryChoice[];
}

export interface InteractiveStory {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: string;
  badge: 'ĐỎ' | 'VÀNG' | 'XANH';
  scenes: StoryScene[];
}

export const INTERACTIVE_STORIES: InteractiveStory[] = [
  {
    id: 'story-1',
    title: 'Bẫy làm nhiệm vụ nhận tiền hoa hồng online',
    category: 'Lừa đảo tài chính qua mạng',
    description: 'Một tài khoản lạ kết bạn trên mạng rủ rê tham gia làm nhiệm vụ like video để nhận 50.000đ - 200.000đ mỗi ngày.',
    icon: '💸',
    badge: 'ĐỎ',
    scenes: [
      {
        id: 's1-scene-1',
        step: 1,
        character: 'Tài khoản "Tuyển dụng Việc Nhẹ"',
        characterRole: 'Kẻ mạo danh trên mạng',
        avatar: '👤',
        dialogue: 'Chào em! Bên chị đang tuyển cộng tác viên học sinh làm việc tại nhà, chỉ cần xem video rồi bấm thích là được trả 50k ngay. Chị gửi em link đăng ký tài khoản và nạp 100k tiền quỹ nhé!',
        contextNote: 'Kẻ xấu nhắm vào tâm lý học sinh muốn kiếm tiền tiêu vặt hoặc mua đồ dùng học tập.',
        choices: [
          {
            id: 'c1-1',
            text: 'Nạp thử 100k tiền tiết kiệm xem có rút được tiền thưởng không',
            isSafe: false,
            scoreChange: -40,
            feedback: 'Rất nguy hiểm! Đây là thủ đoạn lừa nạp tiền nhiệm vụ.',
            advice: 'Kẻ xấu sẽ cho nhận vài chục nghìn lần đầu để tạo niềm tin, sau đó yêu cầu nạp hàng triệu đồng rồi chiếm đoạt.'
          },
          {
            id: 'c1-2',
            text: 'Chụp ảnh màn hình làm bằng chứng, chặn tin nhắn và kể ngay cho bố mẹ',
            isSafe: true,
            scoreChange: 50,
            feedback: 'Quyết định vô cùng chính xác và tỉnh táo!',
            advice: 'Tuyệt đối không tham gia việc nhẹ lương cao trên mạng. Không chuyển bất kỳ khoản tiền nào.'
          },
          {
            id: 'c1-3',
            text: 'Cung cấp số điện thoại và thông tin cá nhân của bạn bè cùng lớp',
            isSafe: false,
            scoreChange: -30,
            feedback: 'Sai lầm! Em đang làm lộ thông tin riêng tư của người khác.',
            advice: 'Không bao giờ chia sẻ danh bạ, số điện thoại hay tài khoản bạn bè cho người lạ trên mạng.'
          }
        ]
      },
      {
        id: 's1-scene-2',
        step: 2,
        character: 'Kẻ đe dọa trong nhóm chat',
        characterRole: 'Tài khoản mạo danh ép buộc',
        avatar: '⚠️',
        dialogue: 'Nếu em không làm tiếp và nạp bù 500k tiền phạt hủy đơn, hệ thống sẽ gửi biên bản về trường học và công an xử lý phạt em!',
        contextNote: 'Kẻ xấu dùng đòn tâm lý đe dọa báo trường học để làm học sinh hoảng loạn.',
        choices: [
          {
            id: 'c2-1',
            text: 'Hoảng sợ, đi vay tiền bạn bè để nạp trả tiền phạt',
            isSafe: false,
            scoreChange: -50,
            feedback: 'Rất nguy hiểm! Càng nạp tiền kẻ xấu càng tống tiền tiếp.',
            advice: 'Biên bản phạt là giả mạo 100%. Em không vi phạm pháp luật gì cả, hãy giữ bình tĩnh.'
          },
          {
            id: 'c2-2',
            text: 'Gửi tin báo cho Công an xã Đông Giang hoặc gọi 111 để được hỗ trợ',
            isSafe: true,
            scoreChange: 50,
            feedback: 'Tuyệt vời! Đây là phản xạ phòng vệ an toàn chuẩn xác.',
            advice: 'Các chú Công an xã Đông Giang (0252.6277106) và Tổng đài 111 luôn bảo vệ các em 24/7.'
          }
        ]
      }
    ]
  },
  {
    id: 'story-2',
    title: 'Bẫy nhận quà tri ân và mã xác thực OTP',
    category: 'Đánh cắp tài khoản mạng xã hội',
    description: 'Một đường link lạ thông báo em trúng thưởng điện thoại hoặc gói quà tặng miễn phí cho học sinh.',
    icon: '🎁',
    badge: 'VÀNG',
    scenes: [
      {
        id: 's2-scene-1',
        step: 1,
        character: 'Trang web trúng thưởng lạ',
        characterRole: 'Liên kết giả mạo (Phishing)',
        avatar: '🌐',
        dialogue: 'Chúc mừng bạn là học sinh may mắn trúng thưởng! Để nhận quà, hãy nhập tài khoản, mật khẩu mạng xã hội và đọc mã OTP vừa gửi về điện thoại.',
        contextNote: 'Chiêu trò gửi liên kết giả mạo để chiếm đoạt tài khoản Zalo, Facebook cá nhân.',
        choices: [
          {
            id: 'c2-1',
            text: 'Nhập thông tin đăng nhập và mã OTP để sớm nhận quà',
            isSafe: false,
            scoreChange: -50,
            feedback: 'Mất quyền kiểm soát tài khoản ngay lập tức!',
            advice: 'Mã OTP là chìa khóa bảo mật tối cao, không bao giờ đọc hay nhập mã OTP cho bất kỳ ai.'
          },
          {
            id: 'c2-2',
            text: 'Đóng ngay trang web, không bấm link và cảnh báo các bạn trong lớp',
            isSafe: true,
            scoreChange: 50,
            feedback: 'Chính xác! Em đã ngăn chặn được bẫy lừa đảo mạng.',
            advice: 'Không có chương trình trúng thưởng nào bắt buộc cung cấp mật khẩu cá nhân hay mã xác thực.'
          }
        ]
      }
    ]
  },
  {
    id: 'story-3',
    title: 'Bị lập hội nhóm ẩn danh nói xấu, tẩy chay',
    category: 'Bắt nạt & Bôi nhọ trên không gian mạng',
    description: 'Xuất hiện bài đăng nặc danh trên hội nhóm mạng xã hội chia sẻ tin đồn ác ý về em.',
    icon: '🛡️',
    badge: 'XANH',
    scenes: [
      {
        id: 's3-scene-1',
        step: 1,
        character: 'Nhóm kín mạng xã hội',
        characterRole: 'Trang nặc danh',
        avatar: '📢',
        dialogue: 'Có một trang ẩn danh đăng tải hình ảnh và thông tin thêu dệt, kích động bạn bè bình luận tiêu cực về em.',
        contextNote: 'Áp lực tâm lý từ bắt nạt mạng có thể khiến học sinh rơi vào bế tắc nếu giấu giếm một mình.',
        choices: [
          {
            id: 'c3-1',
            text: 'Lên nhóm cãi nhau gay gắt và dùng lời lẽ xúc phạm đáp trả',
            isSafe: false,
            scoreChange: -30,
            feedback: 'Hành động này khiến xung đột leo thang và vi phạm quy tắc ứng xử mạng.',
            advice: 'Không đôi co, tranh cãi với kẻ ẩn danh. Giữ sự bình tĩnh là vũ khí mạnh nhất.'
          },
          {
            id: 'c3-2',
            text: 'Chụp lại toàn bộ bài viết, đường link làm bằng chứng và thông báo thầy cô, phụ huynh',
            isSafe: true,
            scoreChange: 50,
            feedback: 'Xử lý chuẩn nghiệp vụ bảo vệ bản thân!',
            advice: 'Lưu bằng chứng giúp cơ quan công an và nhà trường nhanh chóng xác minh kẻ đăng tải trái phép.'
          }
        ]
      }
    ]
  }
];
