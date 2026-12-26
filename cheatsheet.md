# Cheatsheet

Chỉ dùng trên máy của bạn hoặc hệ thống được cho phép.

## Linux
Tìm file có quyền SUID:
```bash
find / -perm -4000 -type f 2>/dev/null
```
Xem cổng đang lắng nghe:
```bash
ss -tulnp
```

## Mạng
Quét dịch vụ trên máy lab:
```bash
nmap -sC -sV 10.10.10.10
```

## Mã hóa và băm
```bash
echo "aGVsbG8=" | base64 -d
sha256sum file.iso
```
