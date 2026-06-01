/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import HeroSection from './HeroSection';
import ServicesSection from './ServicesSection';
import AboutSection from './AboutSection';
import FooterSection from './FooterSection';

const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};

interface LandingPageProps {
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => (
  <div className="pt-24 min-h-screen">
    <HeroSection onStart={onStart} onExplore={() => scrollToSection('services')} />
    <ServicesSection onStart={onStart} />
    <AboutSection />
    <FooterSection />
  </div>
);

export default LandingPage;
