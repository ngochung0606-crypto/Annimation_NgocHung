import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { rateLimit } from 'express-rate-limit';
import { Pool } from 'pg';
import { GoogleGenAI } from '@google/genai';

type UserRole = 'owner' | 'staff';

interface AuthenticatedUser {
  id?: string;
  username: string;
  role: UserRole;
  mustChangePassword: boolean;
  sessionVersion: number;
}

declare module 'express-session' {
  interface SessionData {
    isAdmin?: boolean;
    userId?: string;
    username?: string;
    role?: UserRole;
    sessionVersion?: number;
  }
}

declare module 'express-serve-static-core' {
  interface Request {
    authUser?: AuthenticatedUser;
  }
}

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DATABASE_URL = process.env.DATABASE_URL;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SESSION_SECRET = process.env.SESSION_SECRET || randomBytes(32).toString('hex');
const database = DATABASE_URL ? new Pool({ connectionString: DATABASE_URL }) : null;
const PgSessionStore = connectPgSimple(session);
const KNOWLEDGE_DIR = path.resolve(__dirname, 'data/knowledge_base');
const REPORTS_FILE = path.resolve(__dirname, 'data/reports.json');
const HANDBOOK_FILE = path.resolve(__dirname, 'data/handbook.json');

function derivePasswordHash(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, derivedKey) => {
      if (error) return reject(error);
      resolve(derivedKey);
    });
  });
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const passwordHash = await derivePasswordHash(password, salt);
  return { salt, hash: passwordHash.toString('hex') };
}

async function verifyPassword(password: string, salt: string, expectedHash: string) {
  const actualHash = await derivePasswordHash(password, salt);
  const expected = Buffer.from(expectedHash, 'hex');
  return actualHash.length === expected.length && timingSafeEqual(actualHash, expected);
}

function generateTemporaryPassword() {
  return randomBytes(24).toString('base64url');
}

if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
  throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured.');
}
const OWNER_USERNAME = ADMIN_USERNAME.trim().toLowerCase();
const OWNER_PASSWORD = ADMIN_PASSWORD;
if (OWNER_PASSWORD.length < 14) {
  throw new Error('ADMIN_PASSWORD must contain at least 14 characters.');
}
if (IS_PRODUCTION && (!DATABASE_URL || !process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error('Production requires DATABASE_URL and a SESSION_SECRET of at least 32 characters.');
}

if (!fs.existsSync(KNOWLEDGE_DIR)) {
  fs.mkdirSync(KNOWLEDGE_DIR, { recursive: true });
}

const DEFAULT_DOCUMENTS = [
  {
    id: 'doc-01',
    title: 'Kho Dữ Liệu Gốc Chiến Dịch "Không Một Mình 2026"',
    type: 'drive',
    url: 'https://drive.google.com/drive/folders/151o0PXF0I0prx2MLJZu5G2g-eI6ZchQ2?zarsrc=1303',
    description: 'Toàn bộ hồ sơ cẩm nang, tài liệu tuyên truyền, slide tập huấn và infographic chiến dịch.',
    date: '2026-03-01'
  },
  {
    id: 'doc-02',
    title: 'Tài liệu tổng quan Chiến dịch Không Một Mình (PDF)',
    type: 'pdf',
    url: '/api/document/campaign-pdf',
    description: 'Tài liệu nghiệp vụ phòng chống tống tiền, bôi nhọ trên không gian mạng ban hành năm 2026.',
    date: '2026-03-01'
  },
  {
    id: 'doc-03',
    title: 'Quy chuẩn ứng xử và kỹ năng 4 Không - 3 Nên cho học sinh',
    type: 'link',
    url: 'https://drive.google.com/drive/folders/151o0PXF0I0prx2MLJZu5G2g-eI6ZchQ2?zarsrc=1303',
    description: 'Sổ tay hướng dẫn an toàn số, kỹ năng phòng tránh cạm bẫy lừa đảo trực tuyến.',
    date: '2026-03-05'
  }
];

const DEFAULT_HANDBOOK = {
  cards: [
    {
      id: 'hb-01',
      title: '1. Bị đe dọa hoặc Tống tiền',
      level: 'ĐỎ',
      points: [
        'Tuyệt đối không chuyển tiền và không gửi thêm bất kỳ hình ảnh nào.',
        'Chụp lại toàn bộ màn hình tin nhắn, nick đối tượng làm bằng chứng.',
        'Báo ngay cho Công an xã Đông Giang hoặc gọi Tổng đài Quốc gia 111.',
      ],
    },
    {
      id: 'hb-02',
      title: '2. Bảo mật & Phòng ngừa lừa đảo',
      level: 'XANH',
      points: [
        'Giữ kín mã OTP và mật khẩu tài khoản cá nhân, tuyệt đối không cung cấp cho người lạ.',
        'Cảnh giác trước chiêu trò tặng quà, nhận thưởng hoặc nạp tiền làm nhiệm vụ kiếm hoa hồng.',
        'Cài đặt xác thực 2 lớp (2FA) cho Zalo, Facebook, TikTok và tài khoản mạng xã hội.',
      ],
    },
    {
      id: 'hb-03',
      title: '3. Bị lập nhóm nói xấu, bôi nhọ',
      level: 'VÀNG',
      points: [
        'Không đôi co cãi vã trên mạng nhằm tránh để kẻ xấu kích động leo thang.',
        'Lưu giữ bằng chứng gồm bài viết xúc phạm, hình ảnh chế giễu và đường link liên quan.',
        'Chia sẻ với thầy cô chủ nhiệm, phụ huynh hoặc báo Công an xã để có biện pháp can thiệp kịp thời.',
      ],
    },
  ],
  customNotes: 'Nguyên tắc cốt lõi: Nạn nhân (học sinh/phụ huynh) hoàn toàn không có lỗi, kẻ đe dọa cưỡng bức mới là người vi phạm pháp luật. Trợ lý ảo căn cứ tuyệt đối vào các bước trong Cẩm nang để hướng dẫn hành động tức thì: ngăn chặn chuyển tiền/gửi ảnh, lưu giữ chứng cứ và để Công an xã Đông Giang bảo vệ.',
  documents: DEFAULT_DOCUMENTS
};

async function getStoredHandbook() {
  if (database) {
    const result = await database.query('SELECT value FROM app_settings WHERE key = $1', ['handbook']);
    return result.rows[0]?.value || DEFAULT_HANDBOOK;
  }

  if (fs.existsSync(HANDBOOK_FILE)) {
    const data = JSON.parse(fs.readFileSync(HANDBOOK_FILE, 'utf-8'));
    if (!Array.isArray(data.documents)) {
      data.documents = DEFAULT_DOCUMENTS;
      await saveStoredHandbook(data);
    }
    return data;
  }
  return DEFAULT_HANDBOOK;
}

async function saveStoredHandbook(data: unknown) {
  if (database) {
    await database.query(
      `INSERT INTO app_settings (key, value)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      ['handbook', JSON.stringify(data)]
    );
    return;
  }

  fs.writeFileSync(HANDBOOK_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

async function getStoredReports(): Promise<any[]> {
  if (database) {
    const result = await database.query(
      `SELECT id, time, raw, translated, level, action, status
       FROM reports
      ORDER BY created_at DESC, id DESC`
    );
    return result.rows.map((report) => ({
      ...report,
      id: `TB-${String(report.id).padStart(2, '0')}`
    }));
  }

  if (!fs.existsSync(REPORTS_FILE)) return [];
  return JSON.parse(fs.readFileSync(REPORTS_FILE, 'utf-8'));
}

function saveLocalReports(reports: any[]) {
  fs.writeFileSync(REPORTS_FILE, JSON.stringify(reports, null, 2), 'utf-8');
}

function requireAuthenticated(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  if (!database) {
    if (req.session.isAdmin) {
      req.authUser = {
        username: req.session.username || ADMIN_USERNAME || 'admin',
        role: 'owner',
        mustChangePassword: false,
        sessionVersion: req.session.sessionVersion || 0
      };
      return next();
    }
    return res.status(401).json({ error: 'Yêu cầu đăng nhập' });
  }

  if (!req.session.userId || req.session.sessionVersion === undefined) {
    return res.status(401).json({ error: 'Yêu cầu đăng nhập' });
  }

  void database.query(
    `SELECT id, username, role, is_active, must_change_password, session_version
     FROM app_users
     WHERE id = $1`,
    [req.session.userId]
  ).then(({ rows }) => {
    const user = rows[0];
    if (!user || !user.is_active || user.session_version !== req.session.sessionVersion) {
      return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn hoặc tài khoản đã bị khóa' });
    }

    req.authUser = {
      id: String(user.id),
      username: user.username,
      role: user.role,
      mustChangePassword: user.must_change_password,
      sessionVersion: user.session_version
    };
    return next();
  }).catch((error) => {
    console.error('Error checking authenticated user:', error);
    return res.status(500).json({ error: 'Không thể xác minh phiên đăng nhập' });
  });
}

function requireReadyUser(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  return requireAuthenticated(req, res, () => {
    if (req.authUser?.mustChangePassword) {
      return res.status(403).json({ error: 'Đổi mật khẩu tạm thời trước khi tiếp tục', code: 'PASSWORD_CHANGE_REQUIRED' });
    }
    return next();
  });
}

function requireOwner(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  return requireReadyUser(req, res, () => {
    if (req.authUser?.role !== 'owner') {
      return res.status(403).json({ error: 'Chỉ quản trị viên chính được thực hiện thao tác này' });
    }
    return next();
  });
}

function createUserSession(req: express.Request, user: AuthenticatedUser) {
  return new Promise<void>((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.userId = user.id;
      req.session.username = user.username;
      req.session.role = user.role;
      req.session.sessionVersion = user.sessionVersion;
      req.session.isAdmin = user.role === 'owner';
      req.session.save((saveError) => {
        if (saveError) return reject(saveError);
        resolve();
      });
    });
  });
}

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Quá nhiều lần đăng nhập không thành công; vui lòng thử lại sau.' }
});

if (IS_PRODUCTION) {
  app.set('trust proxy', 1);
}
app.use(express.json({ limit: '1mb' }));
app.use(session({
  store: database ? new PgSessionStore({ pool: database, tableName: 'user_sessions', createTableIfMissing: true }) : undefined,
  name: 'niemtin.sid',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    secure: IS_PRODUCTION,
    maxAge: 8 * 60 * 60 * 1000
  }
}));

app.get('/health', async (req, res) => {
  try {
    if (database) await database.query('SELECT 1');
    return res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('Health check failed:', error);
    return res.status(503).json({ status: 'unavailable' });
  }
});

// Khởi tạo Gemini client an toàn từ server-side
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Prompt hệ thống: TUYỆT ĐỐI TRÁNH CHUNG CHUNG, CHỈ ĐÚNG 1 CÂU
const SYSTEM_INSTRUCTION = `
Bạn là Trợ lý Công an xã Đông Giang, tỉnh Lâm Đồng trong chiến dịch 'KHÔNG MỘT MÌNH – ĐÔNG GIANG 2026'.
Nhiệm vụ: Lắng nghe, bảo vệ học sinh và phụ huynh nông thôn khi bị đe dọa, tống tiền, bôi nhọ trên mạng.
QUY TẮC BẮT BUỘC:
1. TUYỆT ĐỐI KHÔNG TRẢ LỜI CHUNG CHUNG. CHỈ TRẢ LỜI ĐÚNG 1 CÂU DUY NHẤT (chính xác 1 câu hoàn chỉnh).
2. Nội dung câu trả lời phải lập tức khẳng định em không có lỗi, chỉ rõ hành động tức thì (chặn nick, không chuyển tiền/gửi ảnh) và khẳng định các chú Công an xã Đông Giang bảo vệ em.
Ví dụ chuẩn: "Em hoàn toàn không có lỗi, hãy lập tức chặn nick kẻ xấu, tuyệt đối không chuyển tiền và để các chú Công an xã Đông Giang can thiệp bảo vệ em ngay."
`;

// Phục vụ tải tệp PDF Tổng quan Chiến dịch Không Một Mình 2026
app.get('/api/document/campaign-pdf', (req, res) => {
  const pdfPath = path.join(KNOWLEDGE_DIR, 'Tai_lieu_tong_quan_Chien_dich_Khong_mot_minh_Lam_Dong_2026.pdf');
  if (fs.existsSync(pdfPath)) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="Tai_lieu_tong_quan_Chien_dich_Khong_mot_minh_Lam_Dong_2026.pdf"');
    return fs.createReadStream(pdfPath).pipe(res);
  }
  return res.status(404).json({ error: 'Không tìm thấy tài liệu chiến dịch' });
});

// Lấy dữ liệu cẩm nang & tài liệu quản trị viên đã cập nhật
app.get('/api/handbook', async (req, res) => {
  try {
    return res.json(await getStoredHandbook());
  } catch (error) {
    console.error('Error reading handbook:', error);
    return res.status(500).json({ error: 'Không thể tải cẩm nang' });
  }
});

// Quản trị viên cập nhật tài liệu Cẩm nang và tri thức Trợ lý ảo
app.post('/api/handbook', requireOwner, async (req, res) => {
  const { cards, customNotes, documents } = req.body;
  if (!Array.isArray(cards)) {
    return res.status(400).json({ error: 'Dữ liệu cẩm nang không hợp lệ' });
  }
  try {
    const current = await getStoredHandbook();
    const updatedData = {
      cards,
      customNotes: typeof customNotes === 'string' ? customNotes : (current.customNotes || ''),
      documents: Array.isArray(documents) ? documents : (current.documents || DEFAULT_DOCUMENTS)
    };
    await saveStoredHandbook(updatedData);
    return res.json({ success: true, message: 'Đã cập nhật cẩm nang và tài liệu thành công', data: updatedData });
  } catch (error) {
    console.error('Error saving handbook:', error);
    return res.status(500).json({ error: 'Không thể lưu cẩm nang' });
  }
});

// Thêm mới tài liệu chiến dịch
app.post('/api/documents', requireOwner, async (req, res) => {
  const { title, type, url, description } = req.body;
  if (!title || !url) {
    return res.status(400).json({ error: 'Tiêu đề và đường dẫn tài liệu là bắt buộc' });
  }
  try {
    const current = await getStoredHandbook();
    const docs = Array.isArray(current.documents) ? current.documents : DEFAULT_DOCUMENTS;
    const newDoc = {
      id: `doc-${randomBytes(8).toString('hex')}`,
      title: String(title).trim(),
      type: type || 'link',
      url: String(url).trim(),
      description: description ? String(description).trim() : '',
      date: new Date().toISOString().slice(0, 10)
    };
    current.documents = [newDoc, ...docs];
    await saveStoredHandbook(current);
    return res.json({ success: true, document: newDoc, documents: current.documents });
  } catch (error) {
    console.error('Error adding document:', error);
    return res.status(500).json({ error: 'Không thể thêm tài liệu' });
  }
});

// Chỉnh sửa tài liệu chiến dịch
app.put('/api/documents/:id', requireOwner, async (req, res) => {
  const { id } = req.params;
  const { title, type, url, description } = req.body;
  try {
    const current = await getStoredHandbook();
    const docs = Array.isArray(current.documents) ? current.documents : DEFAULT_DOCUMENTS;
    const docIdx = docs.findIndex((d: any) => d.id === id);
    if (docIdx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
    }
    docs[docIdx] = {
      ...docs[docIdx],
      title: title !== undefined ? String(title).trim() : docs[docIdx].title,
      type: type !== undefined ? type : docs[docIdx].type,
      url: url !== undefined ? String(url).trim() : docs[docIdx].url,
      description: description !== undefined ? String(description).trim() : docs[docIdx].description
    };
    current.documents = docs;
    await saveStoredHandbook(current);
    return res.json({ success: true, document: docs[docIdx], documents: current.documents });
  } catch (error) {
    console.error('Error updating document:', error);
    return res.status(500).json({ error: 'Không thể cập nhật tài liệu' });
  }
});

// Xóa tài liệu chiến dịch
app.delete('/api/documents/:id', requireOwner, async (req, res) => {
  const { id } = req.params;
  try {
    const current = await getStoredHandbook();
    const docs = Array.isArray(current.documents) ? current.documents : DEFAULT_DOCUMENTS;
    current.documents = docs.filter((d: any) => d.id !== id);
    await saveStoredHandbook(current);
    return res.json({ success: true, documents: current.documents });
  } catch (error) {
    console.error('Error deleting document:', error);
    return res.status(500).json({ error: 'Không thể xóa tài liệu' });
  }
});

// Khôi phục Cẩm nang chuẩn Chiến dịch 2026
app.post('/api/handbook/reset', requireOwner, async (req, res) => {
  try {
    await saveStoredHandbook(DEFAULT_HANDBOOK);
    return res.json({ success: true, message: 'Đã khôi phục cẩm nang chuẩn Chiến dịch 2026', data: DEFAULT_HANDBOOK });
  } catch (error) {
    console.error('Error resetting handbook:', error);
    return res.status(500).json({ error: 'Không thể khôi phục cẩm nang' });
  }
});

// API Trợ lý ảo ẩn danh: CHỈ TRẢ LỜI TRONG CÁC NỘI DUNG CẨM NANG DO QUẢN TRỊ VIÊN CẬP NHẬT
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Nội dung tin nhắn không hợp lệ' });
    }
    if (!ai) {
      return res.json({
        reply: 'Em hoàn toàn không có lỗi, hãy lập tức chặn tài khoản kẻ đe dọa, tuyệt đối không chuyển tiền và báo ngay cho Công an xã Đông Giang để được bảo vệ kịp thời.',
      });
    }

    const handbookData = await getStoredHandbook();
    const handbookText = (handbookData.cards || []).map((card: any, idx: number) => {
      const points = Array.isArray(card.points) ? card.points.join('; ') : '';
      return `Mục ${idx + 1}: ${card.title} [Mức độ: ${card.level}]\n- Các bước xử lý quy định: ${points}`;
    }).join('\n\n');

    const promptKnowledge = `
BẢN QUYỀN NỘI DUNG CẨM NANG & HƯỚNG DẪN NGHIỆP VỤ DO QUẢN TRỊ VIÊN CÔNG AN XÃ ĐÔNG GIANG CẬP NHẬT:
${handbookText}

TÀI LIỆU HƯỚNG DẪN NGHIỆP VỤ BỔ SUNG:
${handbookData.customNotes || 'Luôn bảo đảm an toàn tâm lý học sinh, hướng dẫn không chuyển tiền, lưu giữ bằng chứng và báo Công an xã.'}

TÌNH HUỐNG HỌC SINH / PHỤ HUYNH GỬI ĐẾN:
"${message}"

QUY TẮC BẮT BUỘC KHI TRẢ LỜI:
1. Bạn là Trợ lý ảo Niềm tin số của Công an xã Đông Giang, tỉnh Lâm Đồng.
2. BẠN CHỈ ĐƯỢC TRẢ LỜI DỰA TRÊN CÁC NỘI DUNG CẨM NANG VÀ TÀI LIỆU QUẢN TRỊ VIÊN ĐÃ CẬP NHẬT Ở TRÊN.
3. TUYỆT ĐỐI CHỈ TRẢ LỜI ĐÚNG 1 CÂU HOÀN CHỈNH DUY NHẤT (không được viết 2 câu, không dùng dấu chấm ngắt đoạn giữa chừng).
4. Câu trả lời phải khẳng định em hoàn toàn không có lỗi, hướng dẫn ngay hành động xử lý theo cẩm nang (chặn nick, không chuyển tiền/gửi ảnh, chụp màn hình) và báo Công an xã Đông Giang hoặc 111 để được can thiệp bảo vệ kịp thời.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: promptKnowledge }],
        },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    let reply = response.text?.trim() || 'Em hoàn toàn không có lỗi, hãy chụp lại màn hình làm bằng chứng, tuyệt đối không chuyển tiền hay gửi ảnh và liên hệ ngay Công an xã Đông Giang để các chú bảo vệ em.';
    // Đảm bảo không quá 1 câu
    const firstSentence = reply.split(/(?<=[.!?])\s+/)[0] || reply;
    return res.json({ reply: firstSentence });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return res.json({
      reply: 'Em hoàn toàn không có lỗi, hãy lập tức chặn tài khoản kẻ đe dọa, tuyệt đối không chuyển tiền và báo ngay cho Công an xã Đông Giang để được bảo vệ kịp thời.',
    });
  }
});

// API Gửi tin báo thẳng về Admin & Phân tích rủi ro bằng AI
app.post('/api/report', async (req, res) => {
  try {
    const { rawText } = req.body;
    if (!rawText || typeof rawText !== 'string' || !rawText.trim() || rawText.trim().length > 5000) {
      return res.status(400).json({ error: 'Nội dung tin báo không hợp lệ hoặc vượt quá 5000 ký tự' });
    }

    let translated = rawText;
    let level: 'ĐỎ' | 'VÀNG' | 'XANH' = 'VÀNG';
    let action = 'Bố trí cán bộ tiếp nhận, trấn an tâm lý học sinh và hướng dẫn không chuyển tiền.';

    try {
      if (ai) {
        const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `
Bạn là trợ lý nghiệp vụ phân tích tin báo của Công an xã Đông Giang.
Nhiệm vụ: Phân tích tin nhắn của học sinh (có thể chứa tiếng lóng Gen Z, từ viết tắt, tiếng địa phương nông thôn).
Tin nhắn gốc: "${rawText}"

Hãy trả về DUY NHẤT một chuỗi JSON hợp lệ không có markdown bọc ngoài theo định dạng:
{
  "translated": "Nội dung dịch chuẩn hóa tiếng Việt hành chính rõ nghĩa",
  "level": "ĐỎ hoặc VÀNG hoặc XANH",
  "action": "Khuyến nghị hành động tức thì cho cán bộ tiếp nhận (chính xác 1 câu)"
}
Quy ước cấp độ:
- ĐỎ: Tống tiền bằng ảnh riêng tư, đe dọa bạo lực, nguy hiểm tính mạng khẩn cấp.
- VÀNG: Bị nói xấu, lập nhóm bêu rếu, dụ dỗ việc làm, lừa tiền ít.
- XANH: Cần tư vấn thông tin an toàn, thắc mắc chung.
        `,
        });

        const text = response.text?.trim() || '';
        const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanJson);
        if (parsed.translated) translated = parsed.translated;
        if (parsed.level) level = parsed.level.toUpperCase();
        if (parsed.action) action = parsed.action;
      }
    } catch (e) {
      if (/ảnh|tiền|đánh|chém|tống tiền|dọa/i.test(rawText)) {
        level = 'ĐỎ';
        translated = `Phát hiện dấu hiệu đe dọa / tống tiền khẩn cấp: ${rawText}`;
        action = 'Bố trí cán bộ liên hệ hỗ trợ khẩn cấp, hướng dẫn tuyệt đối không chuyển tiền hay gửi ảnh.';
      }
    }

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}, ${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}`;

    const reportFields = {
      time: timeStr,
      raw: rawText.trim(),
      translated,
      level,
      action,
      status: 'Chờ xử lý',
    };

    let newReportItem;
    if (database) {
      const result = await database.query(
        `INSERT INTO reports (time, raw, translated, level, action, status)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, time, raw, translated, level, action, status`,
        [reportFields.time, reportFields.raw, reportFields.translated, reportFields.level, reportFields.action, reportFields.status]
      );
      newReportItem = { ...result.rows[0], id: `TB-${String(result.rows[0].id).padStart(2, '0')}` };
    } else {
      newReportItem = { ...reportFields, id: `TB-${randomBytes(8).toString('hex')}` };
      const currentReports = await getStoredReports();
      currentReports.unshift(newReportItem);
      saveLocalReports(currentReports);
    }

    return res.json({
      success: true,
      report: newReportItem,
    });
  } catch (error) {
    console.error('Error saving report:', error);
    return res.status(500).json({ error: 'Không thể tiếp nhận tin báo lúc này' });
  }
});

app.get('/api/admin/session', requireAuthenticated, (req, res) => {
  return res.json({
    authenticated: true,
    username: req.authUser?.username,
    role: req.authUser?.role,
    mustChangePassword: req.authUser?.mustChangePassword
  });
});

app.post('/api/admin/verify', adminLoginLimiter, async (req, res) => {
  const username = typeof req.body.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Tên đăng nhập và mật khẩu là bắt buộc' });
  }

  try {
    let user: AuthenticatedUser;
    if (database) {
      const result = await database.query(
        `SELECT id, username, role, is_active, must_change_password, session_version, password_salt, password_hash
         FROM app_users
         WHERE username = $1`,
        [username]
      );
      const storedUser = result.rows[0];
      if (
        !storedUser ||
        !storedUser.is_active ||
        !await verifyPassword(password, storedUser.password_salt, storedUser.password_hash)
      ) {
        return res.status(401).json({ success: false, error: 'Tên đăng nhập hoặc mật khẩu không chính xác' });
      }
      user = {
        id: String(storedUser.id),
        username: storedUser.username,
        role: storedUser.role,
        mustChangePassword: storedUser.must_change_password,
        sessionVersion: storedUser.session_version
      };
    } else {
      if (username !== OWNER_USERNAME || password !== OWNER_PASSWORD) {
        return res.status(401).json({ success: false, error: 'Tên đăng nhập hoặc mật khẩu không chính xác' });
      }
      user = {
        username,
        role: 'owner',
        mustChangePassword: false,
        sessionVersion: 0
      };
    }

    await createUserSession(req, user);
    return res.json({
      success: true,
      user: {
        username: user.username,
        role: user.role,
        mustChangePassword: user.mustChangePassword
      }
    });
  } catch (error) {
    console.error('Error creating authenticated session:', error);
    return res.status(500).json({ success: false, error: 'Không thể tạo phiên đăng nhập' });
  }
});

app.post('/api/admin/change-password', requireAuthenticated, async (req, res) => {
  const currentPassword = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';
  if (newPassword.length < 14) {
    return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 14 ký tự' });
  }
  if (currentPassword === newPassword) {
    return res.status(400).json({ error: 'Mật khẩu mới phải khác mật khẩu hiện tại' });
  }
  if (!database || !req.authUser?.id) {
    return res.status(503).json({ error: 'Đổi mật khẩu cần cơ sở dữ liệu được cấu hình' });
  }

  try {
    const current = await database.query(
      'SELECT password_salt, password_hash FROM app_users WHERE id = $1 AND is_active = TRUE',
      [req.authUser.id]
    );
    const storedUser = current.rows[0];
    if (!storedUser || !await verifyPassword(currentPassword, storedUser.password_salt, storedUser.password_hash)) {
      return res.status(400).json({ error: 'Mật khẩu hiện tại không chính xác' });
    }

    const updated = await hashPassword(newPassword);
    const result = await database.query(
      `UPDATE app_users
       SET password_salt = $1,
           password_hash = $2,
           must_change_password = FALSE,
           session_version = session_version + 1
       WHERE id = $3 AND is_active = TRUE
       RETURNING session_version`,
      [updated.salt, updated.hash, req.authUser.id]
    );
    if (!result.rows[0]) return res.status(401).json({ error: 'Tài khoản không còn hoạt động' });

    req.session.sessionVersion = result.rows[0].session_version;
    req.authUser.mustChangePassword = false;
    req.authUser.sessionVersion = result.rows[0].session_version;
    await new Promise<void>((resolve, reject) => {
      req.session.save((error) => error ? reject(error) : resolve());
    });
    return res.json({ success: true });
  } catch (error) {
    console.error('Error changing account password:', error);
    return res.status(500).json({ error: 'Không thể đổi mật khẩu lúc này' });
  }
});

app.post('/api/admin/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error('Error ending authenticated session:', error);
      return res.status(500).json({ error: 'Không thể kết thúc phiên đăng nhập' });
    }
    res.clearCookie('niemtin.sid', {
      httpOnly: true,
      sameSite: 'strict',
      secure: IS_PRODUCTION
    });
    return res.json({ success: true });
  });
});

app.get('/api/admin/stats', requireReadyUser, async (req, res) => {
  try {
    if (database) {
      const result = await database.query(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS last_30_days,
          COUNT(*) FILTER (WHERE level = 'ĐỎ')::int AS red,
          COUNT(*) FILTER (WHERE level = 'VÀNG')::int AS yellow,
          COUNT(*) FILTER (WHERE level = 'XANH')::int AS green,
          COUNT(*) FILTER (WHERE status = 'Chờ xử lý')::int AS pending
        FROM reports
      `);
      return res.json(result.rows[0]);
    }

    const reports = await getStoredReports();
    return res.json({
      total: reports.length,
      last_30_days: reports.length,
      red: reports.filter((report) => report.level === 'ĐỎ').length,
      yellow: reports.filter((report) => report.level === 'VÀNG').length,
      green: reports.filter((report) => report.level === 'XANH').length,
      pending: reports.filter((report) => report.status === 'Chờ xử lý').length
    });
  } catch (error) {
    console.error('Error reading aggregate report statistics:', error);
    return res.status(500).json({ error: 'Không thể tải thống kê' });
  }
});

app.get('/api/admin/users', requireOwner, async (_req, res) => {
  if (!database) return res.status(503).json({ error: 'Quản lý tài khoản cần cơ sở dữ liệu được cấu hình' });
  try {
    const result = await database.query(
      `SELECT id, username, is_active, must_change_password, created_at
       FROM app_users
       WHERE role = 'staff'
       ORDER BY created_at DESC, id DESC`
    );
    return res.json({ users: result.rows });
  } catch (error) {
    console.error('Error reading staff accounts:', error);
    return res.status(500).json({ error: 'Không thể tải danh sách tài khoản' });
  }
});

app.post('/api/admin/users', requireOwner, async (req, res) => {
  if (!database) return res.status(503).json({ error: 'Quản lý tài khoản cần cơ sở dữ liệu được cấu hình' });
  const username = typeof req.body.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) {
    return res.status(400).json({ error: 'Tên đăng nhập phải dài 3–32 ký tự và chỉ gồm chữ thường, số, dấu chấm, gạch dưới hoặc gạch nối' });
  }

  try {
    const temporaryPassword = generateTemporaryPassword();
    const credentials = await hashPassword(temporaryPassword);
    const result = await database.query(
      `INSERT INTO app_users (username, password_salt, password_hash, role, is_active, must_change_password)
       VALUES ($1, $2, $3, 'staff', TRUE, TRUE)
       RETURNING id, username, is_active, must_change_password, created_at`,
      [username, credentials.salt, credentials.hash]
    );
    return res.status(201).json({ success: true, user: result.rows[0], temporaryPassword });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
      return res.status(409).json({ error: 'Tên đăng nhập đã được sử dụng' });
    }
    console.error('Error creating staff account:', error);
    return res.status(500).json({ error: 'Không thể tạo tài khoản phụ' });
  }
});

app.patch('/api/admin/users/:id/status', requireOwner, async (req, res) => {
  if (!database) return res.status(503).json({ error: 'Quản lý tài khoản cần cơ sở dữ liệu được cấu hình' });
  if (typeof req.body.isActive !== 'boolean') {
    return res.status(400).json({ error: 'Trạng thái tài khoản không hợp lệ' });
  }
  try {
    const result = await database.query(
      `UPDATE app_users
       SET is_active = $1,
           session_version = session_version + 1
       WHERE id = $2 AND role = 'staff'
       RETURNING id, username, is_active, must_change_password, created_at`,
      [req.body.isActive, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Không tìm thấy tài khoản phụ' });
    return res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error('Error changing staff account status:', error);
    return res.status(500).json({ error: 'Không thể cập nhật trạng thái tài khoản' });
  }
});

app.post('/api/admin/users/:id/reset-password', requireOwner, async (req, res) => {
  if (!database) return res.status(503).json({ error: 'Quản lý tài khoản cần cơ sở dữ liệu được cấu hình' });
  try {
    const temporaryPassword = generateTemporaryPassword();
    const credentials = await hashPassword(temporaryPassword);
    const result = await database.query(
      `UPDATE app_users
       SET password_salt = $1,
           password_hash = $2,
           must_change_password = TRUE,
           session_version = session_version + 1
       WHERE id = $3 AND role = 'staff'
       RETURNING id, username, is_active, must_change_password, created_at`,
      [credentials.salt, credentials.hash, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Không tìm thấy tài khoản phụ' });
    return res.json({ success: true, user: result.rows[0], temporaryPassword });
  } catch (error) {
    console.error('Error resetting staff password:', error);
    return res.status(500).json({ error: 'Không thể đặt lại mật khẩu tài khoản' });
  }
});

app.get('/api/reports', requireOwner, async (req, res) => {
  try {
    return res.json({ reports: await getStoredReports() });
  } catch (error) {
    console.error('Error reading reports:', error);
    return res.status(500).json({ error: 'Không thể tải danh sách tin báo' });
  }
});

app.put('/api/reports/:id', requireOwner, async (req, res) => {
  const { id } = req.params;
  const { level, action, status } = req.body;
  try {
    if (database) {
      const match = /^TB-(\d+)$/.exec(id);
      if (!match) return res.status(404).json({ error: 'Không tìm thấy tin báo' });
      const result = await database.query(
        `UPDATE reports
         SET level = COALESCE($1, level),
             action = COALESCE($2, action),
             status = COALESCE($3, status)
         WHERE id = $4
         RETURNING id, time, raw, translated, level, action, status`,
        [level ?? null, action ?? null, status ?? null, match[1]]
      );
      if (result.rowCount === 0) return res.status(404).json({ error: 'Không tìm thấy tin báo' });
      const report = { ...result.rows[0], id: `TB-${String(result.rows[0].id).padStart(2, '0')}` };
      return res.json({ success: true, report });
    }

    const reports = await getStoredReports();
    const idx = reports.findIndex((report) => report.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy tin báo' });
    if (level !== undefined) reports[idx].level = level;
    if (action !== undefined) reports[idx].action = action;
    if (status !== undefined) reports[idx].status = status;
    saveLocalReports(reports);
    return res.json({ success: true, report: reports[idx] });
  } catch (error) {
    console.error('Error updating report:', error);
    return res.status(500).json({ error: 'Không thể cập nhật tin báo' });
  }
});

app.delete('/api/reports/:id', requireOwner, async (req, res) => {
  const { id } = req.params;
  try {
    if (database) {
      const match = /^TB-(\d+)$/.exec(id);
      if (!match) return res.status(404).json({ error: 'Không tìm thấy tin báo để xóa' });
      const result = await database.query('DELETE FROM reports WHERE id = $1', [match[1]]);
      if (result.rowCount === 0) return res.status(404).json({ error: 'Không tìm thấy tin báo để xóa' });
      return res.json({ success: true });
    }

    const reports = await getStoredReports();
    const filteredReports = reports.filter((report) => report.id !== id);
    if (filteredReports.length === reports.length) {
      return res.status(404).json({ error: 'Không tìm thấy tin báo để xóa' });
    }
    saveLocalReports(filteredReports);
    return res.json({ success: true });
  } catch (error) {
    console.error('Error deleting report:', error);
    return res.status(500).json({ error: 'Không thể xóa tin báo' });
  }
});

// Khởi chạy Vite middleware trong môi trường Dev, hoặc static trong Prod
async function startServer() {
  if (IS_PRODUCTION && !database) {
    throw new Error('DATABASE_URL is required in production.');
  }
  if (database) {
    await database.query(`
      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL
      );
      CREATE TABLE IF NOT EXISTS reports (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        time TEXT NOT NULL,
        raw TEXT NOT NULL,
        translated TEXT NOT NULL,
        level TEXT NOT NULL,
        action TEXT NOT NULL,
        status TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS app_users (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        password_salt TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('owner', 'staff')),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
        session_version INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await database.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS app_users_single_owner_idx
       ON app_users (role)
       WHERE role = 'owner'`
    );

    const existingOwner = await database.query("SELECT id FROM app_users WHERE role = 'owner' LIMIT 1");
    if (existingOwner.rowCount === 0) {
      const ownerCredentials = await hashPassword(OWNER_PASSWORD);
      await database.query(
        `INSERT INTO app_users (username, password_salt, password_hash, role)
         VALUES ($1, $2, $3, 'owner')
         ON CONFLICT (username) DO NOTHING`,
        [OWNER_USERNAME, ownerCredentials.salt, ownerCredentials.hash]
      );
      const seededOwner = await database.query("SELECT id FROM app_users WHERE role = 'owner' LIMIT 1");
      if (seededOwner.rowCount === 0) {
        throw new Error('Unable to initialize the owner account from ADMIN_USERNAME.');
      }
    }

    let initialHandbook = DEFAULT_HANDBOOK;
    if (fs.existsSync(HANDBOOK_FILE)) {
      initialHandbook = JSON.parse(fs.readFileSync(HANDBOOK_FILE, 'utf-8'));
      if (!Array.isArray(initialHandbook.documents)) {
        initialHandbook.documents = DEFAULT_DOCUMENTS;
      }
    }
    await database.query(
      'INSERT INTO app_settings (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING',
      ['handbook', JSON.stringify(initialHandbook)]
    );
  }

  if (!IS_PRODUCTION) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Niềm Tin Số Đông Giang] Máy chủ đang chạy tại http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      void database?.end();
    });
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((error) => {
  console.error('Failed to start application:', error);
  process.exitCode = 1;
});
