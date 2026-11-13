const S3_POST_IMAGES_BASE_URL =
  process.env.NEXT_PUBLIC_S3_POST_IMAGES_URL ||
  'https://chonhanh24h-dev-post-images-v3.s3.ap-southeast-2.amazonaws.com';

/**
 * Chuyển đổi giá trị ảnh bài đăng thành URL hiển thị hợp lệ.
 * - Nếu đã là link đầy đủ (http:// hoặc https://) hoặc đường dẫn tĩnh local (/images/...) thì giữ nguyên.
 * - Nếu là đường dẫn tương đối (ví dụ: posts/abc.jpg hoặc abc.jpg) thì ghép thêm S3 Base URL phía trước.
 */
export function getPostImageUrl(
  imagePath?: string | null,
  fallback: string = '/images/post/no-image.gif',
): string {
  if (!imagePath || typeof imagePath !== 'string') {
    return fallback;
  }

  const trimmed = imagePath.trim();
  if (!trimmed) {
    return fallback;
  }

  // Đã là full URL hoặc ảnh static local
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  const base = S3_POST_IMAGES_BASE_URL.replace(/\/+$/, '');
  const cleanPath = trimmed.replace(/^\/+/, '');

  return `${base}/${cleanPath}`;
}

