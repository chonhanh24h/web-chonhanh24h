import Link from 'next/link';
import styles from './Footer.module.css';

const Footer = () => {
  return (
    <footer className={`container ${styles.footer}`}>
      <div id="menu-footer" className={styles.menuFooter}>
        <div className={styles.footerCol}>
          <ul>
            <li><Link href="/about">Rules</Link></li>
            <li><Link href="/about">Security</Link></li>
            <li><Link href="/about">Conditions</Link></li>
            <li><Link href="/about">Privacy</Link></li>
          </ul>
        </div>
        <div className={styles.footerCol}>
          <ul>
            <li><Link href="/about">Remode Ad</Link></li>
          </ul>
        </div>
        <div className={styles.footerCol}>
          <ul>
            <li><Link href="/about">About us</Link></li>
            <li><Link href="/about">Work with us</Link></li>
          </ul>
        </div>
        <div className={styles.footerCol}>
          <ul>
            <li><Link href="/about">CSR</Link></li>
          </ul>
        </div>
        <div className={styles.footerCol}>
          <ul>
            <li><a href="#"><i className="fa fa-facebook"></i> Facebook</a></li>
            <li><a href="#"><i className="fa fa-twitter"></i> Twitter</a></li>
          </ul>
        </div>
      </div>
      <div id="bottom-footer" className={styles.bottomFooter}>
        <div className={styles.footerLogo}></div>
        <p>© 2026 Chợ Nhanh 24h</p>
      </div>
    </footer>
  );
};

export default Footer;
