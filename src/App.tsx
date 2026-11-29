/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {Navbar} from './components/Navbar';
import {Hero} from './components/Hero';
import {ProductsSection} from './components/ProductsSection';
import {AboutSection} from './components/AboutSection';
import {WhyChooseSection} from './components/WhyChooseSection';
import {SupplyProcessSection} from './components/SupplyProcessSection';
import {GallerySection} from './components/GallerySection';
import {ContactOrderSection} from './components/ContactOrderSection';
import {Footer} from './components/Footer';
import {FloatingWhatsApp} from './components/FloatingWhatsApp';
import {AdminPanel} from './components/AdminPanel';
import {PRODUCTS} from './data/materials';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash === '#admin' ||
    window.location.pathname.replace(/\/+$/, '') === '/admin'
  );
}

export default function App() {
  const [selectedMaterial, setSelectedMaterial] = useState<string>(PRODUCTS[0].name);
  const [selectionToken, setSelectionToken] = useState<number>(0);
  const [showAdmin, setShowAdmin] = useState<boolean>(isAdminRoute);

  useEffect(() => {
    const onHashOrPop = () => {
      setShowAdmin(isAdminRoute());
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, []);

  const openAdminPanel = () => {
    setShowAdmin(true);
    if (window.location.hash !== '#admin') {
      window.history.pushState(null, '', '#admin');
    }
    window.scrollTo({top: 0, behavior: 'auto'});
  };

  const closeAdminPanel = () => {
    setShowAdmin(false);
    if (window.location.hash === '#admin') {
      window.history.pushState(null, '', window.location.pathname || '/');
    }
    window.scrollTo({top: 0, behavior: 'auto'});
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleEnquireProduct = (productName: string) => {
    setSelectedMaterial(productName);
    setSelectionToken((prev) => prev + 1);
    scrollToSection('contact');
  };

  if (showAdmin) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminPanel onBackToSite={closeAdminPanel} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F6F3EE] text-[#141517]">
        <Navbar
          onQuickQuoteClick={() => scrollToSection('contact')}
          onAdminClick={openAdminPanel}
        />

        <main>
          <Hero
            onExploreClick={() => scrollToSection('products')}
            onQuoteClick={() => scrollToSection('contact')}
          />

          <ProductsSection onEnquireProduct={handleEnquireProduct} />

          <AboutSection />

          <WhyChooseSection />

          <SupplyProcessSection />

          <GallerySection />

          <ContactOrderSection
            selectedMaterial={selectedMaterial}
            selectionToken={selectionToken}
          />
        </main>

        <Footer
          onSelectProduct={handleEnquireProduct}
          onAdminClick={openAdminPanel}
        />

        <FloatingWhatsApp />
      </div>
    </MotionConfig>
  );
}
