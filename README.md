# JournalFlow — Hệ thống quản lý nộp bài tạp chí

Dự án full-stack mô phỏng triển khai website lên Internet bằng Vercel. Giao diện tiếng Việt; toàn bộ dữ liệu mẫu là giả lập. Không phải hệ thống vận hành tạp chí thật.

## 1. Kiến trúc

- `frontend/`: HTML, CSS, JavaScript, Vite; dashboard, biểu mẫu nộp bài, tìm kiếm/lọc, xem chi tiết, cập nhật trạng thái.
- `backend/`: Node.js, xác thực mã truy cập demo, kiểm tra dữ liệu, API và truy vấn PostgreSQL bằng `pg`.
- `api/`: hai entrypoint Vercel Functions chuyển tiếp tới backend dùng chung. Không cần chạy máy chủ Express trên Vercel.
- `database/`: `schema.sql`, `seed.sql` và script khởi tạo `init.js`.
- `compose.yaml`: PostgreSQL 16 chạy local bằng Docker (tùy chọn).
- `vercel.json`: cấu hình build và output đã chuẩn bị tại root.

Luồng: trình duyệt -> frontend Vercel -> /api/submissions -> Node.js Function -> Neon PostgreSQL. Cùng tên miền, không cần cấu hình CORS. Mã truy cập demo và chuỗi kết nối chỉ được đọc phía backend; không sử dụng biến `VITE_` cho bí mật.

## 2. Chuẩn bị trước khi quay

Cần Node.js 22.12+ (22 hoặc 24), npm, Git, VS Code, tài khoản GitHub, Vercel và Neon. Chọn gói phù hợp (có thể chọn miễn phí nếu còn khả dụng; kiểm tra quota và giá trên dashboard). Không quay màn hình chứa mật khẩu, chuỗi kết nối hay mã truy cập thật. Chỉ dùng bản thảo và thông tin giả lập.

Giải nén ZIP rồi mở thư mục `journal-submission-demo` trong VS Code. Terminal PowerShell tại thư mục có `package.json`:

```powershell
node -v
npm -v
git --version
npm install
npm test
npm run build
```

`npm test` chạy kiểm thử logic API với database giả lập; `npm run build` phải tạo `dist/`. Sau `npm install`, commit luôn `package-lock.json` được sinh ra để tái lập bản build.

## 3. Tạo database trực tuyến bằng Neon

1. Vào https://console.neon.tech/ và tạo project mới, chẳng hạn `journalflow-demo`. Dùng một database riêng cho demo. Chọn region phù hợp, xác nhận gói/chi phí.
2. Mở SQL Editor của project và chọn đúng branch/database.
3. Copy toàn bộ `database/schema.sql` vào SQL Editor, nhấn Run. Tiếp theo copy `database/seed.sql`, nhấn Run. Kiểm tra `SELECT id, title, status FROM submissions ORDER BY id;` (4 bản ghi nếu database mới).
4. Bấm Connect, chọn cùng branch, database, role và bật Connection pooling; lấy **connection string** PostgreSQL đầy đủ, không lấy câu lệnh `psql`. Giữ nguyên các tham số SSL. Cất chuỗi kết nối riêng tư.
5. Tại PowerShell, chạy `Copy-Item .env.example .env`. Mở `.env`, thay `DATABASE_URL` bằng chuỗi Neon thực tế và `DEMO_ACCESS_KEY` bằng mã bí mật riêng dài tối thiểu 12 ký tự. Không để giá trị mẫu. Chỉ điền vào file `.env` (đã gitignore); không sửa `.env.example` thành mật khẩu thật.

```dotenv
DATABASE_URL=postgresql://<role>:<password>@<host>-pooler.<region>.aws.neon.tech/<database>?sslmode=require&channel_binding=require
DEMO_ACCESS_KEY=<private-demo-key>
```

Đây chỉ là cấu trúc minh họa, không copy các placeholder `<...>` làm giá trị thật. Bước SQL Editor đã khởi tạo bảng và seed, nên không cần chạy `npm run db:init` thêm. Nếu muốn khởi tạo bằng script, dùng connection string direct (tắt Connection pooling) trong `.env` khi chạy `npm run db:init`, rồi đổi về pooled cho runtime. Script không xóa dữ liệu và tránh chèn trùng các bản mẫu khi chạy lại tuần tự.

## 4. Chạy local

Terminal 1 (ở root):

```powershell
npm run dev:api
```

Terminal 2 (ở root):

```powershell
npm run dev:web
```

Mở http://127.0.0.1:5173/ ; nhập `DEMO_ACCESS_KEY` mà bạn đặt. Mở http://127.0.0.1:4000/api/health để kiểm tra backend trả về `{"status":"ok","database":"connected"}`. Frontend proxy `/api` sang port 4000. Nếu hai port đang bị chiếm, hãy dừng tiến trình đang dùng port trước khi chạy.

Nộp một bản thảo giả, xem danh sách và chuyển trạng thái Mới nộp -> Đang phản biện -> Chấp nhận, hoặc yêu cầu chỉnh sửa. Tải lại trang và kiểm tra dữ liệu vẫn còn trong Neon. Local và online sẽ cùng dùng database demo này.

## 5. Đưa code lên GitHub

Tạo repository trống tại https://github.com/new , ví dụ `journal-submission-demo` (không thêm README, license hoặc gitignore từ GitHub). Repository private hoặc public tùy mục đích; khuyến nghị private nếu chỉ làm demo.

Tại PowerShell:

```powershell
git init
git add .
git status
git diff --cached --name-only
```

Kiểm tra `.env`, `node_modules`, `dist` không nằm trong danh sách staged. `.env.example` được phép vì không chứa bí mật thật. Sau đó:

```powershell
git commit -m "Initial JournalFlow full-stack demo"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/journal-submission-demo.git
git push -u origin main
```

Thay `YOUR_USERNAME` bằng tài khoản thực. Nếu Git chưa có tên/email, cấu hình `git config user.name "Your Name"` và `git config user.email "Your Email"` trước khi commit. Đăng nhập GitHub qua trình duyệt/credential manager nếu Git yêu cầu.

## 6. Deploy Vercel

1. Vào https://vercel.com/dashboard -> Add New / Project (hoặc New Project).
2. Kết nối GitHub, cấp quyền truy cập repository demo, chọn Import repository `journal-submission-demo`.
3. Project Name tùy ý; Framework Preset **Vite**; Root Directory **./** (root chứa package.json, api/ và vercel.json, KHÔNG chọn `frontend/`). Cấu hình dự án:

| Mục | Giá trị |
| --- | --- |
| Framework | Vite |
| Root Directory | ./ |
| Install Command | npm install |
| Build Command | npm run build |
| Output Directory | dist |
| Node.js | 22.x hoặc 24.x nếu Vercel cho chọn |

4. Thêm Environment Variables trước khi Deploy, ít nhất cho Production: `DATABASE_URL` = pooled Neon URL; `DEMO_ACCESS_KEY` = mã truy cập bí mật. Không đặt tên `VITE_DATABASE_URL` hoặc `VITE_DEMO_ACCESS_KEY`. Nếu đã deploy trước khi thêm biến, vào Settings > Environment Variables, thêm biến, rồi redeploy.
5. Bấm Deploy. Khi trạng thái Ready, mở production domain được cấp (dạng `https://<ten-project>.vercel.app`). Nếu project có Deployment Protection, kiểm tra cài đặt để production domain có thể truy cập theo mục đích demo; vẫn giữ mã truy cập của app.
6. Mở production URL và `<production-domain>/api/health`. Nhập mã truy cập, nộp một bản thảo giả mới, chuyển trạng thái rồi mở lại trang/thiết bị khác. Kiểm tra bản ghi tương ứng trong SQL Editor của Neon.

Không dùng URL localhost hoặc database Docker local trong biến Production. Vercel chỉ host frontend và functions; dữ liệu được lưu bền ở Neon. Không cần custom domain để demo. Các lần push nhánh production (thường là main) sẽ kích hoạt deployment mới nếu Git integration hoạt động.

## 7. Kiểm chứng database và kịch bản quay

Trong Neon SQL Editor chạy:

```sql
SELECT id, title, author, status, created_at, updated_at
FROM submissions
ORDER BY id DESC;
```

Gợi ý quay: (1) giới thiệu cấu trúc thư mục; (2) tạo Neon/schema/seed (che secrets); (3) chạy localhost và nộp bài; (4) push GitHub; (5) import Vercel, cấu hình biến đã che; (6) Ready, mở domain HTTPS; (7) nộp bài trên Internet, cập nhật phản biện; (8) refresh, mở tab ẩn danh hoặc thiết bị khác, kiểm tra bản ghi SQL. Có thể dừng hai terminal local để chứng minh web online vẫn hoạt động.

## 8. Tùy chọn database local bằng Docker

Nếu muốn quay cả database local rồi chuyển sang cloud, trước bước Neon hãy dùng:

```powershell
docker compose up -d --wait
Copy-Item .env.example .env
```

Trong `.env` giữ URL PostgreSQL local mặc định và đổi mã truy cập demo. Chạy `npm run db:init`, sau đó khởi động 2 terminal như mục 4. Khi deploy, tạo Neon và chạy schema/seed như mục 3 rồi sử dụng chuỗi Neon trong Vercel. Dữ liệu tạo trên local Docker không tự chuyển sang Neon; đây là hai database riêng. Có thể dừng Docker bằng `docker compose down` (không thêm `-v` nếu muốn giữ dữ liệu).

## 9. Troubleshooting

- Build failed: xem Build Logs, kiểm tra Node, root và lệnh build. Chạy `npm install` + `npm run build` trên máy.
- Frontend lên nhưng API lỗi 404: root phải là `./`, có thư mục `api/`, không đặt rewrite bắt tất cả URL.
- `/api/health` 503: kiểm tra đúng database/branch, schema đã chạy, `DATABASE_URL` đầy đủ có SSL, và redeploy sau khi đổi biến.
- API 401: nhập đúng `DEMO_ACCESS_KEY`; mã phân biệt chữ hoa/thường. Nếu biến chưa có hoặc ngắn dưới 12 ký tự API sẽ trả 503.
- Nếu cổng local 5173/4000 bận: đóng terminal của ứng dụng cũ hoặc xác định tiến trình chiếm cổng rồi xử lý.
- Không tìm thấy repo khi import: cấp quyền repository đó cho Vercel GitHub App.

## 10. Phạm vi & tình trạng kiểm thử

6/6 kiểm thử logic API (mock database) và cú pháp JavaScript đã vượt qua trong môi trường tạo dự án. Môi trường đó không phân giải được registry.npmjs.org nên chưa cài được npm packages, chưa chạy build Vite, chưa kiểm thử trình duyệt, chưa kết nối PostgreSQL thật và chưa deploy. Hãy thực hiện mục 2–6 để xác nhận end-to-end trước khi quay chính thức.

Đây là demo quản lý metadata bài báo, link bản thảo HTTPS tùy chọn và luồng trạng thái biên tập. Chưa có upload PDF, quản lý tài khoản tác giả/phản biện/biên tập viên riêng, phân quyền chi tiết, lịch sử audit đầy đủ, hay rate limit. Một mã truy cập demo dùng chung, không phải cơ chế đăng nhập sản xuất. Dữ liệu danh sách giới hạn 500 bản ghi. Không sử dụng bản thảo thật hoặc dữ liệu cá nhân thật. Sau quay có thể đổi mã truy cập hoặc xóa tài nguyên demo để tránh chi phí.

Tài liệu: https://vercel.com/docs/frameworks/frontend/vite ; https://vercel.com/docs/git ; https://vercel.com/docs/environment-variables ; https://neon.com/docs/connect/connect-from-any-app .
