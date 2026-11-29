import {useState} from 'react';
import {Menu, X} from 'lucide-react';

interface NavbarProps {
  onQuickQuoteClick: () => void;
  onAdminClick: () => void;
}

const NAV_LINKS = [
  {label: 'Products', href: '#products'},
  {label: 'About', href: '#about'},
  {label: 'Process', href: '#process'},
  {label: 'Gallery', href: '#gallery'},
];

export function Navbar({onQuickQuoteClick, onAdminClick}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#141517]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85D1A]"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <polygon points="2,20 9,5 15,20" fill="#E85D1A" />
            <polygon points="10,20 16,9 22,20" fill="#F6F3EE" opacity="0.9" />
          </svg>
          <span className="font-display text-lg font-extrabold tracking-tight whitespace-nowrap">
            MKN TRADERS
          </span>
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative shrink-0 whitespace-nowrap py-1 text-sm font-medium text-white/80 transition-colors duration-150 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#E85D1A] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85D1A]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onAdminClick}
            className="relative shrink-0 whitespace-nowrap py-1 text-sm font-medium text-white/80 transition-colors duration-150 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#E85D1A] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85D1A]"
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              onQuickQuoteClick();
            }}
            className="hidden shrink-0 whitespace-nowrap rounded-md bg-[#E85D1A] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#CC4B0E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex"
          >
            Get Quick Quote
          </a>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#E85D1A] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#141517] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onAdminClick();
              }}
              className="flex min-h-[44px] items-center rounded-md px-3 text-left text-base font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-white"
            >
              Admin Panel
            </button>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onQuickQuoteClick();
              }}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-md bg-[#E85D1A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#CC4B0E]"
            >
              Get Quick Quote
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
