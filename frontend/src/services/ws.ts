import { Client } from '@stomp/stompjs';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';

const isLoopbackUrl = (url: string): boolean => /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url.trim());

const shouldUsePageOriginInDev = (): boolean => {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return false;
  }
  const pageHost = window.location.hostname;
  const pageOnLoopback = pageHost === 'localhost' || pageHost === '127.0.0.1';
  if (pageOnLoopback) {
    return false;
  }
  return !API_BASE_URL || isLoopbackUrl(API_BASE_URL);
};

const resolveWsUrl = (): string => {
  if (shouldUsePageOriginInDev()) {
    return window.location.origin.replace(/^http/i, 'ws');
  }
  if (API_BASE_URL) {
    return API_BASE_URL.replace(/^http/i, 'ws');
  }
  return window.location.origin.replace(/^http/i, 'ws');
};

export const createChatClient = (token: string): Client => {
  const client = new Client({
    brokerURL: `${resolveWsUrl()}/ws/chat?token=${token}`,
    reconnectDelay: 5000,
    heartbeatIncoming: 20000,
    heartbeatOutgoing: 10000,
  });
  return client;
};
