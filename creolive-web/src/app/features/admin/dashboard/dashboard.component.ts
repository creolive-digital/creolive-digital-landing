import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { LucideAngularModule, Briefcase, Image, FileText, Inbox, Plus } from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response.model';

interface RecentLead {
  id: number;
  fullName: string;
  email: string;
  service?: string;
  isRead: boolean;
  submittedAt: string;
}

interface DashboardData {
  totalServices: number;
  totalPortfolio: number;
  totalBlogPosts: number;
  unreadLeads: number;
  recentLeads: RecentLead[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe, LucideAngularModule],
  template: `
    <div class="dashboard">

      <!-- Stats row -->
      <div class="stats-grid">
        @if (loading()) {
          @for (_ of [1,2,3,4]; track $index) {
            <div class="stat-card stat-card--skeleton">
              <div class="skeleton skeleton--icon"></div>
              <div class="skeleton skeleton--num"></div>
              <div class="skeleton skeleton--label"></div>
            </div>
          }
        } @else if (data()) {
          <div class="stat-card stat-card--teal">
            <div class="stat-card__icon"><lucide-icon [img]="BriefcaseIcon" size="22" /></div>
            <div class="stat-card__value">{{ data()!.totalServices }}</div>
            <div class="stat-card__label">Services</div>
          </div>
          <div class="stat-card stat-card--blue">
            <div class="stat-card__icon"><lucide-icon [img]="ImageIcon" size="22" /></div>
            <div class="stat-card__value">{{ data()!.totalPortfolio }}</div>
            <div class="stat-card__label">Portfolio Items</div>
          </div>
          <div class="stat-card stat-card--purple">
            <div class="stat-card__icon"><lucide-icon [img]="FileTextIcon" size="22" /></div>
            <div class="stat-card__value">{{ data()!.totalBlogPosts }}</div>
            <div class="stat-card__label">Blog Posts</div>
          </div>
          <div class="stat-card" [class.stat-card--red]="data()!.unreadLeads > 0" [class.stat-card--gray]="data()!.unreadLeads === 0">
            <div class="stat-card__icon">
              <lucide-icon [img]="InboxIcon" size="22" />
              @if (data()!.unreadLeads > 0) {
                <span class="stat-card__badge">{{ data()!.unreadLeads }}</span>
              }
            </div>
            <div class="stat-card__value">{{ data()!.unreadLeads }}</div>
            <div class="stat-card__label">Unread Leads</div>
          </div>
        }
      </div>

      <!-- Quick actions -->
      <div class="section">
        <h2 class="section__title">Quick Actions</h2>
        <div class="quick-actions">
          <a routerLink="/admin/services/new" class="qa-btn">
            <lucide-icon [img]="PlusIcon" size="16" aria-hidden="true" />
            Add Service
          </a>
          <a routerLink="/admin/portfolio/new" class="qa-btn">
            <lucide-icon [img]="PlusIcon" size="16" aria-hidden="true" />
            Add Portfolio Item
          </a>
          <a routerLink="/admin/blog/new" class="qa-btn">
            <lucide-icon [img]="PlusIcon" size="16" aria-hidden="true" />
            Write Blog Post
          </a>
        </div>
      </div>

      <!-- Recent leads table -->
      <div class="section">
        <div class="section__header">
          <h2 class="section__title">Recent Leads</h2>
          <a routerLink="/admin/leads" class="section__link">View All Leads →</a>
        </div>

        @if (loading()) {
          <div class="table-skeleton">
            @for (_ of [1,2,3,4,5]; track $index) {
              <div class="skeleton skeleton--row"></div>
            }
          </div>
        } @else if (data()?.recentLeads?.length) {
          <div class="table-wrap">
            <table class="leads-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (lead of data()!.recentLeads; track lead.id) {
                  <tr
                    class="leads-table__row"
                    [class.leads-table__row--unread]="!lead.isRead"
                    (click)="goToLead(lead.id)"
                    [routerLink]="'/admin/leads/' + lead.id"
                    role="link"
                    tabindex="0"
                  >
                    <td class="leads-table__name">{{ lead.fullName }}</td>
                    <td class="leads-table__email">{{ lead.email }}</td>
                    <td>{{ lead.service ?? '—' }}</td>
                    <td>{{ lead.submittedAt | date:'MMM d, y' }}</td>
                    <td>
                      @if (!lead.isRead) {
                        <span class="badge badge--new">New</span>
                      } @else {
                        <span class="badge badge--read">Read</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="empty-state">No leads yet.</p>
        }
      </div>

    </div>
  `,
  styles: [`
    .dashboard { display: flex; flex-direction: column; gap: 2rem; }

    /* ── Stats grid ─────────────────────────────────────────────────────── */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
    }

    .stat-card {
      background: var(--bg-surface, #fff);
      border: 1px solid var(--border-color, #e2e5ea);
      border-radius: 12px;
      padding: 1.3rem 1.5rem;
      position: relative;
      box-shadow: 0 1px 3px rgba(0,0,0,.05);
    }

    .stat-card__icon {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 0.85rem;
      position: relative;
    }
    .stat-card--teal  .stat-card__icon { background: rgba(0,180,216,.12); color: #00b4d8; }
    .stat-card--blue  .stat-card__icon { background: rgba(59,130,246,.12); color: #3b82f6; }
    .stat-card--purple .stat-card__icon { background: rgba(139,92,246,.12); color: #8b5cf6; }
    .stat-card--red   .stat-card__icon { background: rgba(220,38,38,.12);  color: #dc2626; }
    .stat-card--gray  .stat-card__icon { background: rgba(107,114,128,.1); color: #6b7280; }

    .stat-card__badge {
      position: absolute;
      top: -4px;
      right: -4px;
      background: #dc2626;
      color: #fff;
      font-size: 0.65rem;
      font-weight: 700;
      border-radius: 999px;
      min-width: 18px;
      height: 18px;
      padding: 0 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-card__value {
      font-size: 1.9rem;
      font-weight: 800;
      color: var(--text-primary, #111318);
      line-height: 1;
      margin-bottom: 0.35rem;
    }
    .stat-card__label {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary, #6b7280);
    }

    /* ── Skeleton ───────────────────────────────────────────────────────── */
    .skeleton {
      background: linear-gradient(90deg, var(--border-color, #e5e7eb) 25%, #f3f4f6 50%, var(--border-color, #e5e7eb) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
      border-radius: 6px;
    }
    @keyframes shimmer { to { background-position: -200% 0; } }
    .stat-card--skeleton { min-height: 110px; }
    .skeleton--icon { width: 44px; height: 44px; border-radius: 10px; margin-bottom: 0.85rem; }
    .skeleton--num  { width: 60px; height: 28px; margin-bottom: 0.4rem; }
    .skeleton--label { width: 90px; height: 14px; }
    .skeleton--row  { height: 44px; margin-bottom: 8px; border-radius: 8px; }

    /* ── Section ────────────────────────────────────────────────────────── */
    .section {
      background: var(--bg-surface, #fff);
      border: 1px solid var(--border-color, #e2e5ea);
      border-radius: 12px;
      padding: 1.5rem;
    }
    .section__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    .section__title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-primary, #111318);
      margin: 0 0 1rem;
    }
    .section__header .section__title { margin: 0; }
    .section__link {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-primary, #00b4d8);
      text-decoration: none;
    }
    .section__link:hover { text-decoration: underline; }

    /* ── Quick actions ──────────────────────────────────────────────────── */
    .quick-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .qa-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.55rem 1rem;
      background: var(--bg-page, #f0f2f5);
      border: 1px solid var(--border-color, #e2e5ea);
      border-radius: 8px;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-primary, #111318);
      text-decoration: none;
      transition: background .15s, border-color .15s;
    }
    .qa-btn:hover {
      background: var(--color-primary, #00b4d8);
      border-color: var(--color-primary, #00b4d8);
      color: #fff;
    }

    /* ── Leads table ────────────────────────────────────────────────────── */
    .table-wrap { overflow-x: auto; }
    .leads-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.82rem;
    }
    .leads-table th {
      text-align: left;
      padding: 0.5rem 0.75rem;
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--text-secondary, #6b7280);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid var(--border-color, #e2e5ea);
    }
    .leads-table__row {
      border-bottom: 1px solid var(--border-color, #f0f1f3);
      cursor: pointer;
      transition: background .1s;
    }
    .leads-table__row:hover { background: var(--bg-page, #f5f8ff); }
    .leads-table__row--unread { background: rgba(0,180,216,.04); }
    .leads-table__row:focus-visible { outline: 2px solid var(--color-primary, #00b4d8); }
    .leads-table td { padding: 0.65rem 0.75rem; color: var(--text-primary, #111318); }
    .leads-table__email { color: var(--text-secondary, #6b7280); font-size: 0.78rem; }
    .leads-table__name { font-weight: 600; }

    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
    }
    .badge--new  { background: rgba(220,38,38,.1);  color: #dc2626; }
    .badge--read { background: rgba(107,114,128,.1); color: #6b7280; }

    .empty-state {
      font-size: 0.85rem;
      color: var(--text-secondary, #6b7280);
      padding: 1rem 0;
    }
    .table-skeleton { display: flex; flex-direction: column; gap: 8px; }
  `],
})
export class DashboardComponent implements OnInit {
  private readonly http = inject(HttpClient);

  protected readonly BriefcaseIcon = Briefcase;
  protected readonly ImageIcon = Image;
  protected readonly FileTextIcon = FileText;
  protected readonly InboxIcon = Inbox;
  protected readonly PlusIcon = Plus;

  readonly loading = signal(true);
  readonly data = signal<DashboardData | null>(null);

  ngOnInit(): void {
    this.http
      .get<ApiResponse<DashboardData>>(`${environment.apiUrl}/admin/dashboard`)
      .subscribe({
        next: res => {
          this.data.set(res.success ? (res.data ?? null) : null);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  goToLead(_id: number): void {
    // Handled by routerLink on the tr element
  }
}
