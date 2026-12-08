export const transitions = {
  submitted: ['under_review', 'rejected'],
  under_review: ['revision', 'accepted', 'rejected'],
  revision: ['under_review', 'rejected'],
  accepted: [], rejected: []
};
export const fields = ['An toàn thông tin','Trí tuệ nhân tạo','Công nghệ phần mềm','Hệ thống thông tin','Khác'];
export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
function str(value, name, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) throw new HttpError(400, `${name}: yêu cầu ${min}–${max} ký tự.`);
  return value.trim();
}
export function validateSubmission(body) {
  if (!body || typeof body !== 'object') throw new HttpError(400,'Dữ liệu không hợp lệ.');
  const title = str(body.title,'Tiêu đề',5,240), author = str(body.author,'Tác giả',2,120), email = str(body.email,'Email',3,254), field = str(body.field,'Lĩnh vực',1,80), abstract = str(body.abstract,'Tóm tắt',20,5000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400,'Email không hợp lệ.');
  if (!fields.includes(field)) throw new HttpError(400,'Lĩnh vực không hợp lệ.');
  const manuscript = str(body.manuscript_url ?? '', 'Liên kết bản thảo',0,2048);
  if (manuscript) { try { const u = new URL(manuscript); if (u.protocol !== 'https:' || u.username || u.password) throw Error(); } catch { throw new HttpError(400,'Liên kết bản thảo phải là URL HTTPS hợp lệ.'); } }
  return {title,author,email,field,abstract,manuscript_url:manuscript || null};
}
export function validateUpdate(body) {
  if (!body || typeof body !== 'object') throw new HttpError(400,'Dữ liệu không hợp lệ.');
  const id = String(body.id ?? ''), from = body.from, status = body.status;
  if (!/^[1-9]\d{0,17}$/.test(id)) throw new HttpError(400,'Mã bài báo không hợp lệ.');
  if (typeof from !== 'string' || typeof status !== 'string' || !Object.hasOwn(transitions, from) || !Object.hasOwn(transitions, status) || (from !== status && !transitions[from].includes(status))) throw new HttpError(400,'Không thể chuyển sang trạng thái này.');
  const editor_note = str(body.editor_note ?? '', 'Ghi chú',0,2000);
  return {id,from,status,editor_note};
}
