import type { ValidationResult } from '../types';

export function validateJson(jsonString: string): ValidationResult {
  if (!jsonString || jsonString.trim().length === 0) {
    return { isValid: false, error: 'JSON message is required' };
  }

  try {
    JSON.parse(jsonString);
    return { isValid: true };
  } catch (error) {
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Invalid JSON format',
    };
  }
}

export function validateWasmFile(file: File): ValidationResult {
  if (!file) {
    return { isValid: false, error: 'Please select a WASM file' };
  }

  // Check file extension
  if (!file.name.toLowerCase().endsWith('.wasm')) {
    return { isValid: false, error: 'File must have .wasm extension' };
  }

  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024; // 10MB in bytes
  if (file.size > maxSize) {
    return { 
      isValid: false, 
      error: 'File size must be less than 10MB' 
    };
  }

  // Check file size (min 1 byte)
  if (file.size === 0) {
    return { isValid: false, error: 'File cannot be empty' };
  }

  return { isValid: true };
}

export function validateUrl(url: string): ValidationResult {
  if (!url || url.trim().length === 0) {
    return { isValid: false, error: 'URL is required' };
  }

  try {
    new URL(url);
    return { isValid: true };
  } catch (error) {
    return { isValid: false, error: 'Invalid URL format' };
  }
}

export function validateCodeId(codeId: string): ValidationResult {
  if (!codeId || codeId.trim().length === 0) {
    return { isValid: false, error: 'Code ID is required' };
  }

  // Check if it's a positive integer
  const num = parseInt(codeId.trim(), 10);
  if (isNaN(num) || num <= 0) {
    return { isValid: false, error: 'Code ID must be a positive integer' };
  }

  return { isValid: true };
}

export function validateContractAddress(address: string): ValidationResult {
  if (!address || address.trim().length === 0) {
    return { isValid: false, error: 'Contract address is required' };
  }

  const trimmed = address.trim();
  
  // Basic validation - should start with a prefix and be reasonable length
  if (trimmed.length < 10 || trimmed.length > 100) {
    return { 
      isValid: false, 
      error: 'Contract address must be between 10 and 100 characters' 
    };
  }

  // Check for valid characters (alphanumeric and some special chars)
  if (!/^[a-zA-Z0-9]+$/.test(trimmed)) {
    return { 
      isValid: false, 
      error: 'Contract address contains invalid characters' 
    };
  }

  return { isValid: true };
}