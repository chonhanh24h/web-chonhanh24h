'use client';

import React from 'react';
import Link from 'next/link';

export default function RulesPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        #content-head {
          padding: 60px 30px;
          background: #f2a900;
        }
        #content-head h1 {
          color: white;
          font-size: 30px;
          line-height: 36px;
          margin: 0 0 10px 0;
          font-weight: bold;
        }
        #content-head p {
          color: white;
          font-size: 16px;
          font-weight: 300;
          line-height: 22px;
          margin: 0;
        }

        #content-body {
          margin: 0 auto;
          padding: 40px;
        }
        #content-body h3 {
          color: #f2a900;
          font-size: 24px;
          font-weight: 600;
          margin-top: 30px;
          margin-bottom: 15px;
          border-bottom: 2px solid #f2a900;
          padding-bottom: 5px;
        }
        #content-body h4 {
          font-size: 18px;
          font-weight: 600;
          margin-top: 20px;
          margin-bottom: 10px;
          color: #333;
        }
        #content-body p {
          color: #5a5a5a;
          font-size: 15px;
          line-height: 24px;
          margin-bottom: 15px;
        }
        #content-body ul {
          padding-left: 20px;
          margin-bottom: 20px;
          list-style-type: disc;
        }
        #content-body ul li {
          color: #5a5a5a;
          font-size: 15px;
          line-height: 24px;
          margin-bottom: 8px;
        }
        
        #content-footer {
          margin: 0 auto;
          padding: 40px;
        }
        .gotocontact {
          text-align: center;
        }
        .gotocontact h3 {
          font-size: 20px;
          font-weight: bold;
          margin-bottom: 20px;
          color: #333;
        }
        .btn-contact {
          display: inline-block;
          padding: 12px 30px;
          background-color: #0097a6;
          color: white;
          font-weight: bold;
          font-size: 16px;
          border-radius: 5px;
          text-decoration: none;
          transition: background-color 0.2s;
        }
        .btn-contact:hover {
          background-color: #007d8a;
          text-decoration: none;
          color: white;
        }

        @media screen and (max-width: 768px) {
          #content-body, .gotocontact {
            width: 100%;
          }
        }
      `}} />
      <div>
        <div id="content-head">
          <h1 className="text-center">Quy định sử dụng dịch vụ của Chợ nhanh 24h</h1>
          <p className="text-center">Chợ nhanh 24h rất hân hạnh được cung cấp một dịch vụ mua bán trao đổi hàng hóa trực tuyến tốt nhất hiện nay</p>
        </div>

        <div id="content-body">
          <article>
            <h3>1. Đối tượng đăng tin</h3>
            <p>Tin đăng <strong>Cá nhân:</strong> Dành cho đối tượng là các cá nhân có quyền hợp pháp tham gia vào các thoả thuận/hợp đồng mua bán ở Việt Nam và bán hàng không vì mục đích kinh doanh.</p>
            <p>Tin đăng <strong>Bán chuyên/Môi giới:</strong> Dành cho đối tượng là những cá nhân/tập thể bán hàng với mục đích kinh doanh, bao gồm các cửa hàng, doanh nghiệp, shop, và các hộ gia đình hoặc cá nhân kinh doanh nhỏ.</p>
            <p><strong>Chợ Nhanh 24h</strong> có quyền quyết định một tin đăng có phải là tin đăng <strong>Bán chuyên/Môi giới</strong> hay tin đăng <strong>Cá nhân</strong>.</p>

            <h3>2. Quy định cơ bản về tin đăng</h3>
            <h4><strong>2.1 Thông tin liên lạc</strong></h4>
            <ul>
              <li><strong>Tên:</strong> Điền đầy đủ họ tên thật của người bán.</li>
              <li><strong>Email:</strong> Hãy cung cấp địa chỉ email thật. Chúng tôi liên lạc với bạn chủ yếu qua email. Email của bạn sẽ được Chợ Nhanh 24h bảo mật.</li>
              <li><strong>Số điện thoại:</strong> Để đảm bảo an toàn mua bán, bạn cần xác nhận sở hữu của số điện thoại dùng để đăng tin.</li>
              <li><strong>Địa chỉ:</strong> Hãy cung cấp địa chỉ giao dịch chính xác bao gồm: tên đường, quận/huyện, thành phố nơi bạn đang sống.</li>
            </ul>

            <h4><strong>2.2 Tiêu đề tin đăng</strong></h4>
            <ul>
              <li>
                Tiêu đề cần thể hiện chi tiết chính của mặt hàng hoặc dịch vụ được quảng cáo, bao gồm các thông tin như:
                <ul>
                  <li>Tên sản phẩm, model, tình trạng …. (Ví dụ: Iphone 5S 16gb còn bảo hành …)</li>
                  <li>Loại nhà đất, tên đường, số phòng ngủ… (đối với bất động sản). Ví dụ: Nhà 3 lầu 6 phòng ngủ đường Nguyễn Trãi …)</li>
                </ul>
              </li>
              <li>
                Trên tiêu đề tin, không sử dụng các thông tin/ từ ngữ sau:
                <ul>
                  <li>Các từ khoá : <em>cần mua/ mua, cần bán/ bán, tuyển/tìm, thanh lý,</em> …</li>
                  <li>Giá, website, tên hoặc thông tin liên lạc của người bán.</li>
                  <li>Các từ ngữ miêu tả nhằm thu hút sự chú ý của người mua như: <em>siêu rẻ, siêu hot, rất đẹp, đẹp, khuyến mãi, gấp, giảm giá</em> hoặc các từ ngữ không được phép theo luật quảng cáo như : <em>nhất, tốt nhất, rẻ nhất, số 1, hàng đầu</em> hoặc từ ngữ có ý nghĩa tương tự.</li>
                </ul>
              </li>
            </ul>

            <h4><strong>2.3 Hình ảnh trong tin đăng</strong></h4>
            <p>Hình ảnh trong tin đăng phải là hình chụp từ mặt hàng, dịch vụ bạn đăng bán, và phải thể hiện rõ & chân thực mặt hàng dịch vụ đó.</p>
            <p><strong>Hình ảnh không được phép đăng trên Chợ Nhanh 24h bao gồm:</strong></p>
            <ul>
              <li>Hình tải từ Internet hoặc tải từ Chợ Nhanh 24h.</li>
              <li>Hình đã bị chỉnh sửa quá nhiều hoặc bị tẩy xóa, không cho thấy được tình trạng thật của sản phẩm.</li>
              <li>Hình có chứa đường link liên kết, chữ, số điện thoại, tên cửa hàng/công ty.</li>
              <li>Hình mờ, nghiêng, không đúng chiều, hình được ghép từ nhiều hình khác, có các ký tự hoặc ký hiệu lạ nhằm thu hút sự chú ý của người xem.</li>
              <li>Hình có logo công ty, ngoại trừ trong các chuyên mục “Dịch Vụ”, “Việc Làm” và hoạt động mua bán thương hiệu trong chuyên mục “Cơ sở thương mại”.</li>
              <li>Hình người mẫu mặc đồ lót, đồ bơi.</li>
              <li>Hình bị lỗi không hiển thị.</li>
            </ul>

            <h4><strong>2.4 Nội dung tin đăng</strong></h4>
            <p>Nội dung tin đăng cần có đầy đủ thông tin để người mua có thể quyết định mua hàng. Cụ thể như sau:</p>
            <ul>
              <li><em>Bất động sản</em>: Miêu tả chi tiết vị trí, số phòng, diện tích, tên dự án, căn hộ, tên đường, tình trạng sở hữu, …</li>
              <li><em>Xe cộ</em>: Miêu tả tên xe, hãng xe, xuất xứ, màu sắc, tình trạng sử dụng, số km đã đi, năm đăng kí, hộp số, loại nhiên liệu, giấy tờ xe, …</li>
              <li><em>Các sản phẩm khác</em>: Tên sản phẩm, hãng, xuất xứ, màu sắc, chất liệu, tình trạng sử dụng, phụ kiện đi kèm, giá tiền, tình trạng bảo hành, …</li>
            </ul>
            <p>Số điện thoại, các đường dẫn kết nối đến trang khác, email có chứa tên miền website khác không được phép miêu tả ở nội dung.</p>
            <p>Nếu có nhiều hơn một sản phẩm/dịch vụ, vui lòng đăng tin riêng biệt cho từng sản phẩm/dịch vụ.</p>
            <p>Chợ Nhanh 24h chỉ đăng những tin mua bán 1 sản phẩm hoặc dịch vụ cụ thể. Tin rao chỉ nhằm mục đích quảng cáo về công ty sẽ không được đăng. Các tin rao không nhằm mục đích mua bán không được đăng.</p>
            <p>Các tin đăng có nội dung, hình ảnh mang tính xúc phạm liên quan đến tôn giáo, các nhóm sắc tộc, cá nhân hoặc người nổi tiếng bị cấm.</p>
            <p>Theo điều 8 mục 11 của Luật Quảng cáo, không được sử dụng các từ ngữ <em>“nhất”, “duy nhất”, “tốt nhất”, “số một”</em> hoặc từ ngữ có ý nghĩa tương tự trong nội dung tin đăng (nếu sử dụng phải có tài liệu chứng minh).</p>

            <h4><strong>2.5 Giá</strong></h4>
            <p><strong>Chợ Nhanh 24h</strong> có quyền từ chối các sản phẩm có giá bán không hợp lý. Giá bán phải được niêm yết bằng giá Việt Nam Đồng. Các tin đăng giá ngoại tệ đều không được đăng.</p>

            <h4><strong>2.6 Ngôn ngữ</strong></h4>
            <p><strong>Chợ Nhanh 24h</strong> chỉ sử dụng hai ngôn ngữ là tiếng Anh và tiếng Việt có dấu.</p>
            <p>Các tin viết bằng ngôn ngữ khác, hoặc viết bằng tiếng Việt không dấu, hoặc viết bằng tiếng Việt nhưng nội dung khó hiểu (ký hiệu lạ, phông chữ lạ) cũng không được phép đăng.</p>
            <p>Nếu vi phạm các quy định trên, tin đăng của bạn có thể bị từ chối.</p>

            <h3>3. Các lý do tin bị từ chối</h3>
            <h4><strong>3.1 Tin đăng Trùng lặp</strong></h4>
            <ul>
              <li>Nếu bạn đã đăng 1 mặt hàng trên Chợ Nhanh 24h, toàn bộ những tin đăng bán cùng mặt hàng đó của bạn sẽ bị từ chối do trùng lặp (Kể cả trùng lặp với tin đã ẩn, hoặc khi đăng tin trùng lặp sử dụng số điện thoại khác).</li>
              <li>Quy định này nhằm loại bỏ các tin rác, giúp người mua tìm mặt hàng ưng ý nhanh hơn và người bán bán hàng nhanh hơn.</li>
              <li>Trong trường hợp bạn chưa bán được hàng, hãy Sửa tin cho hấp dẫn hơn. Bạn hãy thêm hình thật của sản phẩm, miêu tả tin chi tiết hơn, hoặc có thể cân nhắc giảm giá. Bạn cũng có thể sử dụng chức năng Đẩy tin để đăng lại tin lên trang đầu.</li>
            </ul>

            <h4><strong>3.2 Tin rao trùng lặp với tin đã ẩn</strong></h4>
            <ul>
              <li>Sử dụng chức năng hiển tin đã ẩn trong mục <strong>Quản lý tin đăng</strong> thay vì đăng lại tin mới trong trường hợp bạn muốn bán lại món hàng đã ẩn trước đó.</li>
            </ul>

            <h4><strong>3.3 Sử dụng hình tải từ trên mạng</strong></h4>
            <ul>
              <li>Tin đăng sử dụng hình tải từ trên mạng sẽ bị từ chối.</li>
              <li>Chợ Nhanh 24h yêu cầu người bán tự chụp hình mặt hàng khi đăng tin. Việc đăng hình thật thu hút các khách hàng thực sự yêu thích sản phẩm, giúp bạn bán hàng nhanh hơn.</li>
            </ul>

            <h4><strong>3.4 Đăng thiếu hình sản phẩm; hoặc chỉnh sửa hình ảnh quá nhiều</strong></h4>
            <ul>
              <li>
                Khách hàng muốn xem nhiều hình trước khi quyết định mua hàng, do đó hãy đăng ít nhất 5-6 hình thật của sản phẩm.
                <ul>
                  <li>Đối với chuyên mục <em>Ô tô</em>: Yêu cầu ít nhất 5 hình thật khác nhau.</li>
                  <li>Đối với chuyên mục <em>Xe máy, Máy tính, Điện thoại, Máy tính bảng:</em> Yêu cầu ít nhất 3 hình thật khác nhau.</li>
                  <li>Các chuyên mục còn lại yêu cầu ít nhất 1 hình.</li>
                </ul>
              </li>
              <li>Hình đạt yêu cầu là hình rõ, đẹp, <strong>chụp từ sản phẩm bạn đang bán</strong>.</li>
              <li>Các hình chỉnh sửa quá nhiều, dễ gây hiểu nhầm cho người mua về tình trạng thật của sản phẩm sẽ bị từ chối.</li>
              <li>Không thêm chữ, địa chỉ website, logo, số điện thoại trên hình.</li>
              <li>Không sử dụng hình mờ, nghiêng, không đúng chiều, hình được ghép từ nhiều hình khác nhau</li>
            </ul>

            <h4><strong>3.5 Thiếu thông tin chi tiết khi miêu tả sản phẩm</strong></h4>
            <p>Nếu tin đăng của bạn có quá ít thông tin, người mua sẽ không liên lạc với bạn để mua hàng. Đó là lý do tại sao Chợ Nhanh 24h chỉ cho đăng tin có miêu tả đầy đủ sản phẩm.</p>
            <p>Một số thông tin người mua muốn biết khi mua hàng như sau:</p>
            <ul>
              <li>Xuất xứ, hãng sản xuất, model, đặc biệt đối với <em>Đồ điện tử, Xe cộ</em>.</li>
              <li>Kích cỡ, chất liệu, đối với <em>Quần áo, Thời trang.</em></li>
              <li>Diện tích, địa chỉ, tình trạng sở hữu, đối với <em>Bất động sản</em>.</li>
              <li>Bạn đã sử dụng mặt hàng được bao lâu & tình trạng hiện tại của mặt hàng (còn xài tốt không, ngoại hình có trầy xước không, có hư hỏng gì không).</li>
              <li>Lý do tại sao bạn bán mặt hàng đó.</li>
              <li>Mặt hàng còn bảo hành và có phụ kiện đi kèm không.</li>
            </ul>

            <h4><strong>3.6 Tin đăng bằng tiếng Việt không có dấu</strong></h4>
            <ul>
              <li>Tất cả tin đăng trên <strong>Chợ Nhanh 24h</strong> đều là tiếng Anh hoặc tiếng Việt có đấu.</li>
              <li>Tin đăng bằng tiếng Việt không dấu có thể khiến người mua không hiểu được nội dung bạn viết, hoặc hiểu nhầm ý của bạn.</li>
            </ul>

            <h4><strong>3.7 Tin đăng có thông tin không thống nhất/không hợp lý</strong></h4>
            <ul>
              <li>Đối với một tin đăng quảng cáo yêu cầu <strong>thông tin phải thống nhất với nhau</strong>, nội dung và tiêu đề phải quảng cáo chung 1 sản phẩm.</li>
              <li>Hàng hoá/Dịch vụ đã bán hết hoặc hết hạn sử dụng tại thời điểm rao bán hoặc sản phẩm không tồn tại sẽ không được đăng.</li>
              <li>Sản phẩm có giá bán chưa hợp lý (có giá quá rẻ so với giá trên thị trường).</li>
            </ul>

            <h4><strong>3.8 Vượt quá số tin quảng cáo cho phép trong cùng 1 chuyên mục</strong></h4>
            <p>Theo quy định hiện nay của Chợ Nhanh 24h, mỗi chuyên mục được đăng tối đa 10 tin khác nhau đối với người dùng <strong>Cá nhân</strong> hoặc 30 tin khác nhau đối với người dùng <strong>Bán chuyên/Môi giới</strong>. Riêng chuyên mục xe máy, ô tô được đăng tin không giới hạn trong cùng chuyên mục.</p>
            <p>Đối với các mặt hàng giá trị cao (<em>Xe cộ, Đồ điện tử, Bất động sản</em>), <strong>Cá nhân</strong> được đăng nhiều nhất 3 tin.</p>

            <h4><strong>3.9 Tin đăng có tên website trên hình/ô thông tin liên lạc/nội dung</strong></h4>
            <p>Tại <strong>Chợ Nhanh 24h</strong> không cho phép đăng bất kỳ đường dẫn liên kết (link website) nào xuất hiện trong tin đăng, trên hình ảnh, nội dung hoặc thông tin liên lạc.</p>

            <h4><strong>3.10 Tin đăng có số điện thoại/địa chỉ email trong ô tên hoặc trong nội dung tin</strong></h4>
            <p>Thông tin Số điện thoại và địa chỉ email đã được điền ở phần thông tin liên lạc. Do đó, bạn không cần điền các thông tin này ở nội dung tin/ô tên liên lạc.</p>

            <h4><strong>3.11 Hình ảnh trùng lặp</strong></h4>
            <p>Các hình trùng lặp với những tin đang đăng, hoặc đã ẩn trên Chợ Nhanh 24h đều bị từ chối. Bạn có thể tham khảo thêm quy định về <strong>Hình ảnh</strong> ở mục <strong>Quy định cơ bản.</strong></p>

            <h4><strong>3.12 Tin đăng quảng cáo đơn thuần (quảng cáo tiếp thị)</strong></h4>
            <p>Các tin không bán sản phẩm, dịch vụ cụ thể mà chỉ quảng cáo về công ty đều bị từ chối.</p>

            <h4><strong>3.13 Tin đăng có nhiều mặt hàng/dịch vụ/vị trí tuyển dụng</strong></h4>
            <p>Để người mua tìm thấy thông tin của bạn 1 cách dễ dàng nhất, <strong>Chợ Nhanh 24h </strong>quy định:</p>
            <ul>
              <li>Mỗi tin rao vặt chỉ được đăng 1 mặt hàng/dịch vụ cần cung cấp.</li>
              <li>Nếu bạn là <strong>Bán chuyên/Môi giới</strong> & đăng bán 1 mặt hàng có nhiều màu khác nhau, vui lòng chỉ chụp 1 màu sản phẩm trong 1 hình.</li>
              <li>Đối với <em>Xe cộ, </em>xe có màu khác nhau cần đăng trong các tin khác nhau.</li>
              <li>Đối với <em>Bất động sản,</em> mỗi tin chỉ được đăng bán 1 căn nhà/chung cư hoặc 1 dự án.</li>
              <li>Đối với <em>Tuyển dụng,</em> nội dung cần có miêu tả công việc, giới thiệu công ty, yêu cầu về kỹ năng, hồ sơ xin việc và chỉ tuyển 1 vị trí.</li>
            </ul>

            <h4><strong>3.14 Tin đăng có giá ngoại tệ</strong></h4>
            <p>Theo Pháp lệnh Ngoại hối của Nhà nước, mọi tin đăng có giá ngoại tệ đều bị từ chối.</p>

            <h4><strong>3.15 Sai chuyên mục hoặc khu vực đăng tin</strong></h4>
            <p>Để giúp người mua tìm sản phẩm của bạn dễ dàng hơn, hãy chọn đúng chuyên mục của sản phẩm và đúng khu vực bạn sinh sống.</p>
          </article>
        </div>

        <div id="content-footer">
          <div className="gotocontact">
            <h3>BẠN VẪN CÒN THẮC MẮC?</h3>
            <div>
              <Link className="btn-contact" href="/lien-he">
                <i className="fa fa-phone" style={{ marginRight: '8px' }}></i> Liên hệ với chúng tôi
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
