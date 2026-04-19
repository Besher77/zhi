interface MoyasarConfig {
  element: string | Element;
  amount: number;
  currency: string;
  description: string;
  publishable_api_key: string;
  callback_url: string;
  methods?: string[];
  metadata?: Record<string, string | number>;
  on_initiating?: () => void;
  on_completed?: (payment: MoyasarPayment) => void;
  on_failed?: (payment: MoyasarPayment, error: string) => void;
}

interface MoyasarPayment {
  id: string;
  status: string;
  amount: number;
  currency: string;
  description: string;
}

declare global {
  interface Window {
    Moyasar?: {
      init: (config: MoyasarConfig) => void;
    };
  }
}

export {};
