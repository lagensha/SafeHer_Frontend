import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription } from 'rxjs';
import { ChatMessage, ChatService } from '../../chat.service.ts';

@Component({
  selector: 'app-chatpage',
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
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

  @ViewChild('video') videoRef!: ElementRef<HTMLVideoElement>;
  private stream?: MediaStream;
  private sub?: Subscription;

  constructor(private chatService: ChatService) {}

  ngOnInit() {
    // this.chatService.connect();
    this.sub = this.chatService.message$.subscribe(
    (message: ChatMessage) => {
      this.messages.push(message);
    }
  );
   this.chatService.connect();
}

  
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.processFile(input.files[0]);
    }
    input.value = ''; // same photo aye select karanna puluwan wenna
  }

  
  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragging = true;
  }
  onDragLeave(e: DragEvent) {
    e.preventDefault();
    this.isDragging = false;
  }
  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging = false;
    const file = e.dataTransfer?.files?.[0];
    if (file) this.processFile(file);
  }

  
  async openCamera() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: true });
      this.videoRef.nativeElement.srcObject = this.stream;
      this.cameraOpen = true;
    } catch {
      alert('Camera access denied or not available');
    }
  }

  capturePhoto() {
    const video = this.videoRef.nativeElement;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    this.resizeImage(canvas.toDataURL('image/jpeg'));
    this.closeCamera();
  }

  closeCamera() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.cameraOpen = false;
  }


  private processFile(file: File) {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.resizeImage(reader.result as string);
    reader.readAsDataURL(file);
  }

  private resizeImage(dataUrl: string) {
    const img = new Image();
    img.onload = () => {
      const maxSize = 800;
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      this.selectedImage = canvas.toDataURL('image/jpeg', 0.7);
    };
    img.src = dataUrl;
  }

  removeImage() {
    this.selectedImage = null;
  }

  send() {
    if (!this.sender.trim()) return;
    if (!this.content.trim() && !this.selectedImage) return;
    this.chatService.send({
      sender: this.sender,
      content: this.content,
      image: this.selectedImage ?? undefined,
    });
    this.content = '';
    this.selectedImage = null;
  }

  ngOnDestroy() {
    this.closeCamera();
    this.sub?.unsubscribe();
    this.chatService.disconnect();
  }
}