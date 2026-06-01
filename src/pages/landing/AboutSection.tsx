/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { WHY_CHOOSE_US } from '../../constants/index';

const AboutSection: React.FC = () => (
  <section id="about" className="py-32">
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid md:grid-cols-2 gap-20 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-xs font-black tracking-[0.3em] text-indigo-400 uppercase mb-4">
            The Future of Vision
          </h2>
          <h3 className="text-5xl font-black text-white tracking-tighter mb-8 leading-tight">
            V Sight: Pakistan&apos;s first{' '}
            <span className="text-indigo-400 italic">
              Digital Therapeutics (DTx)
            </span>{' '}
            platform.
          </h3>
          <p className="text-slate-400 text-lg leading-relaxed mb-10 font-medium">
            Transitioning patients from invasive surgery to non-surgical 4K
            digital therapy via AI-driven gamification. We are pioneering a new
            era of eye care in Pakistan and beyond, democratizing access to
            neuro-visual rehabilitation.
          </p>

          <div className="space-y-8">
            {WHY_CHOOSE_US.map((item) => (
              <div key={item.title} className="flex gap-6">
                <div className="flex-shrink-0 w-14 h-14 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                  <item.icon className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-2">{item.title}</h4>
                  <p className="text-slate-400 leading-relaxed font-medium">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="aspect-square bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-[4rem] border border-white/10 backdrop-blur-3xl p-12 relative overflow-hidden group">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550745165-9bc0b252723f?q=80&w=800&fit=crop')] bg-cover bg-center mix-blend-overlay opacity-30 group-hover:scale-110 transition-transform duration-700" />
            <div className="relative z-10 h-full flex flex-col justify-end">
              <div className="bg-black/60 backdrop-blur-md p-8 rounded-3xl border border-white/10">
                <p className="text-white text-xl font-black italic mb-4 leading-snug">
                  &ldquo;VSight has completely changed how I perceive digital
                  therapy. It&apos;s not just a game; it&apos;s a window to a
                  better vision.&rdquo;
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-500" />
                  <div>
                    <div className="text-white font-bold">James Wilson</div>
                    <div className="text-indigo-400 text-xs font-black uppercase">
                      Post-Op Recovery Patient
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default AboutSection;
