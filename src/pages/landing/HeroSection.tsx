/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Award, Target, Brain } from 'lucide-react';

interface HeroSectionProps {
  onStart: () => void;
  onExplore: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onStart, onExplore }) => (
  <section
    id="home"
    className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center min-h-[85vh]"
  >
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <div className="hero-badge">AI-Powered Vision Therapy</div>
      <h1 className="hero-title">
        Personalized Vision Therapy <br />
        <span className="hero-title-gradient">That Works.</span>
      </h1>
      <p className="hero-description">
        Engaging exercises tailored to your needs for better vision and eye
        coordination. Start your journey towards clearer vision today.
      </p>
      <div className="flex flex-wrap gap-4">
        <button onClick={onStart} className="btn-primary">
          START YOUR THERAPY
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
        <button onClick={onExplore} className="btn-secondary">
          EXPLORE SERVICES
        </button>
      </div>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1, delay: 0.2 }}
      className="relative"
    >
      <div className="grid grid-cols-2 gap-6 p-4">
        <div className="space-y-6 pt-12">
          <div className="stat-card">
            <div className="stat-icon bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="stat-value">91%</div>
            <div className="stat-label">Effective Rate</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Award className="w-8 h-8" />
            </div>
            <div className="stat-value">10k+</div>
            <div className="stat-label">Patients Helped</div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="stat-card">
            <div className="stat-icon bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Target className="w-8 h-8" />
            </div>
            <div className="stat-value">95%</div>
            <div className="stat-label">Satisfaction</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Brain className="w-8 h-8" />
            </div>
            <div className="text-lg font-normal text-white leading-tight uppercase tracking-tight">
              Scientifically Backed
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  </section>
);

export default HeroSection;
