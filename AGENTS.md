# Quy tắc repo TrungHai.

Áp dụng cho ứng dụng Next.js ở root. Kit hướng dẫn đặt tại portfolio-kit/. Đọc README và MASTER-PROMPT để hiểu sản phẩm. Khi người dùng yêu cầu một phase cụ thể, giới hạn phạm vi theo yêu cầu đó.

1. Dùng git status trước và sau. Không reset, xóa thay đổi của người khác, ghi đè repo đang có, tự tạo commit hay publish. Không gửi CV cho dịch vụ bên thứ ba.
2. pnpm duy nhất. Dùng script của repo. Kiểm tra packageManager và lockfile. Chỉ thêm dependency nếu thiếu chức năng thực sự, ghi lý do và chi phí bundle.
3. Trước khi sửa, đọc phase tương ứng và tài liệu nó dẫn. Không tạo thư mục rỗng, không thêm dependency dự phòng. Thực thi thay đổi nhỏ có thể kiểm tra được.
4. Server Components mặc định. Mọi tương tác client phải có lý do cụ thể. Không import WebGL vào layout hay barrel dùng chung. Đường dẫn và nội dung qua typed helpers. Hai locale phải cùng chức năng.
5. Cấm dữ liệu giả, suy đoán kinh nghiệm, screenshot nội bộ, secret, ảnh cá nhân lấy từ mạng. Dùng assets làm seed một lần. Cập nhật tiếp tại content. Không thay dữ liệu thật bằng seed ở lần chạy sau.
6. Khi thay UI, kiểm tra keyboard, reduced motion, cả hai theme, tiếng Việt dài, màn hình nhỏ. Khi thay route, kiểm tra locale, metadata, sitemap và 404. Khi thêm dependency client, đo bundle trước và sau.
7. Không tắt kiểm tra để đạt pass. Ghi docs/progress.md theo mẫu phase, trạng thái, file, lệnh, kết quả, vấn đề, bước tiếp. Bằng chứng vào docs/evidence/NN. Không thêm ảnh chứa dữ liệu nhạy cảm vào git.
8. Không tự đổi cấu hình hosting, DNS, remote, tracking hay đưa website lên mạng. Khi bàn giao nêu rõ công việc hoàn thành, lỗi và giả định.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
