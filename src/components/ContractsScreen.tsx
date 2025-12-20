import React, { useState } from 'react';
import { useContracts } from '../store/contracts';
import { useChainProfile } from '../hooks/useChainProfile';
import { useWallet } from '../hooks/useWallet.tsx';
import { useExtensionWallet } from '../hooks/useExtensionWallet.tsx';
import { useNodeClient } from '../hooks/useNodeClient';
import { useToast } from '../hooks/useToast';
import { validateJson, validateCodeId, validateContractAddress } from '../utils/validation';
import { getContractsForChain, type ChainContract, contractsRegistry } from '../config/contracts';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';

export function ContractsScreen() {
  const { addContract, getContractsByChain } = useContracts();
  const { activeChain } = useChainProfile();
  const { wallet } = useWallet();
  const { isConnected: isExtensionConnected, address: extensionAddress } = useExtensionWallet();
  const { instantiate, execute, listCodes, listContractsByCreator, listContractsByCode } = useNodeClient();
  const { addToast } = useToast();
  
  const [activeTab, setActiveTab] = useState<'instantiate' | 'execute'>('instantiate');
  const [selectedCodeId, setSelectedCodeId] = useState('');
  const [selectedContract, setSelectedContract] = useState('');
  const [initMessage, setInitMessage] = useState('{}');
  const [executeMessage, setExecuteMessage] = useState('{}');
  const [contractLabel, setContractLabel] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [resultType, setResultType] = useState<'instantiate' | 'execute' | null>(null);
  const [availableCodes, setAvailableCodes] = useState<Array<{ codeId: string; creator?: string }>>([]);
  const [isLoadingCodes, setIsLoadingCodes] = useState(false);
  const [remoteContracts, setRemoteContracts] = useState<Array<{ address: string }>>([]);
  const [isLoadingContracts, setIsLoadingContracts] = useState(false);
  const [contractsByCode, setContractsByCode] = useState<Array<{ address: string }>>([]);
  const [isLoadingContractsByCode, setIsLoadingContractsByCode] = useState(false);
  const [selectedExecCodeId, setSelectedExecCodeId] = useState('');
  const [registrySelection, setRegistrySelection] = useState<string>('');
  const [execRegistrySelection, setExecRegistrySelection] = useState<string>('');
  const [execTemplateSelection, setExecTemplateSelection] = useState<string>('');
  const [instantiateTemplateSelection, setInstantiateTemplateSelection] = useState<string>('');
  const [fundAmount, setFundAmount] = useState('');
  const [fundDenom, setFundDenom] = useState('');
  const [templateNeedsFunding, setTemplateNeedsFunding] = useState(false);

  const chainContracts = getContractsByChain(activeChain.id);
  const registryContracts: ChainContract[] = getContractsForChain(contractsRegistry, activeChain.id);
  const defaultDenom = React.useMemo(() => {
    const denom = activeChain.coinDenom || '';
    if (!denom) return '';
    const lower = denom.toLowerCase();
    return lower.startsWith('u') ? lower : `u${lower}`;
  }, [activeChain.coinDenom]);

  const activeAddress = isExtensionConnected ? extensionAddress : wallet?.address;
  const combinedContracts = React.useMemo(() => {
    const seen = new Set<string>();
    const combined: Array<{ address: string; label?: string }> = [];
    contractsByCode.forEach((c) => {
      if (!seen.has(c.address)) {
        combined.push({ address: c.address });
        seen.add(c.address);
      }
    });
    remoteContracts.forEach((c) => {
      if (!seen.has(c.address)) {
        combined.push({ address: c.address });
        seen.add(c.address);
      }
    });
    chainContracts.forEach((c) => {
      if (!seen.has(c.address)) {
        combined.push({ address: c.address, label: c.codeId ? `Code ID: ${c.codeId}` : undefined });
        seen.add(c.address);
      }
    });
    return combined;
  }, [contractsByCode, remoteContracts, chainContracts]);

  const loadContractsByCode = React.useCallback(async (code: string) => {
    setContractsByCode([]);
    setSelectedContract('');
    if (!code) return;
    setIsLoadingContractsByCode(true);
    try {
      const list = await listContractsByCode(code);
      setContractsByCode(list);
    } catch (error) {
      setContractsByCode([]);
      addToast('error', 'Failed to fetch contracts by code', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsLoadingContractsByCode(false);
    }
  }, [listContractsByCode, addToast]);

  React.useEffect(() => {
    let mounted = true;
    setSelectedCodeId('');
    setRegistrySelection('');
    setInstantiateTemplateSelection('');
    setSelectedExecCodeId('');
    setContractsByCode([]);
    setExecRegistrySelection('');
    setExecTemplateSelection('');
    setFundAmount('');
    setFundDenom('');
    setTemplateNeedsFunding(false);
    const fetchCodes = async () => {
      setIsLoadingCodes(true);
      try {
        const codes = await listCodes();
        if (mounted) {
          setAvailableCodes(codes);
        }
      } catch (error) {
        if (mounted) {
          setAvailableCodes([]);
        }
        addToast('error', 'Failed to fetch code IDs', error instanceof Error ? error.message : 'Unknown error');
      } finally {
        if (mounted) {
          setIsLoadingCodes(false);
        }
      }
    };
    fetchCodes();
    return () => {
      mounted = false;
    };
  }, [activeChain.id, listCodes, addToast]);

  React.useEffect(() => {
    let mounted = true;
    setRemoteContracts([]);
    setExecRegistrySelection('');
    setExecTemplateSelection('');
    setContractsByCode([]);
    setSelectedExecCodeId('');
    setFundAmount('');
    setFundDenom('');
    setTemplateNeedsFunding(false);
    if (!activeAddress) return;

    const fetchContracts = async () => {
      setIsLoadingContracts(true);
      try {
        const contracts = await listContractsByCreator(activeAddress);
        if (mounted) {
          setRemoteContracts(contracts);
        }
      } catch (error) {
        if (mounted) {
          setRemoteContracts([]);
        }
        addToast('error', 'Failed to fetch contracts from node', error instanceof Error ? error.message : 'Unknown error');
      } finally {
        if (mounted) {
          setIsLoadingContracts(false);
        }
      }
    };

    fetchContracts();
    return () => {
      mounted = false;
    };
  }, [activeAddress, listContractsByCreator, addToast, activeChain.id]);

  const handleInstantiate = async () => {
    if (!activeAddress) {
      addToast('error', 'Wallet required', 'Please connect or import a wallet first');
      return;
    }

    const codeValidation = validateCodeId(selectedCodeId);
    if (!codeValidation.isValid) {
      addToast('error', 'Invalid Code ID', codeValidation.error);
      return;
    }

    const jsonValidation = validateJson(initMessage);
    if (!jsonValidation.isValid) {
      addToast('error', 'Invalid JSON', jsonValidation.error);
      return;
    }

    setIsProcessing(true);
    try {
      const response = await instantiate(
        selectedCodeId,
        initMessage,
        activeAddress,
        contractLabel || `contract-${Date.now()}`
      );

      const contractId = addContract({
        address: response.contract_address,
        codeId: selectedCodeId,
        chainId: activeChain.id,
        instantiatedAt: new Date(),
        initMessage,
        instantiateTxHash: response.txHash || response.data,
      });

      setResult(response);
      setResultType('instantiate');
      addToast(
        'success', 
        'Contract instantiated', 
        `Address: ${response.contract_address}${response.txHash ? ` | Tx: ${response.txHash}` : ''}`
      );
      setSelectedCodeId('');
      setInitMessage('{}');
      setContractLabel('');
    } catch (error) {
      addToast('error', 'Instantiate failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExecute = async () => {
    if (!activeAddress) {
      addToast('error', 'Wallet required', 'Please connect or import a wallet first');
      return;
    }

    const addressValidation = validateContractAddress(selectedContract);
    if (!addressValidation.isValid) {
      addToast('error', 'Invalid Contract Address', addressValidation.error);
      return;
    }

    const jsonValidation = validateJson(executeMessage);
    if (!jsonValidation.isValid) {
      addToast('error', 'Invalid JSON', jsonValidation.error);
      return;
    }

    // Build funds array if provided
    let funds;
    const amountTrim = fundAmount.trim();
    const denomTrim = fundDenom.trim();
    if (templateNeedsFunding && (!amountTrim || !denomTrim)) {
      addToast('error', 'Funding required', 'This method requires funds. Please set amount and denom.');
      return;
    }
    if (amountTrim) {
      const isNum = !Number.isNaN(Number(amountTrim)) && Number(amountTrim) > 0;
      if (!isNum) {
        addToast('error', 'Invalid amount', 'Funding amount must be a positive number.');
        return;
      }
      if (!denomTrim) {
        addToast('error', 'Missing denom', 'Please set a denom for the funding amount.');
        return;
      }
      funds = [{ amount: amountTrim, denom: denomTrim }];
    }

    setIsProcessing(true);
    try {
      const response = await execute(selectedContract, executeMessage, activeAddress, funds);
      setResult(response);
      setResultType('execute');
      addToast('success', 'Execute successful', 'Transaction completed');
      setExecuteMessage('{}');
      setFundAmount('');
      setFundDenom('');
      setTemplateNeedsFunding(false);
      setExecTemplateSelection('');
    } catch (error) {
      addToast('error', 'Execute failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatJson = (obj: any): string => {
    return JSON.stringify(obj, null, 2);
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <Card>
        <CardHeader>
          <CardTitle>Contract Operations - {activeChain.displayName}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2">
            <Button
              variant={activeTab === 'instantiate' ? 'default' : 'outline'}
              onClick={() => setActiveTab('instantiate')}
            >
              Instantiate Contract
            </Button>
            <Button
              variant={activeTab === 'execute' ? 'default' : 'outline'}
              onClick={() => setActiveTab('execute')}
            >
              Execute Contract
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instantiate Tab */}
      {activeTab === 'instantiate' && (
        <Card>
          <CardHeader>
            <CardTitle>Instantiate New Contract</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Registry templates</label>
              <select
                value={registrySelection}
                onChange={(e) => {
                  const id = e.target.value;
                  setRegistrySelection(id);
                  setInstantiateTemplateSelection('');
                  const selected = registryContracts.find(c => c.id === id);
                  if (selected?.codeId) {
                    setSelectedCodeId(String(selected.codeId));
                  }
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2"
              >
                <option value="">Optional: pick a known contract...</option>
                {registryContracts.map((contract) => (
                  <option key={contract.id} value={contract.id} disabled={!contract.codeId}>
                    {contract.label} {contract.codeId ? `(Code ID: ${contract.codeId})` : '(codeId pending)'}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                Use the registry to auto-fill the Code ID when configured.
              </p>
            </div>

            {registrySelection && (
              <div>
                <label className="text-sm font-medium">Instantiate template</label>
                <select
                  value={instantiateTemplateSelection}
                  onChange={(e) => {
                    const tmpl = registryContracts
                      .find(c => c.id === registrySelection)?.instantiate
                      ?.find(t => t.name === e.target.value);
                    setInstantiateTemplateSelection(e.target.value);
                    if (tmpl) {
                      setInitMessage(JSON.stringify(tmpl.sample, null, 2));
                    }
                  }}
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                >
                  <option value="">Select init template...</option>
                  {registryContracts.find(c => c.id === registrySelection)?.instantiate?.map((tmpl) => (
                    <option key={tmpl.name} value={tmpl.name}>
                      {tmpl.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Prefills the init JSON using the selected template.
                </p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium">Select Code ID</label>
              <select
                value={selectedCodeId}
                onChange={(e) => setSelectedCodeId(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                disabled={availableCodes.length === 0 || isLoadingCodes}
              >
                <option value="">{isLoadingCodes ? 'Loading code IDs...' : 'Select code from chain...'}</option>
                {availableCodes.map((code) => (
                  <option key={code.codeId} value={code.codeId}>
                    Code ID: {code.codeId}{code.creator ? ` (creator: ${code.creator})` : ''}
                  </option>
                ))}
              </select>
              {availableCodes.length === 0 && !isLoadingCodes && (
                <p className="text-sm text-muted-foreground mt-1">
                  No code IDs available from node. Ensure there are uploaded codes on chain.
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">Contract Label (optional)</label>
              <Input
                placeholder="my-contract"
                value={contractLabel}
                onChange={(e) => setContractLabel(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Init Message (JSON)</label>
              <Textarea
                placeholder='{"count": 0}'
                value={initMessage}
                onChange={(e) => setInitMessage(e.target.value)}
                className="min-h-[120px] font-mono"
              />
            </div>

            <Button
              onClick={handleInstantiate}
              disabled={isProcessing || !selectedCodeId || !activeAddress}
              className="w-full"
            >
              {isProcessing ? 'Instantiating...' : 'Instantiate Contract'}
            </Button>

            {!activeAddress && (
              <p className="text-sm text-muted-foreground">
                Wallet required to instantiate contracts.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Execute Tab */}
      {activeTab === 'execute' && (
        <Card>
          <CardHeader>
            <CardTitle>Execute Contract Method</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Filter by Code ID (optional)</label>
              <select
                value={selectedExecCodeId}
                onChange={(e) => {
                  const code = e.target.value;
                  setSelectedExecCodeId(code);
                  setExecRegistrySelection('');
                  setExecTemplateSelection('');
                  setTemplateNeedsFunding(false);
                  setFundAmount('');
                  setFundDenom('');
                  loadContractsByCode(code);
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2"
              >
                <option value="">Select code (from chain)...</option>
                {availableCodes.map((code) => (
                  <option key={code.codeId} value={code.codeId}>
                    {code.codeId}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Select Contract</label>
              <select
                value={selectedContract}
                onChange={(e) => setSelectedContract(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                disabled={
                  !activeAddress ||
                  (combinedContracts.length === 0 && !isLoadingContracts && !isLoadingContractsByCode)
                }
              >
                <option value="">
                  {isLoadingContracts || isLoadingContractsByCode ? 'Loading contracts...' : 'Select contract...'}
                </option>
                {combinedContracts.map((contract) => (
                  <option key={contract.address} value={contract.address}>
                    {contract.address}{contract.label ? ` (${contract.label})` : ''}
                  </option>
                ))}
              </select>
              {!activeAddress && (
                <p className="text-sm text-muted-foreground mt-1">
                  Connect a wallet to list contracts.
                </p>
              )}
              {combinedContracts.length === 0 && activeAddress && !isLoadingContracts && !isLoadingContractsByCode && (
                <p className="text-sm text-muted-foreground mt-1">
                  No contracts found on-chain for this address. You can also instantiate to add one.
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">Exec templates (registry)</label>
              <select
                value={execRegistrySelection}
                onChange={(e) => {
                  const id = e.target.value;
                  setExecRegistrySelection(id);
                  setExecTemplateSelection('');
                  setTemplateNeedsFunding(false);
                  setFundAmount('');
                  setFundDenom('');
                  const selected = registryContracts.find(c => c.id === id);
                  if (selected?.codeId) {
                    const code = String(selected.codeId);
                    setSelectedExecCodeId(code);
                    loadContractsByCode(code);
                  }
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2"
              >
                <option value="">Optional: pick a contract to see methods...</option>
                {registryContracts.map((contract) => (
                  <option key={contract.id} value={contract.id}>
                    {contract.label} {contract.codeId ? `(Code ID: ${contract.codeId})` : ''}
                  </option>
                ))}
              </select>
              {execRegistrySelection && (
                <select
                  value={execTemplateSelection}
                  onChange={(e) => {
                    const name = e.target.value;
                    const tmpl = registryContracts
                      .find(c => c.id === execRegistrySelection)?.exec
                      ?.find(t => t.name === name);
                    setExecTemplateSelection(name);
                    setTemplateNeedsFunding(!!tmpl?.needFunding);
                    setFundAmount('');
                    if (tmpl?.needFunding) {
                      setFundDenom((current) => current || defaultDenom);
                    } else {
                      setFundDenom('');
                    }
                    if (tmpl) {
                      setExecuteMessage(JSON.stringify(tmpl.sample, null, 2));
                    }
                  }}
                  className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2"
                >
                  <option value="">Select method template...</option>
                  {registryContracts.find(c => c.id === execRegistrySelection)?.exec?.map((tmpl) => (
                    <option key={tmpl.name} value={tmpl.name}>
                      {tmpl.name}
                    </option>
                  ))}
                </select>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Pick a template to prefill the execute JSON.
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">Funds (optional)</label>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  placeholder="amount (e.g. 1000000)"
                  inputMode="decimal"
                  value={fundAmount}
                  onChange={(e) => setFundAmount(e.target.value)}
                />
                <Input
                  placeholder={defaultDenom || 'denom (e.g. upasg)'}
                  value={fundDenom}
                  onChange={(e) => setFundDenom(e.target.value)}
                />
              </div>
              <p className={`text-xs mt-1 ${templateNeedsFunding ? 'text-destructive' : 'text-muted-foreground'}`}>
                {templateNeedsFunding
                  ? 'This method requires funds. Set both amount and denom.'
                  : 'Optional funds to attach to the execute transaction.'}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">Execute Message (JSON)</label>
              <Textarea
                placeholder='{"get_count": {}}'
                value={executeMessage}
                onChange={(e) => setExecuteMessage(e.target.value)}
                className="min-h-[120px] font-mono"
              />
            </div>

            <Button
              onClick={handleExecute}
              disabled={isProcessing || !selectedContract || !activeAddress}
              className="w-full"
            >
              {isProcessing ? 'Executing...' : 'Execute Method'}
            </Button>

            {!activeAddress && (
              <p className="text-sm text-muted-foreground">
                Wallet required to execute contract methods.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Result Display */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle>
              {resultType === 'instantiate' ? 'Instantiate Result' : 'Execute Result'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {resultType === 'instantiate' && result.contract_address && (
                <div>
                  <label className="text-sm font-medium">Contract Address</label>
                  <div className="font-mono text-sm bg-muted p-2 rounded break-all">
                    {result.contract_address}
                  </div>
                </div>
              )}
              
              {result.txHash && (
                <div>
                  <label className="text-sm font-medium">Transaction Hash</label>
                  <div className="font-mono text-sm bg-muted p-2 rounded break-all">
                    {result.txHash}
                  </div>
                </div>
              )}
              
              <div>
                <label className="text-sm font-medium">Response Data</label>
                <pre className="bg-muted p-3 rounded text-sm overflow-auto max-h-96">
                  {formatJson(result)}
                </pre>
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  setResult(null);
                  setResultType(null);
                }}
              >
                Clear Result
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Existing Contracts (local cached) */}
      {chainContracts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Instantiated Contracts (local cache) ({chainContracts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {chainContracts.map((contract) => (
                <div key={contract.id} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-mono text-sm">{contract.address}</div>
                      <div className="text-sm text-muted-foreground">
                        Code ID: {contract.codeId} - Instantiated: {contract.instantiatedAt.toLocaleString()}
                      </div>
                      {contract.instantiateTxHash && (
                        <div className="text-sm text-muted-foreground break-all">
                          Tx: {contract.instantiateTxHash}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
