import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface Lead {
  id: number; fullName: string; email: string; phone: string;
  serviceId: number | null; serviceName: string; budgetRange: string;
  message: string; preferredContact: string; isRead: boolean; submittedAt: string;
}

@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1 class="page-title">Leads</h1>
          <p class="page-subtitle">All contact form submissions.</p>
        </div>
        <div class="header-actions">
          <input type="search" class="search-input" [(ngModel)]="searchQuery" placeholder="Search name or email…" (input)="onSearch()" />
          <div class="filter-tabs">
            @for (f of statusFilters; track f.value) {
              <button class="filter-tab" [class.filter-tab--active]="statusFilter() === f.value" (click)="setStatusFilter(f.value)">{{ f.label }}</button>
            }
          </div>
          <button class="btn btn--ghost" (click)="exportCsv()">Export CSV</button>
        </div>
      </div>

      @if (loading()) {
        <div class="table-card">
          @for (i of [1,2,3,4,5]; track i) { <div class="skeleton-row"></div> }
        </div>
      } @else if (filteredLeads().length === 0) {
        <div class="empty-state">No leads found.</div>
      } @else {
        <div class="table-card">
          <table class="data-table">
            <thead>
              <tr>
                <th><input type="checkbox" (change)="toggleSelectAll($event)" /></th>
                <th>Name</th>
                <th>Email / Phone</th>
                <th>Service</th>
                <th>Budget</th>
                <th>Date</th>
                <th>Status</th>
                <th class="actions-col"></th>
              </tr>
            </thead>
            <tbody>
              @for (lead of filteredLeads(); track lead.id) {
                <tr
                  class="lead-row"
                  [class.lead-row--unread]="!lead.isRead"
                  (click)="openDetail(lead)"
                >
                  <td (click)="$event.stopPropagation()">
                    <input type="checkbox" [checked]="isSelected(lead.id)" (change)="toggleSelect(lead.id)" />
                  </td>
                  <td class="name-cell">{{ lead.fullName }}</td>
                  <td>
                    <div>{{ lead.email }}</div>
                    <div class="phone">{{ lead.phone }}</div>
                  </td>
                  <td>{{ lead.serviceName || '—' }}</td>
                  <td class="budget">{{ formatBudget(lead.budgetRange) }}</td>
                  <td class="date">{{ lead.submittedAt | date:'MMM d, yyyy' }}</td>
                  <td>
                    <span class="status-badge" [class.status-badge--unread]="!lead.isRead" [class.status-badge--read]="lead.isRead">
                      {{ lead.isRead ? 'Read' : 'Unread' }}
                    </span>
                  </td>
                  <td class="actions-cell" (click)="$event.stopPropagation()">
                    @if (!lead.isRead) {
                      <button class="action-btn" (click)="markRead(lead)" title="Mark as read">
                        <svg viewBox="0 0 20 20" fill="currentColor" width="16"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/></svg>
                      </button>
                    }
                    <button class="action-btn action-btn--danger" (click)="delete(lead)" title="Delete">
                      <svg viewBox="0 0 20 20" fill="currentColor" width="16"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>

          @if (selectedIds().size > 0) {
            <div class="bulk-bar">
              <span>{{ selectedIds().size }} selected</span>
              <button class="btn btn--ghost btn--sm" (click)="bulkMarkRead()">Mark Read</button>
              <button class="btn btn--danger btn--sm" (click)="bulkDelete()">Delete</button>
            </div>
          }

          @if (totalPages() > 1) {
            <div class="pagination">
              <button class="page-btn" [disabled]="page() === 1" (click)="changePage(page() - 1)">‹</button>
              <span class="page-info">{{ page() }} / {{ totalPages() }}</span>
              <button class="page-btn" [disabled]="page() === totalPages()" (click)="changePage(page() + 1)">›</button>
            </div>
          }
        </div>
      }
    </div>

    <!-- Detail slide-over -->
    @if (selectedLead()) {
      <div class="backdrop" (click)="closeDetail()"></div>
      <aside class="slide-over">
        <div class="slide-over__header">
          <h2 class="slide-over__title">Lead Detail</h2>
          <button class="slide-over__close" (click)="closeDetail()">✕</button>
        </div>
        <div class="slide-over__body">
          <div class="detail-section">
            <h3>Contact</h3>
            <dl>
              <dt>Name</dt><dd>{{ selectedLead()!.fullName }}</dd>
              <dt>Email</dt><dd><a [href]="'mailto:' + selectedLead()!.email">{{ selectedLead()!.email }}</a></dd>
              <dt>Phone</dt><dd>{{ selectedLead()!.phone }}</dd>
              <dt>Preferred Contact</dt><dd>{{ selectedLead()!.preferredContact }}</dd>
            </dl>
          </div>
          <div class="detail-section">
            <h3>Project</h3>
            <dl>
              <dt>Service</dt><dd>{{ selectedLead()!.serviceName || '—' }}</dd>
              <dt>Budget</dt><dd>{{ formatBudget(selectedLead()!.budgetRange) }}</dd>
              <dt>Submitted</dt><dd>{{ selectedLead()!.submittedAt | date:'MMM d, yyyy, h:mm a' }}</dd>
            </dl>
          </div>
          <div class="detail-section">
            <h3>Message</h3>
            <p class="lead-message">{{ selectedLead()!.message }}</p>
          </div>
          @if (!selectedLead()!.isRead) {
            <button class="btn btn--primary btn--full" (click)="markRead(selectedLead()!); closeDetail()">Mark as Read</button>
          }
        </div>
      </aside>
    }
  `,
  styles: [`
    .page-shell { padding: 1.5rem 2rem; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: #111; margin: 0 0 0.25rem; }
    .page-subtitle { font-size: 0.875rem; color: #6b7280; margin: 0; }
    .header-actions { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }

    .search-input { padding: 0.4rem 0.75rem; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.875rem; outline: none; }
    .search-input:focus { border-color: #003c52; }

    .filter-tabs { display: flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
    .filter-tab { padding: 0.4rem 0.875rem; font-size: 0.8rem; font-weight: 600; color: #6b7280; background: #fff; border: none; cursor: pointer; }
    .filter-tab--active { background: #003c52; color: #fff; }

    .btn { padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; border: 1px solid transparent; }
    .btn--primary { background: #003c52; color: #fff; }
    .btn--ghost { background: #fff; border-color: #e5e7eb; color: #374151; }
    .btn--danger { background: #dc2626; color: #fff; }
    .btn--sm { padding: 0.3rem 0.75rem; font-size: 0.75rem; }
    .btn--full { width: 100%; margin-top: 1rem; }

    .skeleton-row { height: 48px; background: #e5e7eb; border-radius: 4px; margin: 3px 0; animation: shimmer 1.5s infinite; }
    @keyframes shimmer { 0%,100%{opacity:1} 50%{opacity:.5} }

    .table-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { padding: 0.625rem 0.875rem; text-align: left; font-size: 0.72rem; font-weight: 700; color: #6b7280; text-transform: uppercase; background: #f9fafb; border-bottom: 1px solid #e5e7eb; }
    .data-table td { padding: 0.625rem 0.875rem; border-bottom: 1px solid #f3f4f6; vertical-align: middle; font-size: 0.825rem; }
    .data-table tbody tr:last-child td { border-bottom: none; }

    .lead-row { cursor: pointer; transition: background 0.1s; }
    .lead-row:hover { background: #f5f8ff; }
    .lead-row--unread { background: #fafbff; }
    .lead-row--unread .name-cell { font-weight: 700; }
    .lead-row--unread td:first-child { border-left: 3px solid #003c52; }

    .phone { font-size: 0.75rem; color: #9ca3af; }
    .budget { white-space: nowrap; }
    .date { white-space: nowrap; color: #6b7280; }

    .status-badge { padding: 0.2rem 0.5rem; border-radius: 999px; font-size: 0.68rem; font-weight: 700; }
    .status-badge--unread { background: #dbeafe; color: #1d4ed8; }
    .status-badge--read { background: #f3f4f6; color: #6b7280; }

    .actions-col { width: 80px; }
    .actions-cell { display: flex; gap: 0.25rem; }
    .action-btn { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 5px; border: 1px solid #e5e7eb; background: #fff; color: #374151; cursor: pointer; }
    .action-btn:hover { background: #f3f4f6; }
    .action-btn--danger:hover { background: #fef2f2; color: #dc2626; border-color: #fca5a5; }

    .bulk-bar { display: flex; align-items: center; gap: 0.75rem; padding: 0.625rem 1rem; background: #eff6ff; border-top: 1px solid #bfdbfe; font-size: 0.8rem; color: #1d4ed8; font-weight: 600; }

    .pagination { display: flex; align-items: center; justify-content: center; gap: 0.75rem; padding: 0.75rem; border-top: 1px solid #f3f4f6; }
    .page-btn { width: 28px; height: 28px; border: 1px solid #e5e7eb; border-radius: 6px; background: #fff; cursor: pointer; }
    .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .page-info { font-size: 0.8rem; color: #6b7280; }

    .empty-state { padding: 3rem; text-align: center; background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; color: #6b7280; }

    /* Slide-over */
    .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 40; }
    .slide-over {
      position: fixed; top: 0; right: 0; bottom: 0; width: 480px; max-width: 100vw;
      background: #fff; z-index: 50;
      box-shadow: -4px 0 20px rgba(0,0,0,.12);
      display: flex; flex-direction: column;
    }
    .slide-over__header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid #e5e7eb; }
    .slide-over__title { font-size: 1.1rem; font-weight: 700; margin: 0; }
    .slide-over__close { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #6b7280; }
    .slide-over__body { flex: 1; overflow-y: auto; padding: 1.5rem; }

    .detail-section { margin-bottom: 1.5rem; }
    .detail-section h3 { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin: 0 0 0.75rem; }
    dl { display: grid; grid-template-columns: 140px 1fr; gap: 0.5rem 1rem; font-size: 0.875rem; }
    dt { font-weight: 600; color: #374151; }
    dd { color: #111; margin: 0; word-break: break-word; }
    dd a { color: #003c52; }
    .lead-message { font-size: 0.875rem; color: #374151; line-height: 1.7; white-space: pre-wrap; margin: 0; }
  `],
})
export class LeadsComponent implements OnInit {
  private http = inject(HttpClient);
  private api  = environment.apiUrl;

  loading      = signal(true);
  allLeads     = signal<Lead[]>([]);
  statusFilter = signal('');
  selectedLead = signal<Lead | null>(null);
  selectedIds  = signal<Set<number>>(new Set());
  page         = signal(1);
  totalItems   = signal(0);
  pageSize     = 10;
  searchQuery  = '';

  totalPages = () => Math.ceil(this.totalItems() / this.pageSize) || 1;

  statusFilters = [
    { label: 'All', value: '' },
    { label: 'Unread', value: 'unread' },
    { label: 'Read', value: 'read' },
  ];

  filteredLeads = () => {
    const q = this.searchQuery.toLowerCase();
    if (!q) return this.allLeads();
    return this.allLeads().filter(l => l.fullName.toLowerCase().includes(q) || l.email.toLowerCase().includes(q));
  };

  ngOnInit(): void { this.load(); }

  setStatusFilter(v: string): void {
    this.statusFilter.set(v);
    this.page.set(1);
    this.load();
  }

  onSearch(): void { /* filteredLeads() is computed on the fly */ }

  changePage(p: number): void { this.page.set(p); this.load(); }

  load(): void {
    this.loading.set(true);
    const params = new URLSearchParams({ page: String(this.page()), pageSize: String(this.pageSize) });
    if (this.statusFilter()) params.set('status', this.statusFilter());
    this.http.get<{ data: Lead[]; pagination: any }>(`${this.api}/admin/leads?${params}`)
      .subscribe({
        next: res => {
          this.allLeads.set(res.data);
          this.totalItems.set(res.pagination?.totalItems ?? res.data.length);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  openDetail(lead: Lead): void {
    this.selectedLead.set(lead);
    if (!lead.isRead) this.markRead(lead);
  }
  closeDetail(): void { this.selectedLead.set(null); }

  markRead(lead: Lead): void {
    this.allLeads.update(list => list.map(l => l.id === lead.id ? { ...l, isRead: true } : l));
    this.http.patch(`${this.api}/admin/leads/${lead.id}/read`, { isRead: true }).subscribe();
  }

  delete(lead: Lead): void {
    if (!confirm(`Delete lead from "${lead.fullName}"?`)) return;
    this.http.delete(`${this.api}/admin/leads/${lead.id}`)
      .subscribe({ next: () => { this.allLeads.update(l => l.filter(x => x.id !== lead.id)); this.closeDetail(); } });
  }

  toggleSelect(id: number): void {
    const set = new Set(this.selectedIds());
    if (set.has(id)) set.delete(id); else set.add(id);
    this.selectedIds.set(set);
  }

  isSelected(id: number): boolean { return this.selectedIds().has(id); }

  toggleSelectAll(e: Event): void {
    const checked = (e.target as HTMLInputElement).checked;
    this.selectedIds.set(checked ? new Set(this.allLeads().map(l => l.id)) : new Set());
  }

  bulkMarkRead(): void {
    const ids = [...this.selectedIds()];
    ids.forEach(id => {
      const lead = this.allLeads().find(l => l.id === id);
      if (lead && !lead.isRead) this.markRead(lead);
    });
    this.selectedIds.set(new Set());
  }

  bulkDelete(): void {
    const ids = [...this.selectedIds()];
    if (!confirm(`Delete ${ids.length} leads?`)) return;
    ids.forEach(id => this.http.delete(`${this.api}/admin/leads/${id}`).subscribe());
    this.allLeads.update(l => l.filter(x => !ids.includes(x.id)));
    this.selectedIds.set(new Set());
  }

  exportCsv(): void {
    const params = this.statusFilter() ? `?status=${this.statusFilter()}` : '';
    window.open(`${this.api}/admin/leads/export${params}`, '_blank');
  }

  formatBudget(b: string): string {
    const m: Record<string, string> = { 'under-1k': '<$1K', '1k-5k': '$1K–$5K', '5k-10k': '$5K–$10K', '10k-25k': '$10K–$25K', '25k-plus': '$25K+', 'discuss': 'Let\'s discuss' };
    return m[b] ?? b;
  }
}
