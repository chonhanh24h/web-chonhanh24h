'use client';

import React from 'react';

export default function TipSellPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        #tip-head {
          padding: 60px 30px;
          background: #f2a900;
        }
        #tip-head h1 {
          color: white;
          font-size: 30px;
          line-height: 36px;
          margin: 0 0 10px 0;
          font-weight: bold;
        }
        #tip-head p {
          color: white;
          font-size: 16px;
          font-weight: 300;
          line-height: 22px;
          margin: 0;
        }

        #tip-body {
          margin: 0 auto;
          width: 75%;
          padding-bottom: 60px;
        }
        #tip-body h3 {
          color: #f2a900;
          font-size: 30px;
          font-weight: 600;
          padding-bottom: 30px;
          padding-top: 20px;
          line-height: 36px;
        }
        #tip-body .tip-row {
          display: flex;
          align-items: center;
          padding: 25px 0px;
          border-bottom: 1px dashed #eee;
        }
        #tip-body .tip-row:last-child {
          border-bottom: none;
        }
        #tip-body .tip-row h4 {
          color: #f2a900;
          font-size: 20px;
          font-weight: 600;
          margin-top: 0;
          margin-bottom: 10px;
        }
        #tip-body .tip-row h4.color-violet {
          color: #7e23b5;
        }
        #tip-body .tip-row p {
          color: #5a5a5a;
          font-size: 15px;
          font-weight: normal;
          line-height: 22px;
          margin: 0;
        }
        .tip-img-container {
          flex: 0 0 33.333333%;
          max-width: 33.333333%;
          text-align: center;
          padding: 10px;
        }
        .tip-img-container img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
        }
        .tip-content-container {
          flex: 0 0 66.666667%;
          max-width: 66.666667%;
          padding: 0 20px;
        }

        @media screen and (max-width: 768px) {
          #tip-body {
            width: 100%;
          }
          #tip-body .tip-row {
            flex-direction: column;
            text-align: center;
          }
          .tip-img-container {
            max-width: 100%;
            margin-bottom: 15px;
          }
          .tip-content-container {
            max-width: 100%;
            padding: 0;
          }
          #tip-body .tip-row h4 {
            text-align: center;
          }
        }
      `}} />
      <div>
        <div id="tip-head">
          <h1 className="text-center">Một số lời khuyên cho sự thành công của quảng cáo của bạn.</h1>
          <p className="text-center">Bạn sẽ ngay lập tức tìm thấy nhiều liên hệ quan tâm và kết luận thỏa thuận sẽ được dễ dàng hơn.</p>
        </div>

        <div id="tip-body">
          <h3 className="text-center">Đây là những gì bạn có thể làm.</h3>

          <div className="tip-row">
            <div className="tip-img-container">
              <img src="/images/tip1.jpg" alt="Chụp ảnh đẹp" />
            </div>
            <div className="tip-content-container">
              <h4 className="color-violet">1. Chụp ảnh đẹp.</h4>
              <p>Đặt vật vào lấy nét và tìm một bề mặt, hoặc nền, với càng ít phiền nhiễu càng tốt. Một bức ảnh đẹp giúp bạn thu hút thêm sự chú ý của những người quan tâm.</p>
            </div>
          </div>

          <div className="tip-row">
            <div className="tip-img-container">
              <img src="/images/tip2.jpg" alt="Nhập giá thực tế" />
            </div>
            <div className="tip-content-container">
              <h4>2. Nhập giá thực tế.</h4>
              <p>Nếu bạn chưa quyết định về giá, hãy kiểm tra các quảng cáo khác của các mặt hàng tương tự như của bạn được xuất bản trên Ngay: điều này sẽ giúp bạn xác định mức giá tốt nhất.</p>
            </div>
          </div>

          <div className="tip-row">
            <div className="tip-img-container">
              <img src="/images/tip3.jpg" alt="Viết một thông báo rõ ràng" />
            </div>
            <div className="tip-content-container">
              <h4 className="color-violet">3. Viết một thông báo rõ ràng.</h4>
              <p>Hãy thử nhập tất cả các chi tiết kỹ thuật của sản phẩm bạn muốn bán. Bạn muốn biết gì nếu bạn là người quan tâm đến việc mua hàng? Mô tả rõ ràng, trung thực và đầy đủ.</p>
            </div>
          </div>

          <div className="tip-row">
            <div className="tip-img-container">
              <img src="/images/tip4.jpg" alt="Gặp gỡ trực tiếp" />
            </div>
            <div className="tip-content-container">
              <h4>4. Gặp gỡ trực tiếp.</h4>
              <p>Một khi bạn đã liên lạc với người mua, gặp trực tiếp: vì vậy bạn sẽ có thể kiểm tra sự tốt đẹp của sản phẩm và cả hai bạn có thể đóng thỏa thuận với sự thanh thản.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
