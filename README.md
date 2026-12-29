# The Little Wonderland

Website HTML / CSS / JavaScript thuần, hoàn toàn độc lập với WordPress. Không cần npm, máy chủ riêng hoặc cơ sở dữ liệu.

## Xem ngay trên máy
1. Giải nén ZIP.
2. Mở `index.html` bằng Chrome hoặc Edge. Nếu một số tính năng nhúng bên ngoài không hoạt động từ file local, dùng VS Code Live Server hoặc chạy `python -m http.server 8000` trong thư mục.
3. Mở `http://localhost:8000` nếu dùng máy chủ local.

## Cấu trúc các chương riêng
- index.html — Bìa sách / Trang chủ
- about.html — About me
- learning.html — Học tập & Sáng tạo
- journey.html — Tổng kết hành trình theo ba nội dung đánh giá dự án

Mỗi chương có URL riêng. Khi bấm menu trong website, JavaScript chuyển chương mà không tải lại nhạc. Các trang dùng chung cấu trúc và nội dung từ content.js. Nếu sửa bố cục HTML, nhớ cập nhật cùng nội dung ở bốn file HTML.

## Âm nhạc
Ba bản nhạc nguyên bản đi kèm vẫn phát bình thường. Mở Wonderland Radio, nhấn “+ Thêm nhạc từ máy” rồi chọn các tệp âm thanh mà bạn có quyền sử dụng; các tệp chỉ phát trong phiên trình duyệt, không tải lên máy chủ. Để tích hợp nhạc có quyền phát công khai, lưu tệp vào assets/music và bổ sung title/src trong playlists ở content.js. Nhạc Disney không được đóng gói sẵn.

## Chỉnh sửa
- **content.js**: sửa hồ sơ, danh sách sản phẩm, ảnh, video, tài liệu, tổng kết, thành tựu, playlist.
- **index.html**: lời chào, menu, tiêu đề phần.
- **style.css**: bố cục, màu, chữ, responsive và chế độ ngày đêm.
- **script.js**: tương tác, lọc, tìm kiếm, chi tiết, nhạc.
- **assets/**: ảnh phong cảnh và tệp nhạc.

Hồ sơ cá nhân: điền fullName, studentId, className, major, hobbies trong profile; chỉnh mục tiêu/ước mơ/định hướng trong goals, mục tiêu portfolio trong portfolioPurpose. Ba phần tổng kết nằm trong reflections. Điền các đường dẫn đầy đủ https://... cho facebook, instagram, spotify trong socials. Không đăng mã sinh viên hoặc thông tin riêng tư công khai nếu không cần thiết.

Ví dụ: thêm ảnh cá nhân vào `assets/trang.jpg`, sau đó đặt `photo: "assets/trang.jpg"` trong profile.
Với bài tập, nhập ảnh vào `image`, PDF vào `file`, video MP4 hoặc URL nhúng YouTube dạng `https://www.youtube-nocookie.com/embed/VIDEO_ID` vào `video`. Dùng dấu phẩy giữa các đối tượng, không xóa dấu ngoặc.
Mọi nội dung hiện tại đều là ví dụ hoặc phần giới thiệu mẫu, hãy sửa theo thông tin thật trước khi công khai.
Các tệp nhạc được tạo riêng cho dự án (nếu có). Có thể thêm nhiều bài cho mỗi playlist bằng cách thêm đối tượng title/src vào mảng tracks. Không tải nhạc được bảo hộ lên nếu chưa được phép.

## Triển khai GitHub Pages miễn phí
1. Tạo tài khoản tại https://github.com nếu chưa có.
2. Tạo repository mới, đặt tên ví dụ `little-wonderland`, chọn Public nếu dùng GitHub Free.
3. Vào repository → Add file → Upload files. Tải các tệp và thư mục BÊN TRONG bản giải nén lên (không tải chính file ZIP). Bảo đảm index.html ở ngay thư mục gốc.
4. Commit changes.
5. Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main → /(root) → Save.
6. Khi Pages báo triển khai thành công, mở URL được hiển thị, thường là `https://TEN-TAI-KHOAN.github.io/little-wonderland/`.

Muốn cập nhật: tải tệp đã sửa vào cùng vị trí rồi commit. GitHub Pages là hosting tĩnh: bản này không có đăng nhập, CMS hay cơ sở dữ liệu. Dữ liệu ở content.js, chỉnh sửa bằng trình soạn thảo; không lưu thông tin bí mật trong repository. Tất cả nội dung và mã nguồn repo Public có thể được người khác đọc. Không đưa địa chỉ nhà, số điện thoại, lịch học hoặc tài liệu riêng tư lên.

Tài liệu chính thức: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Quản trị không cần sửa code
1. Mở index.html hoặc bản xem trước độc lập; ở chân trang chọn **Quản trị** (hoặc mở admin.html trong thư mục triển khai).
2. Chọn mục Trang chủ, About me, Bài tập & Sáng tạo, Tổng kết hành trình, Mạng xã hội. Điền biểu mẫu, thêm ảnh và chọn tài liệu từ máy. Có thể thêm nhiều tài liệu cho mỗi bài, thêm/xóa bài tập, video, infographic.
3. Chọn **Lưu & cập nhật bản xem**. Dữ liệu bản nháp lưu tại trình duyệt/thiết bị này (IndexedDB, dự phòng localStorage); nếu trình duyệt không cho lưu, xuất bản sao lưu để tránh mất dữ liệu.
4. Muốn cập nhật Github Pages, nhấn **Xuất file cập nhật**, tải file content.js được tạo lên thư mục gốc repository để thay thế content.js cũ, rồi commit. Không sửa mã nguồn.
5. Trong bản HTML độc lập có nút **Xuất website HTML** tạo một file HTML mới chứa nội dung đã chỉnh. Nhấn **Sao lưu** để tạo JSON; dùng **Nhập sao lưu** khi chuyển sang máy hoặc trình duyệt khác.
6. Mỗi tệp thêm từ máy tối đa 8 MB, bản cập nhật content.js tối đa 23 MB. Với video/tài liệu lớn, hãy dùng URL từ dịch vụ có quyền truy cập phù hợp. Ảnh và tài liệu đưa vào bản xuất sẽ là một phần nội dung công khai nếu bạn xuất bản.
7. Đây là website tĩnh, không có đăng nhập máy chủ hay cơ sở dữ liệu chung. Người khác không có quyền commit vào repository GitHub của bạn thì không thể sửa nội dung công khai. Không dùng mã sinh viên, tài liệu nhạy cảm hoặc bí mật làm nội dung công khai.

## Quản trị trực tuyến bằng GitHub – không cần tải file mỗi lần

Phiên bản này dùng xác thực GitHub qua fine-grained personal access token, không dùng mật khẩu giả trong JavaScript. Phải tải toàn bộ bộ ZIP mới lên repository GitHub một lần và bật GitHub Pages từ nhánh main hoặc nhánh xuất bản thực tế.
1. Đăng nhập GitHub, vào https://github.com/settings/personal-access-tokens/new để tạo fine-grained personal access token có thời hạn ngắn.
2. Chọn Resource owner là tài khoản cá nhân của bạn, Repository access: Only select repositories, chọn duy nhất repo portfolio, Repository permissions → Contents: Read and write (Metadata: Read là quyền mặc định). Không cấp quyền khác.
3. Mở trang quản trị qua website HTTPS của chính bạn, nhập tên GitHub, repo, nhánh xuất bản và token. Không gửi token cho ai hoặc đưa vào mã nguồn. Token chỉ giữ trong bộ nhớ phiên mở; đăng xuất/đóng trang thì cần nhập lại.
4. Sau khi thực hiện chỉnh sửa, bấm Đăng lên website để xác nhận và commit content.js qua API GitHub. Đợi GitHub Pages triển khai. Không cần tải file cập nhật thủ công.
5. Trang quản trị khóa giao diện khi chưa xác thực; quyền ghi thật do GitHub kiểm soát. GitHub Pages là website công khai, không có hệ thống tài khoản email/mật khẩu độc lập hoặc lưu trữ bí mật; bất kỳ ai được cấp quyền ghi repository vẫn có thể thay đổi mã qua GitHub. Không cấp quyền ghi cho người khác.
6. Bản nháp được lưu tại máy sau khi đăng nhập, người xem không bị áp dụng bản nháp. Tệp tối đa 8 MB, toàn bộ nội dung xuất bản tối đa 23 MB; có thể dùng URL cho tệp lớn. Chú ý dữ liệu đã commit có thể xuất hiện trong lịch sử Git.
7. Chỉ nhập token vào phiên bản website bạn kiểm soát và tin cậy; không sử dụng trên trang lạ. Có thể thu hồi token trong GitHub Settings bất cứ lúc nào.

## My Tiny World – thiết kế và quản trị từng bài
- Trang công khai mới mang tên My Tiny World (Xứ Sở Tí Hon). Các tên file ZIP/HTML bên ngoài giữ nguyên để dễ cập nhật phiên bản.
- Trong Quản trị → Thiết kế bố cục, chọn bảng màu, vị trí tiêu đề trang chủ và số cột sản phẩm.
- Trong Quản trị → Bài tập & Sáng tạo, chọn đúng bài trong danh sách. Chọn bố cục riêng: Nội dung trước, Ảnh/video trước, hoặc Hai cột song song. Thêm khối nội dung, thư viện nhiều ảnh và chú thích, video, tài liệu; sắp xếp lại ảnh, khối nội dung và bài.
- Mỗi bài có trang riêng (ví dụ learning.html?bai=bai-1), kèm nút bài trước/bài tiếp theo. Bản xem trước dùng URL #lesson=bai-1, hoạt động trong HTML độc lập.
- Đăng nhập bằng token GitHub đã thiết lập, lưu bản nháp để xem thử hoặc Đăng lên website để cập nhật trực tiếp. Đây là bộ bố cục có sẵn, không phải công cụ thiết kế kéo thả tự do.

## Bản nâng cấp: Trình thiết kế kéo thả My Tiny World

Sau khi đăng nhập Quản trị, mở tab **✦ Thiết kế kéo thả** (tab mặc định).

1. Chọn Trang chủ / About me / Học tập & Sáng tạo / Tổng kết hành trình hoặc từng bài tập, video, infographic.
2. Chọn chế độ hiển thị: giữ giao diện gốc, thêm canvas vào nội dung gốc, hoặc thay phần nội dung bằng canvas. Nút **Nhập nội dung hiện có** chuyển nội dung sẵn có thành khối để chỉnh sửa; nếu đã thiết kế canvas, thao tác này sẽ hỏi trước khi thay các khối.
3. Kéo khối từ thanh bên vào canvas (hoặc bấm nút thêm khối). Kéo khối đến vị trí, kéo góc dưới phải để đổi kích thước. Có thể tắt hít lưới 10 px để đặt chính xác; chọn khối rồi dùng phím mũi tên hoặc sửa X/Y/rộng/cao.
4. Nhấp đúp khối văn bản để nhập trực tiếp, nhấn Ctrl+Enter hoặc nhấp ra ngoài để lưu. Escape hủy sửa. Bảng thuộc tính cho phép chọn 5 kiểu chữ hỗ trợ tiếng Việt, cỡ chữ, đậm/nghiêng, căn chữ, màu chữ, nền, bo góc; chỉnh màu và chiều cao canvas độc lập từng trang.
5. Thêm ảnh, video, tài liệu hoặc liên kết. Chọn tệp từ thiết bị hay dán URL HTTPS. Video YouTube được nhúng bằng trình phát; video MP4/WebM hoặc tệp trực tiếp có điều khiển phát. Tệp tài liệu tải xuống qua liên kết.
6. Các lớp được xếp theo thứ tự: dùng nút đưa lên/đưa xuống, nhân bản, xóa, hoàn tác/làm lại. Nút Desktop / Điện thoại đổi giữa canvas chỉnh sửa và bản xem dọc. Trên điện thoại, thứ tự đọc là từ trên xuống, trái qua phải; khối được xếp thành một cột, không giữ chồng lớp như desktop.
7. **Lưu bản nháp** để xem kết quả trên website bằng nút Xem website. **Đăng lên website** commit dữ liệu vào GitHub; đợi GitHub Pages triển khai. Không cần chỉnh code cho các lần cập nhật nội dung tiếp theo.

Chế độ thay nội dung giữ phần điều hướng/chân trang toàn site, điều hướng bài trước/sau, tiêu đề riêng bài và phần danh sách bài tập trên trang Học tập & Sáng tạo. Trang chủ ở chế độ thay sẽ không còn hero/nút lời nhắn mặc định, vì vậy hãy chọn chế độ thêm canvas để giữ nền phong cảnh và hiệu ứng cổ tích. Các canvas không làm thay đổi dữ liệu gốc; trở về chế độ giữ giao diện gốc sẽ hiện lại phần đó. Nội dung gốc chỉnh qua các tab thông tin như trước; khi đã nhập vào canvas thì khối được chỉnh độc lập, không tự đồng bộ lại từ form cũ.

Giới hạn hiện có: đây là trình bố cục khối tự do cho portfolio chứ không phải bản sao của Canva; không hỗ trợ xoay, chỉnh từng ký tự hay timeline video. Mỗi canvas tối đa 200 khối, mỗi tệp tối đa 8 MB và tổng nội dung xuất bản tối đa 23 MB. Tệp video lớn nên dùng link. Các tệp và dữ liệu đã publish đều có thể được truy cập công khai; tránh tải tài liệu chứa thông tin riêng tư. Trình biên tập sử dụng JavaScript trình duyệt và GitHub API, GitHub là nơi xác thực quyền ghi thực tế; không nhúng token vào nội dung xuất bản.

## Tiny Radio Studio — Quản lý âm nhạc bằng link

Sau khi đăng nhập Quản trị, chọn **♫ Quản lý âm nhạc**. Tạo playlist hoặc chọn playlist đang có, nhập tên, biểu tượng, mô tả, thêm bài bằng link hoặc tải nhiều tệp âm thanh từ thiết bị (8 MB mỗi tệp; tổng dữ liệu cập nhật 23 MB). Có thể đổi thứ tự và xóa. Link cần là HTTPS trực tiếp tới âm thanh hoặc link chia sẻ hợp lệ từ Spotify / YouTube. Không thêm URL âm thanh có chứa mật khẩu/token. Chỉ sử dụng nội dung bạn có quyền phát công khai. Spotify / YouTube mở bằng trình phát chính thức khi người nghe chủ động bấm Play, không trích xuất hay tải xuống nhạc; bên cung cấp có thể chỉ cho nghe thử, chặn nhúng hoặc yêu cầu đăng nhập. Tệp âm thanh trực tiếp phát bằng Tiny Radio. Nút di chuyển bài, tiến độ và âm lượng của Tiny Radio điều khiển tệp trực tiếp; nguồn nhúng dùng nút điều khiển riêng. Không tự động phát nhạc nguồn nhúng. 

Nếu đã có website GitHub Pages phiên bản trước, chỉ thay **admin.js, script.js, style.css** ở thư mục gốc. Giữ nguyên content.js, assets, các tệp HTML và builder.js để không mất nội dung bạn đã sửa. Sau khi GitHub Pages triển khai, tải lại trang bằng Ctrl+F5. Mọi thao tác thêm playlist sau đó thực hiện trong quản trị. **Lưu bản nháp** để kiểm tra bằng Tiny Radio; **Đăng lên website** để công khai thay đổi.
