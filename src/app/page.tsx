'use client';

import { motion } from 'framer-motion';
import { 
  ShoppingBag, Car, Home, Laptop, Smartphone, Briefcase, Zap, ArrowRight, Star, 
  Bike, Tv, Shirt, Trophy, GraduationCap, Search, MapPin
} from 'lucide-react';
import Link from 'next/link';

const categories = [
  { id: 1, name: "Ô tô", icon: Car, color: "#3B82F6", count: "12,450" },
  { id: 2, name: "Xe máy", icon: Bike, color: "#10B981", count: "8,230" },
  { id: 3, name: "Bất động sản", icon: Home, color: "#6366F1", count: "15,100" },
  { id: 4, name: "Đồ gia dụng", icon: Tv, color: "#F59E0B", count: "3,400" },
  { id: 5, name: "Thời trang", icon: Shirt, color: "#EC4899", count: "22,000" },
  { id: 6, name: "Dịch vụ", icon: Briefcase, color: "#8B5CF6", count: "1,200" },
  { id: 7, name: "Đồ điện tử", icon: Laptop, color: "#EF4444", count: "6,700" },
  { id: 8, name: "Thể thao", icon: Trophy, color: "#F97316", count: "5,000" },
  { id: 9, name: "Việc làm", icon: GraduationCap, color: "#06B6D4", count: "3,100" },
  { id: 10, name: "Khác", icon: Star, color: "#6B7280", count: "4,200" },
];

const areas = [
  { name: "Toàn quốc", alias: "toan-quoc" },
  { name: "Hà Nội", alias: "ha-noi" },
  { name: "TP. Hồ Chí Minh", alias: "ho-chi-minh" },
  { name: "Đà Nẵng", alias: "da-nẵng" },
  { name: "Cần Thơ", alias: "can-tho" },
  { name: "Hải Phòng", alias: "hai-phong" },
  { name: "Bình Dương", alias: "binh-duong" },
  { name: "Đồng Nai", alias: "dong-nai" },
];

const featuredPosts = [
  { 
    id: 1, 
    title: "Honda Civic 2022 - Đẹp xuất sắc, giá hời", 
    price: "750,000,000 VNĐ", 
    location: "TP. Hồ Chí Minh", 
    image: "https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80&w=400",
    date: "10 phút trước"
  },
  { 
    id: 2, 
    title: "Căn hộ 2PN Vinhomes Grand Park view hồ", 
    price: "3,200,000,000 VNĐ", 
    location: "TP. Thủ Đức", 
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=400",
    date: "25 phút trước"
  },
  { 
    id: 3, 
    title: "iPhone 15 Pro Max 256GB VN/A", 
    price: "24,500,000 VNĐ", 
    location: "Hà Nội", 
    image: "https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=400",
    date: "1 giờ trước"
  },
  { 
    id: 4, 
    title: "MacBook Air M2 Silver 8G/256", 
    price: "18,900,000 VNĐ", 
    location: "Đà Nẵng", 
    image: "https://images.unsplash.com/photo-1611186871348-b1ec696e52c9?auto=format&fit=crop&q=80&w=400",
    date: "3 giờ trước"
  },
];

export default function HomePage() {
  return (
    <div className="pb-20 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[500px] md:min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10 -z-10" />
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] -z-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        
        <div className="container text-center pt-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-7xl font-bold mb-10 tracking-tight leading-[1.1]"
          >
            Bạn cần tìm gì hôm nay?
          </motion.h1>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="max-w-4xl mx-auto w-full mb-12"
          >
            <div className="search-container">
              <div className="search-input-group">
                <Search className="w-5 h-5 text-muted-foreground mr-2" />
                <input type="text" placeholder="Bạn muốn mua gì?" className="search-input" />
              </div>
              <div className="search-select-group">
                <ShoppingBag className="w-5 h-5 text-muted-foreground mr-2" />
                <select className="search-select">
                  <option value="">Danh mục</option>
                  {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div className="search-select-group">
                 <MapPin className="w-5 h-5 text-muted-foreground mr-2" />
                 <select className="search-select">
                   <option value="toan-quoc">Khu vực</option>
                   {areas.map(a => <option key={a.alias} value={a.alias}>{a.name}</option>)}
                 </select>
              </div>
              <button className="search-btn">
                <Search className="w-6 h-6" />
              </button>
            </div>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium"
          >
            Hàng nghìn tin đăng mới mỗi ngày giúp bạn tìm thấy món đồ ưng ý nhất.
          </motion.p>
        </div>
      </section>

      {/* Categories */}
      <section className="container mt-20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Danh mục mua bán hàng đầu</h2>
            <p className="text-muted-foreground">Khám phá xu hướng tìm kiếm hôm nay</p>
          </div>
          <Link href="/search" className="btn btn-outline py-2 px-4 rounded-xl text-sm font-bold group">
            Tất cả danh mục <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-4 md:gap-6">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              viewport={{ once: true }}
              className="group cursor-pointer flex flex-col items-center"
            >
              <div 
                className="w-full aspect-square rounded-[2rem] mb-4 flex items-center justify-center transition-all duration-500 group-hover:shadow-xl group-hover:shadow-primary/10 group-hover:-translate-y-2 relative overflow-hidden"
                style={{ backgroundColor: `${cat.color}10` }}
              >
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br"
                  style={{ backgroundImage: `linear-gradient(to bottom right, ${cat.color}20, ${cat.color}05)` }}
                />
                <cat.icon className="w-10 h-10 transition-transform duration-500 group-hover:scale-110 relative z-10" style={{ color: cat.color }} />
              </div>
              <p className="text-center font-bold text-sm md:text-base group-hover:text-primary transition-colors">{cat.name}</p>
              <p className="text-center text-xs font-medium text-muted-foreground mt-1 opacity-60">{cat.count} tin đăng</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Areas Section */}
      <section className="container mt-32">
        <div className="text-center mb-16">
           <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight leading-tight">Mạng lưới mua bán rộng khắp</h2>
           <p className="text-muted-foreground max-w-xl mx-auto">Chọn khu vực bạn muốn tìm kiếm sản phẩm và dịch vụ tốt nhất gần bạn</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {areas.map((area, idx) => (
             <motion.div
                key={area.alias}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                viewport={{ once: true }}
                className="area-card"
             >
                <div className="area-line line-top" />
                <div className="area-line line-right" />
                <div className="area-line line-bottom" />
                <div className="area-line line-left" />
                <p>{area.name}</p>
             </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Posts */}
      <section className="container mt-32">
        <div className="flex items-center justify-between mb-12">
           <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Tin đăng nổi bật</h2>
            <p className="text-muted-foreground">Lựa chọn tốt nhất dành riêng cho bạn</p>
          </div>
          <Link href="/search" className="btn btn-outline py-2 px-4 rounded-xl text-sm font-bold group">
            Xem thêm <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {featuredPosts.map((post, idx) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="group bg-card rounded-[2rem] overflow-hidden border border-border/50 hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/20 transition-all duration-500"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img 
                  src={post.image} 
                  alt={post.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-primary px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm">
                  {post.date}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded-md bg-accent text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Cá nhân</span>
                  <span className="text-[10px] text-muted-foreground">• {post.location}</span>
                </div>
                <Link href={`/posts/${post.id}`} className="font-bold text-lg mb-3 block line-clamp-2 hover:text-primary transition-colors leading-snug">
                  {post.title}
                </Link>
                <div className="flex items-end justify-between mt-6">
                  <div>
                    <p className="text-primary text-xl font-black">{post.price}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-accent group-hover:bg-primary group-hover:text-white transition-all duration-300 flex items-center justify-center">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* App CTA */}
      <section className="container mt-40">
        <div className="bg-gradient-to-br from-primary to-primary/80 rounded-[3rem] p-10 md:p-20 relative overflow-hidden flex flex-col lg:flex-row items-center gap-16 shadow-2xl shadow-primary/20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl p-10" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />
          
          <div className="flex-1 text-white z-10 text-center lg:text-left">
            <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight tracking-tight">Trải nghiệm ứng dụng <br /> trên di động</h2>
            <p className="text-white/80 text-lg md:text-xl mb-12 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Mua bán dễ dàng mọi lúc mọi nơi với ứng dụng Chợ Nhanh 24h.
            </p>
            <div className="flex flex-wrap justify-center lg:justify-start gap-6">
              <button className="bg-white text-black px-8 py-4 rounded-2xl flex items-center gap-4 hover:scale-105 hover:shadow-xl transition-all duration-300 group">
                <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center group-hover:bg-primary transition-colors">
                   <Zap className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] opacity-60 uppercase font-black">Get it on</p>
                  <p className="text-xl font-black">Google Play</p>
                </div>
              </button>
              <button className="bg-black text-white px-8 py-4 rounded-2xl border border-white/20 flex items-center gap-4 hover:scale-105 hover:shadow-xl transition-all duration-300 group">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:bg-primary transition-colors">
                   <Smartphone className="w-6 h-6 text-black group-hover:text-white" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] opacity-60 uppercase font-black">Download on the</p>
                  <p className="text-xl font-black">App Store</p>
                </div>
              </button>
            </div>
          </div>
          
          <div className="flex-1 relative z-10 w-full max-w-md hidden lg:block">
            <div className="aspect-[3/4] rounded-[2.5rem] bg-white/10 p-6 backdrop-blur-xl border border-white/20 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-700">
               <div className="w-full h-full rounded-[1.5rem] bg-white overflow-hidden shadow-inner flex flex-col items-center justify-center gap-6">
                  <div className="w-20 h-20 bg-primary/10 rounded-[1.5rem] flex items-center justify-center shadow-lg shadow-primary/5">
                     <div className="text-primary font-black text-3xl">CH</div>
                  </div>
                  <div className="text-center px-6">
                     <p className="text-primary font-black text-2xl mb-2">Chợ Nhanh</p>
                     <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest">Sẵn sàng ngay</p>
                  </div>
                  <div className="w-48 h-10 rounded-full bg-primary/5 mt-4" />
               </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
