import React, { createContext, useContext, useState, useEffect } from 'react';
import { Property } from '../types';
import { PROPERTIES as INITIAL_PROPERTIES } from '../constants';

interface PropertyContextType {
  properties: Property[];
  addProperty: (property: Property) => void;
  updateProperty: (id: string, property: Property) => void;
  removeProperty: (id: string) => void;
  getProperty: (id: string) => Property | undefined;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

export const PropertyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('lumina_properties_db');
    if (stored) {
      try {
        setProperties(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse properties data", e);
        setProperties(INITIAL_PROPERTIES);
      }
    } else {
      setProperties(INITIAL_PROPERTIES);
      localStorage.setItem('lumina_properties_db', JSON.stringify(INITIAL_PROPERTIES));
    }
  }, []);

  const addProperty = (property: Property) => {
    const updated = [property, ...properties];
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const updateProperty = (id: string, updatedProperty: Property) => {
    const updated = properties.map(p => p.id === id ? updatedProperty : p);
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const removeProperty = (id: string) => {
    const updated = properties.filter(p => p.id !== id);
    setProperties(updated);
    localStorage.setItem('lumina_properties_db', JSON.stringify(updated));
  };

  const getProperty = (id: string) => {
    return properties.find(p => p.id === id);
  };

  return (
    <PropertyContext.Provider value={{ properties, addProperty, updateProperty, removeProperty, getProperty }}>
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperties = () => {
  const context = useContext(PropertyContext);
  if (context === undefined) {
    throw new Error('useProperties must be used within a PropertyProvider');
  }
  return context;
}