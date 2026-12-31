import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Client, IMessage } from '@stomp/stompjs';
import { Subject } from 'rxjs';

export interface Attachment {
  url: string;
  type: 'image' | 'video';
}

export interface ChatMessage {
  sender: string;
  content: string;
  attachments?: Attachment[];
  lastitude?: number;
  longitude?: number;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private http = inject(HttpClient);
  private messageSubject = new Subject<ChatMessage>();
  message$ = this.messageSubject.asObservable();
  connected = signal(false);

  private client = new Client({
    brokerURL: 'ws://localhost:8081/ws',
    reconnectDelay: 5000,
    onConnect: () => {
      this.connected.set(true);
      this.client.subscribe('/topic/messages', (m: IMessage) =>
        this.messageSubject.next(JSON.parse(m.body)),
      );
    },
    onWebSocketClose: () => this.connected.set(false),
  });

  connect() {
    if (!this.client.active) this.client.activate();
  }

  disconnect() {
    this.client.deactivate();
  }

  upload(files: File[]) {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    return this.http.post<Attachment[]>('http://localhost:8081/api/chat/upload', form);
  }

  send(message: ChatMessage) {
    this.client.publish({ destination: '/app/sendMessage', body: JSON.stringify(message) });
  }
}
