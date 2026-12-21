import {Injectable} from '@angular/core';
import {Client,IMessage, StompSubscription} from '@stomp/stompjs';
import {Subject} from 'rxjs';

export interface ChatMessage{
    sender: string;
    content: string;
    image?: string;
}

@Injectable({ providedIn: 'root' })
export class ChatService{
    private client: Client;
    private subscription?:StompSubscription;
    private messageSubject = new Subject<ChatMessage>();
    message$ = this.messageSubject.asObservable();

    constructor(){
        this.client= new Client({
            brokerURL: 'ws://localhost:8081/ws',
            reconnectDelay: 5000,
            splitLargeFrames: true,
            onConnect: ()=>{
                this.subscription?.unsubscribe();
                this.subscription = this.client.subscribe('/topic/messages', (message: IMessage)=>{
                    this.messageSubject.next(JSON.parse(message.body));
                });
            },
    });
 }

 connect(){
    if(!this.client.active) this.client.activate();
 }

 disconnect(){
    this.client.deactivate();
}
 send(message: ChatMessage){
    this.client.publish({
        destination: '/app/sendMessage',
        body: JSON.stringify(message),
    });
 }
}