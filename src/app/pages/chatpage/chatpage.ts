import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatMessage } from '../../chat.service.ts';
import { Subscription } from 'rxjs';
import { ChatService } from '../../chat.service.ts';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [CommonModule, FormsModule,FormsModule,RouterLink, RouterLinkActive],
  selector: 'app-chatpage',
  styleUrl: './chatpage.css',
  templateUrl: './chatpage.html',
})

export class Chatpage implements OnInit, OnDestroy {
  messages: ChatMessage[] = [];
  sender = '';
  content = '';
  selectedImage: string | null = null;
  isDragging = false;
  cameraOpen = false;
  private sub?: Subscription;
  
  @ViewChild('video') videoRef!: ElementRef<HTMLVideoElement>;
  private stream?: MediaStream;
  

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
