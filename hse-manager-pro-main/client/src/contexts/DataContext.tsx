import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppData } from '@/lib/types';
import { initialData } from '@/lib/data';

interface DataContextType {
  data: AppData;
  updateData: (newData: AppData) => void;
  addIncident: (incident: any) => void;
  addRisk: (risk: any) => void;
  addInspection: (inspection: any) => void;
  addTraining: (training: any) => void;
  addDocument: (document: any) => void;
  addNotification: (notification: any) => void;
  deleteIncident: (id: string) => void;
  deleteRisk: (id: string) => void;
  deleteInspection: (id: string) => void;
  deleteTraining: (id: string) => void;
  deleteDocument: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(initialData);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('hseManagerProData');
    if (savedData) {
      try {
        setData(JSON.parse(savedData));
      } catch (error) {
        console.error('Failed to load saved data:', error);
      }
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('hseManagerProData', JSON.stringify(data));
  }, [data]);

  const updateData = (newData: AppData) => {
    setData(newData);
  };

  const addIncident = (incident: any) => {
    setData({
      ...data,
      incidents: [...data.incidents, incident],
      lastUpdated: new Date().toISOString(),
    });
  };

  const addRisk = (risk: any) => {
    setData({
      ...data,
      risks: [...data.risks, risk],
      lastUpdated: new Date().toISOString(),
    });
  };

  const addInspection = (inspection: any) => {
    setData({
      ...data,
      inspections: [...data.inspections, inspection],
      lastUpdated: new Date().toISOString(),
    });
  };

  const addTraining = (training: any) => {
    setData({
      ...data,
      training: [...data.training, training],
      lastUpdated: new Date().toISOString(),
    });
  };

  const addDocument = (document: any) => {
    setData({
      ...data,
      documents: [...data.documents, document],
      lastUpdated: new Date().toISOString(),
    });
  };

  const addNotification = (notification: any) => {
    setData({
      ...data,
      notifications: [notification, ...data.notifications],
      lastUpdated: new Date().toISOString(),
    });
  };

  const deleteIncident = (id: string) => {
    setData({
      ...data,
      incidents: data.incidents.filter((i) => i.id !== id),
      lastUpdated: new Date().toISOString(),
    });
  };

  const deleteRisk = (id: string) => {
    setData({
      ...data,
      risks: data.risks.filter((r) => r.id !== id),
      lastUpdated: new Date().toISOString(),
    });
  };

  const deleteInspection = (id: string) => {
    setData({
      ...data,
      inspections: data.inspections.filter((i) => i.id !== id),
      lastUpdated: new Date().toISOString(),
    });
  };

  const deleteTraining = (id: string) => {
    setData({
      ...data,
      training: data.training.filter((t) => t.id !== id),
      lastUpdated: new Date().toISOString(),
    });
  };

  const deleteDocument = (id: string) => {
    setData({
      ...data,
      documents: data.documents.filter((d) => d.id !== id),
      lastUpdated: new Date().toISOString(),
    });
  };

  return (
    <DataContext.Provider
      value={{
        data,
        updateData,
        addIncident,
        addRisk,
        addInspection,
        addTraining,
        addDocument,
        addNotification,
        deleteIncident,
        deleteRisk,
        deleteInspection,
        deleteTraining,
        deleteDocument,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
};
