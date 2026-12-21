import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatMessage } from '../../chat.service.ts';
import { Subscription } from 'rxjs';
import { ChatService } from '../../chat.service.ts';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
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
  send() {
    if (!this.sender.trim() || (!this.content.trim() && !this.selectedImage)) return;
    this.chatService.send({
      sender: this.sender,
      content: this.content,
      ...(this.selectedImage ? { image: this.selectedImage } : {}),
    });
    this.content = '';
    this.removeImage();
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files[0];
    if (file?.type.startsWith('image/')) this.loadImage(file);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file?.type.startsWith('image/')) this.loadImage(file);
    input.value = '';
  }

  private loadImage(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') this.selectedImage = reader.result;
    };
    reader.onerror = () => console.error('Unable to read the selected image.', reader.error);
    reader.readAsDataURL(file);
  }

  removeImage() {
    this.selectedImage = null;
  }

  async openCamera() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: true });
      this.cameraOpen = true;
      this.videoRef.nativeElement.srcObject = this.stream;
      await this.videoRef.nativeElement.play();
    } catch (error) {
      this.closeCamera();
      console.error('Unable to access the camera.', error);
    }
  }

  capturePhoto() {
    const video = this.videoRef.nativeElement;
    if (!video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      console.error('Unable to capture a photo from the camera.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    this.selectedImage = canvas.toDataURL('image/jpeg');
    this.closeCamera();
  }

  closeCamera() {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
    if (this.videoRef) this.videoRef.nativeElement.srcObject = null;
    this.cameraOpen = false;
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    this.closeCamera();
    this.chatService.disconnect();
  }
}
