import React from 'react';
import { CAMPAIGN_SUMMARY_CARDS } from '../data/campaignSummary';
import { FileText, FolderOpen, ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface CampaignSummaryProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQuiz?: () => void;
}

export const CampaignSummaryModal: React.FC<CampaignSummaryProps> = ({ isOpen, onClose, onOpenQuiz }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-[20px] max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-50 text-[#1E3A8A] rounded-[12px] border border-blue-100">
              <ShieldCheck className="w-5 h-5 text-[#1E3A8A]" />
            </span>
            <div>
              <h2 className="font-extrabold text-[#1E3A8A] text-sm sm:text-base">
                Tóm Tắt Nhanh Tài Liệu Chiến Dịch
              </h2>
              <p className="text-[11px] text-slate-500">
                Chiến dịch "Không Một Mình – Đông Giang 2026" • Kết nối không tổn thương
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

        {/* Card Content List */}
        <div className="overflow-y-auto py-3 space-y-3.5 pr-1 flex-1">
          {CAMPAIGN_SUMMARY_CARDS.map((card) => (
            <div
              key={card.id}
              className="bg-slate-50/80 rounded-[16px] p-3.5 sm:p-4 border border-slate-200/90 shadow-2xs hover:bg-white transition"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${card.badgeColor}`}>
                  {card.badge}
                </span>
              </div>
              <h3 className="font-extrabold text-xs sm:text-sm text-slate-800 mb-1">
                {card.title}
              </h3>
              <p className="text-xs text-slate-600 mb-2.5 leading-relaxed">
                {card.summary}
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700 font-medium bg-white/80 p-2.5 rounded-[12px] border border-slate-100">
                {card.keyPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Drive & PDF Links inside modal */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50/70 p-3.5 rounded-[16px] border border-blue-200/80 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-[#1E3A8A] shrink-0" />
              <span className="font-bold text-[#1E3A8A]">Kho tài liệu gốc đầy đủ trên Google Drive:</span>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href="https://drive.google.com/drive/folders/151o0PXF0I0prx2MLJZu5G2g-eI6ZchQ2?zarsrc=1303"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial py-1.5 px-3 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[8px] transition flex items-center justify-center gap-1 text-[11px] shadow-2xs"
              >
                <span>Mở Google Drive</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="/api/document/campaign-pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="py-1.5 px-3 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-[8px] border border-slate-200 transition flex items-center justify-center gap-1 text-[11px]"
              >
                <FileText className="w-3 h-3 text-[#1E3A8A]" />
                <span>PDF Tóm tắt</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
          {onOpenQuiz && (
            <button
              onClick={() => {
                onClose();
                onOpenQuiz();
              }}
              className="py-2.5 px-4 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-[12px] transition flex items-center gap-1.5 shadow-xs"
            >
              <span>Vào Làm Trắc Nghiệm 30 Câu</span>
              <span>⚡</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-[12px] transition ml-auto"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
