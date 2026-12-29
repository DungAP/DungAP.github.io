## Thông tin ban đầu

Victim: 10.129.229.230 <br>
Attacker: 10.10.15.30

## Recon
Đầu tiên vẫn cứ quét tất cả các cổng. Sau khi biết được những cổng nào đang mở, quét chi tiết những cổng đó để xác định phiên bản.
```bash
nmap -p- 10.129.229.230 --min-rate 10000
```
```
nmap -sCV -p 135,3389,5985,8443 10.129.229.230
```
| Cổng | Dịch vụ | Vai trò
|------|---------|---------
| 135  | RPC     |
| 3389 | RDP     |Kết nối với máy tính từ xa
| 5985 | WinRM   |Kết nối với máy tính từ xa (chỉ có CLI)
| 8443 | http    |Trang web

RPC là cổng dịch vụ điển hình của Microsoft. Ngoài ra, RDP và WinRM là dịch vụ điều khiển từ xa cần có thông tin đăng nhập nên dịch vụ cần khai thác đầu tiên là http. Truy cập http://10.129.229.230 là một trang đăng nhập. Hiện tại tôi lại chưa có bất kỳ thông tin gì nên có thể mở DevTool (F12) để soi code hoặc dùng `feroxbuster` và `ffuf` để tìm endpoint. Đương nhiên tôi sẽ ưu tiên chạy các công cụ trước. Ở đây khi chạy `ffuf` tôi sử dụng wordlist của `seclists` để dò tìm endpoint. Nếu bạn chưa có trong máy hãy cài đặt nó trước.
```
sudo apt install seclists -y
```
```
feroxbuster -u http://10.129.229.230 -s 200,301,302
```
## Khai thác
```bash
cat .secret/flag.txt
```

## Bài học
Tên bắt đầu bằng dấu chấm chỉ ẩn file khỏi `ls` thường, không bảo vệ được dữ liệu.
