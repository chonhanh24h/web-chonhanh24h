'use client';

import React from 'react';
import styles from './sell-tips.module.css';

export default function TipSellPage() {
  return (
    <div>
      <div id="tip-head" className={styles.tipHead}>
        <h1 className="text-center">Một số lời khuyên cho sự thành công của quảng cáo của bạn.</h1>
        <p className="text-center">Bạn sẽ ngay lập tức tìm thấy nhiều liên hệ quan tâm và kết luận thỏa thuận sẽ được dễ dàng hơn.</p>
      </div>

      <div id="tip-body" className={styles.tipBody}>
        <h3 className="text-center">Đây là những gì bạn có thể làm.</h3>

        <div className={styles.tipRow}>
          <div className={styles.tipImgContainer}>
            <img src="/images/tip1.jpg" alt="Chụp ảnh đẹp" />
          </div>
          <div className={styles.tipContentContainer}>
            <h4 className={styles.colorViolet}>1. Chụp ảnh đẹp.</h4>
            <p>Đặt vật vào lấy nét và tìm một bề mặt, hoặc nền, với càng ít phiền nhiễu càng tốt. Một bức ảnh đẹp giúp bạn thu hút thêm sự chú ý của những người quan tâm.</p>
          </div>
        </div>

        <div className={styles.tipRow}>
          <div className={styles.tipImgContainer}>
            <img src="/images/tip2.jpg" alt="Nhập giá thực tế" />
          </div>
          <div className={styles.tipContentContainer}>
            <h4>2. Nhập giá thực tế.</h4>
            <p>Nếu bạn chưa quyết định về giá, hãy kiểm tra các quảng cáo khác của các mặt hàng tương tự như của bạn được xuất bản trên Ngay: điều này sẽ giúp bạn xác định mức giá tốt nhất.</p>
          </div>
        </div>

        <div className={styles.tipRow}>
          <div className={styles.tipImgContainer}>
            <img src="/images/tip3.jpg" alt="Viết một thông báo rõ ràng" />
          </div>
          <div className={styles.tipContentContainer}>
            <h4 className={styles.colorViolet}>3. Viết một thông báo rõ ràng.</h4>
            <p>Hãy thử nhập tất cả các chi tiết kỹ thuật của sản phẩm bạn muốn bán. Bạn muốn biết gì nếu bạn là người quan tâm đến việc mua hàng? Mô tả rõ ràng, trung thực và đầy đủ.</p>
          </div>
        </div>

        <div className={styles.tipRow}>
          <div className={styles.tipImgContainer}>
            <img src="/images/tip4.jpg" alt="Gặp gỡ trực tiếp" />
          </div>
          <div className={styles.tipContentContainer}>
            <h4>4. Gặp gỡ trực tiếp.</h4>
            <p>Một khi bạn đã liên lạc với người mua, gặp trực tiếp: vì vậy bạn sẽ có thể kiểm tra sự tốt đẹp của sản phẩm và cả hai bạn có thể đóng thỏa thuận với sự thanh thản.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
