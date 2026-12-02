import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Footer from './Footer.jsx';
import QuickSearch from './QuickSearch.jsx';
import HotkeysHelp from './HotkeysHelp.jsx';
import ToTop from './ToTop.jsx';
import ReadProgress from './ReadProgress.jsx';
import { useHotkeys } from '../hooks/useHotkeys.js';

// Page frame: skip link, sidebar/drawer, content column, footer and global widgets.
export default function Layout() {
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const location = useLocation();
  const firstRender = useRef(true);

  const openSearch = useCallback(() => {
    setNavOpen(false);
    setHelpOpen(false);
    setSearchOpen(true);
  }, []);
  const openHelp = useCallback(() => {
    setNavOpen(false);
    setSearchOpen(false);
    setHelpOpen(true);
  }, []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeHelp = useCallback(() => setHelpOpen(false), []);

  useHotkeys({ openSearch, openHelp });

  // On navigation: scroll to the top and move focus to the content,
  // so screen reader users hear the new page instead of staying in the menu.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(event) => {
        event.preventDefault();
        document.getElementById('main')?.focus();
      }}
      >
        Перейти к содержимому
      </a>
      <Sidebar navOpen={navOpen} setNavOpen={setNavOpen} openSearch={openSearch} openHelp={openHelp} />
      <ReadProgress />

      <div className="page">
        {/* content--dynamic: everything is rendered by JS, so the footer is kept
            below the fold until data arrives — no layout shift */}
        <main className="content content--dynamic" id="main" tabIndex={-1}>
          <Outlet />
        </main>
        <Footer openHelp={openHelp} />
      </div>

      <ToTop />
      <QuickSearch open={searchOpen} onClose={closeSearch} />
      <HotkeysHelp open={helpOpen} onClose={closeHelp} />
    </>
  );
}
