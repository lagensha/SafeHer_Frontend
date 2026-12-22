import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import { Chatpage } from './chatpage';
import { ChatService } from '../../chat.service.ts';

describe('Chatpage', () => {
  let component: Chatpage;
  let fixture: ComponentFixture<Chatpage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Chatpage],
      providers: [
        provideRouter([]),
        {
          provide: ChatService,
          useValue: {
            connected: signal(false),
            message$: new Subject(),
            connect: () => {},
            disconnect: () => {},
            send: () => {},
            upload: () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Chatpage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should link Home to the configured landing route', () => {
    const homeLink = fixture.nativeElement.querySelector('.navbar-nav a') as HTMLAnchorElement;
    expect(homeLink.getAttribute('href')).toBe('/');
  });
});
