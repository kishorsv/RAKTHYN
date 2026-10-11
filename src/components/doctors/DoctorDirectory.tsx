import React, { useState, useMemo } from 'react';
import { 
  Stethoscope, 
  Search, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  ShieldCheck, 
  Award, 
  Clock, 
  CheckCircle2,
  Building2,
  X
} from 'lucide-react';
import { Doctor } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface DoctorDirectoryProps {
  doctors: Doctor[];
}

export const DoctorDirectory: React.FC<DoctorDirectoryProps> = ({ doctors }) => {
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [consultationSuccess, setConsultationSuccess] = useState(false);

  const specialties = useMemo(() => {
    const list = Array.from(new Set(doctors.map(d => d.specialty)));
    return ['All', ...list];
  }, [doctors]);

  const filtered = useMemo(() => {
    return doctors.filter(d => {
      if (selectedSpecialty !== 'All' && d.specialty !== selectedSpecialty) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = d.name.toLowerCase().includes(q);
        const matchesCity = d.city.toLowerCase().includes(q);
        const matchesHosp = d.hospitalAffiliation.toLowerCase().includes(q);
        if (!matchesName && !matchesCity && !matchesHosp) return false;
      }
      return true;
    });
  }, [doctors, searchQuery, selectedSpecialty]);

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="mb-8 pb-6 border-b border-rose-100">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-2">
          <Stethoscope size={14} />
          Authorized Medical Specialists Registry
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Find Verified Doctors & Consultants
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Connect with credential-verified senior clinicians, hematologists, and critical care specialists across India's premier apex institutes.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-rose-100 shadow-card mb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          
          <div className="md:col-span-7 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search doctor by name, hospital, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-sm font-medium outline-hidden"
            />
          </div>

          <div className="md:col-span-5">
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 text-xs font-bold text-slate-700 outline-hidden"
            >
              {specialties.map(spec => (
                <option key={spec} value={spec}>{spec === 'All' ? 'All Medical Specialties' : spec}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs font-bold text-slate-500">
          Showing <span className="text-red-600">{filtered.length}</span> verified medical specialists
        </p>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((doctor) => (
          <div
            key={doctor.id}
            className="bg-white rounded-3xl p-6 border border-slate-100 hover:border-red-200 shadow-card hover:shadow-xl transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-lg shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    <Stethoscope size={24} />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-red-600 transition-colors flex items-center gap-1.5">
                      {doctor.name}
                      {doctor.isVerified && (
                        <span title="Credential Verified by Medical Council">
                          <ShieldCheck size={16} className="text-red-600" />
                        </span>
                      )}
                    </h3>
                    <p className="text-xs font-semibold text-red-600 mt-0.5">
                      {doctor.specialty}
                    </p>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 shrink-0">
                  ★ {doctor.rating}
                </span>
              </div>

              {/* Qualifications & Affiliation */}
              <div className="space-y-1.5 text-xs text-slate-600 mb-4 pb-4 border-b border-slate-100">
                <p className="font-semibold text-slate-800">{doctor.qualifications}</p>
                <p className="flex items-center gap-1.5 text-slate-500">
                  <Building2 size={13} className="text-slate-400 shrink-0" />
                  <span>{doctor.hospitalAffiliation}</span>
                </p>
                <p className="flex items-center gap-1.5 text-slate-500">
                  <MapPin size={13} className="text-slate-400 shrink-0" />
                  <span>{doctor.city}, {doctor.state}</span>
                </p>
              </div>

              {/* Consultation Details */}
              <div className="space-y-2 text-[11px] text-slate-500 mb-5">
                <div className="flex items-center gap-1.5">
                  <Clock size={13} className="text-slate-400 shrink-0" />
                  <span>{doctor.consultationTimings}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
                  <span>Council Reg: {doctor.registrationNumber} ({doctor.experienceYears} yrs experience)</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
              <a
                href={`tel:${doctor.phone}`}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
              >
                <Phone size={13} />
                <span>Call Clinic</span>
              </a>

              <button
                onClick={() => setSelectedDoctor(doctor)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors shadow-xs"
              >
                <Calendar size={13} />
                <span>Book Consult</span>
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* Book Consult Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-rose-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">Book Medical Consultation</h3>
                <p className="text-xs text-red-600 font-bold">{selectedDoctor.name}</p>
              </div>
              <button 
                onClick={() => { setSelectedDoctor(null); setConsultationSuccess(false); }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {consultationSuccess ? (
              <div className="text-center py-6">
                <CheckCircle2 size={44} className="text-emerald-500 mx-auto mb-2" />
                <h4 className="text-base font-bold text-slate-900">Consultation Request Sent!</h4>
                <p className="text-xs text-slate-600 mt-1 mb-5">
                  The clinical desk at {selectedDoctor.hospitalAffiliation} has received your appointment request. You will receive an SMS confirmation shortly.
                </p>
                <button
                  onClick={() => { setSelectedDoctor(null); setConsultationSuccess(false); }}
                  className="px-6 py-2.5 rounded-full bg-slate-900 text-white font-bold text-xs"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setConsultationSuccess(true); }} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Patient Name</label>
                  <input required type="text" placeholder="Enter patient name" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                  <input required type="tel" placeholder="+91 98765 43210" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Consultation Date</label>
                  <input required type="date" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Brief Medical Concern</label>
                  <textarea rows={3} placeholder="Describe symptoms or blood transfusion query..." className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden" />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition"
                >
                  Confirm Appointment Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
