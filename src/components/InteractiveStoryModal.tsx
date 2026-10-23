import React, { useState } from 'react';
import { INTERACTIVE_STORIES, InteractiveStory, StoryScene, StoryChoice } from '../data/interactiveStories';
import { ShieldCheck, AlertTriangle, ArrowRight, RotateCcw, CheckCircle2, XCircle, Award, Sparkles, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface InteractiveStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToQuiz?: () => void;
}

export const InteractiveStoryModal: React.FC<InteractiveStoryModalProps> = ({
  isOpen,
  onClose,
  onSwitchToQuiz
}) => {
  const [selectedStory, setSelectedStory] = useState<InteractiveStory | null>(null);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [safetyScore, setSafetyScore] = useState(100);
  const [selectedChoice, setSelectedChoice] = useState<StoryChoice | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [decisionHistory, setDecisionHistory] = useState<Array<{ scene: StoryScene; choice: StoryChoice }>>([]);

  if (!isOpen) return null;

  const handleSelectStory = (story: InteractiveStory) => {
    setSelectedStory(story);
    setCurrentSceneIdx(0);
    setSafetyScore(100);
    setSelectedChoice(null);
    setIsCompleted(false);
    setDecisionHistory([]);
  };

  const handleChoose = (choice: StoryChoice) => {
    if (selectedChoice || !selectedStory) return;
    
    // Rung phản hồi haptic nếu hỗ trợ
    if (navigator.vibrate) {
      if (choice.isSafe) {
        navigator.vibrate([40, 60, 40]);
      } else {
        navigator.vibrate([100, 50, 100]);
      }
    }

    setSelectedChoice(choice);
    setSafetyScore((prev) => Math.max(0, Math.min(100, prev + choice.scoreChange)));
    
    const currentScene = selectedStory.scenes[currentSceneIdx];
    setDecisionHistory((prev) => [...prev, { scene: currentScene, choice }]);
  };

  const handleNextStep = () => {
    if (!selectedStory) return;
    
    if (currentSceneIdx + 1 < selectedStory.scenes.length) {
      setCurrentSceneIdx((prev) => prev + 1);
      setSelectedChoice(null);
    } else {
      setIsCompleted(true);
    }
  };

  const handleResetStory = () => {
    setCurrentSceneIdx(0);
    setSafetyScore(100);
    setSelectedChoice(null);
    setIsCompleted(false);
    setDecisionHistory([]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-[24px] max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto max-h-[94vh] flex flex-col">
        
        {/* HEADER MODAL */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-gradient-to-br from-indigo-600 to-[#1E3A8A] text-white rounded-[12px] shadow-sm">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-[#1E3A8A] text-sm sm:text-base">
                  Truyện Tranh Tương Tác Ra Quyết Định
                </h2>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-extrabold px-2 py-0.5 rounded-full border border-indigo-200">
                  Role-playing 2026
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Nhập vai xử lý tình huống thực tế • Học cách nhận diện và vô hiệu hóa bẫy mạng
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onSwitchToQuiz && (
              <button
                onClick={onSwitchToQuiz}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-blue-50 text-[#1E3A8A] hover:bg-blue-100 rounded-full border border-blue-200 transition"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Trắc nghiệm 30 câu</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* NỘI DUNG CHÍNH */}
        {!selectedStory ? (
          /* MÀN HÌNH CHỌN TÌNH HUỐNG TRUYỆN TRANH */
          <div className="py-4 flex-1 overflow-y-auto space-y-3.5">
            <div className="p-3 bg-gradient-to-r from-blue-50/80 to-indigo-50/80 rounded-[16px] border border-blue-200 text-xs text-slate-700">
              <strong className="text-[#1E3A8A] font-extrabold block mb-0.5">🎮 Thử thách kỹ năng số của em:</strong>
              Mỗi tình huống bên dưới là một kịch bản lừa đảo hoặc nguy cơ trên mạng có thật. Hãy nhập vai để đưa ra quyết định hành động an toàn!
            </div>

            <div className="space-y-3">
              {INTERACTIVE_STORIES.map((story) => (
                <div
                  key={story.id}
                  onClick={() => handleSelectStory(story)}
                  className="p-4 bg-white hover:bg-slate-50 rounded-[18px] border-2 border-slate-200 hover:border-[#1E3A8A] transition-all cursor-pointer shadow-sm hover:shadow-md group flex items-start gap-3.5"
                >
                  <div className="w-12 h-12 rounded-[14px] bg-blue-50 text-2xl flex items-center justify-center shrink-0 border border-blue-100 group-hover:scale-105 transition">
                    {story.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-extrabold text-[#1E3A8A] text-xs sm:text-sm group-hover:text-blue-700 transition">
                        {story.title}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                          story.badge === 'ĐỎ'
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : story.badge === 'VÀNG'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        MỨC {story.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {story.description}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">Chủ đề: {story.category}</span>
                      <span className="font-bold text-[#1E3A8A] flex items-center gap-1 group-hover:translate-x-1 transition">
                        Bắt đầu nhập vai <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : !isCompleted ? (
          /* MÀN HÌNH ĐANG NHẬP VAI RA QUYẾT ĐỊNH */
          <div className="py-3 flex-1 overflow-y-auto space-y-4">
            {/* Thanh điều hướng & Điểm an toàn */}
            <div className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-[14px] border border-slate-200">
              <button
                onClick={() => setSelectedStory(null)}
                className="text-slate-600 hover:text-slate-900 font-bold flex items-center gap-1"
              >
                ← Đổi tình huống
              </button>
              
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-500">
                  Cảnh {currentSceneIdx + 1}/{selectedStory.scenes.length}
                </span>
                <div className="flex items-center gap-1 px-2.5 py-1 bg-white rounded-full border border-slate-200 font-extrabold shadow-2xs">
                  <ShieldCheck className={`w-3.5 h-3.5 ${safetyScore >= 70 ? 'text-emerald-600' : 'text-amber-500'}`} />
                  <span className={safetyScore >= 70 ? 'text-emerald-700' : 'text-amber-600'}>
                    Chỉ số An toàn: {safetyScore}%
                  </span>
                </div>
              </div>
            </div>

            {/* KHUNG TRUYỆN TRANH / HỘI THOẠI NHẬP VAI */}
            {(() => {
              const currentScene = selectedStory.scenes[currentSceneIdx];
              return (
                <div className="space-y-4">
                  {/* Bối cảnh tình huống */}
                  <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-[14px] text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-extrabold block">Bối cảnh xuất hiện:</strong>
                      <span>{currentScene.contextNote}</span>
                    </div>
                  </div>

                  {/* Panel truyện tranh: Lời thoại của nhân vật đối ứng */}
                  <div className="bg-gradient-to-br from-slate-50 to-blue-50/50 p-4 rounded-[20px] border-2 border-blue-200 shadow-sm relative">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-8 h-8 rounded-full bg-white text-lg flex items-center justify-center shadow-xs border border-blue-200">
                        {currentScene.avatar}
                      </span>
                      <div>
                        <div className="text-xs font-black text-[#1E3A8A]">
                          {currentScene.character}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          {currentScene.characterRole}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-white rounded-[16px] rounded-tl-xs border border-blue-100 shadow-2xs text-xs sm:text-sm text-slate-800 leading-relaxed font-semibold">
                      "{currentScene.dialogue}"
                    </div>
                  </div>

                  {/* CÁC LỰA CHỌN QUYẾT ĐỊNH CỦA BẠN */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-black text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                      <span>🎯 Lựa chọn hành động của em:</span>
                    </div>

                    {currentScene.choices.map((choice) => {
                      const isSelected = selectedChoice?.id === choice.id;
                      return (
                        <button
                          key={choice.id}
                          disabled={selectedChoice !== null}
                          onClick={() => handleChoose(choice)}
                          className={`w-full text-left p-3.5 rounded-[16px] border-2 transition text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 ${
                            isSelected
                              ? choice.isSafe
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm'
                                : 'bg-red-50 border-red-500 text-red-950 shadow-sm'
                              : selectedChoice
                              ? 'opacity-40 border-slate-200 bg-white text-slate-400'
                              : 'bg-white hover:bg-blue-50/50 border-slate-200 hover:border-[#1E3A8A] text-slate-800'
                          }`}
                        >
                          <span className="flex-1 leading-snug">{choice.text}</span>
                          {isSelected && (
                            <span className="shrink-0">
                              {choice.isSafe ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-600" />
                              )}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* PHẢN HỒI KẾT QUẢ & LỜI KHUYÊN NGAY TỨC THÌ */}
                  <AnimatePresence>
                    {selectedChoice && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`p-4 rounded-[18px] border-2 space-y-2 ${
                          selectedChoice.isSafe
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-red-50 border-red-300 text-red-950'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">
                            {selectedChoice.isSafe ? '🛡️' : '⚠️'}
                          </span>
                          <span className="font-black text-xs sm:text-sm">
                            {selectedChoice.feedback}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed font-medium">
                          <strong>Cảnh báo nghiệp vụ:</strong> {selectedChoice.advice}
                        </p>

                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={handleNextStep}
                            className="px-4 py-2 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold text-xs rounded-[12px] shadow-sm transition flex items-center gap-1.5"
                          >
                            <span>
                              {currentSceneIdx + 1 < selectedStory.scenes.length
                                ? 'Tiếp tục cảnh sau'
                                : 'Xem tổng kết tình huống'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })()}
          </div>
        ) : (
          /* MÀN HÌNH TỔNG KẾT KẾT QUẢ ROLE-PLAYING */
          <div className="py-4 flex-1 overflow-y-auto space-y-4">
            <div className="bg-gradient-to-br from-[#1E3A8A] to-indigo-900 text-white rounded-[22px] p-5 text-center shadow-lg border border-blue-400/30">
              <span className="text-4xl mb-2 block">
                {safetyScore >= 80 ? '🎖️' : safetyScore >= 50 ? '🛡️' : '🚨'}
              </span>
              <h3 className="text-lg font-black tracking-wide uppercase">
                {safetyScore >= 80
                  ? 'HIỆP SĨ AN TOÀN SỐ ĐÔNG GIANG'
                  : safetyScore >= 50
                  ? 'CẢNH GIÁC TỐT - CẦN RÈN LUYỆN THÊM'
                  : 'NGUY CƠ CAO - HÃY NHỚ KHÔNG MỘT MÌNH'}
              </h3>
              <p className="text-xs text-blue-200 mt-1">
                Tình huống: {selectedStory.title}
              </p>

              <div className="my-4 inline-block bg-white/10 backdrop-blur-xs px-5 py-2.5 rounded-[16px] border border-white/20">
                <span className="text-[11px] text-blue-200 uppercase font-bold block">Chỉ số An toàn đạt được</span>
                <span className="text-3xl font-black text-amber-300 font-mono">
                  {safetyScore} / 100
                </span>
              </div>

              <p className="text-xs font-semibold px-4 py-2 bg-white/15 rounded-[12px] max-w-lg mx-auto">
                {safetyScore >= 80
                  ? 'Em đã đưa ra những quyết định vô cùng sáng suốt, bảo vệ an toàn cho bản thân và bạn bè!'
                  : 'Em hãy ghi nhớ nguyên tắc: KHÔNG CHUYỂN TIỀN - KHÔNG GỬI ẢNH - BÁO CÔNG AN XÃ ĐÔNG GIANG (0252.6277106)!'}
              </p>
            </div>

            {/* Chi tiết từng quyết định của học sinh */}
            <div className="space-y-2.5">
              <span className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                Lịch sử các quyết định của em:
              </span>
              {decisionHistory.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-[14px] border text-xs ${
                    item.choice.isSafe
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                      : 'bg-red-50/70 border-red-200 text-red-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    {item.choice.isSafe ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-red-600" />
                    )}
                    <span>Cảnh {item.scene.step}: Lựa chọn của em</span>
                  </div>
                  <p className="font-semibold text-slate-800 pl-5">
                    "{item.choice.text}"
                  </p>
                  <p className="text-[11px] text-slate-600 pl-5 mt-1 italic">
                    → Lời khuyên: {item.choice.advice}
                  </p>
                </div>
              ))}
            </div>

            {/* Các nút hành động cuối */}
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={handleResetStory}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-[12px] transition flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Chơi lại tình huống này</span>
              </button>
              <button
                onClick={() => setSelectedStory(null)}
                className="flex-1 py-2.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold text-xs rounded-[12px] transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Chọn tình huống khác</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
