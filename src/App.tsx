import { ChainProfileProvider } from './hooks/useChainProfile';
import { WalletManagerProvider } from './hooks/useWalletManager';
import { ExtensionWalletProvider } from './hooks/useExtensionWallet.tsx';
import { WalletProvider } from './hooks/useWallet.tsx';
import { WasmArtifactsProvider } from './store/wasmArtifacts';
import { ContractsProvider } from './store/contracts';
import { AppContent } from './components/AppContent';

function App() {
  return (
    <ChainProfileProvider>
      <WalletManagerProvider>
        <ExtensionWalletProvider>
          <WalletProvider>
            <WasmArtifactsProvider>
              <ContractsProvider>
                <AppContent />
              </ContractsProvider>
            </WasmArtifactsProvider>
          </WalletProvider>
        </ExtensionWalletProvider>
      </WalletManagerProvider>
    </ChainProfileProvider>
  );
}

export default App;
