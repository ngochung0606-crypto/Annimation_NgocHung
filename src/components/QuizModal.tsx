import React, { useState, useEffect } from 'react';
import { QUIZ_QUESTIONS, QuizQuestion } from '../data/quizQuestions';
import { Timer, Award, CheckCircle2, XCircle, AlertTriangle, RotateCcw, ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSummary?: () => void;
  onOpenStory?: () => void;
}

const TOTAL_TIME_SECONDS = 600; // 10 phút = 600 giây

export const QuizModal: React.FC<QuizModalProps> = ({ isOpen, onClose, onOpenSummary, onOpenStory }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SECONDS);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showReview, setShowReview] = useState(false);

  // Reset quiz
  const handleResetQuiz = () => {
    setUserAnswers({});
    setCurrentIdx(0);
    setTimeLeft(TOTAL_TIME_SECONDS);
    setIsSubmitted(false);
    setShowReview(false);
  };

  // Timer countdown
  useEffect(() => {
    if (!isOpen || isSubmitted) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, isSubmitted]);

  if (!isOpen) return null;

  const currentQ: QuizQuestion = QUIZ_QUESTIONS[currentIdx];
  const answeredCount = Object.keys(userAnswers).length;

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isLowTime = timeLeft < 120; // Dưới 2 phút

  // Submit calculation
  const handleSelectAnswer = (qIndex: number, optionIdx: number) => {
    if (isSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [qIndex]: optionIdx
    }));
  };

  const handleFinishQuiz = () => {
    if (answeredCount < QUIZ_QUESTIONS.length) {
      if (!confirm(`Em mới trả lời ${answeredCount}/${QUIZ_QUESTIONS.length} câu. Em có chắc chắn muốn nộp bài ngay không?`)) {
        return;
      }
    }
    setIsSubmitted(true);
  };

  // Calculate score
  const correctCount = QUIZ_QUESTIONS.reduce((acc, q, idx) => {
    return userAnswers[idx] === q.correctAnswer ? acc + 1 : acc;
  }, 0);
  const percentage = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-[20px] max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto max-h-[94vh] flex flex-col">
        
        {/* HEADER CỦA BÀI THI */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="p-1.5 bg-[#1E3A8A] text-white rounded-[10px]">
                <Award className="w-4 h-4 text-amber-300" />
              </span>
              <h2 className="font-extrabold text-[#1E3A8A] text-sm sm:text-base">
                Kho Trắc Nghiệm An Ninh Số (30 Câu / 10 Phút)
              </h2>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Chiến dịch Không Một Mình 2026 • Đánh giá kỹ năng bảo vệ an toàn trên mạng
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onOpenStory && (
              <button
                onClick={onOpenStory}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-full border border-indigo-200 transition"
                title="Chuyển sang Truyện tranh tương tác nhập vai"
              >
                <span>🎮</span>
                <span>Truyện tranh tương tác</span>
              </button>
            )}

            {/* ĐỒNG HỒ ĐẾM NGƯỢC 10 PHÚT */}
            {!isSubmitted && (
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-black text-xs border ${
                  isLowTime
                    ? 'bg-red-50 text-red-600 border-red-300 animate-pulse'
                    : 'bg-blue-50 text-[#1E3A8A] border-blue-200'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center text-sm font-bold transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* NỘI DUNG CHÍNH: ĐANG LÀM BÀI HOẶC ĐÃ NỘP BÀI */}
        {!isSubmitted ? (
          <div className="py-3 flex-1 overflow-y-auto space-y-4">
            {/* Thanh tiến độ */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold">
                <span>
                  Câu <strong className="text-[#1E3A8A] font-extrabold">{currentIdx + 1}</strong> / {QUIZ_QUESTIONS.length}
                </span>
                <span>
                  Đã làm: <strong className="text-emerald-700">{answeredCount}</strong>/30 câu
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-linear-to-r from-[#1E3A8A] to-blue-500 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Khung câu hỏi */}
            <div className="bg-slate-50/80 rounded-[16px] p-4 border border-slate-200">
              <div className="flex items-start gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                  {currentIdx + 1}
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                  {currentQ.question}
                </p>
              </div>

              {/* Các phương án lựa chọn */}
              <div className="space-y-2 pt-1">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = userAnswers[currentIdx] === optIdx;
                  const letters = ['A', 'B', 'C', 'D'];
                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectAnswer(currentIdx, optIdx)}
                      className={`w-full text-left p-3 rounded-[12px] text-xs font-medium transition flex items-center gap-3 border ${
                        isSelected
                          ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-md shadow-blue-500/20'
                          : 'bg-white hover:bg-blue-50/60 text-slate-700 border-slate-200/90'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                          isSelected
                            ? 'bg-white text-[#1E3A8A]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {letters[optIdx]}
                      </span>
                      <span className="flex-1 leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bảng số thứ tự câu hỏi để nhảy nhanh */}
            <div className="bg-slate-50 p-2.5 rounded-[14px] border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Danh sách 30 câu (chọn để chuyển nhanh):
              </span>
              <div className="grid grid-cols-10 sm:grid-cols-15 gap-1">
                {QUIZ_QUESTIONS.map((_, idx) => {
                  const isAns = userAnswers[idx] !== undefined;
                  const isCurr = currentIdx === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentIdx(idx)}
                      className={`py-1 text-[10px] font-bold rounded-[6px] transition ${
                        isCurr
                          ? 'bg-[#1E3A8A] text-white ring-2 ring-blue-300'
                          : isAns
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-white hover:bg-slate-200 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* MÀN HÌNH KẾT QUẢ SAU KHI NỘP BÀI */
          <div className="py-3 flex-1 overflow-y-auto space-y-4">
            <div className="bg-gradient-to-br from-[#1E3A8A] via-blue-800 to-[#1E3A8A] text-white rounded-[18px] p-5 text-center shadow-lg border border-blue-400/30">
              <span className="text-3xl mb-1 block">
                {percentage >= 80 ? '🏆' : percentage >= 60 ? '🛡️' : '📖'}
              </span>
              <h3 className="text-lg font-black tracking-wide">
                KẾT QUẢ TRẮC NGHIỆM AN NINH SỐ
              </h3>
              <p className="text-xs text-blue-200 mt-0.5">
                Chiến dịch "Không Một Mình – Đông Giang 2026"
              </p>

              <div className="flex items-center justify-center gap-6 my-4">
                <div className="bg-white/10 backdrop-blur-xs px-4 py-2.5 rounded-[14px] border border-white/20">
                  <span className="text-[10px] text-blue-200 block uppercase font-bold">Điểm số</span>
                  <span className="text-2xl font-black text-amber-300">
                    {correctCount} / 30
                  </span>
                </div>
                <div className="bg-white/10 backdrop-blur-xs px-4 py-2.5 rounded-[14px] border border-white/20">
                  <span className="text-[10px] text-blue-200 block uppercase font-bold">Tỷ lệ chính xác</span>
                  <span className="text-2xl font-black text-white">
                    {percentage}%
                  </span>
                </div>
              </div>

              <div className="text-xs font-semibold px-4 py-2 rounded-[10px] bg-white/15 inline-block border border-white/20">
                {percentage >= 85
                  ? '🌟 Xuất sắc: Em đã nắm rất vững kiến thức và kỹ năng tự bảo vệ an toàn trên không gian mạng!'
                  : percentage >= 65
                  ? '👍 Khá tốt: Em đã có nhận thức an toàn số tốt, hãy xem lại các câu chưa đúng để hoàn thiện.'
                  : '⚠️ Cần ôn tập: Em hãy đọc lại tóm tắt cẩm nang và tài liệu chiến dịch để xử lý chính xác khi gặp sự cố.'}
              </div>
            </div>

            {/* Chi tiết đáp án từng câu */}
            {showReview && (
              <div className="space-y-3 pt-2">
                <h4 className="font-extrabold text-[#1E3A8A] text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Giải thích chi tiết 30 câu hỏi:</span>
                </h4>
                {QUIZ_QUESTIONS.map((q, idx) => {
                  const selectedOpt = userAnswers[idx];
                  const isCorrect = selectedOpt === q.correctAnswer;
                  return (
                    <div
                      key={q.id}
                      className={`p-3.5 rounded-[14px] border text-xs ${
                        isCorrect
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-rose-50/70 border-rose-200'
                      }`}
                    >
                      <div className="flex items-start gap-2 mb-1.5">
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <p className="font-bold text-slate-800 leading-snug">
                          Câu {idx + 1}: {q.question}
                        </p>
                      </div>

                      <div className="pl-6 space-y-1 text-slate-700">
                        <p>
                          <strong>Lựa chọn của em:</strong>{' '}
                          <span className={isCorrect ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                            {selectedOpt !== undefined ? q.options[selectedOpt] : 'Chưa trả lời'}
                          </span>
                        </p>
                        {!isCorrect && (
                          <p>
                            <strong>Đáp án đúng:</strong>{' '}
                            <span className="text-emerald-700 font-bold">
                              {q.options[q.correctAnswer]}
                            </span>
                          </p>
                        )}
                        <p className="text-slate-500 italic pt-1 border-t border-slate-200/60 mt-1">
                          💡 <strong>Căn cứ nghiệp vụ:</strong> {q.explanation}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* FOOTER ĐIỀU HƯỚNG VÀ NỘP BÀI */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
          {!isSubmitted ? (
            <>
              <button
                onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                className="py-2 px-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-bold text-xs rounded-[10px] transition flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Câu trước</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleFinishQuiz}
                  className="py-2.5 px-4 bg-linear-to-r from-[#1E3A8A] to-blue-600 hover:from-[#172554] hover:to-blue-700 text-white font-extrabold text-xs rounded-[12px] transition shadow-md shadow-blue-500/20 active:scale-95"
                >
                  Nộp Bài Thi
                </button>
              </div>

              <button
                onClick={() => setCurrentIdx((prev) => Math.min(QUIZ_QUESTIONS.length - 1, prev + 1))}
                disabled={currentIdx === QUIZ_QUESTIONS.length - 1}
                className="py-2 px-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-bold text-xs rounded-[10px] transition flex items-center gap-1"
              >
                <span>Câu sau</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => setShowReview(!showReview)}
                className="py-2 px-3 bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] font-bold text-xs rounded-[10px] transition flex items-center gap-1 border border-blue-200"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showReview ? 'Ẩn xem lại đáp án' : 'Xem chi tiết 30 đáp án'}</span>
              </button>

              <div className="flex items-center gap-2 ml-auto">
                {onOpenSummary && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenSummary();
                    }}
                    className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-[10px] transition"
                  >
                    Đọc tóm tắt cẩm nang
                  </button>
                )}
                <button
                  onClick={handleResetQuiz}
                  className="py-2 px-3 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold text-xs rounded-[10px] transition flex items-center gap-1 shadow-2xs"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Làm lại 30 câu</span>
                </button>
                <button
                  onClick={onClose}
                  className="py-2 px-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-[10px] transition"
                >
                  Đóng
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
