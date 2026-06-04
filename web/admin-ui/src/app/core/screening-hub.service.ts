import { Injectable, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';

export interface LiveScreeningEvent {
  screeningId: string;
  paymentId: string;
  outcome: string;
  riskScore: number;
  reasonCodes: string[];
  latencyMs: number;
  completedAt: string;
}

@Injectable({ providedIn: 'root' })
export class ScreeningHubService {
  private hub?: signalR.HubConnection;
  readonly events = signal<LiveScreeningEvent[]>([]);

  async connect(): Promise<void> {
    if (this.hub) return;
    this.hub = new signalR.HubConnectionBuilder()
      .withUrl('/hubs/screening')
      .withAutomaticReconnect()
      .build();

    this.hub.on('ScreeningCompleted', (evt: LiveScreeningEvent) => {
      this.events.update((list) => [evt, ...list].slice(0, 50));
    });

    await this.hub.start();
  }

  async disconnect(): Promise<void> {
    await this.hub?.stop();
    this.hub = undefined;
  }
}
