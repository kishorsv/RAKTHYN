import React, { useState, useEffect } from 'react';
import { EmergencyFeed } from '../components/emergency/EmergencyFeed';
import { INITIAL_EMERGENCY_REQUESTS } from '../data/mockData';
import { EmergencyRequest } from '../types';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface EmergencyRequestsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const EmergencyRequestsPage: React.FC<EmergencyRequestsPageProps> = () => {
  const [requests, setRequests] = useState<EmergencyRequest[]>(INITIAL_EMERGENCY_REQUESTS);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const snap = await getDocs(collection(db, 'emergency_requests'));
        if (!snap.empty) {
          const liveList: EmergencyRequest[] = [];
          snap.forEach((doc) => {
            liveList.push({ id: doc.id, ...doc.data() } as EmergencyRequest);
          });
          const existingIds = new Set(liveList.map((r) => r.id));
          const combined = [
            ...liveList,
            ...INITIAL_EMERGENCY_REQUESTS.filter((r) => !existingIds.has(r.id)),
          ];
          setRequests(combined);
        }
      } catch (err) {
        console.warn('Using initial emergency requests data:', err);
      }
    };
    fetchRequests();
  }, []);

  return (
    <EmergencyFeed
      requests={requests}
      onAddRequest={(newReq) => {
        setRequests((prev) => [newReq, ...prev]);
      }}
    />
  );
};
