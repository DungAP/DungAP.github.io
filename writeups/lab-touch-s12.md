## Thông tin ban đầu

Victim: 10.129.229.230 <br>
Attacker: 10.10.15.30

## Recon
Đầu tiên vẫn cứ quét tất cả các cổng.
```bash
nmap -p- 10.129.229.230 --min-rate 10000
```
| Cổng | Dịch vụ |
|------|---------|
| 135  | RPC     |
| 3389 | RDP     |
| 5985 | WinRM   |
| 8443 | http    |

## Khai thác
```bash
cat .secret/flag.txt
```

## Bài học
Tên bắt đầu bằng dấu chấm chỉ ẩn file khỏi `ls` thường, không bảo vệ được dữ liệu.
