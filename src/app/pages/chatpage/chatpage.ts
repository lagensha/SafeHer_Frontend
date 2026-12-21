import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ChatMessage } from '../../chat.service.ts';
import { Subscription } from 'rxjs';
import { ChatService } from '../../chat.service.ts';

@Component({
  imports: [RouterLink, RouterLinkActive, FormsModule],
  selector: 'app-chatpage',
  styleUrl: './chatpage.css',
  templateUrl: './chatpage.html',
})

export class Chatpage implements OnInit, OnDestroy {
  messages: ChatMessage[] = [];
  sender = '';
  content = '';
  private sub?: Subscription;
  
  constructor(private chatService: ChatService) {}

  ngOnInit() {
    this.chatService.connect();
    this.sub = this.chatService.message$.subscribe((message) => {
      this.messages.push(message);
    });
  }

   send(){
    if(!this.sender.trim() || !this.content.trim()) return;
    this.chatService.send({sender: this.sender, content: this.content});
    this.content = '';
   }

   ngOnDestroy() {
    this.sub?.unsubscribe();
    this.chatService.disconnect();
   }
}
