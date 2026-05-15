import type { ApiContract } from '../shared/types';

declare global {
  interface Window {
    cliboard: ApiContract;
  }
}

export {};
