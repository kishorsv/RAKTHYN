import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

interface Testimonial {
  quote: string;
  author: string;
  location: string;
  avatar: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote: "RaktKhoj helped me find a donor for my father within hours. We are forever grateful!",
    author: "Priya S.",
    location: "Bengaluru",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80"
  },
  {
    quote: "As a rare AB- donor, RaktKhoj allows me to receive instant alerts whenever someone in acute crisis needs my blood.",
    author: "Mohammed Farhan",
    location: "Mumbai",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
  },
  {
    quote: "During my mother's cardiac surgery, RaktKhoj connected us with two O- voluntary donors in 45 minutes.",
    author: "Rohan V.",
    location: "Hyderabad",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
  }
];

export const TestimonialSection: React.FC = () => {
  const [index, setIndex] = useState(0);

  const prev = () => {
    setIndex((prevIdx) => (prevIdx === 0 ? TESTIMONIALS.length - 1 : prevIdx - 1));
  };

  const next = () => {
    setIndex((prevIdx) => (prevIdx === TESTIMONIALS.length - 1 ? 0 : prevIdx + 1));
  };

  const current = TESTIMONIALS[index];

  return (
    <section className="py-16 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Heading */}
          <div className="lg:col-span-5">
            <span className="text-xs font-black uppercase tracking-widest text-red-600 mb-1.5 block">
              REAL STORIES
            </span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-1">
              Voices from Our Community
            </h2>
            <p className="text-xs text-slate-500">
              Real people. Real stories. Real impact.
            </p>
          </div>

          {/* Right Testimonial Card with Carousel Controls */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-4">
            
            {/* Card */}
            <div className="flex-1 bg-slate-50/80 rounded-3xl p-6 border border-slate-200/80 shadow-xs flex items-center gap-4">
              <img
                src={current.avatar}
                alt={current.author}
                className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
              />
              <div>
                <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed italic">
                  "{current.quote}"
                </p>
                <div className="mt-2 text-xs font-bold text-slate-900">
                  <span>— {current.author}</span>, <span className="text-slate-400 font-normal">{current.location}</span>
                </div>
              </div>
            </div>

            {/* Arrows */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={prev}
                aria-label="Previous testimonial"
                className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 shadow-xs transition active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={next}
                aria-label="Next testimonial"
                className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 shadow-xs transition active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
