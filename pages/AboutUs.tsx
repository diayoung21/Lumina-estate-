import React from 'react';
import { Shield, Target, Users, Award, Building2 } from 'lucide-react';

const AboutUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative h-[400px] flex items-center justify-center overflow-hidden bg-slate-900">
        <div className="absolute inset-0 z-0 opacity-40">
          <img 
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80" 
            alt="About Lumina" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-serif font-bold mb-4">Our Legacy</h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto font-light">
            Redefining luxury real estate through innovation, integrity, and unparalleled service since 2010.
          </p>
        </div>
      </section>

      {/* Philosophy */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-primary-600 font-bold tracking-widest uppercase text-sm mb-4 block">Our Philosophy</span>
            <h2 className="text-4xl font-serif font-bold text-slate-900 mb-6">Excellence in every detail, comfort in every square foot.</h2>
            <p className="text-slate-600 text-lg leading-relaxed mb-6">
              Founded by visionaries in the real estate industry, Lumina Estates was born out of a desire to bridge the gap between architectural marvels and those who seek to call them home. 
            </p>
            <p className="text-slate-600 text-lg leading-relaxed">
              We don't just list properties; we curate experiences. Our AI-driven approach ensures that your journey to finding a new home is as seamless and sophisticated as the residences we represent.
            </p>
          </div>
          <div className="relative">
             <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl">
                <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80" alt="Interior" className="w-full h-full object-cover" />
             </div>
             <div className="absolute -bottom-10 -left-10 bg-primary-600 text-white p-8 rounded-3xl shadow-xl hidden md:block">
                <p className="text-4xl font-serif font-bold mb-1">15+</p>
                <p className="text-sm opacity-80 uppercase tracking-widest font-bold">Years of Trust</p>
             </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 mb-4">Guided by Excellence</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">Our values define who we are and how we serve our global community of homeowners.</p>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: <Shield className="h-6 w-6" />, title: "Integrity", desc: "Absolute transparency in every transaction and interaction." },
            { icon: <Target className="h-6 w-6" />, title: "Innovation", desc: "Using AI and modern tech to simplify the property search." },
            { icon: <Users className="h-6 w-6" />, title: "Community", desc: "Building lasting relationships beyond the closing date." },
            { icon: <Award className="h-6 w-6" />, title: "Quality", desc: "Only the finest properties meet our rigorous standards." }
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all">
              <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center mb-6">{item.icon}</div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 font-serif">{item.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Meet the Owner */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
           <div className="mb-8 relative inline-block">
              <div className="w-36 h-36 md:w-44 md:h-44 rounded-full mx-auto border-4 border-primary-100 shadow-2xl overflow-hidden bg-slate-900 ring-4 ring-primary-500/20">
                <img 
                  src="/assets/aistudio/IMG-20260910-WA0063_06f2d3a1.jpg" 
                  alt="Díã - Founder & CEO" 
                  className="w-full h-full object-cover object-[center_53%] scale-[1.32] transition-transform duration-500 hover:scale-[1.38]" 
                />
              </div>
           </div>
           <h2 className="text-3xl font-serif font-bold text-slate-900 mb-2">Díã</h2>
           <p className="text-primary-600 font-bold uppercase tracking-widest text-xs mb-6">Founder & CEO</p>
           <p className="text-slate-600 text-xl font-light italic leading-relaxed">
             "My vision for Lumina was simple: create a platform where luxury isn't just a price point, but a standard of living accessible through technology and human expertise."
           </p>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;