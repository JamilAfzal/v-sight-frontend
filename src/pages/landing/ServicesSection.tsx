/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { SERVICES } from '../../constants/index';
import { cn } from '../../lib/utils';

interface ServicesSectionProps {
  onStart: () => void;
}

const ServicesSection: React.FC<ServicesSectionProps> = ({ onStart }) => (
  <section id="services" className="py-32 relative">
    <div className="max-w-7xl mx-auto px-6 relative z-10">
      <div className="text-center mb-20">
        <h2 className="text-xs font-black tracking-[0.3em] text-indigo-400 uppercase mb-4">
          Therapeutic Programs
        </h2>
        <h3 className="text-5xl font-black text-white tracking-tighter">
          Scalable Service Tiers
        </h3>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        {SERVICES.map((service) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="service-card"
          >
            <div className={cn('service-icon', service.color)}>
              <service.icon className="w-10 h-10" />
            </div>
            <div className="flex items-center gap-4 mb-4">
              <span className="service-badge service-badge-mode">{service.mode}</span>
              <span className="service-badge service-badge-access">{service.access}</span>
            </div>
            <h4 className="service-title">{service.title}</h4>
            <p className="service-description">{service.description}</p>

            <ul className="feature-list">
              {service.features.map((f) => (
                <li key={f} className="feature-item">
                  <div className="feature-dot" />
                  {f}
                </li>
              ))}
            </ul>

            <button onClick={onStart} className="w-full btn-primary justify-center">
              BOOK INITIAL CONSULTATION
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default ServicesSection;
