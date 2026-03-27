import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { LucideAngularModule, Plus, Pencil, Trash2, GripVertical } from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response.model';
import { ToastService } from '../../../core/services/toast.service';
import { ImageInputComponent } from '../../../shared/components/image-input/image-input.component';

interface ServiceItem {
  id: number;
  title: string;
  description: string;
  iconClass: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [ReactiveFormsModule, DragDropModule, LucideAngularModule, SlicePipe, ImageInputComponent],
  template: `
    @if (panelOpen()) {
      <div class="panel-backdrop" (click)="closePanel()"></div>
    }

    <div class="sm">
      <!-- Header -->
      <div class="sm__header">
        <p class="sm__count">{{ items().length }} service(s)</p>
        <button class="btn btn--primary" (click)="openAdd()">
          <lucide-icon [img]="PlusIcon" size="16" aria-hidden="true" />
          Add Service
        </button>
      </div>

      <!-- Table -->
      <div class="sm__table-wrap">
        @if (loading()) {
          <div class="skeleton-list">
            @for (_ of [1,2,3,4]; track $index) { <div class="skeleton-row"></div> }
          </div>
        } @else if (!items().length) {
          <div class="empty-state">
            <p>No services yet.</p>
            <button class="btn btn--primary" (click)="openAdd()">
              <lucide-icon [img]="PlusIcon" size="16" /> Add First Service
            </button>
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th class="th-drag"></th>
                <th>Title</th>
                <th>Icon</th>
                <th>Active</th>
                <th>Sort</th>
                <th></th>
              </tr>
            </thead>
            <tbody cdkDropList (cdkDropListDropped)="onDrop($event)">
              @for (item of items(); track item.id) {
                <tr cdkDrag class="data-row">
                  <td class="td-drag" cdkDragHandle>
                    <lucide-icon [img]="GripIcon" size="16" aria-hidden="true" />
                  </td>
                  <td>
                    <div class="title-cell">
                      @if (item.imageUrl) {
                        <img [src]="item.imageUrl" [alt]="item.title" class="thumb" />
                      }
                      <div>
                        <div class="title-cell__name">{{ item.title }}</div>
                        @if (item.description) {
                          <div class="title-cell__desc">{{ item.description | slice:0:60 }}{{ item.description.length > 60 ? '…' : '' }}</div>
                        }
                      </div>
                    </div>
                  </td>
                  <td class="td-mono">{{ item.iconClass || '—' }}</td>
                  <td>
                    <button
                      class="toggle"
                      [class.toggle--on]="item.isActive"
                      (click)="toggleActive(item)"
                      [attr.aria-checked]="item.isActive"
                      role="switch"
                      [attr.aria-label]="item.isActive ? 'Deactivate' : 'Activate'"
                    >
                      <span class="toggle__thumb"></span>
                    </button>
                  </td>
                  <td class="td-mono">{{ item.sortOrder }}</td>
                  <td class="td-actions">
                    <button class="icon-btn" (click)="openEdit(item)" aria-label="Edit">
                      <lucide-icon [img]="PencilIcon" size="15" aria-hidden="true" />
                    </button>
                    <button class="icon-btn icon-btn--danger" (click)="confirmDelete(item)" aria-label="Delete">
                      <lucide-icon [img]="Trash2Icon" size="15" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>

    <!-- Slide-over -->
    <aside class="slide-panel" [class.slide-panel--open]="panelOpen()" role="dialog" aria-modal="true">
      <div class="slide-panel__header">
        <h2 class="slide-panel__title">{{ editingItem() ? 'Edit Service' : 'Add Service' }}</h2>
        <button class="slide-panel__close" (click)="closePanel()" aria-label="Close">✕</button>
      </div>

      <form [formGroup]="form" (ngSubmit)="saveItem()" class="slide-panel__body">
        <div class="field">
          <label class="field__label">Title <span class="req">*</span></label>
          <input type="text" class="field__input" [class.field__input--error]="f['title'].invalid && f['title'].touched"
            formControlName="title" placeholder="e.g. Web Design" maxlength="80" />
          <span class="field__hint">{{ form.controls['title'].value?.length ?? 0 }}/80</span>
          @if (f['title'].invalid && f['title'].touched) {
            <span class="field__error" role="alert">Title is required (max 80 chars).</span>
          }
        </div>

        <div class="field">
          <label class="field__label">Description</label>
          <textarea class="field__input field__textarea" formControlName="description"
            placeholder="Short description…" maxlength="500" rows="3"></textarea>
          <span class="field__hint">{{ form.controls['description'].value?.length ?? 0 }}/500</span>
        </div>

        <div class="field">
          <label class="field__label">Icon Class</label>
          <input type="text" class="field__input" formControlName="iconClass" placeholder="e.g. Monitor" />
          <span class="field__hint">Lucide icon name</span>
        </div>

        <div class="field">
          <label class="field__label">Image</label>
          <app-image-input formControlName="imageUrl" />
        </div>

        <div class="field">
          <label class="field__label">Sort Order</label>
          <input type="number" class="field__input" formControlName="sortOrder" min="1" />
        </div>

        <div class="field field--row">
          <span class="field__label">Active</span>
          <button type="button" class="toggle" [class.toggle--on]="form.controls['isActive'].value"
            (click)="form.controls['isActive'].setValue(!form.controls['isActive'].value)"
            [attr.aria-checked]="form.controls['isActive'].value" role="switch">
            <span class="toggle__thumb"></span>
          </button>
        </div>

        <div class="slide-panel__footer">
          <button type="button" class="btn btn--ghost" (click)="closePanel()">Cancel</button>
          <button type="submit" class="btn btn--primary" [disabled]="saving()">
            {{ saving() ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </form>
    </aside>
  `,
  styles: [`
    .sm { display: flex; flex-direction: column; gap: 1rem; }
    .sm__header {
      display: flex; align-items: center; justify-content: space-between;
      background: var(--bg-surface,#fff); border: 1px solid var(--border-color,#e2e5ea);
      border-radius: 12px; padding: 1rem 1.25rem;
    }
    .sm__count { font-size: 0.82rem; color: var(--text-secondary,#6b7280); margin: 0; }

    .sm__table-wrap {
      background: var(--bg-surface,#fff); border: 1px solid var(--border-color,#e2e5ea);
      border-radius: 12px; overflow: hidden;
    }

    .data-table { width: 100%; border-collapse: collapse; }
    .data-table thead { border-bottom: 1px solid var(--border-color,#e2e5ea); }
    .data-table th {
      padding: 0.6rem 1rem; font-size: 0.72rem; font-weight: 700;
      color: var(--text-secondary,#6b7280); text-transform: uppercase;
      letter-spacing: 0.05em; text-align: left;
    }
    .th-drag { width: 40px; }
    .data-row { border-bottom: 1px solid var(--border-color,#f0f1f3); transition: background .1s; }
    .data-row:last-child { border-bottom: none; }
    .data-row:hover { background: var(--bg-page,#f5f8ff); }
    .data-table td { padding: 0.75rem 1rem; font-size: 0.82rem; color: var(--text-primary,#111318); vertical-align: middle; }

    .td-drag { cursor: grab; color: var(--text-secondary,#9ca3af); width: 40px; }
    .td-mono { font-family: 'Consolas',monospace; font-size: 0.75rem; color: var(--text-secondary,#6b7280); }
    .td-actions { display: flex; gap: 0.25rem; align-items: center; }

    .title-cell { display: flex; align-items: center; gap: 0.75rem; }
    .thumb { width: 36px; height: 36px; object-fit: cover; border-radius: 6px; flex-shrink: 0; border: 1px solid var(--border-color,#e2e5ea); }
    .title-cell__name { font-weight: 600; }
    .title-cell__desc { font-size: 0.75rem; color: var(--text-secondary,#6b7280); margin-top: 2px; }

    .icon-btn {
      width: 30px; height: 30px; border-radius: 6px;
      background: transparent; border: 1px solid transparent;
      color: var(--text-secondary,#6b7280); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: background .15s, color .15s;
    }
    .icon-btn:hover { background: var(--bg-page,#f0f2f5); color: var(--text-primary,#111318); }
    .icon-btn--danger:hover { background: rgba(220,38,38,.08); color: #dc2626; }

    .toggle {
      width: 44px; height: 24px; border-radius: 999px;
      border: 1px solid var(--border-color,#e2e5ea);
      background: var(--border-color,#e5e7eb);
      cursor: pointer; position: relative; padding: 0;
      transition: background .2s, border-color .2s;
    }
    .toggle--on { background: var(--color-primary,#00b4d8); border-color: var(--color-primary,#00b4d8); }
    .toggle__thumb {
      position: absolute; top: 2px; left: 2px;
      width: 18px; height: 18px; border-radius: 50%; background: #fff;
      transition: transform .2s;
    }
    .toggle--on .toggle__thumb { transform: translateX(20px); }

    .btn {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 0.55rem 1rem; border-radius: 8px;
      font-size: 0.84rem; font-weight: 600; cursor: pointer;
      transition: background .15s, opacity .15s;
    }
    .btn:disabled { opacity: .5; cursor: not-allowed; }
    .btn--primary {
      background: var(--color-primary,#00b4d8); border: 1px solid var(--color-primary,#00b4d8); color: #fff;
    }
    .btn--primary:hover:not(:disabled) { background: #009bbf; }
    .btn--ghost {
      background: transparent; border: 1px solid var(--border-color,#e2e5ea);
      color: var(--text-secondary,#6b7280);
    }
    .btn--ghost:hover { background: var(--bg-page,#f0f2f5); }

    .skeleton-list { display: flex; flex-direction: column; gap: 1px; padding: 0.5rem; }
    .skeleton-row {
      height: 54px; border-radius: 8px;
      background: linear-gradient(90deg, var(--border-color,#e5e7eb) 25%,#f3f4f6 50%,var(--border-color,#e5e7eb) 75%);
      background-size: 200% 100%; animation: shimmer 1.4s infinite;
    }
    @keyframes shimmer { to { background-position: -200% 0; } }

    .empty-state { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 3rem; text-align: center; }
    .empty-state p { font-size: 0.9rem; color: var(--text-secondary,#6b7280); }

    .drag-placeholder-row { height: 54px; background: var(--bg-page,#f5f8ff); }
    .cdk-drag-preview td { padding: 0; }

    .panel-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 299; }

    .slide-panel {
      position: fixed; top: 0; right: 0; height: 100vh;
      width: min(520px, 100vw);
      background: var(--bg-surface,#fff); border-left: 1px solid var(--border-color,#e2e5ea);
      box-shadow: -8px 0 32px rgba(0,0,0,.12); z-index: 300;
      display: flex; flex-direction: column;
      transform: translateX(100%);
      transition: transform .3s cubic-bezier(0.4,0,0.2,1);
    }
    .slide-panel--open { transform: translateX(0); }

    .slide-panel__header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color,#e2e5ea);
    }
    .slide-panel__title { font-size: 1rem; font-weight: 700; color: var(--text-primary,#111318); margin: 0; }
    .slide-panel__close {
      background: transparent; border: none; color: var(--text-secondary,#6b7280);
      cursor: pointer; font-size: 1rem; padding: 4px 8px; border-radius: 6px;
    }
    .slide-panel__body { flex: 1; display: flex; flex-direction: column; padding: 1.5rem; gap: 1.25rem; overflow-y: auto; }
    .slide-panel__footer {
      display: flex; gap: 0.75rem; justify-content: flex-end;
      margin-top: auto; padding-top: 1rem;
      border-top: 1px solid var(--border-color,#e2e5ea);
    }

    .field { display: flex; flex-direction: column; gap: 0.4rem; }
    .field--row { flex-direction: row; align-items: center; justify-content: space-between; }
    .field__label { font-size: 0.82rem; font-weight: 600; color: var(--text-primary,#111318); }
    .req { color: #dc2626; }
    .field__input {
      padding: 0.6rem 0.85rem; border: 1px solid var(--border-color,#e2e5ea);
      border-radius: 8px; font-size: 0.85rem;
      color: var(--text-primary,#111318); background: var(--bg-surface,#fff);
      outline: none; transition: border-color .15s;
    }
    .field__input:focus { border-color: var(--color-primary,#00b4d8); }
    .field__input--error { border-color: #dc2626; }
    .field__textarea { resize: vertical; font-family: inherit; }
    .field__hint { font-size: 0.72rem; color: var(--text-secondary,#9ca3af); }
    .field__error { font-size: 0.75rem; color: #dc2626; }
  `],
})
export class ServicesComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  protected readonly PlusIcon = Plus;
  protected readonly PencilIcon = Pencil;
  protected readonly Trash2Icon = Trash2;
  protected readonly GripIcon = GripVertical;

  readonly items       = signal<ServiceItem[]>([]);
  readonly loading     = signal(true);
  readonly saving      = signal(false);
  readonly panelOpen   = signal(false);
  readonly editingItem = signal<ServiceItem | null>(null);

  readonly form = this.fb.group({
    title:       ['', [Validators.required, Validators.maxLength(80)]],
    description: ['', [Validators.maxLength(500)]],
    iconClass:   [''],
    imageUrl:    [''],
    sortOrder:   [1],
    isActive:    [true],
  });

  get f() { return this.form.controls; }

  ngOnInit(): void { this.loadItems(); }

  loadItems(): void {
    this.loading.set(true);
    this.http.get<ApiResponse<ServiceItem[]>>(`${environment.apiUrl}/admin/services`).subscribe({
      next: res => { this.items.set(res.data ?? []); this.loading.set(false); },
      error: () => { this.toast.error('Error', 'Failed to load services.'); this.loading.set(false); },
    });
  }

  openAdd(): void {
    this.editingItem.set(null);
    const maxOrder = Math.max(0, ...this.items().map(i => i.sortOrder));
    this.form.reset({ title: '', description: '', iconClass: '', imageUrl: '', sortOrder: maxOrder + 1, isActive: true });
    this.panelOpen.set(true);
  }

  openEdit(item: ServiceItem): void {
    this.editingItem.set(item);
    this.form.reset({ title: item.title, description: item.description, iconClass: item.iconClass, imageUrl: item.imageUrl, sortOrder: item.sortOrder, isActive: item.isActive });
    this.panelOpen.set(true);
  }

  closePanel(): void { this.panelOpen.set(false); this.editingItem.set(null); }

  saveItem(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const body = this.form.value;
    const editing = this.editingItem();
    this.saving.set(true);

    const req$ = editing
      ? this.http.put<ApiResponse<ServiceItem>>(`${environment.apiUrl}/admin/services/${editing.id}`, body)
      : this.http.post<ApiResponse<ServiceItem>>(`${environment.apiUrl}/admin/services`, body);

    req$.subscribe({
      next: () => {
        this.toast.success('Saved', editing ? 'Service updated.' : 'Service added.');
        this.saving.set(false);
        this.closePanel();
        this.loadItems();
      },
      error: () => { this.toast.error('Error', 'Failed to save.'); this.saving.set(false); },
    });
  }

  toggleActive(item: ServiceItem): void {
    const newVal = !item.isActive;
    this.items.update(arr => arr.map(i => i.id === item.id ? { ...i, isActive: newVal } : i));
    this.http.patch<ApiResponse<object>>(`${environment.apiUrl}/admin/services/${item.id}/active`, { isActive: newVal }).subscribe({
      error: () => {
        this.items.update(arr => arr.map(i => i.id === item.id ? { ...i, isActive: item.isActive } : i));
        this.toast.error('Error', 'Failed to update.');
      },
    });
  }

  confirmDelete(item: ServiceItem): void {
    if (!confirm(`Delete "${item.title}"?`)) return;
    this.http.delete<ApiResponse<object>>(`${environment.apiUrl}/admin/services/${item.id}`).subscribe({
      next: () => { this.toast.success('Deleted', `"${item.title}" removed.`); this.loadItems(); },
      error: () => this.toast.error('Error', 'Failed to delete.'),
    });
  }

  onDrop(event: CdkDragDrop<ServiceItem[]>): void {
    const arr = [...this.items()];
    moveItemInArray(arr, event.previousIndex, event.currentIndex);
    this.items.set(arr);
    this.http.put<ApiResponse<object>>(`${environment.apiUrl}/admin/services/reorder`, { ids: arr.map(i => i.id) }).subscribe({
      error: () => { this.toast.error('Error', 'Failed to save order.'); this.loadItems(); },
    });
  }
}
