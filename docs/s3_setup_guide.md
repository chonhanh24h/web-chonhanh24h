# AWS S3 Setup Guide — ChợNhanh24h Image Upload

Hướng dẫn cấu hình AWS để tính năng upload ảnh trực tiếp lên S3 hoạt động.

---

## 1. Tạo S3 Bucket

1. Vào **AWS Console → S3 → Create bucket**
2. Đặt tên bucket (ví dụ: `chonhanh24h-images`)
3. Chọn Region gần nhất (ví dụ: `ap-southeast-1` — Singapore)
4. **Bỏ chọn** "Block all public access" → xác nhận
5. Nhấn **Create bucket**

---

## 2. Cấu hình CORS cho Bucket

> [!IMPORTANT]
> Bước này **bắt buộc** — nếu thiếu, browser sẽ bị lỗi CORS khi PUT file lên S3.

Vào **Bucket → Permissions → Cross-origin resource sharing (CORS)** → Paste JSON sau:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT", "GET"],
    "AllowedOrigins": [
      "http://localhost:3001",
      "https://chonhanh24h.com"
    ],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

> [!TIP]
> Thêm domain thực tế của bạn vào `AllowedOrigins`. Trong development, `http://localhost:3001` là đủ.

---

## 3. Tạo IAM User & Policy

### 3a. Tạo Policy

Vào **IAM → Policies → Create policy** → chọn tab **JSON**:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowS3PresignedUpload",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject"
      ],
      "Resource": "arn:aws:s3:::chonhanh24h-images/posts/*"
    }
  ]
}
```

Đặt tên: `chonhanh24h-s3-upload-policy`

### 3b. Tạo IAM User

1. **IAM → Users → Create user**
2. Tên: `chonhanh24h-post-service`
3. Chọn **"Attach policies directly"** → chọn policy vừa tạo
4. Vào user → tab **Security credentials → Create access key**
5. Chọn **"Application running outside AWS"**
6. Lưu lại **Access Key ID** và **Secret Access Key**

---

## 4. Điền Biến Môi Trường

Mở file [`post-service/.env`](file://wsl.localhost/Ubuntu/home/pc-ubuntu/projects/post-service/.env) và điền:

```env
PORT=3003
MONGODB_URI=mongodb://...

AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
AWS_REGION=ap-southeast-1
AWS_S3_BUCKET=chonhanh24h-images
```

---

## 5. Kiểm tra Luồng Hoàn Chỉnh

```mermaid
sequenceDiagram
    participant Browser
    participant ApiGateway
    participant PostService
    participant S3

    Browser->>ApiGateway: POST /posts/upload-url<br/>{fileName, fileType}
    ApiGateway->>PostService: TCP cmd: upload_presigned_url
    PostService->>S3: GetSignedUrl (PutObject)
    S3-->>PostService: presignedUrl
    PostService-->>ApiGateway: {presignedUrl, imageUrl}
    ApiGateway-->>Browser: {presignedUrl, imageUrl}

    Browser->>S3: PUT presignedUrl (file binary)
    S3-->>Browser: 200 OK

    Browser->>ApiGateway: POST /posts<br/>{title, price, image: [imageUrl], ...}
    ApiGateway->>PostService: TCP cmd: create_post
    PostService-->>ApiGateway: savedPost
    ApiGateway-->>Browser: savedPost
```

---

## 6. Tóm Tắt Các File Đã Thay Đổi

| File | Thay đổi |
|---|---|
| `post-service/src/posts/s3.service.ts` | **[MỚI]** Tạo presigned URL bằng AWS SDK |
| `post-service/src/posts/posts.controller.ts` | Thêm handler `upload_presigned_url` |
| `post-service/src/posts/posts.module.ts` | Đăng ký `S3Service` |
| `post-service/.env` | Thêm biến `AWS_*` |
| `api-gateway/src/posts/posts.controller.ts` | Thêm route `POST /posts/upload-url` |
| `web-chonhanh24h/src/app/post/page.tsx` | UI upload + 4-bước flow |

---

## 7. Khởi Động Lại Services

```bash
# post-service
cd /home/pc-ubuntu/projects/post-service && npm run start:dev

# api-gateway (terminal riêng)
cd /home/pc-ubuntu/projects/api-gateway && npm run start:dev
```
