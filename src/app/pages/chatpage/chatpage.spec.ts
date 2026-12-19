import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Chatpage } from './chatpage';

describe('Chatpage', () => {
  let component: Chatpage;
  let fixture: ComponentFixture<Chatpage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Chatpage],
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
