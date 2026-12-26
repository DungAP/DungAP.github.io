## Đề bài
Tìm flag bị giấu trong thư mục của lab tự dựng.

## Trinh sát
```bash
ls -la
```
Có một thư mục ẩn tên `.secret`.

## Khai thác
```bash
cat .secret/flag.txt
```

## Bài học
Tên bắt đầu bằng dấu chấm chỉ ẩn file khỏi `ls` thường, không bảo vệ được dữ liệu.
