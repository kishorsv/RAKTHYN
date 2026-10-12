import React, { useState, useEffect } from 'react';
import { HospitalDirectory } from '../components/hospitals/HospitalDirectory';
import { INITIAL_HOSPITALS } from '../data/mockData';
import { Hospital } from '../types';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { saveCachedHospitals, getCachedHospitals } from '../lib/offlineCache';

interface HospitalsPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const HospitalsPage: React.FC<HospitalsPageProps> = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);

  useEffect(() => {
    const loadHospitals = async () => {
      // Check offline cache first
      try {
        const cached = await getCachedHospitals('all_hospitals');
        if (cached && Array.isArray(cached) && cached.length > 0) {
          setHospitals(cached);
        }
      } catch {
        // Ignore cache read failures
      }

      // Fetch live updates if online
      try {
        const snap = await getDocs(collection(db, 'hospitals'));
        if (!snap.empty) {
          const liveHospitals: Hospital[] = [];
          snap.forEach((doc) => {
            liveHospitals.push({ id: doc.id, ...doc.data() } as Hospital);
          });
          const existingIds = new Set(liveHospitals.map((h) => h.id));
          const combined = [
            ...liveHospitals,
            ...INITIAL_HOSPITALS.filter((h) => !existingIds.has(h.id)),
          ];
          setHospitals(combined);
          await saveCachedHospitals('all_hospitals', combined);
        }
      } catch (err) {
        console.warn('Network offline or Firestore unreachable, using cached/initial hospital records:', err);
      }
    };

    loadHospitals();
  }, []);

  return <HospitalDirectory hospitals={hospitals} />;
};
