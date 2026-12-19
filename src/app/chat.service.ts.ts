import {Injectable} from '@angular/core';
import {Client,IMessage} from '@stomp/stompjs';
import {Subject} from 'rxjs';

export interface ChatMessage{
    sender: string;
    content: string;
}
@Injectable({ providedIn: 'root' })
export class ChatService{
    readonly client = new Client();
    private messageSubject = new Subject<ChatMessage>();
    message$ = this.messageSubject.asObservable();
}