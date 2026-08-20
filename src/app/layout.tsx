import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Chợ Nhanh 24h - Mua bán nhanh chóng, tiện lợi",
  description: "Website rao vặt trực tuyến hàng đầu Việt Nam giúp bạn mua bán mọi thứ.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link href="/css/bootstrap.min.css" rel="stylesheet" />
        <link href="/css/font-awesome.min.css" rel="stylesheet" />
        <link href="/css/style.css" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
        <Header />
        <main className="container min-h-[80vh]">
          {children}
        </main>
        <Footer />
        <div style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          width: "100%",
          backgroundColor: "orange",
          color: "red",
          fontWeight: "bold",
          textTransform: "uppercase",
          textAlign: "center",
          padding: "8px 16px",
          zIndex: 9999,
          fontSize: "13px",
          letterSpacing: "0.5px",
        }}>
          Trang web phục vụ mục đích học tập, nghiên cứu cá nhân, không mang lại lợi nhuận thương mại
        </div>
      </AuthProvider>
      </body>
    </html>
  );
}
