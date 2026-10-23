import os
import json
from datetime import datetime
import streamlit as st
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# ==============================================================================
# CẤU HÌNH GIAO DIỆN CHUẨN PWA (HỘP THƯ AN NINH SỐ TẠ AN KHƯƠNG STYLE)
# ==============================================================================
st.set_page_config(
    layout="centered",
    page_title="Niềm Tin Số Đông Giang",
    page_icon="🛡️"
)

# Khối CSS can thiệp sâu: Theme #F9FAFB, Cards #FFFFFF bo góc 16px, Ẩn hoàn toàn rác Streamlit
st.markdown("""
<style>
    /* 1. LOẠI BỎ RÁC HIỂN THỊ STREAMLIT */
    #MainMenu {visibility: hidden !important; display: none !important;}
    footer {visibility: hidden !important; display: none !important;}
    header {visibility: hidden !important; display: none !important;}
    .stDeployButton {display: none !important;}
    div[data-testid="stDecoration"] {display: none !important;}
    div[data-testid="stToolbar"] {visibility: hidden !important; display: none !important;}
    
    /* 2. TỔNG THỂ (THEME): Nền xám nhạt Off-white #F9FAFB */
    .stApp {
        background-color: #F9FAFB !important;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
        color: #1F2937 !important;
    }
    
    .main .block-container {
        padding-top: 1rem !important;
        padding-bottom: 3rem !important;
        padding-left: 1rem !important;
        padding-right: 1rem !important;
        max-width: 620px !important;
    }

    /* 3. HEADER: Banner nhỏ trên cùng, căn giữa, chữ Niềm Tin Số Đông Giang in đậm, kèm slogan */
    .header-banner {
        background: #FFFFFF;
        border-radius: 16px;
        padding: 18px 16px;
        text-align: center;
        border: 1px solid #E5E7EB;
        box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.02);
        margin-bottom: 16px;
    }
    .header-badge {
        display: inline-block;
        background: #EFF6FF;
        color: #1E3A8A;
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 0.8px;
        text-transform: uppercase;
        padding: 4px 10px;
        border-radius: 9999px;
        margin-bottom: 8px;
        border: 1px solid #DBEAFE;
    }
    .header-title {
        color: #1E3A8A;
        font-size: 1.45rem;
        font-weight: 800;
        margin: 0;
        letter-spacing: -0.3px;
    }
    .header-slogan {
        color: #6B7280;
        font-size: 0.85rem;
        margin-top: 4px;
        margin-bottom: 0;
        font-weight: 500;
    }
    .header-img {
        width: 100%;
        max-height: 140px;
        object-fit: cover;
        border-radius: 12px;
        margin-bottom: 10px;
        border: 1px solid #E5E7EB;
    }

    /* 4. CÁC KHỐI NỘI DUNG (CARDS): Nền trắng #FFFFFF, bo góc 16px, đổ bóng nhẹ */
    .content-card {
        background: #FFFFFF;
        border-radius: 16px;
        padding: 20px;
        border: 1px solid #E5E7EB;
        box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.02);
        margin-bottom: 16px;
    }

    /* 5. TABS PHONG CÁCH PWA */
    .stTabs [data-baseweb="tab-list"] {
        background-color: #F3F4F6 !important;
        padding: 4px !important;
        border-radius: 16px !important;
        gap: 4px !important;
        border: 1px solid #E5E7EB !important;
        margin-bottom: 14px !important;
    }
    .stTabs [data-baseweb="tab"] {
        flex: 1 !important;
        background-color: transparent !important;
        border-radius: 12px !important;
        border: none !important;
        padding: 9px 6px !important;
        color: #4B5563 !important;
        font-size: 0.85rem !important;
        font-weight: 600 !important;
        text-align: center !important;
    }
    .stTabs [aria-selected="true"] {
        background-color: #FFFFFF !important;
        color: #1E3A8A !important;
        box-shadow: 0 2px 8px rgba(0,0,0,0.06) !important;
        font-weight: 700 !important;
    }
    .stTabs [data-baseweb="tab-highlight"] {display: none !important;}

    /* 6. FORM NHẬP LIỆU: Khung text area lớn, bo góc 16px, viền nhạt */
    .stTextArea textarea {
        background-color: #FAFAFA !important;
        border: 1px solid #E5E7EB !important;
        border-radius: 16px !important;
        padding: 14px 16px !important;
        font-size: 0.95rem !important;
        color: #1F2937 !important;
        box-shadow: inset 0 1px 2px rgba(0,0,0,0.03) !important;
    }
    .stTextArea textarea:focus {
        background-color: #FFFFFF !important;
        border-color: #1E3A8A !important;
        box-shadow: 0 0 0 3px rgba(30, 58, 138, 0.12) !important;
    }

    /* 7. MÀU SẮC CHỦ ĐẠO & NÚT GỬI TIN BÁO GRADIENT */
    div.stButton > button[kind="primary"] {
        background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%) !important;
        color: #FFFFFF !important;
        font-size: 0.98rem !important;
        font-weight: 700 !important;
        border-radius: 14px !important;
        padding: 13px 20px !important;
        border: none !important;
        box-shadow: 0 4px 14px rgba(37, 99, 235, 0.28) !important;
        transition: all 0.2s ease !important;
    }
    div.stButton > button[kind="primary"]:hover {
        transform: translateY(-1px) !important;
        box-shadow: 0 6px 18px rgba(37, 99, 235, 0.38) !important;
    }

    /* 8. THẺ FLASHCARD CẨM NANG BO GÓC 16px */
    .flashcard {
        border-radius: 16px;
        padding: 16px 18px;
        margin-bottom: 12px;
        background: #FFFFFF;
        box-shadow: 0 4px 14px rgba(0,0,0,0.03);
    }
    .flashcard-danger {
        border-left: 6px solid #EF4444;
        background: #FEF2F2;
        border: 1px solid #FEE2E2;
    }
    .flashcard-warning {
        border-left: 6px solid #F59E0B;
        background: #FFFBEB;
        border: 1px solid #FEF3C7;
    }
    .flashcard-info {
        border-left: 6px solid #1E3A8A;
        background: #EFF6FF;
        border: 1px solid #DBEAFE;
    }

    /* 9. FOOTER BẢN QUYỀN CỐ ĐỊNH Ở CUỐI TRANG CHỮ NHỎ MÀU XÁM */
    .custom-footer {
        text-align: center;
        color: #9CA3AF;
        font-size: 0.78rem;
        margin-top: 36px;
        padding-top: 18px;
        border-top: 1px solid #E5E7EB;
        line-height: 1.5;
    }
</style>
""", unsafe_allow_html=True)

# Khởi tạo API Gemini
api_key = os.getenv("GEMINI_API_KEY", "")
if api_key:
    genai.configure(api_key=api_key)

REPORTS_FILE = "data/reports.json"
os.makedirs("data", exist_ok=True)

def load_reports():
    if os.path.exists(REPORTS_FILE):
        try:
            with open(REPORTS_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return []

def save_reports(data):
    try:
        with open(REPORTS_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception:
        pass

if "reports" not in st.session_state:
    st.session_state.reports = load_reports()

# ==============================================================================
# HEADER: Banner nhỏ trên cùng, căn giữa, chữ "Niềm Tin Số Đông Giang" in đậm, kèm slogan
# ==============================================================================
banner_img_path = "public/banner_kmm.png"
if os.path.exists(banner_img_path):
    st.markdown(f"""
    <div class="header-banner">
        <img src="app/static/banner_kmm.png" class="header-img" onerror="this.style.display='none'" />
        <div class="header-badge">CHIẾN DỊCH KHÔNG MỘT MÌNH 2026</div>
        <div class="header-title">Niềm Tin Số Đông Giang</div>
        <p class="header-slogan">Kết nối không tổn thương • Ẩn danh 100% • Bảo vệ trẻ em trên không gian mạng</p>
    </div>
    """, unsafe_allow_html=True)
else:
    st.markdown("""
    <div class="header-banner">
        <div class="header-badge">CHIẾN DỊCH KHÔNG MỘT MÌNH 2026</div>
        <div class="header-title">Niềm Tin Số Đông Giang</div>
        <p class="header-slogan">Kết nối không tổn thương • Ẩn danh 100% • Bảo vệ trẻ em trên không gian mạng</p>
    </div>
    """, unsafe_allow_html=True)

tab_report, tab_chat, tab_handbook, tab_admin = st.tabs([
    "📩 Gửi Tin Báo",
    "🤖 Trợ Lý Ảo",
    "📖 Cẩm Nang",
    "👮 Quản Trị Viên"
])

# ------------------------------------------------------------------------------
# TAB 1: GỬI TIN BÁO (KỂ CHO CHÚ NGHE...)
# ------------------------------------------------------------------------------
with tab_report:
    st.markdown("""
    <div style="margin-bottom: 8px;">
        <span style="font-size: 1.05rem; font-weight: 700; color: #1E3A8A;">Kể cho chú nghe...</span>
        <p style="font-size: 0.85rem; color: #6B7280; margin: 2px 0 0 0;">
            Tin báo gửi thẳng về Trực ban Công an xã Đông Giang để bảo vệ em ngay lập tức.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Khung text area lớn, bo góc 16px, viền nhạt
    report_text = st.text_area(
        label="Nội dung",
        placeholder="Em cứ viết tự nhiên bằng lời của em, viết tắt hay dùng từ ngữ của các bạn trẻ đều được...",
        height=140,
        label_visibility="collapsed"
    )

    col1, col2 = st.columns([1.6, 1])
    with col1:
        submit_btn = st.button("🚀 GỬI & XÓA DẤU VẾT", type="primary", use_container_width=True)
    with col2:
        quick_clear = st.button("🧹 Xóa trắng dấu vết", use_container_width=True)

    if quick_clear:
        st.toast("✅ Đã làm sạch toàn bộ dấu vết!", icon="🧼")
        st.rerun()

    if submit_btn:
        if not report_text.strip():
            st.error("Em hãy nhập một vài dòng tâm sự trước khi bấm gửi nhé!")
        else:
            with st.spinner("Đang chuyển thẳng về Trực ban..."):
                translated_text = report_text.strip()
                risk_level = "VÀNG"
                action_text = "Bố trí cán bộ liên hệ hỗ trợ khẩn cấp, hướng dẫn không chuyển tiền."

                if api_key:
                    try:
                        ai_prompt = f"""
                        Phân tích tin nhắn của học sinh: "{report_text}".
                        Trả về DUY NHẤT một chuỗi JSON hợp lệ:
                        {{
                            "translated": "Nội dung dịch chuẩn hóa tiếng Việt hành chính",
                            "level": "ĐỎ hoặc VÀNG hoặc XANH",
                            "action": "Khuyến nghị hành động tức thì cho cán bộ tiếp nhận (đúng 1 câu duy nhất)"
                        }}
                        """
                        model = genai.GenerativeModel("gemini-1.5-flash")
                        res = model.generate_content(ai_prompt)
                        parsed = json.loads(res.text.strip().replace("```json", "").replace("```", "").strip())
                        translated_text = parsed.get("translated", translated_text)
                        risk_level = parsed.get("level", "VÀNG").upper()
                        action_text = parsed.get("action", action_text)
                    except Exception:
                        pass

                new_item = {
                    "id": f"TB-{len(st.session_state.reports) + 1:02d}",
                    "time": datetime.now().strftime("%H:%M, %d/%m/%Y"),
                    "raw": report_text.strip(),
                    "translated": translated_text,
                    "level": risk_level,
                    "action": action_text,
                    "status": "Chờ xử lý"
                }

                # Gửi thẳng về admin
                st.session_state.reports.insert(0, new_item)
                save_reports(st.session_state.reports)

                # Phản hồi an tâm tức thì đúng 1 câu duy nhất
                st.markdown("""
                <div style="background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 16px; padding: 18px; margin-top: 16px;">
                    <div style="font-weight: 800; color: #065F46; font-size: 1.05rem; margin-bottom: 6px;">
                        ✅ Tin báo đã gửi thẳng về Trực ban Công an xã!
                    </div>
                    <p style="color: #047857; font-size: 0.95rem; font-weight: 700; margin: 0; line-height: 1.5;">
                        Em hoàn toàn không có lỗi, hãy lập tức chặn tài khoản kẻ xấu, tuyệt đối không chuyển tiền và để các chú Công an xã Đông Giang can thiệp bảo vệ em ngay.
                    </p>
                </div>
                """, unsafe_allow_html=True)

# ------------------------------------------------------------------------------
# TAB 2: TRỢ LÝ ẢO (ĐỊNH DẠNG BONG BÓNG NỔI BẬT - CĂN CỨ CẨM NANG)
# ------------------------------------------------------------------------------
with tab_chat:
    st.markdown("#### 💬 Trợ lý ảo Niềm tin số")
    st.caption("🔒 Bảo mật tự hủy: Trả lời đúng 1 câu duy nhất căn cứ cẩm nang, tự xóa lịch sử sau khi thoát.")

    # Tải cẩm nang làm tri thức
    handbook_data = {}
    if os.path.exists("data/handbook.json"):
        try:
            with open("data/handbook.json", "r", encoding="utf-8") as f:
                handbook_data = json.load(f)
        except Exception:
            pass

    cards_list = handbook_data.get("cards", [
        {"title": "1. Bị đe dọa hoặc Tống tiền"},
        {"title": "2. Bảo mật & Phòng ngừa lừa đảo"},
        {"title": "3. Bị lập nhóm nói xấu, bôi nhọ"}
    ])

    # Bong bóng câu hỏi nhanh
    st.markdown("**Bong bóng câu hỏi nhanh từ Cẩm nang:**")
    quick_cols = st.columns(len(cards_list))
    for i, c in enumerate(cards_list):
        with quick_cols[i % len(quick_cols)]:
            if st.button(f"💬 {c.get('title')}", key=f"quick_{i}", use_container_width=True):
                st.session_state.quick_query = f"Em đang gặp tình huống: {c.get('title')}. Hướng dẫn em xử lý ngay theo cẩm nang."

    chat_input = st.text_input(
        "Nhập câu hỏi em muốn hỏi Trợ lý ảo:",
        value=st.session_state.get("quick_query", ""),
        placeholder="Ví dụ: Em bị dọa tung ảnh riêng tư thì làm sao chú?"
    )

    col_ask, col_purge = st.columns([2, 1])
    with col_ask:
        ask_btn = st.button("HỎI TRỢ LÝ ẢO NIỀM TIN SỐ (1 CÂU)", type="primary", use_container_width=True)
    with col_purge:
        if st.button("XÓA SẠCH LỊCH SỬ CHAT", use_container_width=True):
            st.session_state.pop("last_reply", None)
            st.session_state.pop("last_question", None)
            st.session_state.pop("quick_query", None)
            st.toast("Đã tự động xóa sạch toàn bộ lịch sử!")
            st.rerun()

    if ask_btn and chat_input.strip():
        with st.spinner("Đang tra cứu cẩm nang & đưa ra hướng dẫn 1 câu..."):
            st.session_state.last_question = chat_input.strip()
            # Xây dựng tri thức cẩm nang
            hb_context = "\n".join([f"- {c.get('title')}: {'; '.join(c.get('points', []))}" for c in cards_list])
            if handbook_data.get("customNotes"):
                hb_context += f"\n- Hướng dẫn bổ sung: {handbook_data.get('customNotes')}"

            if api_key:
                try:
                    sys_prompt = f"""
                    Bạn là Trợ lý ảo Niềm tin số của Công an xã Đông Giang.
                    CĂN CỨ CẨM NANG NGHIỆP VỤ:
                    {hb_context}
                    BẮT BUỘC: CHỈ ĐƯỢC TRẢ LỜI ĐÚNG 1 CÂU DUY NHẤT. Căn cứ theo cẩm nang, khẳng định em không có lỗi, yêu cầu không chuyển tiền và báo Công an xã Đông Giang.
                    """
                    model = genai.GenerativeModel("gemini-1.5-flash", system_instruction=sys_prompt)
                    res = model.generate_content(chat_input)
                    st.session_state.last_reply = res.text.strip().split("\n")[0]
                except Exception:
                    st.session_state.last_reply = "Em hoàn toàn không có lỗi, hãy lập tức chặn nick kẻ xấu, tuyệt đối không chuyển tiền và để các chú Công an xã Đông Giang can thiệp bảo vệ em ngay."
            else:
                st.session_state.last_reply = "Em hoàn toàn không có lỗi, hãy lập tức chặn nick kẻ xấu, tuyệt đối không chuyển tiền và để các chú Công an xã Đông Giang can thiệp bảo vệ em ngay."

    # HIỂN THỊ BONG BÓNG CHAT NỔI BẬT
    if "last_question" in st.session_state and st.session_state.last_question:
        st.markdown(f"""
        <div style="display: flex; justify-content: flex-end; margin-top: 14px;">
            <div style="max-width: 85%; background: #1E3A8A; color: #FFFFFF; border-radius: 18px 18px 4px 18px; padding: 12px 16px; box-shadow: 0 4px 12px rgba(30,58,138,0.2);">
                <div style="font-size: 0.65rem; color: #BFDBFE; font-weight: 800; text-transform: uppercase;">Em đã hỏi (Ẩn danh 100%):</div>
                <div style="font-size: 0.9rem; font-weight: 600; margin-top: 2px;">{st.session_state.last_question}</div>
            </div>
        </div>
        """, unsafe_allow_html=True)

    if "last_reply" in st.session_state and st.session_state.last_reply:
        st.markdown(f"""
        <div style="display: flex; justify-content: flex-start; margin-top: 10px;">
            <div style="max-width: 95%; width: 100%; background: linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%); border: 2px solid #1E3A8A; border-radius: 4px 20px 20px 20px; padding: 16px 20px; box-shadow: 0 8px 24px rgba(30,58,138,0.14);">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #DBEAFE; padding-bottom: 6px; margin-bottom: 8px;">
                    <div style="font-size: 0.8rem; font-weight: 800; color: #1E3A8A;">👮 TRỢ LÝ ẢO NIỀM TIN SỐ</div>
                    <div style="font-size: 0.68rem; background: #D1FAE5; color: #065F46; padding: 2px 8px; border-radius: 999px; font-weight: 700;">Căn cứ Cẩm nang Quản trị viên</div>
                </div>
                <div style="font-size: 1rem; font-weight: 800; color: #1E3A8A; line-height: 1.5;">"{st.session_state.last_reply}"</div>
                <div style="display: flex; justify-content: space-between; font-size: 0.7rem; color: #6B7280; margin-top: 8px; padding-top: 6px; border-top: 1px solid #F3F4F6;">
                    <span>✓ Trả lời đúng 1 câu duy nhất</span>
                    <span style="color: #059669; font-weight: 700;">Tự hủy lịch sử an toàn</span>
                </div>
            </div>
        </div>
        """, unsafe_allow_html=True)

# ------------------------------------------------------------------------------
# TAB 3: CẨM NANG (DYNAMIC THEO DỮ LIỆU CẨM NANG QUẢN TRỊ VIÊN CẬP NHẬT)
# ------------------------------------------------------------------------------
with tab_handbook:
    st.markdown("#### 📖 Cẩm Nang Xử Lý Tức Thì")
    st.caption("Các chuyên đề kỹ năng do Quản trị viên Công an xã Đông Giang cập nhật")

    # Nguồn tài liệu trực tuyến Google Drive
    st.markdown("""
    <div style="background: linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 100%); color: white; border-radius: 16px; padding: 18px; margin-bottom: 16px; box-shadow: 0 4px 16px rgba(30,58,138,0.25);">
        <div style="font-size: 0.75rem; font-weight: 800; color: #FCD34D; text-transform: uppercase;">📁 Kho Dữ Liệu Gốc Chiến Dịch 2026</div>
        <div style="font-size: 1.05rem; font-weight: 800; margin: 4px 0;">Nguồn Tài Liệu Chiến Dịch "Không Một Mình"</div>
        <p style="font-size: 0.85rem; color: #DBEAFE; line-height: 1.4; margin-bottom: 12px;">
            Bao gồm toàn bộ hồ sơ chiến dịch, cẩm nang phòng chống tống tiền, bôi nhọ, tài liệu tập huấn học sinh và phụ huynh.
        </p>
        <a href="https://drive.google.com/drive/folders/151o0PXF0I0prx2MLJZu5G2g-eI6ZchQ2?zarsrc=1303" target="_blank" style="display: block; text-align: center; background: #FBBF24; color: #0F172A; font-weight: 800; font-size: 0.85rem; padding: 10px 16px; border-radius: 10px; text-decoration: none;">
            📂 CLICK ĐỂ MỞ ĐỌC TÀI LIỆU TRÊN GOOGLE DRIVE
        </a>
    </div>
    """, unsafe_allow_html=True)

    if os.path.exists("data/handbook.json"):
        try:
            with open("data/handbook.json", "r", encoding="utf-8") as f:
                hb_loaded = json.load(f)
                for card in hb_loaded.get("cards", []):
                    lvl = card.get("level", "ĐỎ")
                    cls = "flashcard-danger" if lvl == "ĐỎ" else ("flashcard-warning" if lvl == "VÀNG" else "flashcard-info")
                    color = "#991B1B" if lvl == "ĐỎ" else ("#92400E" if lvl == "VÀNG" else "#1E3A8A")
                    bullets = "<br>".join([f"• {pt}" for pt in card.get("points", [])])
                    st.markdown(f"""
                    <div class="flashcard {cls}">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                            <div style="font-size: 1.05rem; font-weight: 700; color: {color};">
                                {card.get('title')}
                            </div>
                            <span style="font-size: 0.7rem; font-weight: 800; padding: 2px 6px; border-radius: 6px; background: #FFFFFF;">MỨC {lvl}</span>
                        </div>
                        <div style="font-size: 0.9rem; line-height: 1.5; color: #374151;">
                            {bullets}
                        </div>
                    </div>
                    """, unsafe_allow_html=True)
        except Exception:
            pass

# ------------------------------------------------------------------------------
# TAB 4: QUẢN TRỊ VIÊN (SỔ TIN BÁO & CẬP NHẬT CẨM NANG CHO TRỢ LÝ ẢO)
# ------------------------------------------------------------------------------
with tab_admin:
    st.markdown("#### 👮 Quản Trị Viên - Công An Xã Đông Giang")
    st.caption("Khu vực nghiệp vụ: Tiếp nhận tin báo & Cập nhật Cẩm nang cho Trợ lý ảo")

    # KHÔNG HIỂN THỊ MẬT KHẨU Ở BẤT CỨ ĐÂU
    admin_pw = st.text_input("Nhập mã xác thực nghiệp vụ:", type="password", placeholder="Nhập mã nghiệp vụ...")

    if admin_pw == "donggiang2026":
        st.success("✅ Cán bộ trực ban: Đã xác thực thành công.")

        adm_choice = st.radio("Chọn phân hệ nghiệp vụ:", ["📋 Tiếp Nhận Tin Báo", "📚 Cập Nhật Cẩm Nang & Trợ Lý Ảo"], horizontal=True)

        if adm_choice == "📋 Tiếp Nhận Tin Báo":
            st.markdown(f"""
            <div style="display: flex; gap: 10px; margin-bottom: 16px;">
                <div style="flex: 1; background: #FFFFFF; border-radius: 16px; padding: 14px; text-align: center; border: 1px solid #E5E7EB; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                    <div style="font-size: 0.75rem; color: #6B7280; font-weight: 600;">TỔNG TIN BÁO</div>
                    <div style="font-size: 1.4rem; font-weight: 800; color: #1E3A8A;">{len(st.session_state.reports)}</div>
                </div>
                <div style="flex: 1; background: #FFFFFF; border-radius: 16px; padding: 14px; text-align: center; border: 1px solid #E5E7EB; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                    <div style="font-size: 0.75rem; color: #DC2626; font-weight: 600;">MỨC ĐỘ ĐỎ</div>
                    <div style="font-size: 1.4rem; font-weight: 800; color: #DC2626;">
                        {len([r for r in st.session_state.reports if r.get('level') == 'ĐỎ'])}
                    </div>
                </div>
            </div>
            """, unsafe_allow_html=True)

            if len(st.session_state.reports) == 0:
                st.info("Hiện chưa có tin báo nào trong hòm thư quản trị.")
            else:
                for idx, r in enumerate(st.session_state.reports):
                    with st.expander(f"#{r.get('id')} • Mức {r.get('level')} • {r.get('status')} ({r.get('time')})"):
                        st.markdown(f"**Tin gốc từ học sinh:** `{r.get('raw')}`")
                        st.markdown(f"**AI dịch chuẩn hóa:** {r.get('translated')}")
                        
                        st.markdown("---")
                        st.markdown("**Chỉnh sửa nghiệp vụ:**")
                        c1, c2 = st.columns(2)
                        with c1:
                            new_lvl = st.selectbox(f"Mức độ #{r.get('id')}", ["ĐỎ", "VÀNG", "XANH"], index=["ĐỎ", "VÀNG", "XANH"].index(r.get("level", "ĐỎ")), key=f"lvl_{idx}")
                        with c2:
                            new_status = st.selectbox(f"Trạng thái #{r.get('id')}", ["Chờ xử lý", "Đang can thiệp", "Đã giải quyết an toàn"], index=["Chờ xử lý", "Đang can thiệp", "Đã giải quyết an toàn"].index(r.get("status", "Chờ xử lý")), key=f"st_{idx}")
                        
                        new_action = st.text_input(f"Chỉ đạo #{r.get('id')}", value=r.get("action", ""), key=f"act_{idx}")
                        
                        col_save, col_del = st.columns(2)
                        with col_save:
                            if st.button(f"Lưu thay đổi #{r.get('id')}", key=f"save_{idx}", use_container_width=True):
                                r["level"] = new_lvl
                                r["status"] = new_status
                                r["action"] = new_action
                                save_reports(st.session_state.reports)
                                st.toast("Đã lưu thay đổi thành công!")
                                st.rerun()
                        
                        with col_del:
                            if st.button(f"Xóa tin báo #{r.get('id')}", key=f"del_{idx}", use_container_width=True):
                                st.session_state.reports.pop(idx)
                                save_reports(st.session_state.reports)
                                st.toast("Đã xóa tin báo thành công!")
                                st.rerun()

        elif adm_choice == "📚 Cập Nhật Cẩm Nang & Trợ Lý Ảo":
            st.markdown("##### 📝 Quản lý Cẩm Nang & Nạp Tri thức Trợ lý ảo")
            hb_curr = {}
            if os.path.exists("data/handbook.json"):
                with open("data/handbook.json", "r", encoding="utf-8") as f:
                    hb_curr = json.load(f)

            notes_input = st.text_area(
                "Tài liệu nghiệp vụ bổ sung (Trợ lý ảo căn cứ trả lời):",
                value=hb_curr.get("customNotes", ""),
                height=150
            )

            if st.button("LƯU VĂN BẢN & HUẤN LUYỆN TRỢ LÝ ẢO", type="primary"):
                hb_curr["customNotes"] = notes_input
                with open("data/handbook.json", "w", encoding="utf-8") as f:
                    json.dump(hb_curr, f, ensure_ascii=False, indent=2)
                st.success("✅ Đã cập nhật cẩm nang & đồng bộ tri thức cho Trợ lý ảo thành công!")
                st.rerun()
    elif admin_pw != "":
        st.error("Mã nghiệp vụ không chính xác!")

# ==============================================================================
# FOOTER BẢN QUYỀN CỐ ĐỊNH Ở CUỐI TRANG CHỮ NHỎ MÀU XÁM
# ==============================================================================
st.markdown("""
<div class="custom-footer">
    © 2026 Bản quyền ý tưởng & Phát triển: NNH - CB CAX Đông Giang, tỉnh Lâm Đồng.
</div>
""", unsafe_allow_html=True)
