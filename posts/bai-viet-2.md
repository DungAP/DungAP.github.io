SQL Injection xảy ra khi dữ liệu người dùng bị hiểu thành một phần của câu lệnh SQL.

## Code có lỗi

```python
query = "SELECT * FROM users WHERE name = '" + name + "'"
cursor.execute(query)
```

## Cách sửa: truy vấn tham số hóa

```python
cursor.execute("SELECT * FROM users WHERE name = ?", (name,))
```

Ngoài ra, hãy cấp cho tài khoản database quyền tối thiểu.

> Chỉ thử nghiệm trên hệ thống của bạn hoặc khi được cho phép.
