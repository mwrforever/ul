import { Client } from '@stomp/stompjs';

export const createChatClient = (token: string): Client => {
  const client = new Client({
    brokerURL: `ws://localhost:8080/ws/chat?token=${token}`,
    reconnectDelay: 5000,
    heartbeatIncoming: 20000,
    heartbeatOutgoing: 10000,
  });
  return client;
};
