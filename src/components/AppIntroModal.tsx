import React, { useState } from 'react';
import { Shield, Check, Copy, ExternalLink, ShieldCheck, PhoneCall, Award, Sparkles } from 'lucide-react';

interface AppIntroModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppIntroModal: React.FC<AppIntroModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const rawSummaryText = `BẢNG TÓM TẮT GIỚI THIỆU ỨNG DỤNG "NIỀM TIN SỐ ĐÔNG GIANG"
Chiến dịch: KHÔNG MỘT MÌNH - ĐÔNG GIANG 2026
Thông điệp: "Kết nối không tổn thương"
Tác giả: Ngọc Hưng, CB CAX Đông Giang, tỉnh Lâm Đồng

1. TỔNG QUAN & BẢN QUYỀN
- Tên ứng dụng: Niềm Tin Số Đông Giang
- Chiến dịch chủ quản: Chiến dịch Không Một Mình 2026
- Địa bàn triển khai: Xã Đông Giang, tỉnh Lâm Đồng & kết nối toàn quốc
- Đơn vị phát triển & Bản quyền: Tác giả Ngọc Hưng, CB CAX Đông Giang, tỉnh Lâm Đồng
- Slogan cốt lõi: "Kết nối không tổn thương"
- Triết lý nhân văn: "Em hoàn toàn không có lỗi, kẻ ép buộc em mới là người vi phạm pháp luật"

2. CÁC TÍNH NĂNG CỐT LÕI
- Tab 1: Gửi Tin Báo Ẩn Danh (Kể cho chú nghe...):
  + AI dịch tiếng lóng GenZ, phân loại nguy cơ ĐỎ - VÀNG - XANH
  + Tin báo gửi thẳng về Trực ban Công an xã Đông Giang
  + Phản hồi đúng 1 câu hành động tức thì, bảo vệ tâm lý học sinh
  + Nút "Gửi & Xóa dấu vết" dọn dẹp sạch sẽ lịch sử
- Tab 2: Trợ Lý Ảo Niềm Tin Số:
  + AI tư vấn căn cứ 100% vào cẩm nang do Quản trị viên cập nhật
  + Hiệu ứng bong bóng chat Framer Motion bung nảy mượt mà, sống động
  + Nút Kill-switch xóa sạch lịch sử chat & phiên làm việc tức thì
  + Bong bóng tình huống nhanh (Quick Prompts) bấm hỏi tức thì
- Kho Trắc Nghiệm An Ninh Số:
  + 30 câu hỏi trắc nghiệm thực chiến bám sát tài liệu chiến dịch
  + Đồng hồ đếm ngược 10 phút, tự động nộp bài khi hết giờ
  + Chấm điểm, đánh giá năng lực an toàn số và giải thích chi tiết
- Thẻ Tóm Tắt Nhanh Chiến Dịch:
  + 4 thẻ cốt lõi: Nguyên tắc vàng, Quy trình 3 bước, Kỹ năng 4 Không - 3 Nên, Đường dây nóng 24/7
  + Liên kết trực tiếp kho tài liệu gốc trên Google Drive
- Tab 3: Cẩm Nang Xử Lý Tức Thì:
  + Danh sách chuyên đề phân loại theo mức độ ĐỎ, VÀNG, XANH
  + Tải file PDF và liên kết đọc trực tuyến
- Tab 4: Trạm Trực Ban Quản Trị Viên:
  + Bảo mật mật khẩu nghiệp vụ (không hiển thị mật khẩu thô)
  + Quản lý Xem, Sửa, Xóa tin báo của học sinh
  + Cập nhật nội dung Cẩm nang & tự động đồng bộ tri thức cho Trợ lý ảo

3. KIẾN TRÚC CÔNG NGHỆ & BẢO MẬT
- Giao diện (Frontend): React 19, TypeScript, Tailwind CSS, Framer Motion
- Máy chủ & AI (Backend): Node.js Express, Gemini 3.8 Flash (@google/genai)
- Chuẩn giao diện: Style PWA hiện đại, bo góc mềm mại 16px, tone màu Xanh Công an (#1E3A8A)
- Bảo mật riêng tư: Cơ chế Incognito by default, ẩn danh 100%, không theo dõi lịch sử trình duyệt

4. ĐƯỜNG DÂY NÓNG HỖ TRỢ 24/7
- Công an xã Đông Giang: 0252.6277106
- Tổng đài Quốc gia Bảo vệ Trẻ em: 111 (miễn cước 24/7)
- Cảnh sát phản ứng nhanh: 113
- Kho tài liệu Google Drive: https://drive.google.com/drive/folders/151o0PXF0I0prx2MLJZu5G2g-eI6ZchQ2?zarsrc=1303`;

  const handleCopy = () => {
    navigator.clipboard.writeText(rawSummaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-[22px] max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[12px] bg-[#1E3A8A] text-white flex items-center justify-center font-black shadow-xs">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-extrabold text-[#1E3A8A] text-sm sm:text-base leading-tight">
                Bảng Tóm Tắt Ứng Dụng Niềm Tin Số Đông Giang
              </h2>
              <p className="text-[11px] text-slate-500">
                Chiến dịch "Không Một Mình 2026" • Báo cáo tóm tắt & Hồ sơ giới thiệu
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center text-sm font-bold transition"
          >
            ✕
          </button>
        </div>

        {/* Bảng tóm tắt chi tiết */}
        <div className="overflow-y-auto py-3 space-y-4 pr-1 text-xs flex-1">
          {/* Khối Banner tóm tắt */}
          <div className="bg-gradient-to-br from-[#1E3A8A] to-blue-800 text-white rounded-[16px] p-4 space-y-1.5 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-amber-300 border border-white/20">
              HỒ SƠ GIỚI THIỆU CHÍNH THỨC
            </span>
            <h3 className="text-base sm:text-lg font-black text-white">
              Ứng dụng "Niềm Tin Số Đông Giang"
            </h3>
            <p className="text-xs text-blue-100 leading-relaxed">
              Giải pháp công nghệ số bảo vệ trẻ em, học sinh và phụ huynh trước các mối nguy hại tống tiền, bôi nhọ, bắt nạt trực tuyến và lừa đảo trên không gian mạng.
            </p>
          </div>

          {/* Bảng ma trận thông tin */}
          <div className="border border-slate-200 rounded-[14px] overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-[#1E3A8A] font-extrabold border-b border-slate-200">
                  <th className="p-2.5 sm:p-3 w-1/3">Tiêu chí</th>
                  <th className="p-2.5 sm:p-3">Nội dung chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="hover:bg-slate-50/80 transition">
                  <td className="p-2.5 sm:p-3 font-bold text-slate-700 bg-slate-50/50">Tên ứng dụng</td>
                  <td className="p-2.5 sm:p-3 font-extrabold text-[#1E3A8A]">Niềm Tin Số Đông Giang</td>
                </tr>
                <tr className="hover:bg-slate-50/80 transition">
                  <td className="p-2.5 sm:p-3 font-bold text-slate-700 bg-slate-50/50">Chiến dịch chủ quản</td>
                  <td className="p-2.5 sm:p-3 font-bold text-slate-800">Chiến dịch "KHÔNG MỘT MÌNH – ĐÔNG GIANG 2026"</td>
                </tr>
                <tr className="hover:bg-slate-50/80 transition">
                  <td className="p-2.5 sm:p-3 font-bold text-slate-700 bg-slate-50/50">Thông điệp cốt lõi</td>
                  <td className="p-2.5 sm:p-3 font-bold text-emerald-700">"Kết nối không tổn thương" • Em hoàn toàn không có lỗi</td>
                </tr>
                <tr className="hover:bg-slate-50/80 transition">
                  <td className="p-2.5 sm:p-3 font-bold text-slate-700 bg-slate-50/50">Tác giả & Bản quyền</td>
                  <td className="p-2.5 sm:p-3 text-slate-700 font-medium">
                    <strong className="text-[#1E3A8A]">Ngọc Hưng, CB CAX Đông Giang</strong>, tỉnh Lâm Đồng
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/80 transition">
                  <td className="p-2.5 sm:p-3 font-bold text-slate-700 bg-slate-50/50">Phạm vi phục vụ</td>
                  <td className="p-2.5 sm:p-3 text-slate-700">Học sinh, phụ huynh và thanh thiếu niên địa bàn xã Đông Giang & toàn quốc</td>
                </tr>
                <tr className="hover:bg-slate-50/80 transition">
                  <td className="p-2.5 sm:p-3 font-bold text-slate-700 bg-slate-50/50">Đặc tính an toàn số</td>
                  <td className="p-2.5 sm:p-3 text-slate-700">
                    <span className="inline-block bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      Ẩn danh 100%
                    </span>{' '}
                    • Cơ chế tự hủy lịch sử phiên làm việc an toàn
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Khối chức năng 4 Tab chính */}
          <div className="space-y-2">
            <h4 className="font-extrabold text-[#1E3A8A] text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Hệ thống 4 Module chức năng:</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-3 rounded-[12px] bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-black text-[#1E3A8A] uppercase">Tab 1: Gửi Tin Báo Khẩn Cấp</span>
                <p className="text-[11px] text-slate-600">
                  Dịch ngôn ngữ GenZ bằng AI, phân loại ĐỎ - VÀNG - XANH, gửi thẳng về Trực ban Công an xã và phản hồi 1 câu hành động.
                </p>
              </div>

              <div className="p-3 rounded-[12px] bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-black text-[#1E3A8A] uppercase">Tab 2: Trợ Lý Ảo Niềm Tin Số</span>
                <p className="text-[11px] text-slate-600">
                  Tư vấn căn cứ cẩm nang do Admin cập nhật, hiệu ứng chuyển động Framer Motion, nút xóa sạch lịch sử chat tức thì.
                </p>
              </div>

              <div className="p-3 rounded-[12px] bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-black text-[#1E3A8A] uppercase">Kho Trắc Nghiệm & Thẻ Tóm Tắt</span>
                <p className="text-[11px] text-slate-600">
                  30 câu hỏi thực chiến đếm ngược 10 phút có giải thích, kèm 4 thẻ tóm tắt nhanh và link Google Drive chính thức.
                </p>
              </div>

              <div className="p-3 rounded-[12px] bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-black text-[#1E3A8A] uppercase">Tab 4: Trạm Trực Ban Quản Trị</span>
                <p className="text-[11px] text-slate-600">
                  Mật khẩu ẩn, tính năng Xem - Sửa - Xóa tin báo, cập nhật tài liệu Cẩm nang và tự động huấn luyện lại cho Trợ lý ảo.
                </p>
              </div>
            </div>
          </div>

          {/* Đường dây nóng */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-[14px] flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-red-600 shrink-0" />
              <span className="font-bold text-[#1E3A8A]">Đường dây nóng can thiệp:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="text-red-600">Tổng đài 111 (24/7)</span>
              <span>•</span>
              <span className="text-[#1E3A8A]">CAX Đông Giang: 0252.6277106</span>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
          <button
            onClick={handleCopy}
            className="py-2.5 px-4 bg-linear-to-r from-[#1E3A8A] to-blue-600 hover:from-[#172554] hover:to-blue-700 text-white font-extrabold text-xs rounded-[12px] transition flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Đã Sao Chép Bảng Tóm Tắt!' : 'Sao Chép Bảng Tóm Tắt'}</span>
          </button>

          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-[12px] transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
