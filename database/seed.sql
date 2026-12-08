-- Synthetic examples only. No real authors or manuscripts.
INSERT INTO submissions (title,author,email,field,abstract,status,editor_note,created_at,updated_at)
SELECT v.title,v.author,v.email,v.field,v.abstract,v.status,v.note,NOW()-v.age,NOW()-v.age
FROM (VALUES
 ('Phát hiện bất thường trong mạng IoT bằng học máy','Nguyễn Minh An','an@example.test','An toàn thông tin','Nghiên cứu mô phỏng phương pháp phát hiện bất thường trong lưu lượng mạng IoT bằng các đặc trưng thống kê.','under_review','Đang xem xét phương pháp thực nghiệm.',interval '2 days'),
 ('Mô hình học sâu hỗ trợ phân tích ảnh y tế','Trần Hoài Linh','linh@example.test','Trí tuệ nhân tạo','Đánh giá một mô hình học sâu trên tập dữ liệu ảnh y tế công khai, tập trung vào khả năng tổng quát hóa.','accepted','Bản thảo mẫu đã được chấp nhận.',interval '4 days'),
 ('Tối ưu hóa truy vấn trên cơ sở dữ liệu phân tán','Lê Gia Huy','huy@example.test','Hệ thống thông tin','Khảo sát các kỹ thuật tối ưu hóa truy vấn và đánh giá hiệu quả xử lý trên môi trường phân tán mô phỏng.','revision','Bổ sung mô tả cấu hình thử nghiệm.',interval '5 days'),
 ('Ứng dụng điện toán đám mây trong giáo dục','Phạm Khánh Vy','vy@example.test','Công nghệ phần mềm','Phân tích kiến trúc dịch vụ đám mây và đề xuất một quy trình triển khai ứng dụng phục vụ học tập.','submitted','',interval '1 day')
) AS v(title,author,email,field,abstract,status,note,age)
WHERE NOT EXISTS (SELECT 1 FROM submissions s WHERE s.email=v.email AND s.title=v.title);
