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

RPC là cổng dịch vụ điển hình của Microsoft. Ngoài ra, RDP và WinRM là dịch vụ điều khiển từ xa cần có thông tin đăng nhập nên dịch vụ cần khai thác đầu tiên là http. Truy cập http://10.129.229.230:8443 sẽ bị chuyển hướng sang trang http://10.129.229.230:8443/login là một trang đăng nhập với tên Nexion DeviceHub. Trang này là một website quản lý các thiết bị phần cứng ngoại vi của sân bay (như máy quét hộ chiếu, máy in thẻ lên máy bay, ...).

Hiện tại tôi lại chưa có bất kỳ thông tin gì nên có thể mở DevTool (F12) để soi code hoặc dùng `feroxbuster` và `ffuf` để tìm endpoint. Đương nhiên tôi sẽ ưu tiên chạy các công cụ trước.
```
feroxbuster -u http://10.129.229.230:8443 -s 200,301,302
```
Kết quả chạy `feroxbuster` không có gì đáng chú ý cả. Với một website quản lý ắt hẳn sẽ có những api chứa những thông tin quan trọng nên tiếp tục quét api bằng `ffuf` sử dụng wordlists `seclists`. Nếu chưa có hãy cài đặt nó trước.
```
sudo apt install seclists -y
```
```
ffuf -u http://10.129.229.230:8443/FUZZ -w /usr/share/seclists/Discovery/Web-Content/api/api-endpoints.txt -mc 200
```
Kết quả chạy `ffuf` cho tôi thấy một endpoint quan trọng là `/api/status`. Truy cập endpoint này ra được đoạn json như sau: 
```
{"device":"Nexion DeviceHub DH-100","serial":"NX-DH-2024-B7042","firmware":"1.4.2","status":"online","uptime":40444}
```
## Khai thác
```bash
cat .secret/flag.txt
```

## Bài học
Tên bắt đầu bằng dấu chấm chỉ ẩn file khỏi `ls` thường, không bảo vệ được dữ liệu.
