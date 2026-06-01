/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CONTACT_CHANNELS, TEAM } from '../../constants/index';

const FooterSection: React.FC = () => (
  <>
    {/* Contact Footer */}
    <footer id="contact" className="footer">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-20">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                V
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                V <span className="text-indigo-400">Sight</span>
              </span>
            </div>
            <h4 className="text-2xl font-black text-white mb-6">
              Experience the transformation of <br />
              vision therapy today.
            </h4>
            <p className="text-slate-400 leading-relaxed font-medium max-w-sm mb-10">
              Join thousands of patients worldwide who are improving their
              visual health through our innovative DTx platform.
            </p>
          </div>

          <div>
            <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8">
              Social Connect
            </h5>
            <div className="space-y-6">
              {Object.values(CONTACT_CHANNELS).map((channel) => (
                <a
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 text-white hover:text-indigo-400 transition-all group"
                >
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <channel.icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-sm tracking-tight">{channel.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8">
              Company
            </h5>
            <ul className="space-y-4">
              {['Home', 'Services', 'About us', 'Clinical Trials', 'Privacy Policy'].map(
                (link) => (
                  <li key={link}>
                    <button className="footer-link">{link}</button>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-slate-500 text-xs font-bold font-mono">
            © 2026 VSIGHT DIGITAL THERAPEUTICS. ALL RIGHTS RESERVED.
          </div>
          <div className="flex gap-8">
            <button className="text-slate-500 hover:text-white text-xs font-bold tracking-widest uppercase transition-colors">
              Terms of Service
            </button>
            <button className="text-slate-500 hover:text-white text-xs font-bold tracking-widest uppercase transition-colors">
              Cookie Policy
            </button>
          </div>
        </div>
      </div>
    </footer>

    {/* Team Section */}
    <section className="bg-white py-24 px-6 border-t border-gray-100 relative z-10 w-full">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
            Meet Our Team
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto font-medium">
            World-class experts leading the charge in digital vision therapy.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {TEAM.map((member) => (
            <div
              key={member.name}
              className="flex flex-col items-center text-center group"
            >
              <div className="w-48 h-48 rounded-[3rem] overflow-hidden mb-6 shadow-2xl shadow-indigo-900/10 transition-all duration-500 border-4 border-transparent group-hover:border-indigo-500/20">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-1 tracking-tight">
                {member.name}
              </h3>
              <p className="text-indigo-600 font-black uppercase tracking-widest text-[10px]">
                {member.role}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </>
);

export default FooterSection;
