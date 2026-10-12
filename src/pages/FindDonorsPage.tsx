import React, { useState, useEffect } from 'react';
import { DonorDirectory } from '../components/donors/DonorDirectory';
import { INITIAL_DONORS } from '../data/mockData';
import { Donor } from '../types';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface FindDonorsPageProps {
  initialBloodGroup?: string;
  initialCity?: string;
  onNavigate: (page: string, params?: any) => void;
}

export const FindDonorsPage: React.FC<FindDonorsPageProps> = ({
  initialBloodGroup = 'All',
  initialCity = '',
  onNavigate,
}) => {
  const [donors, setDonors] = useState<Donor[]>(INITIAL_DONORS);

  useEffect(() => {
    const fetchDonors = async () => {
      try {
        const snap = await getDocs(collection(db, 'donors'));
        if (!snap.empty) {
          const liveDonors: Donor[] = [];
          snap.forEach((doc) => {
            liveDonors.push({ id: doc.id, ...doc.data() } as Donor);
          });
          // Merge with initial verified donors
          const existingIds = new Set(liveDonors.map((d) => d.id));
          const combined = [...liveDonors, ...INITIAL_DONORS.filter((d) => !existingIds.has(d.id))];
          setDonors(combined);
        }
      } catch (err) {
        console.warn('Using offline / initial donors dataset:', err);
      }
    };
    fetchDonors();
  }, []);

  return (
    <DonorDirectory
      donors={donors}
      initialBloodGroup={initialBloodGroup}
      initialLocation={initialCity}
      onNavigateToRegister={() => onNavigate('register-donor')}
      onSelectDonorForRequest={(_donor) => {
        onNavigate('emergency');
      }}
    />
  );
};
