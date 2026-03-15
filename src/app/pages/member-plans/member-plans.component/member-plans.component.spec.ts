import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MemberPlansComponent } from './member-plans.component';

describe('MemberPlansComponent', () => {
  let component: MemberPlansComponent;
  let fixture: ComponentFixture<MemberPlansComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberPlansComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MemberPlansComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
