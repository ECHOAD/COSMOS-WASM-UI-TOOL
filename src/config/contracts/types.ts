export type ContractMethodTemplate = {
  name: string;
  description?: string;
  sample: Record<string, unknown>;
  needFunding?: boolean;
};

export type ChainContract = {
  id: string;
  label: string;
  codeId: string; // Leave empty ("") if not deployed on the network
  description?: string;
  instantiate?: ContractMethodTemplate[];
  exec?: ContractMethodTemplate[];
  query?: ContractMethodTemplate[];
};

export type ChainContractsRegistry = Record<string, ChainContract[]>;

export const getContractsForChain = (
  registry: ChainContractsRegistry,
  chainId: string
): ChainContract[] => registry[chainId] || [];
