import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users, Palette, Trophy, ShieldCheck,
  MapPin, Calendar, Gem, Camera, ArrowRight
} from 'lucide-react';

const stats = [
  { icon: Users, label: 'Happy Clients', value: '500+' },
  { icon: ShieldCheck, label: 'Professional Team', value: '100%' },
];

const services = [
  { title: 'REALISTIC TATTOO', desc: 'Custom drawings based on your best choice and imagination.', icon: Palette, highlight: false },
  { title: 'BODY PIERCING', desc: 'Expert piercings on any part of the body with surgical precision.', icon: Gem, highlight: false },
  { title: 'FLASH GALLERY', desc: 'Visit our curated gallery for opinions and design inspiration.', icon: Camera, highlight: true },
  { title: 'EASY BOOKINGS', desc: 'We work under bookings for easy scheduling and zero wait time.', icon: Calendar, highlight: false },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    // overflow-x-hidden prevents the horizontal white space scroll
    <div className="bg-[#0a0a0a] text-white overflow-x-hidden min-h-screen">


      {/* HERO */}
      <section className="relative h-[90vh] md:min-h-screen flex flex-col items-center justify-center overflow-hidden">

        {/* CLEAR VIDEO CONTAINER */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-center transition-opacity duration-1000"
            src="/cover.mp4"
          />

          {/* 
      STRATEGY: We remove the 'bg-black/60' from the center. 
      Instead, we use very subtle gradients only at the TOP (for the menu) 
      and BOTTOM (for the buttons) to keep the art in the middle 100% sharp.
    */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-[#0a0a0a]" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40" />
        </div>

        {/* Centered hero text with Drop Shadows for readability on clear video */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto flex flex-col items-center justify-center flex-1">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            // Added 'drop-shadow-2xl' and a subtle text-stroke feel to keep it visible over sharp art
            className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight drop-shadow-[0_5px_15px_rgba(0,0,0,0.9)]"
          >
            Great Art Starts <br />
            <span className="text-[#ff0055] italic drop-shadow-[0_2px_10px_rgba(255,0,85,0.5)]">with Great Ink</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 text-white font-medium text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl drop-shadow-[0_2px_8px_rgba(0,0,0,1)]"
          >
            Retro Ink specializing in custom tattoo drawings and
            professional piercings. We transform your ideas into permanent masterpieces.
          </motion.p>
        </div>

        {/* Buttons - Made them slightly translucent to show the art underneath */}
        <div className="relative z-10 w-full px-6 pb-20 md:pb-32 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate('/bookings')}
            className="w-full sm:w-56 bg-white text-black px-8 py-4 font-bold hover:bg-[#ff0055] hover:text-white transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-widest shadow-2xl"
          >
            BOOK SESSION <ArrowRight size={18} />
          </button>
          <button
            onClick={() => navigate('/gallery')}
            className="w-full sm:w-56 border border-white/40 bg-black/40 backdrop-blur-md text-white px-8 py-4 font-bold hover:bg-white hover:text-black transition-all text-center text-sm uppercase tracking-widest"
          >
            OUR WORKS
          </button>
        </div>
      </section>


      {/* WELCOME / STATS */}
      <section className="py-20 px-6 lg:px-20 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <span className="text-[#ff0055] font-bold uppercase tracking-widest text-xs sm:text-sm">Welcome To Retro Ink</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mt-4 leading-tight">
            Ink is More Than Hobby, <br className="hidden sm:block" /> It's Our Destiny!
          </h2>
          <p className="mt-6 text-gray-400 text-sm sm:text-base leading-relaxed">
            Located in the heart of <span className="text-white font-bold">Maseno, Kisumu County</span>,
            we pride ourselves on hygiene and precision. Whether it's a tribal piece or an ear piercing,
            we work strictly on schedule to give you the attention you deserve.
          </p>

          {/* Stats integrated inside the welcome section for mobile compactness */}
          <div className="grid grid-cols-2 gap-4 mt-10">
            {stats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="border border-white/5 p-4 rounded-lg bg-white/5">
                <Icon size={20} className="text-[#ff0055] mb-2" />
                <p className="text-xl font-bold">{value}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-tighter">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative"
        >
          <img
            src="/cover.jpeg"
            alt="Tattoo Artist"
            className="w-full h-[300px] sm:h-[500px] object-cover rounded-sm grayscale hover:grayscale-0 transition-all duration-700"
          />
          <div className="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 bg-[#ff0055] p-6 sm:p-8">
            <MapPin size={24} className="mb-2" />
            <p className="font-bold text-sm sm:text-base">Maseno, Kisumu</p>
            <p className="text-[10px] sm:text-xs opacity-80 uppercase tracking-widest">Near Maseno University</p>
          </div>
        </motion.div>
      </section>

      {/* SERVICES */}
      <section className="py-20 bg-[#050505] px-6 lg:px-20 text-center">
        <span className="text-[#ff0055] font-bold uppercase tracking-[0.3em] text-xs">Our Services</span>
        <h2 className="text-3xl sm:text-4xl font-bold mt-4 mb-12 uppercase">What We Do Best</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {services.map(({ title, desc, icon: Icon, highlight }) => (
            <div key={title}
              className={`p-8 sm:p-10 transition-all border border-white/5 ${highlight ? 'bg-[#ff0055]' : 'bg-[#0a0a0a] hover:border-[#ff0055]/50'}`}>
              <div className={`mb-6 flex justify-center ${highlight ? 'text-white' : 'text-[#ff0055]'}`}>
                <Icon size={32} />
              </div>
              <h3 className="font-bold text-base sm:text-lg mb-4 tracking-tighter">{title}</h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${highlight ? 'text-white/90' : 'text-gray-500'}`}>{desc}</p>
            </div>
          ))}
        </div>

        {/* Localized Holiday Offer Box */}
              <div className="mt-16 w-full max-w-4xl mx-auto p-6 sm:p-10 border border-dashed border-[#ff0055]/40 bg-[#ff0055]/5 rounded-2xl">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
                <div>
                <h4 className="text-lg sm:text-2xl font-bold flex items-center justify-center md:justify-start gap-3">
              <Calendar className="text-[#ff0055]" /> Kenyan Holiday Specials
                </h4>
                <p className="text-gray-400 text-xs sm:text-sm mt-2">
            We have exclusive offers on all public holidays! Check our calendar for discounts
            on Jamhuri, Madaraka, and Mashujaa days.
                </p>
                </div>
                <button
                onClick={() => alert('Offers will be communicated soon!')}
                className="w-full md:w-auto bg-white text-black px-10 py-3 text-sm font-bold rounded-full hover:bg-[#ff0055] hover:text-white transition-all">
                VIEW OFFERS
                </button>
              </div>
              </div>
                </section>

                {/* FOOTER */}
      <footer className="py-12 text-center border-t border-white/5 text-[10px] text-gray-600 tracking-[0.3em] uppercase">
        © {new Date().getFullYear()} Retro Ink • Maseno, Kenya • All Rights Reserved
      </footer>
    </div>
  );
}