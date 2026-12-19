import { TestBed } from '@angular/core/testing';
import { ChatServiceTs } from './chat.service.ts';

describe('ChatServiceTs', () => {
  let service: ChatServiceTs;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChatServiceTs);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
