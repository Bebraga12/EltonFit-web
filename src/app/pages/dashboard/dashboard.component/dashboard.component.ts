import { Component, inject, signal } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly api = inject(ApiService);
  summary = signal<any | null>(null);

  ngOnInit(): void {
    this.api.adminDashboardSummary().subscribe((data) => this.summary.set(data));
  }
}
