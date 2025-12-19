import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { ContractInstance } from '../types';

interface ContractsContextType {
  contracts: ContractInstance[];
  addContract: (contract: Omit<ContractInstance, 'id'>) => string;
  updateContract: (id: string, updates: Partial<ContractInstance>) => void;
  removeContract: (id: string) => void;
  getContractsByChain: (chainId: string) => ContractInstance[];
  getContractById: (id: string) => ContractInstance | undefined;
  getContractByAddress: (address: string) => ContractInstance | undefined;
  clearContracts: () => void;
  clearContractsByChain: (chainId: string) => void;
}

const ContractsContext = createContext<ContractsContextType | undefined>(undefined);

interface ContractsProviderProps {
  children: ReactNode;
}

type PersistedContract = Omit<ContractInstance, 'instantiatedAt'> & {
  instantiatedAt: string;
};

const STORAGE_KEY = 'contracts';

export function ContractsProvider({ children }: ContractsProviderProps) {
  const [contracts, setContracts] = useState<ContractInstance[]>(() => {
    if (typeof window === 'undefined') return [];

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];

      const parsed = JSON.parse(stored) as PersistedContract[];
      return parsed.map((contract) => ({
        ...contract,
        instantiatedAt: new Date(contract.instantiatedAt),
      }));
    } catch (error) {
      console.error('Failed to load contracts from storage', error);
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const payload: PersistedContract[] = contracts.map((contract) => ({
        ...contract,
        instantiatedAt: contract.instantiatedAt.toISOString(),
      }));

      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      console.error('Failed to persist contracts to storage', error);
    }
  }, [contracts]);

  const addContract = useCallback((contract: Omit<ContractInstance, 'id'>): string => {
    const id = Math.random().toString(36).substring(2, 9);
    const newContract: ContractInstance = {
      ...contract,
      id,
    };

    setContracts(prev => [...prev, newContract]);
    return id;
  }, []);

  const updateContract = useCallback((id: string, updates: Partial<ContractInstance>) => {
    setContracts(prev => 
      prev.map(contract => 
        contract.id === id ? { ...contract, ...updates } : contract
      )
    );
  }, []);

  const removeContract = useCallback((id: string) => {
    setContracts(prev => prev.filter(contract => contract.id !== id));
  }, []);

  const getContractsByChain = useCallback((chainId: string): ContractInstance[] => {
    return contracts.filter(contract => contract.chainId === chainId);
  }, [contracts]);

  const getContractById = useCallback((id: string): ContractInstance | undefined => {
    return contracts.find(contract => contract.id === id);
  }, [contracts]);

  const getContractByAddress = useCallback((address: string): ContractInstance | undefined => {
    return contracts.find(contract => contract.address === address);
  }, [contracts]);

  const clearContracts = useCallback(() => {
    setContracts([]);
  }, []);

  const clearContractsByChain = useCallback((chainId: string) => {
    setContracts(prev => prev.filter(contract => contract.chainId !== chainId));
  }, []);

  const value: ContractsContextType = {
    contracts,
    addContract,
    updateContract,
    removeContract,
    getContractsByChain,
    getContractById,
    getContractByAddress,
    clearContracts,
    clearContractsByChain,
  };

  return (
    <ContractsContext.Provider value={value}>
      {children}
    </ContractsContext.Provider>
  );
}

export function useContracts() {
  const context = useContext(ContractsContext);
  if (context === undefined) {
    throw new Error('useContracts must be used within a ContractsProvider');
  }
  return context;
}
