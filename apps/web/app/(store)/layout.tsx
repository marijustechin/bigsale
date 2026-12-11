import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SearchIcon } from '../../components/store/icons';
import './store.css';

export const metadata: Metadata = {
  title: {
    default: 'BigSale – geros prekės, mažos kainos',
    template: '%s · BigSale',
  },
  description:
    'BigSale – internetinė išparduotuvė: sąžiningai aprašytos prekės, aiškios kainos ir greitas pristatymas.',
};

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="store">
      <a className="store-skip" href="#turinys">
        Pereiti prie turinio
      </a>

      <div className="demo-bar">Testinė parduotuvė · užsakymai ir mokėjimai dar neįjungti</div>

      <div className="announce">
        <span>Sąžininga būklė</span>
        <span className="announce-dot" aria-hidden="true" />
        <span>Vienas pardavėjas</span>
        <span className="announce-dot" aria-hidden="true" />
        <span>14 d. grąžinimas</span>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="BigSale pradžia">
            <Image
              className="brand-logo"
              src="/bigsale-logo.webp"
              alt="BigSale"
              width={360}
              height={120}
              priority
              unoptimized
            />
          </Link>

          <form className="header-search" action="/prekes" method="get" role="search">
            <SearchIcon />
            <label className="sr-only" htmlFor="store-search">
              Ieškoti prekių
            </label>
            <input
              id="store-search"
              name="q"
              type="search"
              placeholder="Ieškoti prekių"
              autoComplete="off"
            />
          </form>

          <nav className="main-nav" aria-label="Pagrindinė navigacija">
            <Link href="/#naujausios">Naujausios</Link>
            <Link href="/prekes">Visos prekės</Link>
            <Link href="/#kategorijos">Kategorijos</Link>
          </nav>

          <div className="header-actions">
            <Link className="header-admin" href="/admin">
              Admin
            </Link>
          </div>
        </div>
      </header>

      <main id="turinys" className="store-main">
        {children}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Image
              className="footer-logo"
              src="/bigsale-logo.webp"
              alt="BigSale"
              width={360}
              height={120}
              unoptimized
            />
            <p>
              Geros prekės. Mažos kainos. Sąžiningai aprašyta būklė, aiški kaina ir vienas
              atsakingas pardavėjas.
            </p>
          </div>
          <nav className="footer-links" aria-label="Parduotuvės nuorodos">
            <Link href="/prekes">Visos prekės</Link>
            <Link href="/#naujausios">Naujausios prekės</Link>
            <Link href="/#kategorijos">Kategorijos</Link>
          </nav>
          <div className="footer-links">
            <span>Pristatymas ir mokėjimai – kitame etape</span>
            <span>14 d. grąžinimas</span>
            <Link href="/admin">Administravimas</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 BigSale · Testinė parduotuvė</span>
          <span>Krepšelis, mokėjimai ir pristatymas dar neįjungti</span>
        </div>
      </footer>
    </div>
  );
}
