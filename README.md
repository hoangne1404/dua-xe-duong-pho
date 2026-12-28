# Đua xe đường phố

[Chơi trên Cloudflare Pages](https://dua-xe-duong-pho.pages.dev/) · [Chơi trên GitHub Pages](https://hoangne1404.github.io/dua-xe-duong-pho/)

Chọn tay lái, xe và **Dạo phố** để khám phá thành phố, phố tuyết và Ba Đình. Chọn **Đua 1 vòng** để tính giờ qua các chốt.

Trình duyệt cần hỗ trợ WebGL 2 và giải nén gzip qua DecompressionStream. Nên dùng Wi-Fi khi chơi lần đầu. Các model lớn được chia thành nhiều tệp, tải khi cần và ghép lại trong trình duyệt.

## Âm thanh và bộ nhớ

Phiên bản GitHub dùng Cloudflare Pages để tải nhạc và các gói model nhẹ. Hai trang lưu tiến trình riêng.

Trong Cài đặt, chọn We Come Alive hoặc We Come Alive Part 2 và phiên bản có lời, không lời, chỉ giọng hát hoặc tắt. Game giữ các tài nguyên đã mở trên thiết bị khi trình duyệt cho phép. Chọn Cực đại ở cửa hàng để tải bản gốc của nhân vật và xe.

## Điều khiển

| Thao tác | Phím |
| --- | --- |
| Tăng tốc, phanh, lùi | W, S, Z |
| Lái | Di chuột |
| Giữ tốc độ, giảm hoặc tăng 20 km/h | I, 1, 2 |
| Bản đồ, tiếp xăng | M, F |
| Xuống hoặc lên xe, nhảy khi đi bộ | E, Space |
| Cài đặt | Esc |

## Xăng và tiếp tế
Mở bản đồ bằng M để xem các trạm F màu xanh. Có 6 trạm dưới phố ở Map 2 và 32 trạm ở Map 3. Xuống dốc cuối đường đua tuyết, bạn sẽ thấy một trạm gần chân cầu 03. Sang Ba Đình có trạm ngay bên cầu 02.
Khi còn 10 km, đường màu cam sẽ dẫn tới trạm. Nét đứt chỉ hướng đến trạm khi chưa tìm được đường đi. Mỗi bình đầy đi được 80 km và có giá 400 vàng.
Dừng xe và nhấn F. Ở trạm, xe được đổ đầy ngay. Ở nơi khác, xe đứng tại chỗ trong lúc đếm ngược 10 giây. X hủy trước khi hoàn tất. Tiền chỉ trừ khi nhận xăng.
Khi hết xăng, F hoặc T gọi tiếp tế tại xe. Nếu còn dưới 400 vàng, bạn được hỗ trợ 2 km sau 10 giây để có thể kiếm vàng. Khi còn xăng, T vẫn là chức năng cứu hộ xe bị kẹt.
Trên điện thoại, mở ••• rồi chọn Xăng. Khi hết xăng, nút Xăng hiện ngay trên màn hình. Chạm Hủy nếu đổi ý.

## Đường đi và đồ họa
Cầu vàng từ thành phố đến phố tuyết còn 707 m, ngắn hơn 30%. Cầu hai chiều từ phố tuyết tới Ba Đình dài 390 m. Đi theo ký hiệu 03 trên bản đồ phố tuyết và 02 ở Ba Đình.
Hai lối từ thành phố ra đường đua đã nâng mặt cầu. Ở Ba Đình, đi vòng qua bậc thềm, chậu cây và đoàn người. Nếu xe từng đỗ ở vị trí bị chắn, khi tiếp tục game xe sẽ được đưa ra chỗ trống gần đó.
Ở nhà, đi qua khoảng trống cạnh gara để tới ao. Có thể men theo tường trong phòng. Đến gần cửa gara rồi nhấn O để mở và B để cất xe.
Điện thoại nên bắt đầu ở mức Cân bằng. Nếu máy nóng hoặc khựng hình, chọn Thấp. PC có thể chọn Cao hoặc Cực đại. Game tự điều chỉnh độ phân giải khi tải đồ họa thay đổi. Trong lúc chơi, điện thoại và máy bị chậm có thể dùng phiên bản nhẹ hơn của nhân vật Android 18. Cửa hàng và mức Cực đại luôn dùng mẫu nhân vật gốc.

## Lưu tiến trình

Bản GitHub Pages lưu trên trình duyệt của thiết bị đang chơi. Xóa dữ liệu trang sẽ xóa tiến trình. Bản này không kèm dữ liệu tài khoản, phim riêng hay model bổ sung của người chơi.

Để chạy bản có tài khoản riêng, tải toàn bộ kho về, giải nén `backend.zip` vào cùng thư mục với index.html và chạy `node server.cjs` bằng Node.js 24. Mở http://127.0.0.1:4178/ để thử. Khi triển khai riêng, đặt PUBLIC_ORIGIN thành địa chỉ HTTPS, đặt DATA_DIR ở nơi lưu bền vững ngoài thư mục web và dùng reverse proxy HTTPS tới cổng PORT (mặc định 4178).

## Ghi công

Three.js và các tiện ích đi kèm được ghi trong [THREE-LICENSE.txt](THREE-LICENSE.txt).

Ba Đình sử dụng bản dựng BaDinh_DigitalTwin, dữ liệu © OpenStreetMap contributors và Overture Maps Foundation (ODbL 1.0), Copernicus DEM và vật liệu Poly Haven (CC0).  
https://www.openstreetmap.org/copyright  
https://docs.overturemaps.org/attribution/  
https://opendatacommons.org/licenses/odbl/1-0/  
Đèn giao thông của Kenney và Flockbay  
https://kenney.nl/assets/city-kit-roads  
https://flockbay.com/assets/traffic-light/  
Tiếng khán giả Applause i của thore  
https://commons.wikimedia.org/wiki/File:Applause_i.ogg  
