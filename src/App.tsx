import React, { useState, useEffect } from 'react';
import {
  Shield,
  Send,
  Trash2,
  Lock,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  FileText,
  Sparkles,
  Info,
  ExternalLink,
  BookOpen,
  Edit3,
  Eye,
  EyeOff,
  Check,
  X,
  MessageCircle,
  ShieldCheck,
  RefreshCw,
  Plus,
  RotateCcw,
  Save,
  FolderOpen,
  Award,
  Timer,
  Search,
  Clock,
  Printer,
  Download,
  Copy,
  Sun,
  Moon
} from 'lucide-react';
import { QuizModal } from './components/QuizModal';
import { InteractiveStoryModal } from './components/InteractiveStoryModal';
import { CampaignSummaryModal } from './components/CampaignSummaryCards';
import { AppIntroModal } from './components/AppIntroModal';
import { CAMPAIGN_SUMMARY_CARDS } from './data/campaignSummary';
import { motion, AnimatePresence } from 'framer-motion';

interface ReportItem {
  id: string;
  time: string;
  raw: string;
  translated: string;
  level: 'ĐỎ' | 'VÀNG' | 'XANH';
  action: string;
  status: string;
}

interface HandbookCard {
  id: string;
  title: string;
  level: 'ĐỎ' | 'VÀNG' | 'XANH';
  points: string[];
}

interface CampaignDocument {
  id: string;
  title: string;
  type: 'drive' | 'pdf' | 'doc' | 'link';
  url: string;
  description: string;
  date: string;
}

type AccountRole = 'owner' | 'staff';

interface CurrentUser {
  username: string;
  role: AccountRole;
  mustChangePassword: boolean;
}

interface StaffAccount {
  id: string | number;
  username: string;
  is_active: boolean;
  must_change_password: boolean;
  created_at: string;
}

interface ReportStats {
  total: number;
  last_30_days: number;
  red: number;
  yellow: number;
  green: number;
  pending: number;
}

function PasswordChangePanel({
  required,
  onChanged
}: {
  required: boolean;
  onChanged: () => void;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (newPassword.length < 14) {
      setError('Mật khẩu mới phải có ít nhất 14 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể đổi mật khẩu.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Đã đổi mật khẩu thành công.');
      onChanged();
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : 'Không thể đổi mật khẩu.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-[16px] p-4 border border-slate-200 space-y-3">
      <div>
        <h4 className="font-bold text-sm text-[#1E3A8A]">
          {required ? 'Đổi mật khẩu tạm thời' : 'Đổi mật khẩu'}
        </h4>
        <p className="text-[11px] text-slate-500 mt-1">
          Mật khẩu mới cần ít nhất 14 ký tự.
        </p>
      </div>
      <input
        type="password"
        autoComplete="current-password"
        required
        value={currentPassword}
        onChange={(event) => setCurrentPassword(event.target.value)}
        placeholder="Mật khẩu hiện tại"
        className="w-full bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs"
      />
      <input
        type="password"
        autoComplete="new-password"
        minLength={14}
        required
        value={newPassword}
        onChange={(event) => setNewPassword(event.target.value)}
        placeholder="Mật khẩu mới (ít nhất 14 ký tự)"
        className="w-full bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs"
      />
      <input
        type="password"
        autoComplete="new-password"
        minLength={14}
        required
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        placeholder="Nhập lại mật khẩu mới"
        className="w-full bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs"
      />
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      {success && <p role="status" className="text-xs text-emerald-700">{success}</p>}
      <button
        type="submit"
        disabled={isSaving}
        className="px-4 py-2 bg-[#1E3A8A] text-white text-xs font-bold rounded-[10px] disabled:opacity-50"
      >
        {isSaving ? 'Đang lưu...' : 'Lưu mật khẩu mới'}
      </button>
    </form>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'report' | 'chat' | 'handbook' | 'station'>('report');

  // Dark mode state - Tối ưu cho môi trường ánh sáng yếu, căng thẳng, bảo mật ban đêm
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('kmm_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const body = document.body;
    const root = document.documentElement;

    // Toggle 'dark' class trên body và root element
    body.classList.toggle('dark', isDarkMode);
    root.classList.toggle('dark', isDarkMode);

    // Cập nhật các biến CSS (CSS Variables) phù hợp môi trường căng thẳng, ánh sáng yếu
    if (isDarkMode) {
      root.style.setProperty('--bg-page', '#0b1120');
      root.style.setProperty('--bg-surface', '#1e293b');
      root.style.setProperty('--bg-surface-elevated', '#15203b');
      root.style.setProperty('--bg-input', '#0f172a');
      root.style.setProperty('--text-main', '#f8fafc');
      root.style.setProperty('--text-secondary', '#cbd5e1');
      root.style.setProperty('--text-muted', '#94a3b8');
      root.style.setProperty('--border-color', '#334155');
      root.style.setProperty('--border-subtle', '#1e293b');
      root.style.setProperty('--header-bg', '#1e293b');
      root.style.setProperty('--accent-color', '#60a5fa');
      localStorage.setItem('kmm_theme', 'dark');
    } else {
      root.style.setProperty('--bg-page', '#f8fafc');
      root.style.setProperty('--bg-surface', '#ffffff');
      root.style.setProperty('--bg-surface-elevated', '#f1f5f9');
      root.style.setProperty('--bg-input', '#fafafa');
      root.style.setProperty('--text-main', '#0f172a');
      root.style.setProperty('--text-secondary', '#334155');
      root.style.setProperty('--text-muted', '#64748b');
      root.style.setProperty('--border-color', '#e2e8f0');
      root.style.setProperty('--border-subtle', '#f1f5f9');
      root.style.setProperty('--header-bg', '#ffffff');
      root.style.setProperty('--accent-color', '#1e3a8a');
      localStorage.setItem('kmm_theme', 'light');
    }
  }, [isDarkMode]);
  
  // Tab 1 state: Gửi tin báo
  const [reportInput, setReportInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<ReportItem | null>(null);

  // Chat state (Trợ lý ảo tự xóa lịch sử - định dạng bong bóng)
  const [chatMessage, setChatMessage] = useState('');
  const [chatReply, setChatReply] = useState<string | null>(null);
  const [lastQuestion, setLastQuestion] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [autoPurgeNotice, setAutoPurgeNotice] = useState(false);
  const [chatCountdown, setChatCountdown] = useState<number | null>(null);

  // Tự động kích hoạt đếm ngược tự hủy sau khi Trợ lý ảo trả lời xong hội thoại (bảo mật 100%, người sau không thấy)
  useEffect(() => {
    if (chatReply) {
      setChatCountdown(25); // 25 giây để người dùng kịp đọc câu trả lời
    } else {
      setChatCountdown(null);
    }
  }, [chatReply]);

  useEffect(() => {
    if (chatCountdown === null) return;
    if (chatCountdown <= 0) {
      // Tự động xóa sạch hoàn toàn tin nhắn
      setChatReply(null);
      setLastQuestion('');
      setChatMessage('');
      setChatCountdown(null);
      setAutoPurgeNotice(true);
      setTimeout(() => setAutoPurgeNotice(false), 2500);
      return;
    }
    const timer = setTimeout(() => {
      setChatCountdown(prev => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearTimeout(timer);
  }, [chatCountdown]);

  // Cẩm nang & Tri thức Trợ lý ảo do quản trị viên cập nhật
  const [handbookCards, setHandbookCards] = useState<HandbookCard[]>([]);
  const [handbookNotes, setHandbookNotes] = useState<string>('');
  const [isSavingHandbook, setIsSavingHandbook] = useState(false);
  const [handbookSaveSuccess, setHandbookSaveSuccess] = useState('');

  // Quản lý danh mục tài liệu & cẩm nang (Thêm, Sửa, Xóa, Cập nhật)
  const [documents, setDocuments] = useState<CampaignDocument[]>([]);
  const [isEditingDocModalOpen, setIsEditingDocModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<CampaignDocument | null>(null);
  const [docFormTitle, setDocFormTitle] = useState('');
  const [docFormType, setDocFormType] = useState<'drive' | 'pdf' | 'doc' | 'link'>('drive');
  const [docFormUrl, setDocFormUrl] = useState('');
  const [docFormDesc, setDocFormDesc] = useState('');
  const [isDocSaving, setIsDocSaving] = useState(false);

  // Modal chỉnh sửa thẻ cẩm nang & ghi chú trực tiếp
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);

  // Chế độ Quản lý tài liệu (Sửa/Xóa trực tiếp)
  const [manageMode, setManageMode] = useState(false);
  const [isQuickAuthOpen, setIsQuickAuthOpen] = useState(false);
  const [quickAuthUsername, setQuickAuthUsername] = useState('');
  const [quickAuthPassword, setQuickAuthPassword] = useState('');
  const [showQuickAuthPassword, setShowQuickAuthPassword] = useState(false);
  const [quickAuthError, setQuickAuthError] = useState('');
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Tab 4 state: Quản trị viên
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [adminSubTab, setAdminSubTab] = useState<'reports' | 'handbook' | 'accounts' | 'password'>('reports');
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([]);
  const [staffStats, setStaffStats] = useState<ReportStats | null>(null);
  const [staffStatsError, setStaffStatsError] = useState('');
  const [newStaffUsername, setNewStaffUsername] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [accountNotice, setAccountNotice] = useState('');
  const [accountError, setAccountError] = useState('');

  // Quản lý Xem & Sửa tin báo
  const [viewingReport, setViewingReport] = useState<ReportItem | null>(null);
  const [editingReport, setEditingReport] = useState<ReportItem | null>(null);
  const [editLevel, setEditLevel] = useState<'ĐỎ' | 'VÀNG' | 'XANH'>('ĐỎ');
  const [editStatus, setEditStatus] = useState('Chờ xử lý');
  const [editAction, setEditAction] = useState('');

  // Quản lý Sửa / Thêm thẻ Cẩm nang trong tài khoản quản trị
  const [editingCard, setEditingCard] = useState<HandbookCard | null>(null);
  const [isAddingNewCard, setIsAddingNewCard] = useState(false);
  const [cardTitle, setCardTitle] = useState('');
  const [cardLevel, setCardLevel] = useState<'ĐỎ' | 'VÀNG' | 'XANH'>('ĐỎ');
  const [cardPointsText, setCardPointsText] = useState('');
  
  // Kho trắc nghiệm 30 câu / 10 phút, Truyện tranh tương tác & Thẻ tóm tắt tài liệu chiến dịch
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isStoryOpen, setIsStoryOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [showInlineSummary, setShowInlineSummary] = useState(false);
  const [isIntroOpen, setIsIntroOpen] = useState(false);

  // Phản hồi gửi tin tức thì (<0.3s) và dọn sạch trên máy
  const [fastSentNotice, setFastSentNotice] = useState(false);

  // Quản lý Split-screen Dashboard và Auto-lock Trạm Trực ban
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [reportFilter, setReportFilter] = useState<'ALL' | 'ĐỎ' | 'VÀNG' | 'XANH'>('ALL');
  const [reportSearchTerm, setReportSearchTerm] = useState('');
  const [isScreenLocked, setIsScreenLocked] = useState(false);
  const [unlockUsername, setUnlockUsername] = useState('');
  const [unlockPassword, setUnlockPassword] = useState('');
  const [showUnlockPassword, setShowUnlockPassword] = useState(false);
  const [unlockError, setUnlockError] = useState('');

  // Trạng thái in ấn hồ sơ nghiệp vụ trực ban & Modal xem trước văn bản
  const [printableReport, setPrintableReport] = useState<ReportItem | null>(null);
  const [printNotice, setPrintNotice] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState<ReportItem | null>(null);
  const [copyDocSuccess, setCopyDocSuccess] = useState(false);

  const authenticateAdmin = async (username: string, password: string) => {
    const response = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    return response.json();
  };

  const applyAuthenticatedUser = (user?: CurrentUser) => {
    if (!user) return;
    if (user.role === 'staff') {
      setReports([]);
      setSelectedReportId(null);
      setViewingReport(null);
      setEditingReport(null);
      setShowPrintModal(null);
      setManageMode(false);
      setStaffAccounts([]);
      setTemporaryPassword('');
      setAccountNotice('');
      setAccountError('');
    }
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handlePasswordChanged = () => {
    setCurrentUser((user) => user ? { ...user, mustChangePassword: false } : user);
  };

  const clearAuthenticatedState = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setReports([]);
    setStaffStats(null);
    setStaffStatsError('');
    setStaffAccounts([]);
    setTemporaryPassword('');
    setViewingReport(null);
    setEditingReport(null);
    setShowPrintModal(null);
    setPrintableReport(null);
    setSelectedReportId(null);
    setManageMode(false);
  };

  const createStaffAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    setAccountError('');
    setAccountNotice('');
    setTemporaryPassword('');
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: newStaffUsername })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể tạo tài khoản.');
      setNewStaffUsername('');
      setTemporaryPassword(result.temporaryPassword);
      setAccountNotice(`Đã tạo tài khoản ${result.user.username}. Hãy chuyển mật khẩu tạm thời cho cán bộ qua kênh an toàn.`);
      await fetchStaffAccounts();
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : 'Không thể tạo tài khoản.');
    }
  };

  const changeStaffStatus = async (account: StaffAccount) => {
    setAccountError('');
    setAccountNotice('');
    try {
      const response = await fetch(`/api/admin/users/${account.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !account.is_active })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể cập nhật tài khoản.');
      setAccountNotice(`Đã ${account.is_active ? 'khóa' : 'mở khóa'} tài khoản ${account.username}.`);
      await fetchStaffAccounts();
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : 'Không thể cập nhật tài khoản.');
    }
  };

  const resetStaffPassword = async (account: StaffAccount) => {
    setAccountError('');
    setAccountNotice('');
    setTemporaryPassword('');
    try {
      const response = await fetch(`/api/admin/users/${account.id}/reset-password`, { method: 'POST' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể đặt lại mật khẩu.');
      setTemporaryPassword(result.temporaryPassword);
      setAccountNotice(`Đã đặt lại mật khẩu cho ${account.username}. Hãy chuyển mật khẩu tạm thời qua kênh an toàn.`);
      await fetchStaffAccounts();
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : 'Không thể đặt lại mật khẩu.');
    }
  };

  const endAdminSession = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch (err) {
      console.error('Lỗi đăng xuất quản trị:', err);
    } finally {
      clearAuthenticatedState();
      setAdminUsername('');
      setAdminPassword('');
    }
  };

  useEffect(() => {
    fetch('/api/admin/session')
      .then((response) => response.json())
      .then((data) => {
        if (data.authenticated === true && (data.role === 'owner' || data.role === 'staff')) {
          applyAuthenticatedUser({
            username: data.username,
            role: data.role,
            mustChangePassword: data.mustChangePassword === true
          });
        } else {
          setIsAuthenticated(false);
          setCurrentUser(null);
        }
      })
      .catch((err) => console.error('Lỗi kiểm tra phiên quản trị:', err));
  }, []);

  // Tự động xóa lịch sử hội thoại khi chuyển tab hoặc đóng trình duyệt (Incognito by default)
  useEffect(() => {
    if (activeTab !== 'chat') {
      setChatReply(null);
      setChatMessage('');
      setLastQuestion('');
      setChatCountdown(null);
    }
  }, [activeTab]);

  useEffect(() => {
    const handleClearSession = () => {
      setChatReply(null);
      setChatMessage('');
      setLastQuestion('');
      setChatCountdown(null);
    };
    window.addEventListener('beforeunload', handleClearSession);
    return () => window.removeEventListener('beforeunload', handleClearSession);
  }, []);

  // Tải danh sách tin báo từ máy chủ (gửi thẳng về admin)
  const fetchReports = async () => {
    if (currentUser?.role !== 'owner') return;
    setIsLoadingReports(true);
    try {
      const res = await fetch('/api/reports');
      if (res.status === 401) {
        clearAuthenticatedState();
        return;
      }
      if (!res.ok) throw new Error('Không thể tải tin báo.');
      const data = await res.json();
      if (data.reports) {
        setReports(data.reports);
      }
    } catch (err) {
      console.error('Lỗi tải tin báo:', err);
    } finally {
      setIsLoadingReports(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && currentUser?.role === 'owner' && !currentUser.mustChangePassword) {
      fetchReports();
    }
  }, [isAuthenticated, currentUser?.role, currentUser?.mustChangePassword]);

  useEffect(() => {
    if (!isAuthenticated || isScreenLocked || currentUser?.role !== 'owner' || currentUser.mustChangePassword) return;
    const interval = window.setInterval(fetchReports, 15000);
    return () => window.clearInterval(interval);
  }, [isAuthenticated, isScreenLocked, currentUser?.role, currentUser?.mustChangePassword]);

  const fetchStaffStats = async () => {
    setStaffStatsError('');
    try {
      const response = await fetch('/api/admin/stats');
      if (response.status === 401) {
        clearAuthenticatedState();
        return;
      }
      if (!response.ok) throw new Error('Không thể tải thống kê.');
      setStaffStats(await response.json());
    } catch (error) {
      console.error('Lỗi tải thống kê tổng hợp:', error);
      setStaffStatsError(error instanceof Error ? error.message : 'Không thể tải thống kê.');
    }
  };

  const fetchStaffAccounts = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.status === 401) {
        clearAuthenticatedState();
        return;
      }
      if (!response.ok) throw new Error('Không thể tải danh sách tài khoản.');
      const data = await response.json();
      setStaffAccounts(data.users);
    } catch (error) {
      console.error('Lỗi tải tài khoản phụ:', error);
      setAccountError(error instanceof Error ? error.message : 'Không thể tải danh sách tài khoản.');
    }
  };

  useEffect(() => {
    if (isAuthenticated && currentUser?.role === 'staff' && !currentUser.mustChangePassword) {
      void fetchStaffStats();
    }
  }, [isAuthenticated, currentUser?.role, currentUser?.mustChangePassword]);

  useEffect(() => {
    if (isAuthenticated && currentUser?.role === 'owner' && !currentUser.mustChangePassword && adminSubTab === 'accounts') {
      void fetchStaffAccounts();
    }
  }, [isAuthenticated, currentUser?.role, currentUser?.mustChangePassword, adminSubTab]);

  // Tự động chọn tin báo đầu tiên cho Split-screen trên máy tính
  useEffect(() => {
    if (reports.length > 0 && !selectedReportId) {
      setSelectedReportId(reports[0].id);
    }
  }, [reports, selectedReportId]);

  // Bộ đếm thời gian tự động khóa màn hình quản trị sau 3 phút (180 giây) không thao tác (Auto-lock)
  useEffect(() => {
    if (!isAuthenticated || isScreenLocked || currentUser?.role !== 'owner') return;

    let timer: number;

    const resetInactivity = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        void endAdminSession();
        setIsScreenLocked(true);
      }, 180000); // 3 phút = 180 giây
    };

    const userActivityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    userActivityEvents.forEach((evt) => window.addEventListener(evt, resetInactivity));

    resetInactivity();

    return () => {
      window.clearTimeout(timer);
      userActivityEvents.forEach((evt) => window.removeEventListener(evt, resetInactivity));
    };
  }, [isAuthenticated, isScreenLocked, currentUser?.role]);

  // Mở khóa màn hình Trực ban
  const handleUnlockScreen = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError('');
    try {
      const data = await authenticateAdmin(unlockUsername, unlockPassword);
      if (data.success) {
        applyAuthenticatedUser(data.user);
        setIsScreenLocked(false);
        setUnlockUsername('');
        setUnlockPassword('');
      } else {
        setUnlockError('Tên đăng nhập hoặc mật khẩu không chính xác!');
      }
    } catch (err) {
      setUnlockError('Không thể kết nối máy chủ.');
    }
  };

  // Xử lý gửi tin báo (gửi thẳng về admin) với phản hồi tức thì <0.3s & rung haptic
  const handleSubmitReport = async () => {
    const rawContent = reportInput.trim();
    if (!rawContent) return;

    // Rung nhẹ haptic trên điện thoại thông minh (nếu hỗ trợ)
    if (navigator.vibrate) {
      try {
        navigator.vibrate([40, 60, 40]);
      } catch (e) {
        // Bỏ qua nếu trình duyệt không hỗ trợ
      }
    }

    // Làm sạch ngay lập tức ô nhập liệu (< 0.1s) để bảo vệ dấu vết trên máy học sinh
    setReportInput('');
    setFastSentNotice(true);
    setIsSubmitting(true);
    setSubmittedReport(null);

    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: rawContent })
      });
      const data = await res.json();
      if (data.report) {
        setSubmittedReport(data.report);
        setReports(prev => [data.report, ...prev]);
        setSelectedReportId(data.report.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setFastSentNotice(false), 5000);
    }
  };

  // Tải dữ liệu Cẩm nang do Quản trị viên cập nhật & danh mục tài liệu
  const fetchHandbook = async () => {
    try {
      const res = await fetch('/api/handbook');
      const data = await res.json();
      if (data.cards) {
        setHandbookCards(data.cards);
        setHandbookNotes(data.customNotes || '');
      }
      if (data.documents) {
        setDocuments(data.documents);
      }
    } catch (err) {
      console.error('Lỗi tải cẩm nang & tài liệu:', err);
    }
  };

  useEffect(() => {
    fetchHandbook();
  }, []);

  // Trợ lý ảo AI trả lời trong các nội dung cẩm nang do quản trị viên cập nhật, chỉ đúng 1 câu duy nhất
  const handleAskAssistant = async (customPrompt?: string) => {
    const query = (typeof customPrompt === 'string' ? customPrompt : chatMessage).trim();
    if (!query) return;
    setIsChatLoading(true);
    setChatReply(null);
    setLastQuestion(query);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query })
      });
      const data = await res.json();
      setChatReply(data.reply || 'Em hoàn toàn không có lỗi, hãy lập tức chặn tài khoản kẻ xấu, tuyệt đối không chuyển tiền và để các chú Công an xã Đông Giang bảo vệ em.');
      setChatMessage('');
    } catch (err) {
      setChatReply('Em hoàn toàn không có lỗi, hãy lập tức chặn kẻ đe dọa, tuyệt đối không chuyển tiền hay gửi ảnh và liên hệ ngay Công an xã Đông Giang để được bảo vệ kịp thời.');
    } finally {
      setIsChatLoading(false);
    }
  };

  // Tự động xóa lịch sử đọc tài liệu & phiên làm việc
  const handlePurgeHistory = () => {
    setChatReply(null);
    setChatMessage('');
    setLastQuestion('');
    setChatCountdown(null);
    setSubmittedReport(null);
    setReportInput('');
    setAutoPurgeNotice(true);
    setTimeout(() => setAutoPurgeNotice(false), 3000);
  };

  // Quản trị viên lưu Cẩm nang, Tài liệu & Huấn luyện Trợ lý ảo
  const handleSaveHandbookToServer = async (
    cardsToSave = handbookCards,
    notesToSave = handbookNotes,
    docsToSave = documents
  ) => {
    setIsSavingHandbook(true);
    setHandbookSaveSuccess('');
    try {
      const res = await fetch('/api/handbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cards: cardsToSave,
          customNotes: notesToSave,
          documents: docsToSave
        })
      });
      const data = await res.json();
      if (data.success) {
        setHandbookCards(cardsToSave);
        setHandbookNotes(notesToSave);
        if (data.data?.documents) setDocuments(data.data.documents);
        setHandbookSaveSuccess('Đã cập nhật tài liệu & cẩm nang, đồng bộ tri thức cho Trợ lý ảo thành công!');
        setTimeout(() => setHandbookSaveSuccess(''), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingHandbook(false);
    }
  };

  // Xác thực quyền quản trị nhanh để thêm/sửa/xóa tài liệu và cẩm nang
  const requireAuth = (action: () => void) => {
    if (isAuthenticated) {
      if (currentUser?.role === 'owner' && !currentUser.mustChangePassword) action();
    } else {
      setPendingAction(() => action);
      setQuickAuthUsername('');
      setQuickAuthPassword('');
      setQuickAuthError('');
      setIsQuickAuthOpen(true);
    }
  };

  const handleQuickAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickAuthError('');
    try {
      const data = await authenticateAdmin(quickAuthUsername, quickAuthPassword);
      if (data.success) {
        const user: CurrentUser | undefined = data.user;
        applyAuthenticatedUser(user);
        if (user?.role !== 'owner' || user.mustChangePassword) {
          setQuickAuthError('Tài khoản này không có quyền quản lý cẩm nang.');
          setPendingAction(null);
          return;
        }
        setManageMode(true);
        setIsQuickAuthOpen(false);
        setQuickAuthUsername('');
        setQuickAuthPassword('');
        if (pendingAction) {
          pendingAction();
          setPendingAction(null);
        }
      } else {
        setQuickAuthError('Tên đăng nhập hoặc mật khẩu không chính xác!');
      }
    } catch (err) {
      setQuickAuthError('Không thể kết nối máy chủ quản trị.');
    }
  };

  // QUẢN LÝ TÀI LIỆU (THÊM / SỬA / XÓA)
  const handleOpenAddDoc = () => {
    requireAuth(() => {
      setEditingDoc(null);
      setDocFormTitle('');
      setDocFormType('drive');
      setDocFormUrl('');
      setDocFormDesc('');
      setIsEditingDocModalOpen(true);
    });
  };

  const handleOpenEditDoc = (doc: CampaignDocument) => {
    requireAuth(() => {
      setEditingDoc(doc);
      setDocFormTitle(doc.title);
      setDocFormType(doc.type);
      setDocFormUrl(doc.url);
      setDocFormDesc(doc.description);
      setIsEditingDocModalOpen(true);
    });
  };

  const handleSaveDocModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFormTitle.trim() || !docFormUrl.trim()) return;
    setIsDocSaving(true);
    try {
      if (editingDoc) {
        const res = await fetch(`/api/documents/${editingDoc.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: docFormTitle,
            type: docFormType,
            url: docFormUrl,
            description: docFormDesc
          })
        });
        const data = await res.json();
        if (data.documents) {
          setDocuments(data.documents);
        }
      } else {
        const res = await fetch('/api/documents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: docFormTitle,
            type: docFormType,
            url: docFormUrl,
            description: docFormDesc
          })
        });
        const data = await res.json();
        if (data.documents) {
          setDocuments(data.documents);
        }
      }
      setIsEditingDocModalOpen(false);
      setHandbookSaveSuccess(editingDoc ? 'Đã cập nhật thông tin tài liệu!' : 'Đã thêm tài liệu mới thành công!');
      setTimeout(() => setHandbookSaveSuccess(''), 3500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDocSaving(false);
    }
  };

  const handleDeleteDoc = (docId: string, docTitleStr: string) => {
    requireAuth(async () => {
      if (!window.confirm(`Đồng chí có chắc chắn muốn xóa tài liệu "${docTitleStr}" không?`)) return;
      try {
        const res = await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.documents) {
          setDocuments(data.documents);
          setHandbookSaveSuccess(`Đã xóa tài liệu "${docTitleStr}"!`);
          setTimeout(() => setHandbookSaveSuccess(''), 3500);
        }
      } catch (err) {
        console.error(err);
      }
    });
  };

  // QUẢN LÝ THẺ CẨM NANG TRỰC TIẾP (THÊM / SỬA / XÓA)
  const handleOpenAddCardDirect = () => {
    requireAuth(() => {
      setEditingCard(null);
      setIsAddingNewCard(true);
      setCardTitle('');
      setCardLevel('ĐỎ');
      setCardPointsText('');
      setIsCardModalOpen(true);
    });
  };

  const handleOpenEditCardDirect = (card: HandbookCard) => {
    requireAuth(() => {
      setEditingCard(card);
      setIsAddingNewCard(false);
      setCardTitle(card.title);
      setCardLevel(card.level);
      setCardPointsText(card.points.join('\n'));
      setIsCardModalOpen(true);
    });
  };

  const handleSaveCardModal = () => {
    if (!cardTitle.trim()) return;
    const points = cardPointsText
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    let updatedList: HandbookCard[] = [];
    if (editingCard) {
      updatedList = handbookCards.map(c =>
        c.id === editingCard.id
          ? { ...c, title: cardTitle.trim(), level: cardLevel, points }
          : c
      );
    } else {
      const newCard: HandbookCard = {
        id: `hb-${Date.now().toString().slice(-4)}`,
        title: cardTitle.trim(),
        level: cardLevel,
        points: points.length ? points : ['Hướng dẫn phòng ngừa an toàn theo quy định.']
      };
      updatedList = [...handbookCards, newCard];
    }

    setEditingCard(null);
    setIsAddingNewCard(false);
    setIsCardModalOpen(false);
    handleSaveHandbookToServer(updatedList, handbookNotes, documents);
  };

  const handleDeleteCardDirect = (card: HandbookCard) => {
    requireAuth(() => {
      if (!window.confirm(`Đồng chí có chắc chắn muốn xóa chuyên đề "${card.title}" không?`)) return;
      const updated = handbookCards.filter(c => c.id !== card.id);
      handleSaveHandbookToServer(updated, handbookNotes, documents);
    });
  };

  // Khôi phục Cẩm nang chuẩn Chiến dịch 2026
  const handleResetHandbook = async () => {
    setIsSavingHandbook(true);
    try {
      const res = await fetch('/api/handbook/reset', { method: 'POST' });
      const data = await res.json();
      if (data.data) {
        setHandbookCards(data.data.cards);
        setHandbookNotes(data.data.customNotes);
        setHandbookSaveSuccess('Đã khôi phục cẩm nang chuẩn và đồng bộ Trợ lý ảo!');
        setTimeout(() => setHandbookSaveSuccess(''), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingHandbook(false);
    }
  };

  // Quản lý thẻ cẩm nang: Mở form sửa
  const handleStartEditCard = (card: HandbookCard) => {
    setEditingCard(card);
    setIsAddingNewCard(false);
    setCardTitle(card.title);
    setCardLevel(card.level);
    setCardPointsText(card.points.join('\n'));
  };

  // Mở form thêm thẻ mới
  const handleStartNewCard = () => {
    setEditingCard(null);
    setIsAddingNewCard(true);
    setCardTitle('');
    setCardLevel('ĐỎ');
    setCardPointsText('');
  };

  // Lưu thẻ Cẩm nang
  const handleSaveCard = () => {
    if (!cardTitle.trim()) return;
    const points = cardPointsText
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    let updatedList: HandbookCard[] = [];
    if (editingCard) {
      updatedList = handbookCards.map(c =>
        c.id === editingCard.id
          ? { ...c, title: cardTitle.trim(), level: cardLevel, points }
          : c
      );
    } else {
      const newCard: HandbookCard = {
        id: `hb-${Date.now().toString().slice(-4)}`,
        title: cardTitle.trim(),
        level: cardLevel,
        points: points.length ? points : ['Hướng dẫn phòng ngừa an toàn theo quy định.']
      };
      updatedList = [...handbookCards, newCard];
    }

    setEditingCard(null);
    setIsAddingNewCard(false);
    handleSaveHandbookToServer(updatedList, handbookNotes);
  };

  // Xóa thẻ cẩm nang
  const handleDeleteCard = (cardId: string) => {
    const updated = handbookCards.filter(c => c.id !== cardId);
    handleSaveHandbookToServer(updated, handbookNotes);
  };

  // Đăng nhập Trạm trực ban (Không hiển thị mật khẩu)
  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    try {
      const data = await authenticateAdmin(adminUsername, adminPassword);
      if (data.success) {
        applyAuthenticatedUser(data.user);
        setAdminUsername('');
        setAdminPassword('');
        // Xóa hoàn toàn mọi lịch sử chat trước đó khi đăng nhập quản trị
        setChatReply(null);
        setChatMessage('');
        setLastQuestion('');
        setChatCountdown(null);
      } else {
        setAdminError('Tên đăng nhập hoặc mật khẩu không chính xác!');
      }
    } catch (err) {
      setAdminError('Không thể kết nối máy chủ quản trị.');
    }
  };

  // Tính năng SỬA tin báo
  const handleStartEdit = (report: ReportItem) => {
    setEditingReport(report);
    setEditLevel(report.level);
    setEditStatus(report.status);
    setEditAction(report.action);
  };

  const handleSaveEdit = async () => {
    if (!editingReport) return;
    try {
      const res = await fetch(`/api/reports/${editingReport.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level: editLevel,
          status: editStatus,
          action: editAction
        })
      });
      const data = await res.json();
      if (data.success) {
        setReports(prev => prev.map(r => r.id === editingReport.id ? data.report : r));
        setEditingReport(null);
      }
    } catch (err) {
      console.error('Lỗi khi sửa tin báo:', err);
    }
  };

  // Tính năng XÓA tin báo
  const handleDeleteReport = async (id: string) => {
    if (!confirm(`Xác nhận xóa hoàn toàn tin báo #${id}?`)) return;
    try {
      const res = await fetch(`/api/reports/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setReports(prev => prev.filter(r => r.id !== id));
        if (viewingReport?.id === id) setViewingReport(null);
      }
    } catch (err) {
      console.error('Lỗi xóa tin báo:', err);
    }
  };

  // Tạo nội dung văn bản chuẩn hành chính Công an Xã Đông Giang
  const generateDossierHtml = (report: ReportItem) => {
    const docDate = new Date();
    const day = String(docDate.getDate()).padStart(2, '0');
    const month = String(docDate.getMonth() + 1).padStart(2, '0');
    const year = docDate.getFullYear();

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Phiếu Tiếp Nhận & Xử Lý Tin Báo #${report.id} - Công An Xã Đông Giang</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 20mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 13pt;
      line-height: 1.45;
      color: #000000;
      background: #ffffff;
      margin: 0;
      padding: 15px;
    }
    .header-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
    }
    .header-table td {
      vertical-align: top;
      text-align: center;
    }
    .org-main {
      font-weight: bold;
      font-size: 11pt;
      text-transform: uppercase;
    }
    .org-unit {
      font-weight: bold;
      font-size: 12pt;
      text-transform: uppercase;
      text-decoration: underline;
    }
    .national-title {
      font-weight: bold;
      font-size: 12pt;
      text-transform: uppercase;
    }
    .national-motto {
      font-weight: bold;
      font-size: 11.5pt;
    }
    .divider {
      border-top: 1px solid #000;
      width: 50%;
      margin: 3px auto 0 auto;
    }
    .doc-date {
      font-style: italic;
      font-size: 11pt;
      margin-top: 5px;
      text-align: center;
    }
    .title-block {
      text-align: center;
      margin: 20px 0 16px 0;
    }
    .doc-title {
      font-weight: bold;
      font-size: 15pt;
      text-transform: uppercase;
      margin: 0;
    }
    .doc-subtitle {
      font-style: italic;
      font-size: 11pt;
      margin-top: 4px;
    }
    .meta-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14px;
      border: 1px solid #000;
    }
    .meta-table td {
      padding: 6px 10px;
      border: 1px solid #000;
      font-size: 12pt;
    }
    .meta-label {
      font-weight: bold;
      width: 25%;
      background-color: #f3f4f6;
    }
    .badge {
      display: inline-block;
      font-weight: bold;
      padding: 2px 8px;
      border: 1.5px solid #000;
      font-size: 11pt;
    }
    .section-head {
      font-weight: bold;
      font-size: 12pt;
      text-transform: uppercase;
      margin-top: 14px;
      margin-bottom: 6px;
    }
    .box-content {
      border: 1px solid #000;
      padding: 10px 14px;
      font-size: 12pt;
      line-height: 1.5;
      background: #fafafa;
      margin-bottom: 12px;
      min-height: 48px;
    }
    .signatures {
      width: 100%;
      margin-top: 25px;
      border-collapse: collapse;
      page-break-inside: avoid;
    }
    .signatures td {
      width: 50%;
      text-align: center;
      vertical-align: top;
      font-size: 12pt;
    }
    .sign-space {
      height: 70px;
    }
  </style>
</head>
<body>
  <table class="header-table">
    <tr>
      <td style="width: 45%;">
        <div class="org-main">CÔNG AN TỈNH LÂM ĐỒNG</div>
        <div class="org-unit">CÔNG AN XÃ ĐÔNG GIANG</div>
        <div style="font-size: 10.5pt; margin-top: 4px;">Số: <strong>${report.id}</strong>/PXT-CADG</div>
        <div class="divider" style="width: 35%;"></div>
      </td>
      <td style="width: 55%;">
        <div class="national-title">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div class="national-motto">Độc lập - Tự do - Hạnh phúc</div>
        <div class="divider" style="width: 50%;"></div>
        <div class="doc-date">Đông Giang, ngày ${day} tháng ${month} năm ${year}</div>
      </td>
    </tr>
  </table>

  <div class="title-block">
    <div class="doc-title">PHIẾU TIẾP NHẬN &amp; XỬ LÝ TIN BÁO TỐ GIÁC</div>
    <div class="doc-subtitle">(Hệ thống Phản ứng Nhanh Phòng chống Lừa đảo Trực tuyến Học đường 24/7)</div>
  </div>

  <table class="meta-table">
    <tr>
      <td class="meta-label">Mã tin báo:</td>
      <td style="width: 30%;"><strong>#${report.id}</strong></td>
      <td class="meta-label">Mức độ rủi ro:</td>
      <td style="width: 30%;">
        <span class="badge" style="border-color: ${report.level === 'ĐỎ' ? '#dc2626' : report.level === 'VÀNG' ? '#d97706' : '#059669'}; color: ${report.level === 'ĐỎ' ? '#dc2626' : report.level === 'VÀNG' ? '#d97706' : '#059669'};">
          MỨC ${report.level}
        </span>
      </td>
    </tr>
    <tr>
      <td class="meta-label">Thời gian nhận:</td>
      <td>${report.time}</td>
      <td class="meta-label">Tình trạng hồ sơ:</td>
      <td><strong>${report.status}</strong></td>
    </tr>
    <tr>
      <td class="meta-label">Kênh tiếp nhận:</td>
      <td colspan="3">Kênh gửi tin phản ứng nhanh ẩn danh (Học sinh / Phụ huynh trường THCS &amp; THPT Đông Giang)</td>
    </tr>
  </table>

  <div class="section-head">I. NỘI DUNG TIN BÁO NGUYÊN VĂN (LỜI TRÌNH BÁO TỪ HỌC SINH/NGƯỜI DÂN)</div>
  <div class="box-content">
    <em>"${report.raw}"</em>
  </div>

  <div class="section-head">II. DỊCH NGHĨA THUẬT NGỮ &amp; ĐÁNH GIÁ NGUY CƠ AI</div>
  <div class="box-content" style="background: #f0f7ff;">
    ${report.translated}
  </div>

  <div class="section-head">III. PHƯƠNG ÁN XỬ LÝ &amp; CHỈ ĐẠO CỦA CÁN BỘ TRỰC BAN</div>
  <div class="box-content" style="background: #fefce8; border: 1.5px solid #000; font-weight: bold;">
    ${report.action || 'Khẩn trương liên hệ hỗ trợ tâm lý nạn nhân, sao lưu chứng cứ điện tử, báo cáo chỉ huy và cử tổ công tác can thiệp bảo vệ an toàn.'}
  </div>

  <table class="signatures">
    <tr>
      <td>
        <strong>CÁN BỘ TRỰC BAN TIẾP NHẬN</strong><br>
        <span style="font-style: italic; font-size: 11pt;">(Ký, ghi rõ họ tên)</span>
        <div class="sign-space"></div>
        <strong>Đại úy Nguyễn Văn Hùng</strong>
      </td>
      <td>
        <strong>TRƯỞNG CÔNG AN XÃ ĐÔNG GIANG</strong><br>
        <span style="font-style: italic; font-size: 11pt;">(Ký, đóng dấu xác nhận)</span>
        <div class="sign-space"></div>
        <strong>Trung tá Lê Quang Minh</strong>
      </td>
    </tr>
  </table>
</body>
</html>`;
  };

  // Tính năng In hồ sơ nghiệp vụ đa tầng (hoạt động 100% tin cậy trên mọi trình duyệt & thiết bị)
  const handlePrintReport = (report: ReportItem) => {
    setPrintableReport(report);
    setPrintNotice(`Đang kết nối lệnh in hồ sơ nghiệp vụ #${report.id}...`);
    setTimeout(() => setPrintNotice(null), 3500);

    const htmlContent = generateDossierHtml(report);

    // Cách 1: Sử dụng iframe ẩn độc lập để không ảnh hưởng trang chính
    try {
      let printFrame = document.getElementById('police-print-iframe') as HTMLIFrameElement | null;
      if (printFrame) {
        printFrame.remove();
      }
      printFrame = document.createElement('iframe');
      printFrame.id = 'police-print-iframe';
      printFrame.style.position = 'fixed';
      printFrame.style.right = '0';
      printFrame.style.bottom = '0';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = '0';
      printFrame.style.opacity = '0';
      printFrame.style.pointerEvents = 'none';
      document.body.appendChild(printFrame);

      const frameDoc = printFrame.contentWindow?.document;
      if (frameDoc) {
        frameDoc.open();
        frameDoc.write(htmlContent);
        frameDoc.close();
        setTimeout(() => {
          try {
            printFrame?.contentWindow?.focus();
            printFrame?.contentWindow?.print();
          } catch (e) {
            console.warn('Iframe print restricted, triggering fallback window.print:', e);
            window.print();
          }
        }, 300);
        return;
      }
    } catch (err) {
      console.warn('Cannot use hidden print frame, falling back:', err);
    }

    // Cách 2: Gọi window.print() với @media print CSS chuẩn của App
    setTimeout(() => {
      try {
        window.print();
      } catch (e) {
        // Nếu trình duyệt chặn hoàn toàn in, mở modal xem trước để xuất file
        setShowPrintModal(report);
      }
    }, 150);
  };

  // Sao chép nội dung văn bản nghiệp vụ
  const handleCopyReportText = async (report: ReportItem) => {
    const text = `CÔNG AN TỈNH LÂM ĐỒNG - CÔNG AN XÃ ĐÔNG GIANG
PHIẾU TIẾP NHẬN & XỬ LÝ TIN BÁO TỐ GIÁC #${report.id}
Thời gian: ${report.time} | Mức độ: ${report.level} | Trạng thái: ${report.status}

1. NỘI DUNG TIN BÁO GỐC:
"${report.raw}"

2. PHÂN TÍCH & DỊCH THUẬT NGỮ AI:
${report.translated}

3. CHỈ ĐẠO NGHIỆP VỤ:
${report.action || 'Khẩn trương xác minh, bảo đảm an toàn cho nạn nhân.'}

Trực ban tiếp nhận: Đại úy Nguyễn Văn Hùng
Trưởng Công an xã: Trung tá Lê Quang Minh`;

    try {
      await navigator.clipboard.writeText(text);
      setCopyDocSuccess(true);
      setTimeout(() => setCopyDocSuccess(false), 2500);
    } catch (err) {
      console.error('Không thể sao chép:', err);
    }
  };

  // Tải file văn bản hồ sơ nghiệp vụ Word (.doc)
  const handleDownloadReportDoc = (report: ReportItem) => {
    const htmlContent = generateDossierHtml(report);
    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HoSo_TinBao_${report.id}_CAX_DongGiang.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredReports = reports.filter((r) => {
    const matchesFilter = reportFilter === 'ALL' || r.level === reportFilter;
    const matchesSearch =
      !reportSearchTerm.trim() ||
      r.id.toLowerCase().includes(reportSearchTerm.toLowerCase()) ||
      r.raw.toLowerCase().includes(reportSearchTerm.toLowerCase()) ||
      r.translated.toLowerCase().includes(reportSearchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const selectedReport = reports.find((r) => r.id === selectedReportId) || reports[0] || null;

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-800 flex flex-col justify-between font-sans antialiased">
      {/* Toast thông báo tự xóa lịch sử */}
      {autoPurgeNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-fadeIn">
          <Trash2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Đã xóa sạch toàn bộ lịch sử chat & dấu vết phiên làm việc!</span>
        </div>
      )}

      {/* Toast thông báo xuất lệnh in hồ sơ nghiệp vụ */}
      {printNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#1E3A8A] text-white text-xs px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 animate-fadeIn border border-blue-400">
          <Printer className="w-4 h-4 text-amber-300 animate-bounce" />
          <span className="font-semibold">{printNotice}</span>
        </div>
      )}

      {/* Container chuẩn PWA căn giữa, mở rộng Split-screen trên máy tính khi vào Trực ban */}
      <div className={`w-full mx-auto px-3.5 sm:px-4 py-3 sm:py-4 flex-1 pb-28 sm:pb-8 transition-all duration-300 ${activeTab === 'station' && isAuthenticated ? 'max-w-6xl' : 'max-w-[620px]'}`}>
        
        {/* HEADER: BANNER NHỎ TRÊN CÙNG, CĂN GIỮA, CHỮ IN ĐẬM, KÈM SLOGAN */}
        <div className="bg-white rounded-[16px] p-4 sm:p-5 text-center border border-slate-200/80 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04)] mb-3.5 relative transition-colors duration-250">
          {/* Header Bar: Nhãn chiến dịch & Nút Chuyển đổi Dark Mode */}
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="inline-flex items-center gap-1.5 bg-[#EFF6FF] text-[#1E3A8A] text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border border-blue-100 shadow-2xs">
              <Shield className="w-3 h-3 text-[#1E3A8A]" />
              <span>CHIẾN DỊCH KHÔNG MỘT MÌNH 2026</span>
            </div>

            {/* Dark Mode Toggle Button: Dịu mắt, bảo mật, tránh phát sáng mạnh trong bóng tối */}
            <button
              type="button"
              onClick={() => setIsDarkMode(prev => !prev)}
              aria-label={isDarkMode ? 'Chuyển sang chế độ Sáng ban ngày' : 'Bật chế độ Tối / Ban đêm'}
              title={isDarkMode ? 'Chuyển sang chế độ Sáng ban ngày' : 'Bật chế độ Ban đêm (Bảo mật, giảm ánh sáng chói trong môi trường tối)'}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 border ${
                isDarkMode
                  ? 'bg-slate-800 text-amber-300 border-slate-600 hover:bg-slate-700 hover:text-amber-200 ring-1 ring-amber-400/20'
                  : 'bg-slate-100 text-slate-700 border-slate-200/90 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  <span className="text-[11px] font-extrabold text-amber-300">Ban đêm</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="text-[11px] font-bold text-slate-600">Ban đêm</span>
                </>
              )}
            </button>
          </div>

          {/* Banner đồ họa chiến dịch Không Một Mình 2026 */}
          <div className="overflow-hidden rounded-[12px] border border-slate-200 mb-3 shadow-xs">
            <img
              src="/banner_kmm.png"
              alt="Chiến dịch Không Một Mình - Kết nối không tổn thương"
              className="w-full h-28 sm:h-36 object-cover object-top"
            />
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#1E3A8A] tracking-tight">
            Niềm Tin Số Đông Giang
          </h1>
          <p className="text-xs text-[#6B7280] font-medium mt-1">
            Kết nối không tổn thương • Ẩn danh 100% • Bảo vệ trẻ em trên không gian mạng
          </p>

          <div className="pt-2 flex justify-center">
            <button
              onClick={() => setIsIntroOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50/80 hover:bg-blue-100 text-[#1E3A8A] border border-blue-200/80 transition shadow-2xs active:scale-95 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Bảng tóm tắt giới thiệu ứng dụng</span>
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS (Style PWA bo góc mềm mại) */}
        <div className="bg-slate-200/70 p-1 rounded-[16px] flex gap-1 mb-4 border border-slate-200">
          <button
            onClick={() => setActiveTab('report')}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-[12px] transition-all text-center flex items-center justify-center gap-1.5 ${
              activeTab === 'report'
                ? 'bg-white text-[#1E3A8A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Gửi Tin Báo</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2 px-1 text-xs sm:text-sm font-bold rounded-[14px] transition-all text-center flex items-center justify-center gap-1.5 relative ${
              activeTab === 'chat'
                ? 'bg-[#1E3A8A] text-white shadow-[0_4px_16px_rgba(30,58,138,0.35)] ring-2 ring-blue-300'
                : 'bg-blue-50/90 text-[#1E3A8A] hover:bg-blue-100/90 border border-blue-200 shadow-xs'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="flex items-center gap-1 font-bold">
              Trợ lý ảo Niềm tin số
            </span>
          </button>

          <button
            onClick={() => setActiveTab('handbook')}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-[12px] transition-all text-center flex items-center justify-center gap-1.5 ${
              activeTab === 'handbook'
                ? 'bg-white text-[#1E3A8A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Cẩm Nang</span>
          </button>

          <button
            onClick={() => setActiveTab('station')}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-[12px] transition-all text-center flex items-center justify-center gap-1.5 ${
              activeTab === 'station'
                ? 'bg-white text-[#1E3A8A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Quản trị viên</span>
          </button>
        </div>

        {/* ========================================================
            TAB 1: GỬI TIN BÁO (KỂ CHO CHÚ NGHE...)
        ======================================================== */}
        {activeTab === 'report' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Khối nội dung trắng (Card) bo góc 16px, đổ bóng nhẹ */}
            <div className="bg-[#FFFFFF] rounded-[16px] p-5 border border-slate-200/80 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
              <div className="mb-3">
                <span className="text-base sm:text-lg font-bold text-[#1E3A8A] block">
                  Kể cho chú nghe...
                </span>
                <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">
                  Tin báo gửi thẳng về Trực ban Công an xã Đông Giang để bảo vệ em ngay lập tức.
                </p>
              </div>

              {/* Form nhập liệu: Khung text area lớn, font size tối thiểu 16px để iOS không tự zoom, độ tương phản cao WCAG AA */}
              <textarea
                value={reportInput}
                onChange={(e) => setReportInput(e.target.value)}
                placeholder="Em cứ viết tự nhiên bằng lời của em, viết tắt hay dùng từ ngữ của các bạn trẻ đều được..."
                rows={5}
                className="w-full bg-[#FAFAFA] border border-slate-300 rounded-[16px] p-4 text-base text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A] transition resize-none shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] leading-relaxed"
              />

              {/* Nút Gửi Tin Báo: Gradient xanh nổi bật, hỗ trợ thao tác nhanh */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3">
                <button
                  onClick={handleSubmitReport}
                  disabled={!reportInput.trim() || isSubmitting}
                  className="sm:col-span-2 py-3.5 px-4 bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] hover:from-[#172554] hover:to-[#1D4ED8] disabled:opacity-40 text-white font-extrabold text-sm sm:text-base rounded-[14px] shadow-md shadow-blue-500/25 active:scale-[0.98] transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'ĐANG GỬI THẲNG VỀ ADMIN...' : 'GỬI & XÓA DẤU VẾT'}</span>
                </button>

                <button
                  onClick={handlePurgeHistory}
                  className="py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-[14px] transition flex items-center justify-center gap-1.5 border border-slate-200 active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Xóa lịch sử</span>
                </button>
              </div>

              {/* Trạng thái phản hồi tức thì <0.3s kèm thông báo xóa dấu vết */}
              {fastSentNotice && (
                <div className="mt-3 bg-emerald-50 border-2 border-emerald-400 rounded-[16px] p-3.5 text-emerald-950 text-xs font-bold flex items-center gap-2.5 animate-fadeIn shadow-xs">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="block font-black text-emerald-800 text-xs sm:text-sm">
                      ✓ ĐÃ GỬI BẢO MẬT & LÀM SẠCH 100% TRÊN THIẾT BỊ!
                    </span>
                    <span className="text-[11px] text-emerald-700 font-medium">
                      Nội dung tin báo đã gửi thẳng về Trực ban Công an xã Đông Giang. Dữ liệu trên máy của em đã được xóa sạch ngay lập tức.
                    </span>
                  </div>
                </div>
              )}

              {/* Phản hồi nghiệp vụ chuẩn xác */}
              {submittedReport && (
                <div className="mt-4 bg-[#ECFDF5] border border-[#A7F3D0] rounded-[16px] p-4 animate-fadeIn">
                  <div className="font-extrabold text-[#065F46] text-sm flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Tin báo #{submittedReport.id} đã gửi thẳng về Trực ban Công an xã!</span>
                  </div>
                  <p className="text-xs text-[#047857] font-semibold leading-relaxed">
                    Em hoàn toàn không có lỗi, hãy lập tức chặn tài khoản kẻ xấu, tuyệt đối không chuyển tiền và để các chú Công an xã Đông Giang can thiệp bảo vệ em ngay.
                  </p>
                </div>
              )}
            </div>

            {/* Khung số điện thoại khẩn cấp */}
            <div className="bg-[#FFFFFF] rounded-[16px] p-3.5 border border-slate-200/80 shadow-[0_4px_14px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <span className="text-slate-600 font-bold flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                Cần can thiệp gấp?
              </span>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <a
                  href="tel:111"
                  className="font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-full flex items-center gap-1.5 transition shadow-2xs hover:shadow-xs active:scale-95"
                >
                  <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                  <span>Tổng đài quốc gia bảo vệ trẻ em 111</span>
                </a>
                <a
                  href="tel:02526277106"
                  className="font-bold text-[#1E3A8A] bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-full flex items-center gap-1.5 transition shadow-2xs hover:shadow-xs active:scale-95"
                >
                  <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                  <span>Số điện thoại CAX Đông Giang: 0252.6277106</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: TRỢ LÝ ẢO NIỀM TIN SỐ (ĐỊNH DẠNG BONG BÓNG NỔI BẬT)
        ======================================================== */}
        {activeTab === 'chat' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="bg-[#FFFFFF] rounded-[16px] p-4 sm:p-5 border border-slate-200/80 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
              {/* Header Trợ lý ảo */}
              <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-slate-100">
                <div>
                  <h3 className="font-extrabold text-[#1E3A8A] text-base flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    Trợ lý ảo Niềm tin số
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Căn cứ trực tiếp từ Cẩm nang & Tài liệu Quản trị viên cập nhật • Hướng dẫn hành động an toàn
                  </p>
                </div>
                <button
                  onClick={handlePurgeHistory}
                  className="text-[11px] text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-[10px] font-bold transition flex items-center gap-1 border border-red-100 shadow-2xs"
                  title="Xóa trắng lịch sử chat"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Xóa lịch sử chat</span>
                </button>
              </div>

              {/* BONG BÓNG CÂU HỎI NHANH TỪ CẨM NANG (QUICK PROMPT BUBBLES) */}
              <div className="mb-4 bg-slate-50/80 p-3 rounded-[14px] border border-slate-200/80">
                <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <span>💬</span>
                  <span>Bong bóng tình huống nhanh (Hỏi ngay):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(handbookCards.length > 0 ? handbookCards : [
                    { id: '1', title: '1. Bị đe dọa hoặc Tống tiền', level: 'ĐỎ', points: [] },
                    { id: '2', title: '2. Bảo mật & Phòng ngừa lừa đảo', level: 'XANH', points: [] },
                    { id: '3', title: '3. Bị lập nhóm nói xấu, bôi nhọ', level: 'VÀNG', points: [] }
                  ]).map((c) => (
                    <motion.button
                      key={c.id}
                      whileHover={{ scale: 1.03, y: -1 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                      onClick={() => handleAskAssistant(`Em đang gặp tình huống: ${c.title}. Hướng dẫn em hành động xử lý tức thì theo cẩm nang.`)}
                      className="text-left px-2.5 py-1.5 bg-white hover:bg-blue-50 text-[#1E3A8A] text-xs font-semibold rounded-full border border-blue-200/80 shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping shrink-0" />
                      <span>{c.title}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* KHU VỰC HỘI THOẠI BONG BÓNG CHAT NỔI BẬT VỚI FRAMER-MOTION */}
              <div className="space-y-3 mb-4">
                <AnimatePresence mode="popLayout">
                  {/* Trạng thái ban đầu: Hướng dẫn chào đón nhẹ nhàng */}
                  {!lastQuestion && !chatReply && !isChatLoading && (
                    <motion.div
                      key="empty-chat-state"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.3 }}
                      className="p-4 bg-gradient-to-r from-blue-50/70 to-slate-50 rounded-[16px] border border-blue-100 text-center"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center text-sm mx-auto mb-1.5 shadow-xs">
                        👮
                      </div>
                      <p className="font-extrabold text-[#1E3A8A] text-xs">
                        Chào em! Chú là Trợ lý ảo Niềm tin số của Công an xã Đông Giang.
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Em đang lo lắng hay gặp tình huống nào, cứ bấm bong bóng nhanh ở trên hoặc gõ câu hỏi bên dưới nhé!
                      </p>
                    </motion.div>
                  )}

                  {/* Bong bóng tin nhắn học sinh đã hỏi */}
                  {lastQuestion && (
                    <motion.div
                      key={`question-${lastQuestion}`}
                      initial={{ opacity: 0, y: 16, scale: 0.93 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92, y: -8 }}
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                      className="flex justify-end"
                    >
                      <div className="max-w-[88%] bg-[#1E3A8A] text-white rounded-[20px] rounded-br-[4px] p-3.5 shadow-md">
                        <div className="text-[10px] text-blue-200 uppercase font-black tracking-wider mb-1 flex items-center justify-between gap-3">
                          <span>EM ĐÃ HỎI TRỢ LÝ ẢO</span>
                          <span className="text-[9px] bg-blue-900/90 text-blue-100 px-1.5 py-0.5 rounded-full font-bold">Ẩn danh 100%</span>
                        </div>
                        <p className="text-xs sm:text-sm font-medium leading-relaxed">
                          {lastQuestion}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Bong bóng hiệu ứng đang tra cứu cẩm nang nghiệp vụ */}
                  {isChatLoading && (
                    <motion.div
                      key="loading-typing-indicator"
                      initial={{ opacity: 0, y: 14, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, y: -5 }}
                      transition={{ type: "spring", stiffness: 450, damping: 28 }}
                      className="flex justify-start"
                    >
                      <div className="bg-gradient-to-r from-blue-50/90 to-indigo-50/90 border border-blue-200/90 rounded-[20px] rounded-tl-[4px] px-4 py-3 shadow-xs flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                          👮
                        </div>
                        <span className="text-xs font-bold text-[#1E3A8A]">
                          Trợ lý ảo đang tra cứu cẩm nang nghiệp vụ
                        </span>
                        <div className="flex gap-1 items-center pl-1">
                          <motion.span
                            animate={{ y: [0, -5, 0] }}
                            transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0 }}
                            className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A]"
                          />
                          <motion.span
                            animate={{ y: [0, -5, 0] }}
                            transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0.18 }}
                            className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A]"
                          />
                          <motion.span
                            animate={{ y: [0, -5, 0] }}
                            transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0.36 }}
                            className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A]"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Bong bóng phản hồi nổi bật của Trợ lý ảo (Căn cứ cẩm nang) */}
                  {chatReply && (
                    <motion.div
                      key={`reply-${chatReply}`}
                      initial={{ opacity: 0, y: 22, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92, y: -10 }}
                      transition={{ type: "spring", stiffness: 380, damping: 26, delay: 0.05 }}
                      className="flex justify-start"
                    >
                      <div className="max-w-[96%] w-full bg-gradient-to-br from-blue-50 via-white to-blue-50/70 border-2 border-[#1E3A8A] rounded-[22px] rounded-tl-[4px] p-4 sm:p-5 shadow-[0_8px_25px_rgba(30,58,138,0.14)] space-y-2.5">
                        <div className="flex items-center justify-between flex-wrap gap-1 border-b border-blue-200/70 pb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                              👮
                            </span>
                            <span className="font-extrabold text-xs text-[#1E3A8A]">
                              Trợ lý ảo Niềm tin số
                            </span>
                          </div>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-200">
                            Căn cứ Cẩm nang Quản trị viên
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#1E3A8A] font-black leading-relaxed">
                          "{chatReply}"
                        </p>
                        {/* Thanh đếm ngược tự động xóa hội thoại an toàn */}
                        <div className="space-y-1.5 pt-1.5 border-t border-blue-200/60">
                          <div className="flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-1.5 font-bold text-slate-700">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span>Tự động xóa an toàn:</span>
                              <span className="px-1.5 py-0.5 bg-blue-100 text-[#1E3A8A] font-extrabold rounded-md text-xs font-mono">
                                {chatCountdown !== null ? `${chatCountdown}s` : '25s'}
                              </span>
                            </div>
                            <button
                              onClick={handlePurgeHistory}
                              className="text-red-600 hover:text-red-700 font-bold bg-red-50 hover:bg-red-100 px-2 py-0.5 rounded-md transition flex items-center gap-1 active:scale-95 text-[10px]"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                              <span>Xóa ngay</span>
                            </button>
                          </div>
                          
                          {/* Thanh tiến trình đếm ngược */}
                          <div className="w-full h-1.5 bg-blue-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: '100%' }}
                              animate={{ width: `${Math.max(0, ((chatCountdown ?? 25) / 25) * 100)}%` }}
                              transition={{ duration: 0.9, ease: 'linear' }}
                              className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 rounded-full"
                            />
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium text-center">
                            🛡️ Hội thoại tự hủy sau khi hoàn tất để người dùng sau không thấy nội dung
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Ô nhập câu hỏi tư vấn & Nút gửi */}
              <div className="space-y-2">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskAssistant()}
                  placeholder="Nhập tình huống em đang gặp hoặc bấm bong bóng nhanh ở trên..."
                  className="w-full bg-[#FAFAFA] border border-slate-300 rounded-[14px] px-3.5 py-2.5 text-base sm:text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition"
                />
                <button
                  onClick={() => handleAskAssistant()}
                  disabled={!chatMessage.trim() || isChatLoading}
                  className="w-full py-2.5 bg-[#1E3A8A] hover:bg-[#172554] disabled:opacity-40 text-white font-bold text-xs rounded-[12px] transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isChatLoading ? 'ĐANG TRA CỨU CẨM NANG...' : 'HỎI TRỢ LÝ ẢO NIỀM TIN SỐ'}</span>
                </button>
                <div className="pt-1 text-center">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Ẩn danh 100% • Tự động xóa hội thoại để người sau đăng nhập không thấy tin nhắn</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Tài liệu cẩm nang đi kèm & Kho Google Drive & Kho Trắc Nghiệm / Truyện Tranh Tương Tác */}
            <div className="bg-[#FFFFFF] rounded-[16px] p-4 sm:p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-[#1E3A8A]" />
                  <span className="text-slate-800 font-extrabold text-xs sm:text-sm">Nguồn tài liệu Chiến dịch Không Một Mình:</span>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">Kho trực tuyến</span>
              </div>

              {/* Nút chính mở Google Drive và PDF - đảm bảo đúng Selector 1 */}
              <div className="flex flex-col sm:flex-row gap-2 pt-0.5">
                <a
                  href="https://drive.google.com/drive/folders/151o0PXF0I0prx2MLJZu5G2g-eI6ZchQ2?zarsrc=1303"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[12px] transition flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 active:scale-98"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-amber-300" />
                  <span>Mở Kho Google Drive Đọc Ngay</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="/api/document/campaign-pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-[12px] transition flex items-center justify-center gap-1 border border-slate-200"
                >
                  <FileText className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>File PDF</span>
                </a>
              </div>

              {/* KHỐI TẠO KHO TRẮC NGHIỆM, TRUYỆN TRANH TƯƠNG TÁC RA QUYẾT ĐỊNH & THẺ TÓM TẮT NHANH */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                {/* NÚT CHÍNH: TRUYỆN TRANH TƯƠNG TÁC RA QUYẾT ĐỊNH (ROLE-PLAYING) */}
                <button
                  onClick={() => setIsStoryOpen(true)}
                  className="w-full p-3.5 bg-gradient-to-r from-indigo-700 via-purple-700 to-[#1E3A8A] hover:from-indigo-800 hover:to-blue-900 text-white rounded-[16px] transition flex items-center justify-between gap-3 shadow-md shadow-indigo-600/25 active:scale-[0.98] border border-indigo-400/40 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[12px] bg-white/20 backdrop-blur-xs flex items-center justify-center text-xl shrink-0 border border-white/25">
                      🎮
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-xs sm:text-sm text-white">
                          Truyện Tranh Tương Tác Ra Quyết Định
                        </span>
                        <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full">
                          Role-playing Mới
                        </span>
                      </div>
                      <span className="block text-[11px] text-indigo-100 font-medium mt-0.5">
                        Nhập vai xử lý bẫy mạng thực tế • Nhận diện rủi ro • Tính điểm an toàn
                      </span>
                    </div>
                  </div>
                  <span className="text-white text-xs font-bold hidden sm:inline-flex items-center gap-1 bg-white/15 px-2.5 py-1 rounded-full border border-white/20">
                    Bắt đầu chơi →
                  </span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => setIsQuizOpen(true)}
                    className="p-3 bg-linear-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-[14px] transition flex items-center gap-2.5 shadow-md shadow-emerald-600/20 active:scale-98 text-left border border-emerald-400/30"
                  >
                    <div className="p-2 bg-white/20 rounded-[10px] shrink-0">
                      <Timer className="w-4 h-4 text-amber-300" />
                    </div>
                    <div>
                      <span className="block font-black text-xs text-white">
                        Làm Trắc Nghiệm 30 Câu
                      </span>
                      <span className="block text-[10px] text-emerald-100 font-medium">
                        ⏱️ Giới hạn 10 phút • Có giải thích
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => setIsSummaryOpen(true)}
                    className="p-3 bg-linear-to-r from-[#1E3A8A] via-blue-700 to-[#1E3A8A] hover:from-[#172554] hover:to-blue-800 text-white rounded-[14px] transition flex items-center gap-2.5 shadow-md shadow-blue-600/20 active:scale-98 text-left border border-blue-400/30"
                  >
                    <div className="p-2 bg-white/20 rounded-[10px] shrink-0">
                      <Award className="w-4 h-4 text-amber-300" />
                    </div>
                    <div>
                      <span className="block font-black text-xs text-white">
                        Thẻ Tóm Tắt Nhanh Tài Liệu
                      </span>
                      <span className="block text-[10px] text-blue-100 font-medium">
                        📋 4 thẻ thông tin cốt lõi
                      </span>
                    </div>
                  </button>
                </div>

                {/* Nút thu gọn / mở rộng thẻ tóm tắt trực tiếp */}
                <button
                  onClick={() => setShowInlineSummary(!showInlineSummary)}
                  className="w-full text-slate-600 hover:text-[#1E3A8A] font-bold text-[11px] py-1.5 px-3 bg-slate-50 hover:bg-blue-50/60 rounded-[10px] border border-slate-200 transition flex items-center justify-between"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>{showInlineSummary ? 'Thu gọn thẻ tóm tắt tài liệu' : 'Xem nhanh 4 thẻ thông tin tóm tắt tài liệu chiến dịch'}</span>
                  </span>
                  <span className="text-[10px]">{showInlineSummary ? '▲ Đóng' : '▼ Mở xem'}</span>
                </button>

                {showInlineSummary && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 animate-fadeIn">
                    {CAMPAIGN_SUMMARY_CARDS.map((card) => (
                      <div
                        key={card.id}
                        className="p-3 bg-slate-50/90 rounded-[14px] border border-slate-200 text-left space-y-1.5 hover:bg-white transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className={`inline-block text-[9px] font-black px-2 py-0.5 rounded-full border ${card.badgeColor}`}>
                            {card.badge}
                          </span>
                        </div>
                        <h5 className="font-extrabold text-xs text-slate-800 leading-snug">{card.title}</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{card.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: CẨM NANG & TÀI LIỆU (THÊM / SỬA / XÓA / CẬP NHẬT TÀI LIỆU)
        ======================================================== */}
        {activeTab === 'handbook' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Header & Thanh công cụ Quản lý Tài liệu */}
            <div className="bg-white rounded-[18px] p-4 sm:p-5 border border-slate-200/80 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04)] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base sm:text-lg font-black text-[#1E3A8A]">
                      Cẩm Nang &amp; Tài Liệu Nghiệp Vụ
                    </span>
                    <span className="text-[10px] bg-blue-100 text-[#1E3A8A] font-extrabold px-2 py-0.5 rounded-full">
                      Chiến dịch 2026
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tài liệu tuyên truyền, kho lưu trữ số và các chuyên đề xử lý an toàn mạng ({documents.length} tài liệu số • {handbookCards.length} chuyên đề)
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {currentUser?.role !== 'staff' && (
                    <button
                      onClick={() => {
                        if (!isAuthenticated) {
                          requireAuth(() => setManageMode(true));
                        } else if (currentUser?.role === 'owner' && !currentUser.mustChangePassword) {
                          setManageMode(!manageMode);
                        }
                      }}
                      className={`px-3 py-1.5 text-xs font-bold rounded-[10px] transition flex items-center gap-1.5 border cursor-pointer ${
                        manageMode && isAuthenticated
                          ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-300'
                      }`}
                      title="Bật/Tắt chế độ thêm, sửa, xóa tài liệu"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{manageMode && isAuthenticated ? 'Đang mở chế độ Sửa/Xóa' : 'Bật chế độ Quản lý'}</span>
                    </button>
                  )}

                  <button
                    onClick={fetchHandbook}
                    className="p-1.5 text-slate-600 hover:text-[#1E3A8A] border border-slate-200 rounded-[10px] bg-slate-50 hover:bg-slate-100 transition cursor-pointer"
                    title="Làm mới dữ liệu cẩm nang & tài liệu"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Thông báo cập nhật thành công nếu có */}
              {handbookSaveSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-[12px] text-xs font-bold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{handbookSaveSuccess}</span>
                </div>
              )}

              {/* THANH CÔNG CỤ: NÚT THÊM TÀI LIỆU / THÊM CHUYÊN ĐỀ / CẬP NHẬT TÀI LIỆU */}
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                <button
                  onClick={handleOpenAddDoc}
                  className="py-2 px-3 bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-extrabold rounded-[11px] transition flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm Tài Liệu Mới</span>
                </button>

                <button
                  onClick={handleOpenAddCardDirect}
                  className="py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-[11px] transition flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm Chuyên Đề Cẩm Nang</span>
                </button>

                <button
                  onClick={() => requireAuth(() => setIsNotesModalOpen(true))}
                  className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold rounded-[11px] transition flex items-center gap-1.5 border border-slate-300 active:scale-95 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Cập Nhật Tài Liệu Chỉ Đạo (AI)</span>
                </button>
              </div>
            </div>

            {/* KHỐI 1: DANH MỤC TÀI LIỆU CHIẾN DỊCH (GOOGLE DRIVE, PDF, LINK HƯỚNG DẪN) */}
            <div className="bg-white rounded-[18px] p-4 sm:p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-[9px] bg-blue-50 text-[#1E3A8A] flex items-center justify-center font-bold">
                    <FolderOpen className="w-4 h-4 text-[#1E3A8A]" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#1E3A8A] text-sm">
                      Danh Mục Tài Liệu Chiến Dịch &amp; Hồ Sơ Nghiệp Vụ
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      Gồm toàn bộ hồ sơ chiến dịch, cẩm nang nghiệp vụ và tài liệu tập huấn ({documents.length} tài liệu)
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleOpenAddDoc}
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] font-extrabold text-xs rounded-[9px] border border-blue-200 transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Thêm</span>
                </button>
              </div>

              {/* Danh sách các tài liệu số */}
              <div className="grid grid-cols-1 gap-2.5">
                {documents.map((doc) => {
                  const isDrive = doc.type === 'drive';
                  const isPdf = doc.type === 'pdf';
                  const isDoc = doc.type === 'doc';

                  return (
                    <div
                      key={doc.id}
                      className="p-3.5 bg-slate-50/80 hover:bg-blue-50/30 border border-slate-200 rounded-[14px] transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-[11px] flex items-center justify-center shrink-0 shadow-2xs ${
                            isDrive
                              ? 'bg-amber-100 text-amber-800'
                              : isPdf
                              ? 'bg-red-100 text-red-700'
                              : isDoc
                              ? 'bg-blue-100 text-[#1E3A8A]'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isDrive ? (
                            <FolderOpen className="w-5 h-5 text-amber-700" />
                          ) : isPdf ? (
                            <FileText className="w-5 h-5 text-red-600" />
                          ) : (
                            <ExternalLink className="w-5 h-5 text-blue-700" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h5 className="font-extrabold text-xs sm:text-sm text-slate-900 group-hover:text-[#1E3A8A] transition truncate">
                              {doc.title}
                            </h5>
                            <span
                              className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                isDrive
                                  ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                  : isPdf
                                  ? 'bg-red-100 text-red-900 border border-red-200'
                                  : 'bg-blue-100 text-blue-900 border border-blue-200'
                              }`}
                            >
                              {doc.type.toUpperCase()}
                            </span>
                            {doc.date && (
                              <span className="text-[10px] text-slate-400 font-medium">
                                • Cập nhật: {doc.date}
                              </span>
                            )}
                          </div>
                          {doc.description && (
                            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                              {doc.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Hàng nút bấm: Đọc tài liệu + Nút Sửa/Xóa tài liệu */}
                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-bold rounded-[10px] transition flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                        >
                          <span>Mở xem</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>

                        {/* Nút Sửa tài liệu */}
                        <button
                          type="button"
                          onClick={() => handleOpenEditDoc(doc)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-[9px] border border-slate-300 transition cursor-pointer"
                          title="Chỉnh sửa tài liệu này"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Nút Xóa tài liệu */}
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc.id, doc.title)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-[9px] border border-red-200 transition cursor-pointer"
                          title="Xóa tài liệu này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* LỐI TẮT TRẮC NGHIỆM 30 CÂU & THẺ TÓM TẮT TRONG TAB CẨM NANG */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setIsQuizOpen(true)}
                  className="py-2.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black text-xs rounded-[12px] transition flex items-center justify-center gap-2 shadow-xs active:scale-95 cursor-pointer"
                >
                  <Timer className="w-4 h-4 text-amber-300" />
                  <span>Kho Trắc Nghiệm 30 Câu / 10 Phút</span>
                </button>
                <button
                  onClick={() => setIsSummaryOpen(true)}
                  className="py-2.5 px-3 bg-gradient-to-r from-[#1E3A8A] to-blue-700 hover:from-[#172554] hover:to-blue-800 text-white font-black text-xs rounded-[12px] transition flex items-center justify-center gap-2 shadow-xs active:scale-95 cursor-pointer"
                >
                  <Award className="w-4 h-4 text-amber-300" />
                  <span>Xem Thẻ Tóm Tắt Chiến Dịch</span>
                </button>
              </div>
            </div>

            {/* KHỐI 2: CHUYÊN ĐỀ CẨM NANG HƯỚNG DẪN XỬ LÝ TỨC THÌ */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-[#1E3A8A] text-sm sm:text-base">
                    Chuyên Đề Hướng Dẫn Hành Động Tức Thì
                  </h4>
                  <p className="text-xs text-slate-500">
                    Phân loại theo mức độ ĐỎ (nguy hiểm) - VÀNG (cảnh báo) - XANH (phòng ngừa)
                  </p>
                </div>

                <button
                  onClick={handleOpenAddCardDirect}
                  className="px-3 py-1.5 bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-bold rounded-[10px] transition flex items-center gap-1 shadow-2xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm Chuyên Đề</span>
                </button>
              </div>

              {handbookCards.map((card) => {
                const isRed = card.level === 'ĐỎ';
                const isYellow = card.level === 'VÀNG';

                return (
                  <div
                    key={card.id}
                    className={`border-l-[6px] border rounded-[16px] p-4 sm:p-5 shadow-[0_4px_14px_rgba(0,0,0,0.03)] bg-white ${
                      isRed
                        ? 'border-l-red-500 border-red-100 bg-[#FEF2F2]/40'
                        : isYellow
                        ? 'border-l-amber-500 border-amber-100 bg-[#FFFBEB]/40'
                        : 'border-l-[#1E3A8A] border-blue-100 bg-[#EFF6FF]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div
                        className={`text-sm sm:text-base font-bold flex items-center gap-2 ${
                          isRed
                            ? 'text-[#991B1B]'
                            : isYellow
                            ? 'text-[#92400E]'
                            : 'text-[#1E3A8A]'
                        }`}
                      >
                        {isRed ? (
                          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                        ) : isYellow ? (
                          <Info className="w-4 h-4 text-amber-600 shrink-0" />
                        ) : (
                          <Shield className="w-4 h-4 text-blue-700 shrink-0" />
                        )}
                        <span>{card.title}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-[8px] ${
                            isRed
                              ? 'bg-red-100 text-red-800'
                              : isYellow
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-[#1E3A8A]'
                          }`}
                        >
                          MỨC {card.level}
                        </span>

                        {/* Nút Sửa chuyên đề */}
                        <button
                          onClick={() => handleOpenEditCardDirect(card)}
                          className="p-1 bg-white hover:bg-slate-100 text-slate-700 rounded-[8px] border border-slate-300 transition cursor-pointer"
                          title="Sửa chuyên đề cẩm nang này"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>

                        {/* Nút Xóa chuyên đề */}
                        <button
                          onClick={() => handleDeleteCardDirect(card)}
                          className="p-1 bg-white hover:bg-red-50 text-red-600 rounded-[8px] border border-red-200 transition cursor-pointer"
                          title="Xóa chuyên đề cẩm nang này"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Danh sách các gạch đầu dòng */}
                    <div className="text-xs sm:text-sm text-slate-800 space-y-1.5 leading-relaxed">
                      {card.points.map((pt, idx) => (
                        <p key={idx}>• {pt}</p>
                      ))}
                    </div>

                    {/* Nút hành động nhanh: Hỏi Trợ lý ảo về thẻ này */}
                    <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 italic">
                        Cán bộ Công an xã Đông Giang cập nhật
                      </span>
                      <button
                        onClick={() => {
                          setActiveTab('chat');
                          handleAskAssistant(`Em đang gặp trường hợp: ${card.title}. Hướng dẫn em hành động xử lý ngay theo cẩm nang.`);
                        }}
                        className="text-xs font-bold text-[#1E3A8A] hover:text-[#172554] bg-white px-2.5 py-1 rounded-[10px] border border-blue-200 shadow-2xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <span>💬 Hỏi Trợ lý ảo về mục này (1 câu)</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* KHỐI 3: CẬP NHẬT TÀI LIỆU CHỈ ĐẠO & HUẤN LUYỆN TRỢ LÝ ẢO */}
            <div className="bg-white rounded-[18px] p-4 sm:p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-[#1E3A8A] text-sm">
                    Tài Liệu Chỉ Đạo Nghiệp Vụ Huấn Luyện AI
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Nội dung văn bản quy chuẩn này được nạp trực tiếp vào hệ thống để Trợ lý ảo căn cứ trả lời 1 câu cho học sinh
                  </p>
                </div>
                <button
                  onClick={() => requireAuth(() => setIsNotesModalOpen(true))}
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] font-extrabold text-xs rounded-[9px] border border-blue-200 transition flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Sửa nội dung</span>
                </button>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-[12px] text-xs text-slate-700 leading-relaxed font-sans">
                {handbookNotes || 'Chưa có ghi chú nghiệp vụ bổ sung.'}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => requireAuth(() => setIsNotesModalOpen(true))}
                  className="flex-1 py-2 bg-[#1E3A8A] hover:bg-[#172554] text-white font-extrabold text-xs rounded-[10px] transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Cập nhật tài liệu huấn luyện AI</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 4: QUẢN TRỊ VIÊN (CÓ PHẦN CẬP NHẬT TÀI LIỆU CHO CẨM NANG & TRỢ LÝ ẢO)
        ======================================================== */}
        {activeTab === 'station' && (
          <div className="space-y-4 animate-fadeIn">
            {!isAuthenticated ? (
              /* FORM ĐĂNG NHẬP: TUYỆT ĐỐI KHÔNG HIỂN THỊ MẬT KHẨU */
              <div className="bg-[#FFFFFF] rounded-[16px] p-6 border border-slate-200/80 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] max-w-sm mx-auto text-center">
                <div className="w-12 h-12 bg-blue-50 text-[#1E3A8A] rounded-[14px] flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#1E3A8A] mb-1">Đăng nhập hệ thống</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Quản trị viên và cán bộ được cấp tài khoản có thể đăng nhập tại đây
                </p>

                <form onSubmit={handleAdminAuth} className="space-y-3">
                  <input
                    type="text"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    placeholder="Tên đăng nhập quản trị"
                    autoComplete="username"
                    className="w-full bg-[#FAFAFA] border border-slate-300 rounded-[14px] px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#1E3A8A]"
                  />
                  {/* Ô nhập mật khẩu: Nút con mắt để ẩn/hiện mật khẩu theo yêu cầu */}
                  <div className="relative flex items-center">
                    <input
                      type={showAdminPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Mật khẩu quản trị"
                      autoComplete="current-password"
                      className="w-full bg-[#FAFAFA] border border-slate-300 rounded-[14px] pl-3.5 pr-10 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#1E3A8A]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md transition cursor-pointer"
                      title={showAdminPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                      aria-label={showAdminPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                    >
                      {showAdminPassword ? (
                        <EyeOff className="w-4 h-4 text-slate-500" />
                      ) : (
                        <Eye className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  </div>

                  {adminError && (
                    <div className="text-xs text-red-600 bg-red-50 p-2 rounded-[12px] text-left border border-red-200">
                      {adminError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold text-xs sm:text-sm rounded-[14px] transition shadow-xs"
                  >
                    Đăng nhập
                  </button>
                </form>
              </div>
            ) : (
              /* ĐÃ ĐĂNG NHẬP: ĐẦY ĐỦ TÍNH NĂNG TIẾP NHẬN TIN BÁO & CẬP NHẬT CẨM NANG CHO TRỢ LÝ ẢO */
              <div className="space-y-3.5">
                {/* Header Quản trị viên */}
                <div className="bg-[#FFFFFF] rounded-[16px] p-4 border border-slate-200/80 shadow-[0_4px_14px_rgba(0,0,0,0.03)] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                      <h3 className="font-black text-[#1E3A8A] text-sm sm:text-base flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        Trạm Trực Ban Công An Xã Đông Giang
                      </h3>
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full border border-emerald-200 hidden sm:inline">
                        {currentUser?.role === 'owner' ? 'Quản trị viên chính' : 'Cán bộ'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {currentUser?.username} · {currentUser?.role === 'owner'
                        ? 'Quản lý tin báo, cẩm nang và tài khoản cán bộ'
                        : 'Chỉ xem thống kê tổng hợp và cẩm nang'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentUser?.role === 'owner' && (
                      <button
                      onClick={() => {
                        void endAdminSession();
                        setIsScreenLocked(true);
                      }}
                      className="px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-amber-700 bg-slate-100 hover:bg-amber-50 rounded-[10px] border border-slate-200 flex items-center gap-1.5 transition active:scale-95"
                      title="Tự động khóa sau 3 phút hoặc bấm để khóa ngay"
                    >
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                      <span className="hidden sm:inline">Khóa màn hình</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (currentUser?.role === 'owner') {
                          void fetchReports();
                          void fetchHandbook();
                        } else {
                          void fetchStaffStats();
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-[#1E3A8A] rounded-[10px] border border-slate-200"
                      title="Làm mới dữ liệu"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                      onClick={() => {
                        void endAdminSession();
                        setChatReply(null);
                        setChatMessage('');
                        setLastQuestion('');
                        setChatCountdown(null);
                      }}
                      className="text-xs text-slate-500 hover:text-red-600 px-2.5 py-1.5 rounded-[10px] border border-slate-200 font-semibold"
                    >
                      Đăng xuất
                    </button>
                  </div>
                </div>

                {currentUser?.mustChangePassword ? (
                  <PasswordChangePanel required onChanged={handlePasswordChanged} />
                ) : currentUser?.role === 'staff' ? (
                  <div className="space-y-3">
                    <section className="bg-white rounded-[16px] p-4 border border-slate-200 shadow-sm">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div>
                          <h4 className="font-bold text-[#1E3A8A] text-sm">Thống kê tổng hợp</h4>
                          <p className="text-[11px] text-slate-500">Không hiển thị nội dung tin báo hoặc thông tin cá nhân.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void fetchStaffStats()}
                          className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg"
                        >
                          Làm mới
                        </button>
                      </div>
                      {staffStatsError && (
                        <p role="alert" className="text-xs text-red-700 mb-2">{staffStatsError}</p>
                      )}
                      {staffStats ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {[
                            ['Tổng số tin', staffStats.total],
                            ['30 ngày gần đây', staffStats.last_30_days],
                            ['Mức ĐỎ', staffStats.red],
                            ['Mức VÀNG', staffStats.yellow],
                            ['Mức XANH', staffStats.green],
                            ['Chờ xử lý', staffStats.pending]
                          ].map(([label, value]) => (
                            <div key={label} className="bg-slate-50 rounded-xl border border-slate-200 p-3">
                              <div className="text-[11px] text-slate-500">{label}</div>
                              <div className="text-lg font-black text-slate-800">{value}</div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        !staffStatsError && <p className="text-xs text-slate-500">Chưa có dữ liệu thống kê.</p>
                      )}
                    </section>
                    <PasswordChangePanel onChanged={handlePasswordChanged} required={false} />
                  </div>
                ) : (
                  <>
                {/* THANH ĐIỀU HƯỚNG PHÂN HỆ QUẢN TRỊ: SỔ TIN BÁO vs CẬP NHẬT CẨM NANG & TRỢ LÝ ẢO */}
                <div className="bg-slate-200/80 p-1 rounded-[14px] flex gap-1 border border-slate-200">
                  <button
                    onClick={() => setAdminSubTab('reports')}
                    className={`flex-1 py-2 text-xs font-bold rounded-[10px] transition text-center ${
                      adminSubTab === 'reports'
                        ? 'bg-white text-[#1E3A8A] shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    📋 Sổ Tin Báo Trực Ban ({reports.length})
                  </button>
                  <button
                    onClick={() => setAdminSubTab('handbook')}
                    className={`flex-1 py-2 text-xs font-bold rounded-[10px] transition text-center ${
                      adminSubTab === 'handbook'
                        ? 'bg-white text-[#1E3A8A] shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    📚 Cập Nhật Cẩm Nang & Trợ Lý Ảo ({handbookCards.length})
                  </button>
                  <button
                    onClick={() => setAdminSubTab('accounts')}
                    className={`flex-1 py-2 text-xs font-bold rounded-[10px] transition text-center ${
                      adminSubTab === 'accounts'
                        ? 'bg-white text-[#1E3A8A] shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    👥 Tài khoản cán bộ
                  </button>
                  <button
                    onClick={() => setAdminSubTab('password')}
                    className={`flex-1 py-2 text-xs font-bold rounded-[10px] transition text-center ${
                      adminSubTab === 'password'
                        ? 'bg-white text-[#1E3A8A] shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🔐 Đổi mật khẩu
                  </button>
                </div>

                {/* THÔNG BÁO LƯU THÀNH CÔNG */}
                {handbookSaveSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-[14px] text-xs font-bold flex items-center gap-2 animate-fadeIn">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{handbookSaveSuccess}</span>
                  </div>
                )}

                {/* ========================================================
                    SUB-TAB 1: TIẾP NHẬN TIN BÁO (BỐ CỤC SPLIT-SCREEN TRÊN MÁY TÍNH)
                ======================================================== */}
                {adminSubTab === 'reports' && (
                  <div className="space-y-3">
                    {/* THANH THỐNG KÊ, LỌC MỨC ĐỘ & TÌM KIẾM TIN BÁO */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white p-3 rounded-[16px] border border-slate-200 shadow-2xs">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(['ALL', 'ĐỎ', 'VÀNG', 'XANH'] as const).map(lvl => {
                          const count = lvl === 'ALL' ? reports.length : reports.filter(r => r.level === lvl).length;
                          return (
                            <button
                              key={lvl}
                              onClick={() => setReportFilter(lvl)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1 ${
                                reportFilter === lvl
                                  ? lvl === 'ĐỎ'
                                    ? 'bg-red-600 text-white shadow-xs'
                                    : lvl === 'VÀNG'
                                    ? 'bg-amber-500 text-white shadow-xs'
                                    : lvl === 'XANH'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-[#1E3A8A] text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {lvl === 'ĐỎ' && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                              <span>{lvl === 'ALL' ? 'Tất cả' : `Mức ${lvl}`} ({count})</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="relative flex-1 min-w-[200px] max-w-xs">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={reportSearchTerm}
                          onChange={(e) => setReportSearchTerm(e.target.value)}
                          placeholder="Tìm theo mã, nội dung..."
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-[10px] text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-[#1E3A8A] transition"
                        />
                      </div>
                    </div>

                    {/* BỐ CỤC CHIA ĐÔI MÀN HÌNH (SPLIT-SCREEN) TRÊN DESKTOP */}
                    <div className="md:grid md:grid-cols-12 md:gap-4 md:items-start space-y-4 md:space-y-0">
                      
                      {/* CỘT TRÁI (5 PHẦN): DANH SÁCH TIN BÁO THỜI GIAN THỰC */}
                      <div className="md:col-span-5 space-y-2.5 md:max-h-[660px] md:overflow-y-auto md:pr-1">
                        {filteredReports.length === 0 ? (
                          <div className="bg-[#FFFFFF] rounded-[16px] p-6 text-center text-xs text-slate-400 border border-slate-200">
                            Chưa có tin báo nào phù hợp với bộ lọc hiện tại.
                          </div>
                        ) : (
                          filteredReports.map((r) => {
                            const isRed = r.level === 'ĐỎ';
                            const isYellow = r.level === 'VÀNG';
                            const isSelected = (selectedReport?.id === r.id);

                            return (
                              <div
                                key={r.id}
                                onClick={() => setSelectedReportId(r.id)}
                                className={`rounded-[16px] p-3.5 space-y-2 cursor-pointer transition-all border ${
                                  isSelected
                                    ? 'border-[#1E3A8A] ring-2 ring-blue-300 bg-blue-50/40 shadow-sm'
                                    : 'bg-white hover:bg-slate-50 border-slate-200 shadow-2xs'
                                } ${
                                  isRed
                                    ? 'border-l-4 border-l-red-600 bg-red-50/20'
                                    : isYellow
                                    ? 'border-l-4 border-l-amber-500'
                                    : 'border-l-4 border-l-emerald-600'
                                }`}
                              >
                                {/* Dòng tóm tắt đầu */}
                                <div className="flex items-center justify-between gap-1.5">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`text-[10px] font-black px-2 py-0.5 rounded-[6px] ${
                                        isRed
                                          ? 'bg-red-600 text-white animate-pulse shadow-2xs'
                                          : isYellow
                                          ? 'bg-amber-100 text-amber-800'
                                          : 'bg-emerald-100 text-emerald-800'
                                      }`}
                                    >
                                      MỨC {r.level}
                                    </span>
                                    <span className="font-extrabold text-xs text-slate-900">{r.id}</span>
                                  </div>
                                  <span className="text-[10px] font-bold text-slate-500">{r.time}</span>
                                </div>

                                {/* CẢNH BÁO THỊ GIÁC MẠNH CHO MỨC ĐỎ (TỐNG TIỀN, ĐE DỌA TÍNH MẠNG) */}
                                {isRed && (
                                  <div className="text-[10px] font-black text-red-600 flex items-center gap-1.5 bg-red-100/70 border border-red-300 px-2 py-0.5 rounded-[8px]">
                                    <span className="w-2 h-2 rounded-full bg-red-600 animate-ping shrink-0" />
                                    <span>🚨 ƯU TIÊN CAN THIỆP KHẨN CẤP 24/7</span>
                                  </div>
                                )}

                                {/* Nội dung rút gọn */}
                                <p className="text-xs text-slate-800 font-medium line-clamp-2 leading-relaxed">
                                  "{r.raw}"
                                </p>

                                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                                  <span className={`font-bold ${
                                    r.status === 'Đã can thiệp an toàn'
                                      ? 'text-emerald-700'
                                      : r.status === 'Đang xác minh'
                                      ? 'text-blue-700'
                                      : 'text-amber-700'
                                  }`}>
                                    ● {r.status}
                                  </span>

                                  {/* Trên mobile hiển thị nút mở chi tiết / sửa */}
                                  <div className="flex items-center gap-1 md:hidden">
                                    <button
                                      onClick={(e) => { e.stopPropagation(); setViewingReport(r); }}
                                      className="px-2 py-0.5 bg-blue-50 text-[#1E3A8A] font-bold rounded-md text-[10px]"
                                    >
                                      Xem
                                    </button>
                                    <button
                                      onClick={(e) => { e.stopPropagation(); handleStartEdit(r); }}
                                      className="px-2 py-0.5 bg-amber-50 text-amber-800 font-bold rounded-md text-[10px]"
                                    >
                                      Sửa
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* CỘT PHẢI (7 PHẦN): CHI TIẾT & THAO TÁC XỬ LÝ NHANH TRỰC BAN (KHÔNG PHẢI CUỘN NHIỀU) */}
                      <div className="hidden md:block md:col-span-7">
                        {selectedReport ? (
                          <div className="bg-white rounded-[20px] p-5 border border-slate-200/90 shadow-md space-y-4 sticky top-4">
                            {/* Header chi tiết */}
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-black text-sm sm:text-base text-[#1E3A8A]">
                                    HỒ SƠ TIẾP NHẬN #{selectedReport.id}
                                  </h3>
                                  <span
                                    className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                                      selectedReport.level === 'ĐỎ'
                                        ? 'bg-red-600 text-white shadow-xs'
                                        : selectedReport.level === 'VÀNG'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    MỨC {selectedReport.level}
                                  </span>
                                </div>
                                <span className="text-[11px] text-slate-500 font-medium">
                                  Thời gian tiếp nhận: {selectedReport.time} • Nguồn: Học sinh gửi trực tiếp
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handlePrintReport(selectedReport)}
                                  className="px-2.5 py-1 text-xs font-bold text-[#1E3A8A] bg-blue-50 hover:bg-blue-100 rounded-[10px] transition flex items-center gap-1 border border-blue-200 cursor-pointer active:scale-95 shadow-2xs"
                                  title="In phiếu tiếp nhận nghiệp vụ (Khổ A4)"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                  <span>In phiếu</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setShowPrintModal(selectedReport)}
                                  className="px-2 py-1 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-[10px] transition flex items-center gap-1 border border-slate-200 cursor-pointer"
                                  title="Xem trước văn bản / Tải file Word"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReport(selectedReport.id)}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-[10px] border border-red-200 transition cursor-pointer"
                                  title="Xóa tin báo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Tin báo gốc */}
                            <div className="bg-slate-50 p-3.5 rounded-[16px] border border-slate-200 text-xs">
                              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block mb-1">
                                Tin báo gốc từ học sinh (Nguyên văn):
                              </span>
                              <p className="text-slate-900 font-semibold leading-relaxed text-sm bg-white p-3 rounded-[12px] border border-slate-200 shadow-2xs">
                                "{selectedReport.raw}"
                              </p>
                            </div>

                            {/* Phân tích AI & Ý nghĩa chuẩn hóa */}
                            <div className="bg-blue-50/70 p-3.5 rounded-[16px] border border-blue-200 text-xs space-y-1">
                              <span className="text-[10px] font-extrabold text-[#1E3A8A] uppercase tracking-wider block">
                                Dịch thuật ngữ & Phân tích nghiệp vụ AI:
                              </span>
                              <p className="text-[#1E3A8A] font-semibold leading-relaxed">
                                {selectedReport.translated}
                              </p>
                            </div>

                            {/* Khuyến nghị xử lý */}
                            <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-[14px] text-xs">
                              <span className="text-[10px] font-extrabold text-amber-900 uppercase tracking-wider block mb-0.5">
                                Khuyến nghị hành động tức thì của Trực ban:
                              </span>
                              <p className="text-amber-950 font-bold">
                                {selectedReport.action || 'Khẩn trương liên hệ người báo, bảo đảm an toàn tâm lý, sao lưu chứng cứ số và cử cán bộ bảo vệ kịp thời.'}
                              </p>
                            </div>

                            {/* THAO TÁC XỬ LÝ NHANH TRỰC BAN (CHUYỂN TRẠNG THÁI TỨC THÌ) */}
                            <div className="pt-2 border-t border-slate-100 space-y-2">
                              <span className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                                Cập nhật nhanh trạng thái hồ sơ:
                              </span>
                              <div className="flex gap-2">
                                {[
                                  { label: 'Chờ xử lý', color: 'border-amber-400 bg-amber-50 text-amber-900' },
                                  { label: 'Đang xác minh', color: 'border-blue-400 bg-blue-50 text-blue-900' },
                                  { label: 'Đã can thiệp an toàn', color: 'border-emerald-400 bg-emerald-50 text-emerald-900' }
                                ].map(st => (
                                  <button
                                    key={st.label}
                                    onClick={async () => {
                                      await fetch(`/api/reports/${selectedReport.id}`, {
                                        method: 'PUT',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ status: st.label })
                                      });
                                      setReports(prev => prev.map(r => r.id === selectedReport.id ? { ...r, status: st.label } : r));
                                    }}
                                    className={`flex-1 py-2 px-2 rounded-[10px] text-xs font-bold border transition ${
                                      selectedReport.status === st.label
                                        ? 'ring-2 ring-blue-500 ' + st.color
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                    }`}
                                  >
                                    {selectedReport.status === st.label && '✓ '}
                                    {st.label}
                                  </button>
                                ))}
                              </div>

                              <div className="flex gap-2 pt-1">
                                <button
                                  onClick={() => handleStartEdit(selectedReport)}
                                  className="flex-1 py-2.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold text-xs rounded-[10px] transition flex items-center justify-center gap-1.5 shadow-xs"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Chỉnh sửa hồ sơ & Ghi chú chỉ đạo</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-white rounded-[20px] p-8 border border-slate-200 text-center text-slate-400 text-xs">
                            Chọn một tin báo từ cột bên trái để hiển thị chi tiết hồ sơ nghiệp vụ.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ========================================================
                    SUB-TAB 2: CẬP NHẬT TÀI LIỆU CẨM NANG & TRỢ LÝ ẢO
                ======================================================== */}
                {adminSubTab === 'handbook' && (
                  <div className="space-y-4 animate-fadeIn">
                    {/* KHỐI 1: QUẢN LÝ THẺ CẨM NANG */}
                    <div className="bg-[#FFFFFF] rounded-[16px] p-4 sm:p-5 border border-slate-200/80 shadow-[0_4px_14px_rgba(0,0,0,0.03)] space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-[#1E3A8A] text-sm">
                            Thẻ Cẩm Nang Xử Lý Tức Thì
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            Các thẻ hiển thị tại tab Cẩm Nang và dùng làm tri thức trả lời cho Trợ lý ảo
                          </p>
                        </div>
                        <button
                          onClick={handleStartNewCard}
                          className="px-2.5 py-1.5 bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-bold rounded-[10px] transition flex items-center gap-1 shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Thêm Thẻ Mới</span>
                        </button>
                      </div>

                      {/* FORM THÊM / CHỈNH SỬA THẺ */}
                      {(isAddingNewCard || editingCard) && (
                        <div className="bg-blue-50/70 border border-blue-200 rounded-[14px] p-3.5 space-y-3 animate-fadeIn">
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-xs text-[#1E3A8A]">
                              {editingCard ? 'Chỉnh Sửa Thẻ Cẩm Nang' : 'Thêm Thẻ Cẩm Nang Mới'}
                            </span>
                            <button
                              onClick={() => {
                                setEditingCard(null);
                                setIsAddingNewCard(false);
                              }}
                              className="text-slate-400 hover:text-slate-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-2 text-xs">
                            <div>
                              <label className="font-bold text-slate-700 block mb-1">Tiêu đề thẻ:</label>
                              <input
                                type="text"
                                value={cardTitle}
                                onChange={(e) => setCardTitle(e.target.value)}
                                placeholder="Ví dụ: 4. Lừa đảo tuyển mẫu nhí trên mạng..."
                                className="w-full bg-white border border-slate-300 rounded-[10px] p-2 text-xs focus:outline-none focus:border-[#1E3A8A]"
                              />
                            </div>

                            <div>
                              <label className="font-bold text-slate-700 block mb-1">Mức độ phân loại rủi ro:</label>
                              <div className="flex gap-2">
                                {(['ĐỎ', 'VÀNG', 'XANH'] as const).map((lvl) => (
                                  <button
                                    key={lvl}
                                    type="button"
                                    onClick={() => setCardLevel(lvl)}
                                    className={`flex-1 py-1.5 text-xs font-bold rounded-[8px] border transition ${
                                      cardLevel === lvl
                                        ? lvl === 'ĐỎ'
                                          ? 'bg-red-600 text-white border-red-600'
                                          : lvl === 'VÀNG'
                                          ? 'bg-amber-500 text-white border-amber-500'
                                          : 'bg-emerald-600 text-white border-emerald-600'
                                        : 'bg-white text-slate-700 border-slate-300'
                                    }`}
                                  >
                                    MỨC {lvl}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label className="font-bold text-slate-700 block mb-1">Các bước xử lý hướng dẫn (Mỗi dòng một bước):</label>
                              <textarea
                                value={cardPointsText}
                                onChange={(e) => setCardPointsText(e.target.value)}
                                rows={3}
                                placeholder="Không nạp tiền làm nhiệm vụ.&#10;Chụp lại tin nhắn trao đổi.&#10;Báo Công an xã Đông Giang."
                                className="w-full bg-white border border-slate-300 rounded-[10px] p-2 text-xs focus:outline-none focus:border-[#1E3A8A]"
                              />
                            </div>

                            <div className="flex gap-2 pt-1">
                              <button
                                onClick={() => {
                                  setEditingCard(null);
                                  setIsAddingNewCard(false);
                                }}
                                className="flex-1 py-1.5 bg-slate-200 text-slate-700 font-bold rounded-[10px]"
                              >
                                Hủy
                              </button>
                              <button
                                onClick={handleSaveCard}
                                className="flex-1 py-1.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[10px] flex items-center justify-center gap-1"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Lưu Thẻ Này</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* DANH SÁCH THẺ HIỆN TẠI */}
                      <div className="space-y-2">
                        {handbookCards.map((card) => (
                          <div
                            key={card.id}
                            className="p-3 bg-slate-50 border border-slate-200 rounded-[12px] flex items-start justify-between gap-2"
                          >
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-[6px] ${
                                    card.level === 'ĐỎ'
                                      ? 'bg-red-100 text-red-800'
                                      : card.level === 'VÀNG'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {card.level}
                                </span>
                                <span className="font-bold text-xs text-slate-900">{card.title}</span>
                              </div>
                              <p className="text-[11px] text-slate-600 line-clamp-2">
                                {card.points.join(' • ')}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => handleStartEditCard(card)}
                                className="p-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-[8px] border border-slate-200"
                                title="Sửa thẻ"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCard(card.id)}
                                className="p-1.5 bg-white hover:bg-red-50 text-red-600 rounded-[8px] border border-slate-200"
                                title="Xóa thẻ"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* KHỐI 2: TÀI LIỆU NGHIỆP VỤ & TRI THỨC HUẤN LUYỆN TRỢ LÝ ẢO */}
                    <div className="bg-[#FFFFFF] rounded-[16px] p-4 sm:p-5 border border-slate-200/80 shadow-[0_4px_14px_rgba(0,0,0,0.03)] space-y-3">
                      <div>
                        <h4 className="font-bold text-[#1E3A8A] text-sm">
                          Tài Liệu Nghiệp Vụ & Tri Thức Cho Trợ Lý Ảo
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Toàn bộ văn bản hướng dẫn bổ sung này sẽ được nạp trực tiếp vào hệ thống để Trợ lý ảo căn cứ trả lời 1 câu cho học sinh
                        </p>
                      </div>

                      <textarea
                        value={handbookNotes}
                        onChange={(e) => setHandbookNotes(e.target.value)}
                        rows={5}
                        placeholder="Nhập các văn bản chỉ đạo, lưu ý nghiệp vụ hoặc hướng dẫn bổ sung của Công an xã Đông Giang..."
                        className="w-full bg-[#FAFAFA] border border-slate-300 rounded-[12px] p-3 text-xs focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition"
                      />

                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <button
                          onClick={() => handleSaveHandbookToServer()}
                          disabled={isSavingHandbook}
                          className="flex-1 py-2.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold text-xs rounded-[12px] transition flex items-center justify-center gap-2 shadow-xs"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{isSavingHandbook ? 'ĐANG LƯU & ĐỒNG BỘ...' : 'LƯU CẨM NANG & HUẤN LUYỆN TRỢ LÝ ẢO'}</span>
                        </button>
                        <button
                          onClick={handleResetHandbook}
                          disabled={isSavingHandbook}
                          className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-[12px] transition flex items-center justify-center gap-1.5"
                          title="Khôi phục mặc định"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Khôi phục chuẩn 2026</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {adminSubTab === 'accounts' && (
                  <div className="space-y-3">
                    <section className="bg-white rounded-[16px] p-4 border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-[#1E3A8A] text-sm mb-1">Tạo tài khoản cán bộ</h4>
                      <p className="text-[11px] text-slate-500 mb-3">
                        Tài khoản chỉ xem thống kê tổng hợp và cẩm nang; mật khẩu tạm chỉ hiển thị một lần.
                      </p>
                      <form onSubmit={createStaffAccount} className="flex flex-col sm:flex-row gap-2">
                        <input
                          value={newStaffUsername}
                          onChange={(event) => setNewStaffUsername(event.target.value)}
                          required
                          minLength={3}
                          maxLength={32}
                          pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,31}"
                          placeholder="Tên đăng nhập (3–32 ký tự)"
                          className="flex-1 bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2.5 bg-[#1E3A8A] text-white text-xs font-bold rounded-[10px]"
                        >
                          Tạo tài khoản
                        </button>
                      </form>
                    </section>

                    {accountError && (
                      <p role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs">
                        {accountError}
                      </p>
                    )}
                    {accountNotice && (
                      <p role="status" className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs">
                        {accountNotice}
                      </p>
                    )}
                    {temporaryPassword && (
                      <section className="bg-amber-50 border border-amber-300 rounded-[14px] p-4 space-y-2">
                        <p className="text-xs font-bold text-amber-900">Mật khẩu tạm thời — hãy gửi riêng cho cán bộ</p>
                        <code className="block break-all select-all bg-white border border-amber-200 rounded-lg p-3 text-sm">
                          {temporaryPassword}
                        </code>
                        <button
                          type="button"
                          onClick={() => setTemporaryPassword('')}
                          className="text-xs font-bold text-amber-900 underline"
                        >
                          Đã lưu an toàn, ẩn mật khẩu
                        </button>
                      </section>
                    )}

                    <section className="bg-white rounded-[16px] p-4 border border-slate-200 shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-[#1E3A8A] text-sm">Tài khoản cán bộ</h4>
                        <button
                          type="button"
                          onClick={() => void fetchStaffAccounts()}
                          className="text-xs font-bold text-slate-600 hover:text-[#1E3A8A]"
                        >
                          Làm mới
                        </button>
                      </div>
                      {staffAccounts.length === 0 ? (
                        <p className="text-xs text-slate-500">Chưa có tài khoản cán bộ.</p>
                      ) : (
                        <div className="space-y-2">
                          {staffAccounts.map((account) => (
                            <div
                              key={account.id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl"
                            >
                              <div>
                                <div className="font-bold text-xs text-slate-800">{account.username}</div>
                                <div className="text-[10px] text-slate-500">
                                  {account.is_active ? 'Đang hoạt động' : 'Đã khóa'}
                                  {account.must_change_password ? ' · Chờ đổi mật khẩu tạm' : ''}
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => void changeStaffStatus(account)}
                                  className="px-3 py-1.5 bg-white border border-slate-300 text-xs font-bold rounded-lg"
                                >
                                  {account.is_active ? 'Khóa' : 'Mở khóa'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void resetStaffPassword(account)}
                                  className="px-3 py-1.5 bg-white border border-slate-300 text-xs font-bold rounded-lg"
                                >
                                  Đặt lại mật khẩu
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                )}
                {adminSubTab === 'password' && (
                  <PasswordChangePanel required={false} onChanged={handlePasswordChanged} />
                )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL XEM CHI TIẾT TIN BÁO (TÍNH NĂNG "XEM") */}
      {viewingReport && isAuthenticated && currentUser?.role === 'owner' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
          <div className="bg-[#FFFFFF] rounded-[24px] max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <span className="font-black text-sm text-[#1E3A8A]">CHI TIẾT TIN BÁO #{viewingReport.id}</span>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-[8px] ${
                    viewingReport.level === 'ĐỎ'
                      ? 'bg-red-100 text-red-800'
                      : viewingReport.level === 'VÀNG'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  MỨC {viewingReport.level}
                </span>
              </div>
              <button
                onClick={() => setViewingReport(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="bg-slate-50 p-3 rounded-[14px] border border-slate-200">
                <span className="font-bold text-[10px] text-slate-500 uppercase block mb-1">Tin báo gốc từ học sinh:</span>
                <p className="text-slate-900 font-medium italic leading-relaxed">"{viewingReport.raw}"</p>
                <span className="text-[10px] text-slate-400 block mt-1">Thời gian gửi: {viewingReport.time}</span>
              </div>

              <div className="bg-blue-50/80 p-3 rounded-[14px] border border-blue-100">
                <span className="font-bold text-[10px] text-[#1E3A8A] uppercase block mb-1">AI Dịch chuẩn hóa & phân tích:</span>
                <p className="text-[#1E3A8A] leading-relaxed">{viewingReport.translated}</p>
              </div>

              <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-[14px]">
                <span className="font-bold text-[10px] text-amber-900 uppercase block mb-1">Khuyến nghị nghiệp vụ:</span>
                <p className="text-amber-950">{viewingReport.action}</p>
              </div>

              <div className="flex items-center justify-between pt-1 text-slate-500 text-[11px]">
                <span>Trạng thái: <b>{viewingReport.status}</b></span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => handlePrintReport(viewingReport)}
                className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] font-bold rounded-[14px] text-xs transition flex items-center justify-center gap-1.5 border border-blue-200 cursor-pointer shadow-2xs"
              >
                <Printer className="w-4 h-4" />
                <span>In phiếu tiếp nhận nghiệp vụ (A4)</span>
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPrintModal(viewingReport)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-[12px] text-xs transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Xem văn bản</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingReport(null)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-[12px] text-xs transition cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SỬA TIN BÁO (TÍNH NĂNG "SỬA") */}
      {editingReport && isAuthenticated && currentUser?.role === 'owner' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
          <div className="bg-[#FFFFFF] rounded-[24px] max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <span className="font-black text-sm text-[#1E3A8A]">CHỈNH SỬA TIN BÁO #{editingReport.id}</span>
              <button
                onClick={() => setEditingReport(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Phân loại mức độ rủi ro:</label>
                <div className="flex gap-2">
                  {(['ĐỎ', 'VÀNG', 'XANH'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEditLevel(lvl)}
                      className={`flex-1 py-2 text-xs font-bold rounded-[12px] border transition ${
                        editLevel === lvl
                          ? lvl === 'ĐỎ'
                            ? 'bg-red-600 text-white border-red-600'
                            : lvl === 'VÀNG'
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      MỨC {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Trạng thái xử lý:</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-[#FAFAFA] border border-slate-300 rounded-[12px] p-2.5 text-xs focus:outline-none focus:border-[#1E3A8A]"
                >
                  <option value="Chờ xử lý">Chờ xử lý</option>
                  <option value="Đang can thiệp">Đang can thiệp</option>
                  <option value="Đã giải quyết an toàn">Đã giải quyết an toàn</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Chỉ đạo / Khuyến nghị nghiệp vụ:</label>
                <textarea
                  value={editAction}
                  onChange={(e) => setEditAction(e.target.value)}
                  rows={3}
                  className="w-full bg-[#FAFAFA] border border-slate-300 rounded-[12px] p-2.5 text-xs focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setEditingReport(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-[12px] text-xs transition"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex-1 py-2.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[12px] text-xs transition flex items-center justify-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Lưu thay đổi</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KHO TRẮC NGHIỆM 30 CÂU / 10 PHÚT */}
      <QuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onOpenSummary={() => setIsSummaryOpen(true)}
        onOpenStory={() => {
          setIsQuizOpen(false);
          setIsStoryOpen(true);
        }}
      />

      {/* MODAL TRUYỆN TRANH TƯƠNG TÁC RA QUYẾT ĐỊNH (ROLE-PLAYING) */}
      <InteractiveStoryModal
        isOpen={isStoryOpen}
        onClose={() => setIsStoryOpen(false)}
        onSwitchToQuiz={() => {
          setIsStoryOpen(false);
          setIsQuizOpen(true);
        }}
      />

      {/* MODAL THẺ TÓM TẮT NHANH TÀI LIỆU CHIẾN DỊCH */}
      <CampaignSummaryModal
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        onOpenQuiz={() => setIsQuizOpen(true)}
      />

      {/* MODAL BẢNG TÓM TẮT GIỚI THIỆU ỨNG DỤNG */}
      <AppIntroModal
        isOpen={isIntroOpen}
        onClose={() => setIsIntroOpen(false)}
      />

      {/* MODAL THÊM / CHỈNH SỬA TÀI LIỆU CHIẾN DỊCH */}
      {isEditingDocModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
          <div className="bg-white rounded-[22px] max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-[#1E3A8A]" />
                <span className="font-black text-sm text-[#1E3A8A]">
                  {editingDoc ? 'CHỈNH SỬA TÀI LIỆU' : 'THÊM MỚI TÀI LIỆU'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingDocModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDocModal} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Tên / Tiêu đề tài liệu: <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docFormTitle}
                  onChange={(e) => setDocFormTitle(e.target.value)}
                  placeholder="Ví dụ: Hướng dẫn kỹ năng phòng chống lừa đảo..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Loại tài liệu:</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: 'drive', label: 'Google Drive' },
                    { id: 'pdf', label: 'File PDF' },
                    { id: 'doc', label: 'Văn bản' },
                    { id: 'link', label: 'Liên kết' }
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDocFormType(t.id as any)}
                      className={`py-1.5 px-1 text-[11px] font-bold rounded-[8px] border transition cursor-pointer text-center ${
                        docFormType === t.id
                          ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Đường dẫn tài liệu (URL / Link): <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docFormUrl}
                  onChange={(e) => setDocFormUrl(e.target.value)}
                  placeholder="https://drive.google.com/... hoặc /api/document/campaign-pdf"
                  className="w-full bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mô tả ngắn gọn:</label>
                <textarea
                  rows={2}
                  value={docFormDesc}
                  onChange={(e) => setDocFormDesc(e.target.value)}
                  placeholder="Nội dung tóm tắt, đối tượng áp dụng hoặc ghi chú..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditingDocModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-[10px] transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isDocSaving}
                  className="flex-1 py-2.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[10px] transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isDocSaving ? 'Đang lưu...' : 'Lưu tài liệu'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL THÊM / CHỈNH SỬA CHUYÊN ĐỀ CẨM NANG */}
      {isCardModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
          <div className="bg-white rounded-[22px] max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <span className="font-black text-sm text-[#1E3A8A]">
                {editingCard ? 'CHỈNH SỬA CHUYÊN ĐỀ CẨM NANG' : 'THÊM CHUYÊN ĐỀ CẨM NANG MỚI'}
              </span>
              <button
                type="button"
                onClick={() => setIsCardModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Tiêu đề chuyên đề:</label>
                <input
                  type="text"
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  placeholder="Ví dụ: 4. Lừa đảo bẫy nạp tiền trúng thưởng..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Phân loại mức độ rủi ro:</label>
                <div className="flex gap-2">
                  {(['ĐỎ', 'VÀNG', 'XANH'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCardLevel(lvl)}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-[8px] border transition cursor-pointer ${
                        cardLevel === lvl
                          ? lvl === 'ĐỎ'
                            ? 'bg-red-600 text-white border-red-600'
                            : lvl === 'VÀNG'
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      MỨC {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Các bước hướng dẫn hành động (mỗi dòng một bước):
                </label>
                <textarea
                  rows={4}
                  value={cardPointsText}
                  onChange={(e) => setCardPointsText(e.target.value)}
                  placeholder="Tuyệt đối không chuyển tiền.&#10;Chụp lại toàn bộ màn hình tin nhắn.&#10;Báo ngay cho Công an xã Đông Giang."
                  className="w-full bg-slate-50 border border-slate-300 rounded-[10px] p-2.5 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCardModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-[10px] transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleSaveCardModal}
                  className="flex-1 py-2.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[10px] transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu chuyên đề</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CẬP NHẬT TÀI LIỆU CHỈ ĐẠO & HUẤN LUYỆN TRỢ LÝ ẢO */}
      {isNotesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
          <div className="bg-white rounded-[22px] max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#1E3A8A]" />
                <span className="font-black text-sm text-[#1E3A8A]">
                  CẬP NHẬT TÀI LIỆU CHỈ ĐẠO &amp; HUẤN LUYỆN AI
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsNotesModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed">
                Nội dung văn bản quy chuẩn này sẽ nạp trực tiếp vào hệ thống để Trợ lý ảo căn cứ trả lời 1 câu hành động cho học sinh:
              </p>

              <textarea
                rows={6}
                value={handbookNotes}
                onChange={(e) => setHandbookNotes(e.target.value)}
                placeholder="Nhập các quy định, văn bản chỉ đạo của Công an xã Đông Giang..."
                className="w-full bg-slate-50 border border-slate-300 rounded-[12px] p-3 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
              />

              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNotesModalOpen(false)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-[10px] transition cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await handleSaveHandbookToServer(handbookCards, handbookNotes, documents);
                    setIsNotesModalOpen(false);
                  }}
                  disabled={isSavingHandbook}
                  className="flex-1 py-2.5 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[10px] transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingHandbook ? 'Đang lưu...' : 'Lưu & Huấn luyện AI ngay'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL XÁC THỰC QUẢN TRỊ NHANH (MÃ BẢO MẬT CÔNG AN XÃ) */}
      {isQuickAuthOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-[22px] max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 text-center">
            <div className="w-12 h-12 rounded-[14px] bg-blue-50 text-[#1E3A8A] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>

            <div>
              <h4 className="font-black text-sm text-[#1E3A8A]">
                XÁC THỰC QUYỀN QUẢN TRỊ
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Vui lòng nhập mã nghiệp vụ để thực hiện thao tác Thêm, Sửa, Xóa hoặc Cập nhật tài liệu
              </p>
            </div>

            <form onSubmit={handleQuickAuthSubmit} className="space-y-3 pt-1">
              <input
                type="text"
                value={quickAuthUsername}
                onChange={(e) => setQuickAuthUsername(e.target.value)}
                placeholder="Tên đăng nhập quản trị"
                autoComplete="username"
                className="w-full text-sm p-2.5 px-3 bg-slate-50 border border-slate-300 rounded-[12px] text-center focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
              />
              <div className="relative flex items-center">
                <input
                  type={showQuickAuthPassword ? 'text' : 'password'}
                  value={quickAuthPassword}
                  onChange={(e) => setQuickAuthPassword(e.target.value)}
                  placeholder="Mật khẩu quản trị"
                  autoComplete="current-password"
                  className="w-full text-sm p-2.5 pl-3 pr-10 bg-slate-50 border border-slate-300 rounded-[12px] text-center font-bold focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowQuickAuthPassword(!showQuickAuthPassword)}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  title={showQuickAuthPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                >
                  {showQuickAuthPassword ? (
                    <EyeOff className="w-4 h-4 text-slate-600" />
                  ) : (
                    <Eye className="w-4 h-4 text-slate-400" />
                  )}
                </button>
              </div>

              {quickAuthError && (
                <p className="text-xs text-red-600 font-bold animate-shake">
                  {quickAuthError}
                </p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsQuickAuthOpen(false);
                    setPendingAction(null);
                  }}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-[10px] text-xs transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[10px] text-xs transition shadow-xs cursor-pointer"
                >
                  Xác nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MÀN HÌNH KHÓA AN NINH TRẠM TRỰC BAN (AUTO-LOCK 3 PHÚT KHÔNG THAO TÁC) */}
      {isScreenLocked && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-[24px] max-w-md w-full p-6 text-center border-2 border-slate-300 shadow-2xl space-y-4">
            <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border-2 border-red-200">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[11px] font-black uppercase text-red-600 tracking-wider block mb-1">
                BẢO MẬT AN TOÀN TRỰC BAN 24/7
              </span>
              <h3 className="text-lg font-black text-slate-900">
                MÀN HÌNH ĐÃ TỰ ĐỘNG KHÓA
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Hệ thống tự động khóa bảo vệ thông tin mật và danh tính học sinh sau 3 phút cán bộ trực ban không thao tác trên máy tính.
              </p>
            </div>

            <form onSubmit={handleUnlockScreen} className="space-y-3 pt-2">
              <input
                type="text"
                value={unlockUsername}
                onChange={(e) => setUnlockUsername(e.target.value)}
                placeholder="Tên đăng nhập quản trị"
                autoComplete="username"
                className="w-full text-base p-3 px-4 bg-slate-50 border border-slate-300 rounded-[14px] text-center focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
              />
              <div className="relative flex items-center">
                <input
                  type={showUnlockPassword ? 'text' : 'password'}
                  value={unlockPassword}
                  onChange={(e) => setUnlockPassword(e.target.value)}
                  placeholder="Mật khẩu quản trị"
                  autoComplete="current-password"
                  className="w-full text-base p-3 pl-4 pr-11 bg-slate-50 border border-slate-300 rounded-[14px] text-center font-bold focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowUnlockPassword(!showUnlockPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md transition cursor-pointer"
                  title={showUnlockPassword ? 'Ẩn mã nghiệp vụ' : 'Hiển thị mã nghiệp vụ'}
                  aria-label={showUnlockPassword ? 'Ẩn mã nghiệp vụ' : 'Hiển thị mã nghiệp vụ'}
                >
                  {showUnlockPassword ? (
                    <EyeOff className="w-5 h-5 text-slate-500" />
                  ) : (
                    <Eye className="w-5 h-5 text-slate-400" />
                  )}
                </button>
              </div>

              {unlockError && (
                <p className="text-xs font-bold text-red-600">{unlockError}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#1E3A8A] hover:bg-[#172554] text-white font-black text-xs uppercase tracking-wider rounded-[14px] shadow-md transition cursor-pointer"
              >
                MỞ KHÓA MÀN HÌNH TRỰC BAN
              </button>

              <button
                type="button"
                onClick={() => {
                  void endAdminSession();
                  setIsScreenLocked(false);
                  setUnlockUsername('');
                  setUnlockPassword('');
                }}
                className="text-xs text-slate-500 hover:text-red-600 font-semibold underline block mx-auto pt-1 cursor-pointer"
              >
                Đăng xuất tài khoản
              </button>
            </form>
          </div>
        </div>
      )}

      {/* VÙNG CHẠM NGÓN CÁI TRÊN ĐIỆN THOẠI (BOTTOM STICKY BAR) - THAO TÁC 1 TAY NHANH CHÓNG KHI HOẢNG LOẠN */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-3 py-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_25px_rgba(0,0,0,0.1)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-1">
          <a
            href="tel:111"
            className="flex-1 py-2.5 px-2 bg-red-600 active:bg-red-700 text-white font-black text-xs rounded-[12px] flex items-center justify-center gap-1 shadow-sm active:scale-95 transition"
          >
            <PhoneCall className="w-3.5 h-3.5 shrink-0" />
            <span>Gọi 111</span>
          </a>
          <a
            href="tel:02526277106"
            className="flex-1 py-2.5 px-2 bg-[#1E3A8A] active:bg-[#172554] text-white font-black text-xs rounded-[12px] flex items-center justify-center gap-1 shadow-sm active:scale-95 transition"
          >
            <PhoneCall className="w-3.5 h-3.5 shrink-0" />
            <span>CAX Đông Giang</span>
          </a>
        </div>
        
        {activeTab === 'report' ? (
          <button
            onClick={handleSubmitReport}
            disabled={!reportInput.trim() || isSubmitting}
            className="py-2.5 px-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 active:from-emerald-700 active:to-teal-800 disabled:opacity-40 text-white font-black text-xs rounded-[12px] flex items-center justify-center gap-1 shadow-md active:scale-95 transition shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>GỬI NGAY</span>
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('report')}
            className="py-2.5 px-3 bg-amber-500 active:bg-amber-600 text-white font-black text-xs rounded-[12px] flex items-center justify-center gap-1 shadow-md active:scale-95 transition shrink-0 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>BÁO KHẨN</span>
          </button>
        )}
      </div>

      {/* MODAL XEM TRƯỚC VĂN BẢN & XUẤT HỒ SƠ NGHIỆP VỤ */}
      {showPrintModal && isAuthenticated && currentUser?.role === 'owner' && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
          <div className="bg-white rounded-[24px] max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-[#1E3A8A]" />
                <h3 className="font-black text-sm sm:text-base text-[#1E3A8A]">
                  XUẤT BẢN &amp; IN HỒ SƠ TIẾP NHẬN #{showPrintModal.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintModal(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nội dung xem trước văn bản chuẩn A4 */}
            <div className="flex-1 overflow-y-auto border border-slate-200 rounded-[14px] p-4 bg-slate-50 text-xs space-y-3 font-serif">
              <div className="grid grid-cols-2 text-center text-[11px] pb-2 border-b border-slate-300">
                <div>
                  <div className="font-bold uppercase">CÔNG AN TỈNH LÂM ĐỒNG</div>
                  <div className="font-extrabold uppercase underline">CÔNG AN XÃ ĐÔNG GIANG</div>
                  <div className="text-[10px] mt-1 font-sans">Số: <b>{showPrintModal.id}</b>/PXT-CADG</div>
                </div>
                <div>
                  <div className="font-bold uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                  <div className="font-semibold italic">Độc lập - Tự do - Hạnh phúc</div>
                  <div className="text-[10px] italic mt-1 font-sans">
                    Đông Giang, ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}
                  </div>
                </div>
              </div>

              <div className="text-center py-2">
                <h4 className="font-extrabold text-sm uppercase text-slate-900">
                  PHIẾU TIẾP NHẬN &amp; XỬ LÝ TIN BÁO TỐ GIÁC
                </h4>
                <p className="text-[10px] italic text-slate-600">
                  (Hệ thống Phản ứng Nhanh Phòng chống Lừa đảo Trực tuyến Học đường 24/7)
                </p>
              </div>

              <div className="bg-white p-3 rounded-md border border-slate-300 space-y-1.5 font-sans text-[11px]">
                <div className="grid grid-cols-2 gap-2">
                  <div><b>Mã tin báo:</b> #{showPrintModal.id}</div>
                  <div>
                    <b>Mức độ rủi ro:</b>{' '}
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      showPrintModal.level === 'ĐỎ'
                        ? 'bg-red-600 text-white'
                        : showPrintModal.level === 'VÀNG'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      MỨC {showPrintModal.level}
                    </span>
                  </div>
                  <div><b>Thời gian:</b> {showPrintModal.time}</div>
                  <div><b>Trạng thái:</b> {showPrintModal.status}</div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-bold text-slate-800 uppercase text-[11px]">I. NỘI DUNG TIN BÁO NGUYÊN VĂN:</div>
                <div className="bg-white p-2.5 rounded border border-slate-300 font-sans text-xs italic text-slate-900 leading-relaxed">
                  "{showPrintModal.raw}"
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-bold text-blue-900 uppercase text-[11px]">II. AI DỊCH THUẬT NGỮ &amp; PHÂN TÍCH:</div>
                <div className="bg-blue-50 p-2.5 rounded border border-blue-200 font-sans text-xs text-[#1E3A8A] leading-relaxed">
                  {showPrintModal.translated}
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-bold text-amber-900 uppercase text-[11px]">III. BIỆN PHÁP NGHIỆP VỤ &amp; CHỈ ĐẠO TRỰC BAN:</div>
                <div className="bg-amber-50 p-2.5 rounded border border-amber-300 font-sans text-xs text-amber-950 font-semibold leading-relaxed">
                  {showPrintModal.action || 'Khẩn trương hỗ trợ an toàn cho nạn nhân, sao lưu chứng cứ và can thiệp bảo vệ.'}
                </div>
              </div>

              <div className="grid grid-cols-2 text-center pt-4 pb-2 text-[11px]">
                <div>
                  <div className="font-bold uppercase">CÁN BỘ TIẾP NHẬN</div>
                  <div className="italic text-[10px]">(Ký, ghi rõ họ tên)</div>
                  <div className="h-10"></div>
                  <div className="font-bold">Đại úy Nguyễn Văn Hùng</div>
                </div>
                <div>
                  <div className="font-bold uppercase">TRƯỞNG CÔNG AN XÃ</div>
                  <div className="italic text-[10px]">(Ký, đóng dấu xác nhận)</div>
                  <div className="h-10"></div>
                  <div className="font-bold">Trung tá Lê Quang Minh</div>
                </div>
              </div>
            </div>

            {/* Các nút hành động: In ngay, Tải file Word, Sao chép */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadReportDoc(showPrintModal)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-[10px] text-xs transition flex items-center gap-1.5 border border-slate-300 cursor-pointer"
                  title="Tải văn bản định dạng Word"
                >
                  <Download className="w-3.5 h-3.5 text-blue-700" />
                  <span>Tải file Word (.doc)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyReportText(showPrintModal)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-[10px] text-xs transition flex items-center gap-1.5 border border-slate-300 cursor-pointer"
                >
                  {copyDocSuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copyDocSuccess ? 'Đã sao chép!' : 'Sao chép văn bản'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPrintModal(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-[10px] text-xs transition cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handlePrintReport(showPrintModal);
                  }}
                  className="px-5 py-2 bg-[#1E3A8A] hover:bg-[#172554] text-white font-bold rounded-[10px] text-xs transition flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>IN PHIẾU NGAY (A4)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BIỂU MẪU CHUẨN IN NGHIỆP VỤ (CHỈ HIỂN THỊ KHI IN QUA @MEDIA PRINT) */}
      {(printableReport || selectedReport) && (
        <div id="printable-police-dossier" className="hidden print:block">
          {(() => {
            const reportToPrint = printableReport || selectedReport;
            if (!reportToPrint) return null;
            const docDate = new Date();
            const day = String(docDate.getDate()).padStart(2, '0');
            const month = String(docDate.getMonth() + 1).padStart(2, '0');
            const year = docDate.getFullYear();

            return (
              <div style={{ fontFamily: "'Times New Roman', Times, serif", color: '#000000', fontSize: '13pt', lineHeight: 1.45 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '14px' }}>
                  <tbody>
                    <tr>
                      <td style={{ width: '45%', textAlign: 'center', verticalAlign: 'top' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '11pt', textTransform: 'uppercase' }}>CÔNG AN TỈNH LÂM ĐỒNG</div>
                        <div style={{ fontWeight: 'bold', fontSize: '12pt', textTransform: 'uppercase', textDecoration: 'underline' }}>CÔNG AN XÃ ĐÔNG GIANG</div>
                        <div style={{ fontSize: '10.5pt', marginTop: '4px' }}>Số: <strong>{reportToPrint.id}</strong>/PXT-CADG</div>
                        <div style={{ borderTop: '1px solid #000', width: '35%', margin: '4px auto 0 auto' }}></div>
                      </td>
                      <td style={{ width: '55%', textAlign: 'center', verticalAlign: 'top' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '12pt', textTransform: 'uppercase' }}>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                        <div style={{ fontWeight: 'bold', fontSize: '11.5pt' }}>Độc lập - Tự do - Hạnh phúc</div>
                        <div style={{ borderTop: '1px solid #000', width: '50%', margin: '4px auto 0 auto' }}></div>
                        <div style={{ fontStyle: 'italic', fontSize: '11pt', marginTop: '6px' }}>
                          Đông Giang, ngày {day} tháng {month} năm {year}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ textAlign: 'center', margin: '22px 0 16px 0' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '15pt', textTransform: 'uppercase' }}>
                    PHIẾU TIẾP NHẬN &amp; XỬ LÝ TIN BÁO TỐ GIÁC
                  </div>
                  <div style={{ fontStyle: 'italic', fontSize: '11pt', marginTop: '4px' }}>
                    (Hệ thống Phản ứng Nhanh Phòng chống Lừa đảo Trực tuyến Học đường 24/7)
                  </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px', border: '1px solid #000' }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '6px 10px', border: '1px solid #000', fontWeight: 'bold', width: '25%', background: '#f5f5f5' }}>
                        Mã tin báo:
                      </td>
                      <td style={{ padding: '6px 10px', border: '1px solid #000', width: '30%' }}>
                        <strong>#{reportToPrint.id}</strong>
                      </td>
                      <td style={{ padding: '6px 10px', border: '1px solid #000', fontWeight: 'bold', width: '25%', background: '#f5f5f5' }}>
                        Mức độ rủi ro:
                      </td>
                      <td style={{ padding: '6px 10px', border: '1px solid #000', width: '20%' }}>
                        <strong style={{ border: '1.5px solid #000', padding: '2px 8px' }}>MỨC {reportToPrint.level}</strong>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '6px 10px', border: '1px solid #000', fontWeight: 'bold', background: '#f5f5f5' }}>
                        Thời gian nhận:
                      </td>
                      <td style={{ padding: '6px 10px', border: '1px solid #000' }}>{reportToPrint.time}</td>
                      <td style={{ padding: '6px 10px', border: '1px solid #000', fontWeight: 'bold', background: '#f5f5f5' }}>
                        Trạng thái hồ sơ:
                      </td>
                      <td style={{ padding: '6px 10px', border: '1px solid #000' }}><strong>{reportToPrint.status}</strong></td>
                    </tr>
                    <tr>
                      <td style={{ padding: '6px 10px', border: '1px solid #000', fontWeight: 'bold', background: '#f5f5f5' }}>
                        Kênh tiếp nhận:
                      </td>
                      <td colSpan={3} style={{ padding: '6px 10px', border: '1px solid #000' }}>
                        Kênh gửi tin phản ứng nhanh ẩn danh (Học sinh / Phụ huynh xã Đông Giang)
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ fontWeight: 'bold', fontSize: '12pt', textTransform: 'uppercase', marginTop: '16px', marginBottom: '6px' }}>
                  I. NỘI DUNG TIN BÁO NGUYÊN VĂN (LỜI TRÌNH BÁO BAN ĐẦU)
                </div>
                <div style={{ border: '1px solid #000', padding: '10px 14px', fontSize: '12pt', lineHeight: 1.5, background: '#fafafa', marginBottom: '14px' }}>
                  <em>"{reportToPrint.raw}"</em>
                </div>

                <div style={{ fontWeight: 'bold', fontSize: '12pt', textTransform: 'uppercase', marginTop: '16px', marginBottom: '6px' }}>
                  II. DỊCH NGHĨA THUẬT NGỮ &amp; ĐÁNH GIÁ NGUY CƠ AI
                </div>
                <div style={{ border: '1px solid #000', padding: '10px 14px', fontSize: '12pt', lineHeight: 1.5, background: '#f0f7ff', marginBottom: '14px' }}>
                  {reportToPrint.translated}
                </div>

                <div style={{ fontWeight: 'bold', fontSize: '12pt', textTransform: 'uppercase', marginTop: '16px', marginBottom: '6px' }}>
                  III. PHƯƠNG ÁN XỬ LÝ &amp; CHỈ ĐẠO CỦA CÁN BỘ TRỰC BAN
                </div>
                <div style={{ border: '1.5px solid #000', padding: '10px 14px', fontSize: '12pt', lineHeight: 1.5, background: '#fefce8', fontWeight: 'bold', marginBottom: '20px' }}>
                  {reportToPrint.action || 'Khẩn trương liên hệ hỗ trợ tâm lý nạn nhân, sao lưu chứng cứ điện tử, báo cáo chỉ huy và cử tổ công tác can thiệp bảo vệ an toàn.'}
                </div>

                <table style={{ width: '100%', marginTop: '30px', borderCollapse: 'collapse', pageBreakInside: 'avoid' }}>
                  <tbody>
                    <tr>
                      <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top', fontSize: '12pt' }}>
                        <strong>CÁN BỘ TRỰC BAN TIẾP NHẬN</strong><br />
                        <span style={{ fontStyle: 'italic', fontSize: '11pt' }}>(Ký, ghi rõ họ tên)</span>
                        <div style={{ height: '70px' }}></div>
                        <strong>Đại úy Nguyễn Văn Hùng</strong>
                      </td>
                      <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top', fontSize: '12pt' }}>
                        <strong>TRƯỞNG CÔNG AN XÃ ĐÔNG GIANG</strong><br />
                        <span style={{ fontStyle: 'italic', fontSize: '11pt' }}>(Ký, đóng dấu xác nhận)</span>
                        <div style={{ height: '70px' }}></div>
                        <strong>Trung tá Lê Quang Minh</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })()}
        </div>
      )}

      {/* FOOTER BẢN QUYỀN: CỐ ĐỊNH Ở CUỐI TRANG CHỮ NHỎ MÀU XÁM */}
      <footer className="py-4 text-center text-xs text-[#9CA3AF] border-t border-slate-200/80 bg-white">
        © 2026 Bản quyền ý tưởng &amp; Phát triển • Tác giả: Ngọc Hưng, CB CAX Đông Giang, tỉnh Lâm Đồng.
      </footer>
    </div>
  );
}
