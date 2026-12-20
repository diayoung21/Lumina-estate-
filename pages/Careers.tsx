import React from 'react';
import { Briefcase, MapPin, Clock, ArrowRight, Zap, Coffee, Heart, Laptop } from 'lucide-react';

const Careers: React.FC = () => {
  const jobs = [
    { title: "Senior Real Estate Agent", location: "New York, NY", type: "Full-time", dept: "Sales" },
    { title: "Frontend Engineer (React)", location: "Remote / Dubai", type: "Full-time", dept: "Tech" },
    { title: "Luxury Property Consultant", location: "London, UK", type: "Contract", dept: "Sales" },
    { title: "AI Product Designer", location: "Miami, FL", type: "Full-time", dept: "Design" },
    { title: "Marketing Director", location: "Los Angeles, CA", type: "Full-time", dept: "Growth" }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="py-24 bg-slate-900 text-white text-center px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-serif font-bold mb-6">Build the Future of Living</h1>
          <p className="text-xl text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
            Join a global team of innovators, real estate experts, and designers dedicated to redefining the luxury property market.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-serif font-bold text-slate-900 mb-4">Why work at Lumina?</h2>
          <p className="text-slate-500">We take care of our people so they can take care of our clients.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: <Zap className="h-6 w-6 text-yellow-500" />, title: "Fast Growth", desc: "Scale your career in a rapidly expanding global market." },
            { icon: <Coffee className="h-6 w-6 text-orange-500" />, title: "Modern Culture", desc: "Flexible hours, hybrid work, and a focus on results." },
            { icon: <Heart className="h-6 w-6 text-red-500" />, title: "Full Benefits", desc: "Comprehensive health, dental, and wellness programs." },
            { icon: <Laptop className="h-6 w-6 text-blue-500" />, title: "Latest Tech", desc: "Work with top-tier tools and AI-driven workflows." }
          ].map((benefit, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <div className="mb-6">{benefit.icon}</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{benefit.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Open Roles */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-serif font-bold text-slate-900">Open Positions</h2>
            <div className="text-sm font-medium text-slate-400">{jobs.length} opportunities</div>
          </div>
          
          <div className="space-y-4">
            {jobs.map((job, idx) => (
              <div key={idx} className="group bg-slate-50 border border-slate-100 p-6 rounded-2xl hover:bg-white hover:shadow-xl hover:border-primary-100 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-primary-600 uppercase tracking-widest mb-1">{job.dept}</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{job.title}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {job.location}</span>
                    <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {job.type}</span>
                  </div>
                </div>
                <button className="flex items-center gap-2 bg-white text-slate-900 border border-slate-200 px-6 py-2.5 rounded-xl font-bold group-hover:bg-primary-600 group-hover:text-white group-hover:border-primary-600 transition-all">
                  Apply Now <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center p-12 bg-slate-900 rounded-3xl text-white">
             <h3 className="text-2xl font-serif font-bold mb-4">Don't see a fit?</h3>
             <p className="text-slate-400 mb-8">We are always looking for talented individuals. Send your resume to <a href="mailto:luminaestateofficial@gmail.com" className="text-primary-400 font-bold hover:underline">luminaestateofficial@gmail.com</a></p>
             <a href="mailto:luminaestateofficial@gmail.com?subject=Lumina%20Estates%20Talent%20Pool" className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-xl font-bold transition-all">Join our Talent Pool</a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Careers;