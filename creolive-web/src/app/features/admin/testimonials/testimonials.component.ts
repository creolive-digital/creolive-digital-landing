import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { LucideAngularModule, Plus, Pencil, Trash2, GripVertical, Star } from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response.model';
import { ToastService } from '../../../core/services/toast.service';

interface Testimonial {
  id: number;
  clientName: string;
  company: string;
  message: string;
  rating: number;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [ReactiveFormsModule, DragDropModule, LucideAngularModule],
  template: `
    @if (panelOpen()) {
      <div class="panel-backdrop" (click)="closePanel()"></div>
    }

    <div class="tm">
      <div class="tm__header">
        <p class="tm__count">{{ items().length }} testimonial(s)</p>
        <button class="btn btn--primary" (click)="openAdd()">
          <lucide-icon [img]="PlusIcon" size="16" aria-hidden="true" />
          Add Testimonial
        </button>
      </div>

      @if (loading()) {
        <div class="skeleton-list">
          @for (_ of [1,2,3]; track $index) { <div class="skeleton-row"></div> }
        </div>
      } @else if (!items().length) {
        <div class="empty-state"><p>No testimonials yet.</p></div>
      } @else {
        <div class="tm-list" cdkDropList (cdkDropListDropped)="onDrop($event)">
          @for (item of items(); track item.id) {
            <div class="tm-row" cdkDrag>
              <div class="tm-row__drag" cdkDragHandle>
                <lucide-icon [img]="GripIcon" size="16" aria-hidden="true" />
              </div>

              @if (item.imageUrl) {
                <img [src]="item.imageUrl" [alt]="item.clientName" class="tm-row__avatar" />
              } @else {
                <div class="tm-row__initials">{{ item.clientName.charAt(0) }}</div>
              }

              <div class="tm-row__info">
                <span class="tm-row__name">{{ item.clientName }}</span>
                @if (item.company) {
                  <span class="tm-row__company">{{ item.company }}</span>
                }
                <div class="stars stars--sm">
                  @for (s of [1,2,3,4,5]; track s) {
                    <span class="star" [class.star--filled]="s <= item.rating">★</span>
                  }
                </div>
              </div>

              <div class="tm-row__actions">
                <button
                  class="toggle toggle--sm"
                  [class.toggle--on]="item.isActive"
                  (click)="toggleActive(item)"
                  [attr.aria-checked]="item.isActive"
                  [attr.aria-label]="item.isActive ? 'Deactivate' : 'Activate'"
                  role="switch"
                >
                  <span class="toggle__thumb"></span>
                </button>
                <button class="icon-btn" (click)="openEdit(item)" aria-label="Edit">
                  <lucide-icon [img]="PencilIcon" size="15" aria-hidden="true" />
                </button>
                <button class="icon-btn icon-btn--danger" (click)="confirmDelete(item)" aria-label="Delete">
                  <lucide-icon [img]="Trash2Icon" size="15" aria-hidden="true" />
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>

    <aside class="slide-panel" [class.slide-panel--open]="panelOpen()" role="dialog" aria-modal="true">
      <div class="slide-panel__header">
        <h2 class="slide-panel__title">{{ editingItem() ? 'Edit Testimonial' : 'Add Testimonial' }}</h2>
        <button class="slide-panel__close" (click)="closePanel()" aria-label="Close">✕</button>
      </div>

      <form [formGroup]="form" (ngSubmit)="saveItem()" class="slide-panel__body">
        <div class="field">
          <label class="field__label">Client Name <span class="req">*</span></label>
          <input type="text" class="field__input" [class.field__input--error]="f['clientName'].invalid && f['clientName'].touched"
            formControlName="clientName" maxlength="100" />
        </div>

        <div class="field">
          <label class="field__label">Company</label>
          <input type="text" class="field__input" formControlName="company" maxlength="100" />
        </div>

        <div class="field">
          <label class="field__label">Message <span class="req">*</span></label>
          <textarea class="field__input field__textarea" formControlName="message" rows="4" maxlength="600"
            [class.field__input--error]="f['message'].invalid && f['message'].touched"></textarea>
          <span class="field__hint">{{ form.controls['message'].value?.length ?? 0 }}/600</span>
        </div>

        <div class="field">
          <label class="field__label">Rating</label>
          <div class="star-picker" role="group" aria-label="Rating">
            @for (s of [1,2,3,4,5]; track s) {
              <button
                type="button"
                class="star-picker__star"
                [class.star-picker__star--filled]="s <= (hoverRating() || form.controls['rating'].value || 0)"
                (click)="form.controls['rating'].setValue(s)"
                (mouseenter)="hoverRating.set(s)"
                (mouseleave)="hoverRating.set(0)"
                [attr.aria-label]="s + ' star'"
              >★</button>
            }
          </div>
        </div>

        <div class="field">
          <label class="field__label">Client Image URL</label>
          <input type="text" class="field__input" formControlName="imageUrl" placeholder="/uploads/..." />
          @if (form.controls['imageUrl'].value) {
            <img [src]="form.controls['imageUrl'].value" alt="Preview" class="avatar-preview" />
          }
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
          <button type="submit" class="btn btn--primary" [disabled]="saving()">{{ saving() ? 'Saving…' : 'Save' }}</button>
        </div>
      </form>
    </aside>
  `,
  styles: [`
    .tm { display: flex; flex-direction: column; gap: 1rem; }
    .tm__header {
      display: flex; align-items: center; justify-content: space-between;
      background: var(--bg-surface,#fff); border: 1px solid var(--border-color,#e2e5ea);
      border-radius: 12px; padding: 1rem 1.25rem;
    }
    .tm__count { font-size: 0.82rem; color: var(--text-secondary,#6b7280); margin: 0; }

    .tm-list { background: var(--bg-surface,#fff); border: 1px solid var(--border-color,#e2e5ea); border-radius: 12px; overflow: hidden; }
    .tm-row {
      display: flex; align-items: center; gap: 0.85rem;
      padding: 0.9rem 1.25rem; border-bottom: 1px solid var(--border-color,#f0f1f3);
      background: var(--bg-surface,#fff);
    }
    .tm-row:last-child { border-bottom: none; }
    .tm-row:hover { background: var(--bg-page,#f5f8ff); }

    .tm-row__drag { color: var(--text-secondary,#9ca3af); cursor: grab; flex-shrink: 0; }
    .tm-row__avatar { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; flex-shrink: 0; border: 2px solid var(--border-color,#e2e5ea); }
    .tm-row__initials {
      width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0;
      background: var(--color-primary,#00b4d8); color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem; font-weight: 700;
    }

    .tm-row__info { flex: 1; min-width: 0; }
    .tm-row__name { font-size: 0.88rem; font-weight: 600; color: var(--text-primary,#111318); display: block; }
    .tm-row__company { font-size: 0.75rem; color: var(--text-secondary,#6b7280); display: block; }

    .stars { display: flex; gap: 1px; }
    .stars--sm { margin-top: 3px; font-size: 0.85rem; }
    .star { color: var(--border-color,#d1d5db); }
    .star--filled { color: #eab308; }

    .tm-row__actions { display: flex; align-items: center; gap: 0.35rem; flex-shrink: 0; }

    .icon-btn {
      width: 30px; height: 30px; border-radius: 6px;
      background: transparent; border: 1px solid transparent;
      color: var(--text-secondary,#6b7280); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: background .15s;
    }
    .icon-btn:hover { background: var(--bg-page,#f0f2f5); color: var(--text-primary,#111318); }
    .icon-btn--danger:hover { background: rgba(220,38,38,.08); color: #dc2626; }

    .toggle {
      width: 44px; height: 24px; border-radius: 999px;
      border: 1px solid var(--border-color,#e2e5ea);
      background: var(--border-color,#e5e7eb);
      cursor: pointer; position: relative; padding: 0;
      transition: background .2s;
    }
    .toggle--on { background: var(--color-primary,#00b4d8); border-color: var(--color-primary,#00b4d8); }
    .toggle__thumb { position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform .2s; }
    .toggle--on .toggle__thumb { transform: translateX(20px); }
    .toggle--sm { width: 36px; height: 20px; }
    .toggle--sm .toggle__thumb { width: 14px; height: 14px; }
    .toggle--sm.toggle--on .toggle__thumb { transform: translateX(16px); }

    .btn {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 0.55rem 1rem; border-radius: 8px;
      font-size: 0.84rem; font-weight: 600; cursor: pointer;
    }
    .btn:disabled { opacity: .5; cursor: not-allowed; }
    .btn--primary { background: var(--color-primary,#00b4d8); border: 1px solid var(--color-primary,#00b4d8); color: #fff; }
    .btn--primary:hover:not(:disabled) { background: #009bbf; }
    .btn--ghost { background: transparent; border: 1px solid var(--border-color,#e2e5ea); color: var(--text-secondary,#6b7280); }
    .btn--ghost:hover { background: var(--bg-page,#f0f2f5); }

    .skeleton-list { display: flex; flex-direction: column; gap: 8px; }
    .skeleton-row {
      height: 70px; border-radius: 8px;
      background: linear-gradient(90deg, var(--border-color,#e5e7eb) 25%,#f3f4f6 50%,var(--border-color,#e5e7eb) 75%);
      background-size: 200% 100%; animation: shimmer 1.4s infinite;
    }
    @keyframes shimmer { to { background-position: -200% 0; } }
    .empty-state { display: flex; justify-content: center; padding: 2rem; }
    .empty-state p { font-size: 0.9rem; color: var(--text-secondary,#6b7280); }

    .cdk-drag-preview { background: var(--bg-surface,#fff); border: 1px solid var(--color-primary,#00b4d8); border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,.15); display: flex; align-items: center; gap: 0.85rem; padding: 0.9rem 1.25rem; }
    .cdk-drag-animating { transition: transform 200ms cubic-bezier(0,0,.2,1); }

    .panel-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 299; }
    .slide-panel {
      position: fixed; top: 0; right: 0; height: 100vh;
      width: min(480px, 100vw);
      background: var(--bg-surface,#fff); border-left: 1px solid var(--border-color,#e2e5ea);
      box-shadow: -8px 0 32px rgba(0,0,0,.12); z-index: 300;
      display: flex; flex-direction: column;
      transform: translateX(100%); transition: transform .3s cubic-bezier(0.4,0,0.2,1);
    }
    .slide-panel--open { transform: translateX(0); }

    .slide-panel__header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color,#e2e5ea); }
    .slide-panel__title { font-size: 1rem; font-weight: 700; color: var(--text-primary,#111318); margin: 0; }
    .slide-panel__close { background: transparent; border: none; color: var(--text-secondary,#6b7280); cursor: pointer; font-size: 1rem; padding: 4px 8px; border-radius: 6px; }
    .slide-panel__body { flex: 1; display: flex; flex-direction: column; padding: 1.5rem; gap: 1.25rem; overflow-y: auto; }
    .slide-panel__footer { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: auto; padding-top: 1rem; border-top: 1px solid var(--border-color,#e2e5ea); }

    .field { display: flex; flex-direction: column; gap: 0.4rem; }
    .field--row { flex-direction: row; align-items: center; justify-content: space-between; }
    .field__label { font-size: 0.82rem; font-weight: 600; color: var(--text-primary,#111318); }
    .req { color: #dc2626; }
    .field__input { padding: 0.6rem 0.85rem; border: 1px solid var(--border-color,#e2e5ea); border-radius: 8px; font-size: 0.85rem; color: var(--text-primary,#111318); background: var(--bg-surface,#fff); outline: none; transition: border-color .15s; }
    .field__input:focus { border-color: var(--color-primary,#00b4d8); }
    .field__input--error { border-color: #dc2626; }
    .field__textarea { resize: vertical; font-family: inherit; }
    .field__hint { font-size: 0.72rem; color: var(--text-secondary,#9ca3af); }

    /* Star picker */
    .star-picker { display: flex; gap: 4px; }
    .star-picker__star {
      font-size: 1.5rem; background: none; border: none; cursor: pointer;
      color: var(--border-color,#d1d5db); transition: color .1s, transform .1s;
      padding: 0;
    }
    .star-picker__star:hover, .star-picker__star--filled { color: #eab308; }
    .star-picker__star:hover { transform: scale(1.2); }

    .avatar-preview { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: 2px solid var(--border-color,#e2e5ea); margin-top: 0.4rem; }
  `],
})
export class TestimonialsAdminComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  protected readonly PlusIcon = Plus;
  protected readonly PencilIcon = Pencil;
  protected readonly Trash2Icon = Trash2;
  protected readonly GripIcon = GripVertical;
  protected readonly StarIcon = Star;

  readonly items       = signal<Testimonial[]>([]);
  readonly loading     = signal(true);
  readonly saving      = signal(false);
  readonly panelOpen   = signal(false);
  readonly editingItem = signal<Testimonial | null>(null);
  readonly hoverRating = signal(0);

  readonly form = this.fb.group({
    clientName: ['', [Validators.required, Validators.maxLength(100)]],
    company:    ['', [Validators.maxLength(100)]],
    message:    ['', [Validators.required, Validators.maxLength(600)]],
    rating:     [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    imageUrl:   [''],
    sortOrder:  [1],
    isActive:   [true],
  });

  get f() { return this.form.controls; }

  ngOnInit(): void { this.loadItems(); }

  loadItems(): void {
    this.loading.set(true);
    this.http.get<ApiResponse<Testimonial[]>>(`${environment.apiUrl}/admin/testimonials`).subscribe({
      next: res => { this.items.set(res.data ?? []); this.loading.set(false); },
      error: () => { this.toast.error('Error', 'Failed to load testimonials.'); this.loading.set(false); },
    });
  }

  openAdd(): void {
    this.editingItem.set(null);
    const maxOrder = Math.max(0, ...this.items().map(i => i.sortOrder));
    this.form.reset({ clientName: '', company: '', message: '', rating: 5, imageUrl: '', sortOrder: maxOrder + 1, isActive: true });
    this.panelOpen.set(true);
  }

  openEdit(item: Testimonial): void {
    this.editingItem.set(item);
    this.form.reset({ clientName: item.clientName, company: item.company, message: item.message, rating: item.rating, imageUrl: item.imageUrl, sortOrder: item.sortOrder, isActive: item.isActive });
    this.panelOpen.set(true);
  }

  closePanel(): void { this.panelOpen.set(false); this.editingItem.set(null); }

  saveItem(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const body = this.form.value;
    const editing = this.editingItem();
    this.saving.set(true);

    const req$ = editing
      ? this.http.put<ApiResponse<Testimonial>>(`${environment.apiUrl}/admin/testimonials/${editing.id}`, body)
      : this.http.post<ApiResponse<Testimonial>>(`${environment.apiUrl}/admin/testimonials`, body);

    req$.subscribe({
      next: () => {
        this.toast.success('Saved', editing ? 'Testimonial updated.' : 'Testimonial added.');
        this.saving.set(false);
        this.closePanel();
        this.loadItems();
      },
      error: () => { this.toast.error('Error', 'Failed to save.'); this.saving.set(false); },
    });
  }

  toggleActive(item: Testimonial): void {
    const newVal = !item.isActive;
    this.items.update(arr => arr.map(i => i.id === item.id ? { ...i, isActive: newVal } : i));
    this.http.patch<ApiResponse<object>>(`${environment.apiUrl}/admin/testimonials/${item.id}/active`, { isActive: newVal }).subscribe({
      error: () => {
        this.items.update(arr => arr.map(i => i.id === item.id ? { ...i, isActive: item.isActive } : i));
        this.toast.error('Error', 'Failed to update.');
      },
    });
  }

  confirmDelete(item: Testimonial): void {
    if (!confirm(`Delete testimonial from "${item.clientName}"?`)) return;
    this.http.delete<ApiResponse<object>>(`${environment.apiUrl}/admin/testimonials/${item.id}`).subscribe({
      next: () => { this.toast.success('Deleted', 'Testimonial removed.'); this.loadItems(); },
      error: () => this.toast.error('Error', 'Failed to delete.'),
    });
  }

  onDrop(event: CdkDragDrop<Testimonial[]>): void {
    const arr = [...this.items()];
    moveItemInArray(arr, event.previousIndex, event.currentIndex);
    this.items.set(arr);
    this.http.put<ApiResponse<object>>(`${environment.apiUrl}/admin/testimonials/reorder`, { ids: arr.map(i => i.id) }).subscribe({
      error: () => { this.toast.error('Error', 'Failed to save order.'); this.loadItems(); },
    });
  }
}
