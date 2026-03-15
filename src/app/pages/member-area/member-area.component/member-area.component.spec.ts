import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MemberAreaComponent } from './member-area.component';

describe('MemberAreaComponent', () => {
  let component: MemberAreaComponent;
  let fixture: ComponentFixture<MemberAreaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberAreaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MemberAreaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
