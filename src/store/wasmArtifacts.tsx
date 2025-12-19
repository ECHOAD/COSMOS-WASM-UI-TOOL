import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { WasmArtifact } from '../types';

interface WasmArtifactsContextType {
  artifacts: WasmArtifact[];
  addArtifact: (artifact: Omit<WasmArtifact, 'id'>) => string;
  updateArtifact: (id: string, updates: Partial<WasmArtifact>) => void;
  removeArtifact: (id: string) => void;
  getArtifactsByChain: (chainId: string) => WasmArtifact[];
  getArtifactById: (id: string) => WasmArtifact | undefined;
  clearArtifacts: () => void;
  clearArtifactsByChain: (chainId: string) => void;
}

const WasmArtifactsContext = createContext<WasmArtifactsContextType | undefined>(undefined);

interface WasmArtifactsProviderProps {
  children: ReactNode;
}

type PersistedArtifact = Omit<WasmArtifact, 'file' | 'uploadedAt'> & {
  uploadedAt?: string;
};

const STORAGE_KEY = 'wasmArtifacts';

export function WasmArtifactsProvider({ children }: WasmArtifactsProviderProps) {
  const [artifacts, setArtifacts] = useState<WasmArtifact[]>(() => {
    if (typeof window === 'undefined') {
      return [];
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];

      const parsed = JSON.parse(stored) as PersistedArtifact[];
      return parsed.map((artifact) => ({
        ...artifact,
        uploadedAt: artifact.uploadedAt ? new Date(artifact.uploadedAt) : undefined,
      }));
    } catch (error) {
      console.error('Failed to load artifacts from storage', error);
      return [];
    }
  });

  // Persist uploaded artifacts (metadata only) so they can be reused across reloads
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const persisted: PersistedArtifact[] = artifacts
        .filter((artifact) => artifact.uploadStatus === 'uploaded' && artifact.codeId)
        .map((artifact) => {
          const { file, uploadedAt, ...rest } = artifact;
          return {
            ...rest,
            uploadedAt: uploadedAt ? uploadedAt.toISOString() : undefined,
          };
        });

      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch (error) {
      console.error('Failed to persist artifacts to storage', error);
    }
  }, [artifacts]);

  const addArtifact = useCallback((artifact: Omit<WasmArtifact, 'id'>): string => {
    const id = Math.random().toString(36).substring(2, 9);
    const newArtifact: WasmArtifact = {
      ...artifact,
      id,
    };

    setArtifacts(prev => [...prev, newArtifact]);
    return id;
  }, []);

  const updateArtifact = useCallback((id: string, updates: Partial<WasmArtifact>) => {
    setArtifacts(prev => 
      prev.map(artifact => 
        artifact.id === id ? { ...artifact, ...updates } : artifact
      )
    );
  }, []);

  const removeArtifact = useCallback((id: string) => {
    setArtifacts(prev => prev.filter(artifact => artifact.id !== id));
  }, []);

  const getArtifactsByChain = useCallback((chainId: string): WasmArtifact[] => {
    return artifacts.filter(artifact => artifact.chainId === chainId);
  }, [artifacts]);

  const getArtifactById = useCallback((id: string): WasmArtifact | undefined => {
    return artifacts.find(artifact => artifact.id === id);
  }, [artifacts]);

  const clearArtifacts = useCallback(() => {
    setArtifacts([]);
  }, []);

  const clearArtifactsByChain = useCallback((chainId: string) => {
    setArtifacts(prev => prev.filter(artifact => artifact.chainId !== chainId));
  }, []);

  const value: WasmArtifactsContextType = {
    artifacts,
    addArtifact,
    updateArtifact,
    removeArtifact,
    getArtifactsByChain,
    getArtifactById,
    clearArtifacts,
    clearArtifactsByChain,
  };

  return (
    <WasmArtifactsContext.Provider value={value}>
      {children}
    </WasmArtifactsContext.Provider>
  );
}

export function useWasmArtifacts() {
  const context = useContext(WasmArtifactsContext);
  if (context === undefined) {
    throw new Error('useWasmArtifacts must be used within a WasmArtifactsProvider');
  }
  return context;
}
