import { timingSafeEqual } from 'node:crypto';
import { HttpError, validateSubmission, validateUpdate } from './validation.js';
const MAX_BODY = 32000;
function json(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.end(JSON.stringify(data));
}
async function bodyOf(req) {
  if (!String(req.headers['content-type'] ?? '').toLowerCase().startsWith('application/json')) throw new HttpError(415,'Yêu cầu JSON.');
  if (req.body !== undefined) {
    if (Buffer.byteLength(typeof req.body === 'string' ? req.body : JSON.stringify(req.body)) > MAX_BODY) throw new HttpError(413,'Dữ liệu quá lớn.');
    try { return typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { throw new HttpError(400,'JSON không hợp lệ.'); }
  }
  const chunks = []; let n = 0;
  for await (const chunk of req) { n += Buffer.byteLength(chunk); if (n > MAX_BODY) throw new HttpError(413,'Dữ liệu quá lớn.'); chunks.push(chunk); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new HttpError(400,'JSON không hợp lệ.'); }
}
function authorize(req) {
  const secret = process.env.DEMO_ACCESS_KEY;
  if (!secret || secret.length < 12) throw new HttpError(503,'Chưa cấu hình mã truy cập demo.');
  const received = req.headers['x-demo-key'];
  const a = Buffer.from(typeof received === 'string' ? received : ''), b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a,b)) throw new HttpError(401,'Mã truy cập không đúng.');
}
function errorResponse(res, err) {
  if (err instanceof HttpError) return json(res, err.status, {error:err.message});
  console.error('API error:', err.code || err.name);
  return json(res, 503, {error:'Không thể truy cập cơ sở dữ liệu. Kiểm tra cấu hình và khởi tạo bảng.'});
}
export function makeHandlers(query) {
  return {
    async health(req,res) {
      if (req.method !== 'GET') {res.setHeader('Allow','GET'); return json(res,405,{error:'Method not allowed'});}
      try { await query('SELECT 1 FROM submissions LIMIT 1'); return json(res,200,{status:'ok',database:'connected'}); }
      catch (err) { console.error('Health check:',err.code || err.name); return json(res,503,{status:'unavailable',database:'not_ready'}); }
    },
    async submissions(req,res) {
      try {
        authorize(req);
        if (req.method === 'GET') {
          const {rows} = await query('SELECT * FROM submissions ORDER BY created_at DESC, id DESC LIMIT 500');
          return json(res,200,{submissions:rows});
        }
        if (req.method === 'POST') {
          const v = validateSubmission(await bodyOf(req));
          const {rows} = await query('INSERT INTO submissions (title,author,email,field,abstract,manuscript_url) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',[v.title,v.author,v.email,v.field,v.abstract,v.manuscript_url]);
          return json(res,201,{submission:rows[0]});
        }
        if (req.method === 'PATCH') {
          const v = validateUpdate(await bodyOf(req));
          const {rows} = await query('UPDATE submissions SET status=$1, editor_note=$2, updated_at=NOW() WHERE id=$3 AND status=$4 RETURNING *',[v.status,v.editor_note,v.id,v.from]);
          if (!rows.length) throw new HttpError(409,'Bài báo không tồn tại hoặc trạng thái đã thay đổi. Hãy tải lại danh sách.');
          return json(res,200,{submission:rows[0]});
        }
        res.setHeader('Allow','GET, POST, PATCH'); return json(res,405,{error:'Method not allowed'});
      } catch (err) { return errorResponse(res,err); }
    }
  };
}
