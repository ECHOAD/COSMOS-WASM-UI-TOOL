// Polyfills for Node.js APIs in browser
import { Buffer } from 'buffer';
import process from 'process';

// Make Buffer available globally
window.Buffer = Buffer;
globalThis.Buffer = Buffer;

// Make process available globally
window.process = process;
globalThis.process = process;

export {};