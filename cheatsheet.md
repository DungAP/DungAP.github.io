# Cheatsheet

Chỉ dùng trên máy của bạn hoặc hệ thống được cho phép.

## OS

### Linux: tìm file SUID
```bash
find / -perm -4000 -type f 2>/dev/null
```

### Linux: cổng đang lắng nghe
```bash
ss -tulnp
```

### Windows: thông tin người dùng
```powershell
whoami /all
```
### Windows: Lợi dụng trình quản lý chứng chỉ số Certutil để tải file
```powershell
certutil -urlcache -split -f <remote_path> <local_path>
```

## Tool

### Nmap: quét dịch vụ trên máy lab
```bash
nmap -sC -sV 10.10.10.10
```

## Crypto

### Base64 và SHA-256
```bash
echo "aGVsbG8=" | base64 -d
sha256sum file.iso
```
