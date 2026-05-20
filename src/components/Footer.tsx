import React from 'react';
import Link from 'next/link';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-secondary mt-20 pt-16 pb-8 border-t border-border">
      <div className="container grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-1">
          <Link href="/" className="text-2xl font-bold text-primary flex items-center gap-2 mb-6">
            <span className="bg-primary text-white p-1 rounded">CH</span>
            <span>ChợNhanh24h</span>
          </Link>
          <p className="text-muted-foreground mb-6">
            Nền tảng rao vặt trực tuyến kết nối người mua và người bán nhanh chóng, an toàn và hiệu quả 24/7.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-accent flex items-center justify-center hover:bg-primary hover:text-white transition-all">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-accent flex items-center justify-center hover:bg-primary hover:text-white transition-all">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-accent flex items-center justify-center hover:bg-primary hover:text-white transition-all">
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-6">Liên kết nhanh</h4>
          <ul className="flex flex-col gap-4 text-muted-foreground">
            <li><Link href="/about" className="hover:text-primary">Về chúng tôi</Link></li>
            <li><Link href="/contact" className="hover:text-primary">Liên hệ</Link></li>
            <li><Link href="/terms" className="hover:text-primary">Điều khoản sử dụng</Link></li>
            <li><Link href="/privacy" className="hover:text-primary">Chính sách bảo mật</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-6">Danh mục phổ biến</h4>
          <ul className="flex flex-col gap-4 text-muted-foreground">
            <li><Link href="/search?category=xe-co" className="hover:text-primary">Xe cộ</Link></li>
            <li><Link href="/search?category=bat-dong-san" className="hover:text-primary">Bất động sản</Link></li>
            <li><Link href="/search?category=do-dien-tu" className="hover:text-primary">Đồ điện tử</Link></li>
            <li><Link href="/search?category=thoi-trang" className="hover:text-primary">Thời trang</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-6">Thông tin liên hệ</h4>
          <ul className="flex flex-col gap-4 text-muted-foreground">
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-primary" />
              <span>1900 1234</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-primary" />
              <span>support@chonhanh24h.vn</span>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-primary" />
              <span>Quận 1, TP. Hồ Chí Minh</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="container border-t border-border mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-muted-foreground text-sm">
        <p>© 2026 Chợ Nhanh 24h. Tất cả quyền được bảo lưu.</p>
        <p>Phát triển bởi 23Sale Team</p>
      </div>
    </footer>
  );
};

export default Footer;
