import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, computed, inject } from '@angular/core';
import { Chart, type ChartConfiguration, registerables } from 'chart.js';
import { UserService } from '../../../core/services/user.service';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements AfterViewInit, OnDestroy {
  @ViewChild('activityChart')
  private activityChart?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private readonly userService = inject(UserService);

  readonly users = this.userService.users;
  readonly metrics = computed(() => {
    const users = this.users();

    return [
      { label: 'Total Users', value: users.length, detail: '+12% this month' },
      { label: 'Active Sessions', value: users.filter((user) => user.status === 'Active').length, detail: '3 users online now' },
      { label: 'Pending Invites', value: users.filter((user) => user.status === 'Invited').length, detail: 'Awaiting onboarding' },
      { label: 'Admins', value: users.filter((user) => user.role === 'Admin').length, detail: 'Access reviewed weekly' },
    ];
  });

  readonly recentUsers = computed(() => this.users().slice(0, 4));

  ngAfterViewInit(): void {
    const canvas = this.activityChart?.nativeElement;

    if (!canvas) {
      return;
    }

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Platform Activity',
            data: [18, 24, 22, 31, 28, 34, 30],
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37, 99, 235, 0.12)',
            borderWidth: 3,
            fill: true,
            tension: 0.35,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { stepSize: 10 } },
        },
      },
    };

    this.chart = new Chart(canvas, config);
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
