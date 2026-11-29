import {MessageCircle, Phone, Mail, MapPin} from 'lucide-react';
import {BUSINESS_CONTACT, PRODUCTS, buildWhatsAppUrl} from '../data/materials';

interface FooterProps {
  onSelectProduct: (productName: string) => void;
  onAdminClick: () => void;
}

export function Footer({onSelectProduct, onAdminClick}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#141517] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand summary */}
          <div className="lg:col-span-4">
            <a href="#top" className="inline-flex items-center gap-2.5 text-white">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <polygon points="2,20 9,5 15,20" fill="#E85D1A" />
                <polygon points="10,20 16,9 22,20" fill="#F6F3EE" opacity="0.9" />
              </svg>
              <span className="font-display text-lg font-extrabold tracking-tight">
                {BUSINESS_CONTACT.brandName}
              </span>
            </a>

            <p className="mt-3 text-sm font-medium text-[#E85D1A]">
              {BUSINESS_CONTACT.tagline}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
              Dependable wholesale and retail supply of washed river sand, M-sand, P-sand, jelly
              stones, and crushed granite aggregates for residential, commercial, and civil works.
            </p>

            <div className="mt-5 flex items-center gap-3">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with MKN TRADERS on WhatsApp"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#15803D] hover:bg-[#15803D]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Desk</span>
              </a>
              <a
                href={BUSINESS_CONTACT.phoneHref}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#E85D1A] hover:bg-[#E85D1A]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Yard</span>
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-bold text-white">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/70">
              <li>
                <a href="#top" className="transition-colors hover:text-white">
                  Home
                </a>
              </li>
              <li>
                <a href="#products" className="transition-colors hover:text-white">
                  Materials
                </a>
              </li>
              <li>
                <a href="#about" className="transition-colors hover:text-white">
                  About Us
                </a>
              </li>
              <li>
                <a href="#why-us" className="transition-colors hover:text-white">
                  Why Choose Us
                </a>
              </li>
              <li>
                <a href="#process" className="transition-colors hover:text-white">
                  Supply Process
                </a>
              </li>
              <li>
                <a href="#gallery" className="transition-colors hover:text-white">
                  Gallery
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onAdminClick}
                  className="text-left transition-colors hover:text-[#E85D1A]"
                >
                  Admin Panel
                </button>
              </li>
            </ul>
          </div>

          {/* Product links */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold text-white">Materials Supplied</h3>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-sm text-white/70">
              {PRODUCTS.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.name)}
                    className="text-left transition-colors hover:text-[#E85D1A]"
                  >
                    {product.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact details */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold text-white">Contact Information</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D1A]" aria-hidden="true" />
                <a href={BUSINESS_CONTACT.phoneHref} className="hover:text-white tabular-nums">
                  {BUSINESS_CONTACT.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D1A]" aria-hidden="true" />
                <a href={`mailto:${BUSINESS_CONTACT.email}`} className="hover:text-white">
                  {BUSINESS_CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D1A]" aria-hidden="true" />
                <span>{BUSINESS_CONTACT.yardLocation}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>© {currentYear} MKN TRADERS. All rights reserved.</p>
          <p>Sand, M-Sand, P-Sand, Jelly Stones &amp; Construction Aggregates</p>
        </div>
      </div>
    </footer>
  );
}
