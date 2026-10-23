export interface CampaignSummaryCard {
  id: string;
  badge: string;
  badgeColor: string;
  title: string;
  summary: string;
  keyPoints: string[];
}

export const CAMPAIGN_SUMMARY_CARDS: CampaignSummaryCard[] = [
  {
    id: 'sum-1',
    badge: 'NGUYÊN TẮC VÀNG',
    badgeColor: 'bg-red-100 text-red-800 border-red-200',
    title: 'Thông điệp cốt lõi: Em hoàn toàn không có lỗi',
    summary: 'Chiến dịch Không Một Mình 2026 khẳng định học sinh, thanh thiếu niên khi bị ép buộc, đe dọa tống tiền hoặc phát tán hình ảnh riêng tư là nạn nhân cần được bảo vệ.',
    keyPoints: [
      'Tuyệt đối không chuyển tiền và không gửi thêm ảnh theo yêu cầu kẻ xấu.',
      'Kẻ thực hiện hành vi đe dọa, cưỡng đoạt tài sản mới là người vi phạm pháp luật hình sự.',
      'Chặn tài khoản kẻ xấu ngay sau khi chụp lại toàn bộ bằng chứng tin nhắn.'
    ]
  },
  {
    id: 'sum-2',
    badge: 'QUY TRÌNH 3 BƯỚC',
    badgeColor: 'bg-blue-100 text-[#1E3A8A] border-blue-200',
    title: 'Quy trình xử lý khẩn cấp khi gặp sự cố trên mạng',
    summary: 'Quy chuẩn phản ứng nhanh được Công an xã Đông Giang ban hành giúp học sinh và phụ huynh bảo vệ an toàn ngay trong 5 phút đầu tiên.',
    keyPoints: [
      'Bước 1: Ngăn chặn thiệt hại tức thì (Không thỏa hiệp, không làm theo lệnh đối tượng).',
      'Bước 2: Thu thập bằng chứng số (Chụp màn hình tin nhắn, link nick, STK đối tượng yêu cầu chuyển tiền).',
      'Bước 3: Báo ngay Công an xã Đông Giang (0252.6277106) hoặc Tổng đài 111 để can thiệp kịp thời.'
    ]
  },
  {
    id: 'sum-3',
    badge: 'KỸ NĂNG SỐ 2026',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    title: 'Quy tắc 4 Không & 3 Nên trên không gian mạng',
    summary: 'Bộ kỹ năng số phòng ngừa lừa đảo, tấn công mạng và rò rỉ thông tin cá nhân trong môi trường học đường.',
    keyPoints: [
      '4 KHÔNG: Không chia sẻ mật khẩu/OTP; Không nạp tiền làm nhiệm vụ; Không đôi co cãi vã; Không chuyển tiền khi bị dọa.',
      '3 NÊN: Bật bảo mật 2 lớp (2FA); Chia sẻ với thầy cô, phụ huynh tin cậy; Báo công an xã ngay khi có dấu hiệu bất thường.'
    ]
  },
  {
    id: 'sum-4',
    badge: 'ĐƯỜNG DÂY NÓNG 24/7',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    title: 'Kênh tiếp nhận & Can thiệp bảo vệ 24/7',
    summary: 'Hệ thống tiếp nhận bảo vệ thanh thiếu niên xã Đông Giang và toàn quốc được duy trì liên tục mọi thời điểm.',
    keyPoints: [
      'Công an xã Đông Giang: 0252.6277106 (Trực ban 24/7, can thiệp tại địa bàn).',
      'Tổng đài Quốc gia Bảo vệ Trẻ em: 111 (Miễn phí cước cuộc gọi 24/7).',
      'Kho tài liệu đầy đủ: Google Drive chính thức do Ban Chỉ đạo chiến dịch cập nhật liên tục.'
    ]
  }
];
