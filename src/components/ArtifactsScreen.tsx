import React, { useState, useRef } from 'react';
import { useWasmArtifacts } from '../store/wasmArtifacts';
import { useChainProfile } from '../hooks/useChainProfile';
import { useWallet } from '../hooks/useWallet.tsx';
import { useExtensionWallet } from '../hooks/useExtensionWallet.tsx';
import { useNodeClient } from '../hooks/useNodeClient';
import { useToast } from '../hooks/useToast';
import { validateWasmFile } from '../utils/validation';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function ArtifactsScreen() {
  const { artifacts, addArtifact, updateArtifact, getArtifactsByChain } = useWasmArtifacts();
  const { activeChain } = useChainProfile();
  const { wallet } = useWallet();
  const { isConnected: isExtensionConnected, address: extensionAddress } = useExtensionWallet();
  const { uploadCode } = useNodeClient();
  const { addToast } = useToast();
  
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const chainArtifacts = getArtifactsByChain(activeChain.id);

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const validation = validateWasmFile(file);
    
    if (!validation.isValid) {
      addToast('error', 'Invalid file', validation.error);
      return;
    }

    // Create SHA-256 hash (simplified version)
    const reader = new FileReader();
    reader.onload = (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      const hash = createSimpleHash(arrayBuffer);
      
      addArtifact({
        name: file.name,
        file,
        size: file.size,
        hash,
        uploadStatus: 'pending',
        chainId: activeChain.id,
      });

      addToast('success', 'Artifact added', `${file.name} ready for upload`);
    };
    reader.readAsArrayBuffer(file);
  };

  const activeAddress = isExtensionConnected ? extensionAddress : wallet?.address;

  const handleUploadToNode = async (artifactId: string) => {
    if (!activeAddress) {
      addToast('error', 'Wallet required', 'Please connect or import a wallet first');
      return;
    }

    const artifact = artifacts.find(a => a.id === artifactId);
    if (!artifact) return;
    if (!artifact.file) {
      addToast('error', 'Missing file', 'This artifact was restored without the original file. Please re-add it to upload.');
      return;
    }

    setIsUploading(true);
    updateArtifact(artifactId, { uploadStatus: 'uploading' });

    try {
      const reader = new FileReader();

      reader.onerror = () => {
        const msg = 'Failed to read the WASM file';
        updateArtifact(artifactId, { uploadStatus: 'error', error: msg });
        addToast('error', 'File read error', msg);
        setIsUploading(false);
      };

      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          if (!arrayBuffer || arrayBuffer.byteLength === 0) {
            throw new Error('File is empty or could not be read');
          }

          const result = await uploadCode(arrayBuffer, activeAddress);

          updateArtifact(artifactId, {
            uploadStatus: 'uploaded',
            codeId: result.code_id,
            uploadedAt: new Date(),
          });

          addToast(
            'success',
            'Upload successful',
            `Code ID: ${result.code_id}${result.txHash ? ` • Tx: ${result.txHash}` : ''}`
          );
        } catch (error) {
          console.error('Artifact upload error:', error);
          const errorMsg = error instanceof Error ? error.message : 'Upload failed';
          updateArtifact(artifactId, {
            uploadStatus: 'error',
            error: errorMsg,
          });
          addToast('error', 'Upload failed', errorMsg);
        } finally {
          setIsUploading(false);
        }
      };

      reader.readAsArrayBuffer(artifact.file);
    } catch (error) {
      console.error('Artifact upload setup error:', error);
      const errorMsg = error instanceof Error ? error.message : 'Upload failed';
      updateArtifact(artifactId, {
        uploadStatus: 'error',
        error: errorMsg,
      });
      addToast('error', 'Upload failed', errorMsg);
      setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const formatFileSize = (bytes: number = 0): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-gray-100 text-gray-800',
      uploading: 'bg-yellow-100 text-yellow-800',
      uploaded: 'bg-green-100 text-green-800',
      error: 'bg-red-100 text-red-800',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || colors.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Simple hash function for demonstration (replace with proper SHA-256 in production)
  const createSimpleHash = (arrayBuffer: ArrayBuffer): string => {
    const uint8Array = new Uint8Array(arrayBuffer);
    let hash = '';
    for (let i = 0; i < Math.min(8, uint8Array.length); i++) {
      hash += uint8Array[i].toString(16).padStart(2, '0');
    }
    return hash;
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle>Upload WASM Artifact</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="space-y-4">
              <div className="text-4xl">WASM</div>
              <div>
                <p className="text-lg font-medium">Drop WASM file here or click to browse</p>
                <p className="text-sm text-muted-foreground">Supports .wasm files up to 10MB</p>
              </div>
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
              >
                Select File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".wasm"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
              />
            </div>
          </div>
          
          {!activeAddress && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> You need to import a wallet before uploading artifacts to the node.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Artifacts List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Artifacts ({chainArtifacts.length}) - {activeChain.displayName}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chainArtifacts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">:)</div>
              <p>No artifacts uploaded yet for this chain</p>
            </div>
          ) : (
            <div className="space-y-4">
              {chainArtifacts.map((artifact) => (
                <div key={artifact.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium">{artifact.name}</h4>
                        {getStatusBadge(artifact.uploadStatus)}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Size: {artifact.size ? formatFileSize(artifact.size) : 'Unknown'} | 
                        Hash: {artifact.hash ?? 'N/A'} | 
                        Chain: {activeChain.displayName}
                      </div>
                      {artifact.codeId && (
                        <div className="text-sm text-green-600 mt-1">
                          Code ID: {artifact.codeId}
                        </div>
                      )}
                      {artifact.error && (
                        <div className="text-sm text-red-600 mt-1">
                          Error: {artifact.error}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      {artifact.uploadStatus === 'pending' && (
                        <Button
                          onClick={() => handleUploadToNode(artifact.id)}
                          disabled={isUploading }
                          size="sm"
                        >
                          Upload to Node
                        </Button>
                      )}
                      {artifact.uploadStatus === 'uploading' && (
                        <Button disabled size="sm">
                          Uploading...
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
