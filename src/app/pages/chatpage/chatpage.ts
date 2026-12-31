import { Component, ElementRef, Injector, OnDestroy, OnInit, ViewChild, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom, Subscription } from 'rxjs';
import { ChatMessage, ChatService } from '../../chat.service.ts';

interface Pending {
  file: File;
  preview: string;
  isVideo: boolean;
}

const MAX_FILES = 10;
const MAX_SIZE = 50 * 1024 * 1024;

@Component({
  selector: 'app-chatpage',
  imports: [FormsModule, RouterLink, RouterLinkActive],
  styleUrl: './chatpage.css',
  templateUrl: './chatpage.html',
})
export class Chatpage implements OnInit, OnDestroy {
  chat = inject(ChatService);
  private injector = inject(Injector);

  // signals: value eka wenas wena gaman screen eka update wenawa
  messages = signal<ChatMessage[]>([]);
  pending = signal<Pending[]>([]);
  sender = signal('');
  content = signal('');
  error = signal('');
  sending = signal(false);
  isDragging = signal(false);
  cameraOpen = signal(false);

  @ViewChild('video') videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('box') boxRef!: ElementRef<HTMLElement>;
  private stream?: MediaStream;
  private sub?: Subscription;

  ngOnInit() {
    const savedName = localStorage.getItem('safeher-chat-name');
    if (savedName) this.sender.set(savedName);
    this.sub = this.chat.message$.subscribe((m) => {
      this.messages.update((list) => [...list, m]);
      afterNextRender(() => this.scrollDown(), { injector: this.injector });
    });
    this.chat.connect();
  }

  scrollDown() {
    const box = this.boxRef?.nativeElement;
    if (box) box.scrollTop = box.scrollHeight;
  }

  setSender(value: string) {
    this.sender.set(value);
    const name = value.trim();
    if (name) localStorage.setItem('safeher-chat-name', name);
    else localStorage.removeItem('safeher-chat-name');
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.addFiles(Array.from(input.files ?? []));
    input.value = '';
  }

  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(e: DragEvent) {
    const box = e.currentTarget as HTMLElement;
    if (!box.contains(e.relatedTarget as Node)) this.isDragging.set(false);
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging.set(false);
    this.addFiles(Array.from(e.dataTransfer?.files ?? []));
  }

  private addFiles(files: File[]) {
    this.error.set('');
    for (const file of files) {
      const isVideo = file.type.startsWith('video/');
      if (!isVideo && !file.type.startsWith('image/')) {
        this.error.set('Only photos and videos can be added.');
      } else if (file.size > MAX_SIZE) {
        this.error.set(`${file.name} is larger than 50 MB.`);
      } else if (this.pending().length >= MAX_FILES) {
        this.error.set(`You can send up to ${MAX_FILES} files at once.`);
      } else {
        const item = { file, isVideo, preview: URL.createObjectURL(file) };
        this.pending.update((list) => [...list, item]);
      }
    }
  }

  remove(item: Pending) {
    URL.revokeObjectURL(item.preview);
    this.pending.update((list) => list.filter((p) => p !== item));
  }

  clearPending() {
    this.pending().forEach((item) => URL.revokeObjectURL(item.preview));
    this.pending.set([]);
  }

  async openCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.error.set('Camera access is not supported by this browser.');
      return;
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      this.error.set('');
      this.videoRef.nativeElement.srcObject = this.stream;
      this.cameraOpen.set(true);
    } catch {
      this.error.set('Camera is blocked or not available. Check browser permissions.');
    }
  }

  capturePhoto() {
    const video = this.videoRef.nativeElement;
    if (!video.videoWidth || !video.videoHeight) {
      this.error.set('The camera is still starting. Please try again.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) this.addFiles([new File([blob], 'camera.jpg', { type: 'image/jpeg' })]);
    }, 'image/jpeg', 0.85);
    this.closeCamera();
  }

  closeCamera() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.cameraOpen.set(false);
  }

  async send() {
    const sender = this.sender().trim();
    const content = this.content().trim();
    const items = this.pending();
    if (this.sending()) return;
    if (!sender) return this.error.set('Enter your name first.');
    if (!content && !items.length) return;
    if (!this.chat.connected()) return this.error.set('Not connected yet. Try again in a moment.');

    this.sending.set(true);
    this.error.set('');
    try {
      const attachments = items.length
        ? await firstValueFrom(this.chat.upload(items.map((p) => p.file)))
        : [];
      this.chat.send({ sender, content, attachments });
      this.content.set('');
      items.forEach((p) => this.remove(p));
    } catch {
      this.error.set('Could not send. Check the files and try again.');
    } finally {
      this.sending.set(false);
    }
    try{
      const attachments = items.length
        ? await firstValueFrom(this.chat.upload(items.map((p) => p.file)))
        : [];
        const coords = await this.getLocation();
        this.chat.send({
          sender,
          content,
          attachments,
          lastitude: coords?.latitude,
          longitude: coords?.longitude 
        });
        if(!coords) this.error.set('Sent WITHOUT your location. Please allow location access.');
        this.content.set('');
        items.forEach((p) => this.remove(p));
    }catch{
      this.error.set('Could not send. Check the files and try again.');
    }
  }

  ngOnDestroy() {
    this.closeCamera();
    this.pending().forEach((p) => URL.revokeObjectURL(p.preview));
    this.sub?.unsubscribe();
    this.chat.disconnect();
  }

  private getLocation(): Promise<GeolocationCoordinates | null>{
    return new Promise((resolve)=>{
      if(!navigator.geolocation)
        return resolve(null);
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve(pos.coords),
          () => resolve(null),
          {enableHighAccuracy: true, timeout:8000, maximumAge: 10000}
        ); 
    });
  }
}

