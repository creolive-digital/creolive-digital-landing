import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  CdkDragDrop, DragDropModule, moveItemInArray,
} from '@angular/cdk/drag-drop';
import { LucideAngularModule, Plus, Pencil, Trash2, GripVertical, Eye, EyeOff } from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response.model';
import { ToastService } from '../../../core/services/toast.service';

interface NavItem {
  id: number;
  label: string;
  href: string;
  sortOrder: number;
  isVisible: boolean;
}

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [ReactiveFormsModule, DragDropModule, LucideAngularModule],
  template: `
    @if (panelOpen()) {
      <div class="panel-backdrop" (click)="closePanel()"></div>
    }

    <div class="nav-manager">
      <div class="nav-manager__header">
        <p class="nav-manager__count">{{ items().length }} / 10 items</p>
        <button
          class="btn btn--primary"
          (click)="openAdd()"
          [disabled]="items().length >= 10"
          [title]="items().length >= 10 ? 'Maximum of 10 items reached' : 'Add nav item'"
        >
          <lucide-icon [img]="PlusIcon" size="16" aria-hidden="true" />
          Add Item
        </button>
      </div>

      @if (loading()) {
        <div class="skeleton-list">
          @for (_ of [1,2,3,4,5]; track $index) {
            <div class="skeleton-row"></div>
          }
        </div>
      } @else {
        <div class="nav-list" cdkDropList (cdkDropListDropped)="onDrop($event)">
          @for (item of items(); track item.id) {
            <div class="nav-row" cdkDrag>
              <div class="nav-row__drag" cdkDragHandle aria-label="Drag to reorder">
                <lucide-icon [img]="GripIcon" size="16" aria-hidden="true" />
              </div>
              <div class="nav-row__info">
                <span class="nav-row__label">{{ item.label }}</span>
                <span class="nav-row__href">{{ item.href }}</span>
              </div>
              <div class="nav-row__actions">
                <button
                  class="icon-btn"
                  [class.icon-btn--active]="item.isVisible"
                  (click)="toggleVisibility(item)"
                  [attr.aria-label]="item.isVisible ? 'Hide' : 'Show'"
                >
                  <lucide-icon [img]="item.isVisible ? EyeIcon : EyeOffIcon" size="16" aria-hidden="true" />
                </button>
                <button class="icon-btn" (click)="openEdit(item)" aria-label="Edit">
                  <lucide-icon [img]="PencilIcon" size="16" aria-hidden="true" />
                </button>
                <button class="icon-btn icon-btn--danger" (click)="confirmDelete(item)" aria-label="Delete">
                  <lucide-icon [img]="Trash2Icon" size="16" aria-hidden="true" />
                </button>
              </div>
              <div class="drag-placeholder" *cdkDragPlaceholder></div>
            </div>
          }
        </div>
      }
    </div>

    <aside
      class="slide-panel"
      [class.slide-panel--open]="panelOpen()"
      role="dialog"
      [attr.aria-label]="editingItem() ? 'Edit navigation item' : 'Add navigation item'"
      aria-modal="true"
    >
      <div class="slide-panel__header">
        <h2 class="slide-panel__title">{{ editingItem() ? 'Edit Item' : 'Add Item' }}</h2>
        <button class="slide-panel__close" (click)="closePanel()" aria-label="Close">✕</button>
      </div>

      <form [formGroup]="form" (ngSubmit)="saveItem()" class="slide-panel__body">
        <div class="field">
          <label for="nav-label" class="field__label">Label <span class="req">*</span></label>
          <input
            id="nav-label" type="text" class="field__input"
            [class.field__input--error]="labelError"
            formControlName="label" placeholder="e.g. Services"
          />
          @if (labelError) {
            <span class="field__error" role="alert">Label is required.</span>
          }
        </div>

        <div class="field">
          <label for="nav-href" class="field__label">Href <span class="req">*</span></label>
          <input
            id="nav-href" type="text" class="field__input"
            [class.field__input--error]="hrefError"
            formControlName="href" placeholder="#services or /about"
          />
          @if (hrefError) {
            <span class="field__error" role="alert">Must start with # or /</span>
          }
        </div>

        <div class="field field--row">
          <span class="field__label">Visible in nav</span>
          <button
            type="button"
            class="toggle"
            [class.toggle--on]="form.controls.isVisible.value"
            (click)="form.controls.isVisible.setValue(!form.controls.isVisible.value)"
            [attr.aria-checked]="form.controls.isVisible.value"
            role="switch"
          >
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
    .nav-manager { display: flex; flex-direction: column; gap: 1rem; }

    .nav-manager__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--bg-surface, #fff);
      border: 1px solid var(--border-color, #e2e5ea);
      border-radius: 12px;
      padding: 1rem 1.25rem;
    }
    .nav-manager__count { font-size: 0.82rem; color: var(--text-secondary, #6b7280); margin: 0; }

    .nav-list {
      background: var(--bg-surface, #fff);
      border: 1px solid var(--border-color, #e2e5ea);
      border-radius: 12px;
      overflow: hidden;
    }

    .nav-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.85rem 1.25rem;
      border-bottom: 1px solid var(--border-color, #f0f1f3);
      background: var(--bg-surface, #fff);
    }
    .nav-row:last-child { border-bottom: none; }
    .nav-row:hover { background: var(--bg-page, #f5f8ff); }

    .nav-row__drag {
      color: var(--text-secondary, #9ca3af);
      cursor: grab;
      display: flex;
      align-items: center;
      flex-shrink: 0;
    }
    .nav-row__info { flex: 1; min-width: 0; }
    .nav-row__label { font-size: 0.88rem; font-weight: 600; color: var(--text-primary, #111318); display: block; }
    .nav-row__href  { font-size: 0.74rem; color: var(--text-secondary, #6b7280); font-family: 'Consolas', monospace; display: block; }
    .nav-row__actions { display: flex; gap: 0.25rem; flex-shrink: 0; }

    .icon-btn {
      width: 32px; height: 32px; border-radius: 7px;
      background: transparent; border: 1px solid transparent;
      color: var(--text-secondary, #6b7280);
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: background .15s, color .15s;
    }
    .icon-btn:hover { background: var(--bg-page, #f0f2f5); color: var(--text-primary, #111318); }
    .icon-btn--active { color: var(--color-primary, #00b4d8); }
    .icon-btn--danger:hover { background: rgba(220,38,38,.08); color: #dc2626; }

    /* CDK drag */
    .cdk-drag-preview {
      background: var(--bg-surface, #fff);
      border: 1px solid var(--color-primary, #00b4d8);
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0,0,0,.15);
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.85rem 1.25rem;
    }
    .drag-placeholder { opacity: 0; min-height: 54px; }
    .cdk-drag-animating { transition: transform 200ms cubic-bezier(0,0,.2,1); }

    .btn {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 0.55rem 1rem; border-radius: 8px;
      font-size: 0.84rem; font-weight: 600; cursor: pointer;
      transition: background .15s, opacity .15s;
    }
    .btn:disabled { opacity: .5; cursor: not-allowed; }
    .btn--primary {
      background: var(--color-primary, #00b4d8);
      border: 1px solid var(--color-primary, #00b4d8);
      color: #fff;
    }
    .btn--primary:hover:not(:disabled) { background: #009bbf; }
    .btn--ghost {
      background: transparent;
      border: 1px solid var(--border-color, #e2e5ea);
      color: var(--text-secondary, #6b7280);
    }
    .btn--ghost:hover { background: var(--bg-page, #f0f2f5); }

    .skeleton-list { display: flex; flex-direction: column; gap: 8px; }
    .skeleton-row {
      height: 56px; border-radius: 8px;
      background: linear-gradient(90deg, var(--border-color,#e5e7eb) 25%,#f3f4f6 50%,var(--border-color,#e5e7eb) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }
    @keyframes shimmer { to { background-position: -200% 0; } }

    .panel-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 299;
    }

    .slide-panel {
      position: fixed; top: 0; right: 0; height: 100vh;
      width: min(480px, 100vw);
      background: var(--bg-surface, #fff);
      border-left: 1px solid var(--border-color, #e2e5ea);
      box-shadow: -8px 0 32px rgba(0,0,0,.12);
      z-index: 300;
      display: flex; flex-direction: column;
      transform: translateX(100%);
      transition: transform .3s cubic-bezier(0.4,0,0.2,1);
    }
    .slide-panel--open { transform: translateX(0); }

    .slide-panel__header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-color, #e2e5ea);
    }
    .slide-panel__title { font-size: 1rem; font-weight: 700; color: var(--text-primary, #111318); margin: 0; }
    .slide-panel__close {
      background: transparent; border: none; color: var(--text-secondary, #6b7280);
      cursor: pointer; font-size: 1rem; padding: 4px 8px; border-radius: 6px;
    }
    .slide-panel__close:hover { background: var(--bg-page, #f0f2f5); }

    .slide-panel__body {
      flex: 1; display: flex; flex-direction: column;
      padding: 1.5rem; gap: 1.25rem; overflow-y: auto;
    }

    .slide-panel__footer {
      display: flex; gap: 0.75rem; justify-content: flex-end;
      margin-top: auto; padding-top: 1rem;
      border-top: 1px solid var(--border-color, #e2e5ea);
    }

    .field { display: flex; flex-direction: column; gap: 0.4rem; }
    .field--row { flex-direction: row; align-items: center; justify-content: space-between; }
    .field__label { font-size: 0.82rem; font-weight: 600; color: var(--text-primary, #111318); }
    .req { color: #dc2626; }
    .field__input {
      padding: 0.6rem 0.85rem;
      border: 1px solid var(--border-color, #e2e5ea);
      border-radius: 8px; font-size: 0.85rem;
      color: var(--text-primary, #111318);
      background: var(--bg-surface, #fff);
      outline: none; transition: border-color .15s;
    }
    .field__input:focus { border-color: var(--color-primary, #00b4d8); }
    .field__input--error { border-color: #dc2626; }
    .field__error { font-size: 0.75rem; color: #dc2626; }

    .toggle {
      width: 44px; height: 24px; border-radius: 999px;
      border: 1px solid var(--border-color, #e2e5ea);
      background: var(--border-color, #e5e7eb);
      cursor: pointer; position: relative;
      transition: background .2s, border-color .2s; padding: 0;
    }
    .toggle--on { background: var(--color-primary, #00b4d8); border-color: var(--color-primary, #00b4d8); }
    .toggle__thumb {
      position: absolute; top: 2px; left: 2px;
      width: 18px; height: 18px; border-radius: 50%; background: #fff;
      transition: transform .2s;
    }
    .toggle--on .toggle__thumb { transform: translateX(20px); }
  `],
})
export class NavigationComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  protected readonly PlusIcon = Plus;
  protected readonly PencilIcon = Pencil;
  protected readonly Trash2Icon = Trash2;
  protected readonly GripIcon = GripVertical;
  protected readonly EyeIcon = Eye;
  protected readonly EyeOffIcon = EyeOff;

  readonly items       = signal<NavItem[]>([]);
  readonly loading     = signal(true);
  readonly saving      = signal(false);
  readonly panelOpen   = signal(false);
  readonly editingItem = signal<NavItem | null>(null);

  readonly form = this.fb.group({
    label:     ['', [Validators.required]],
    href:      ['', [Validators.required, Validators.pattern(/^(#|\/)[a-zA-Z0-9\-_/]*$/)]],
    isVisible: [true],
  });

  get labelError(): boolean {
    const c = this.form.controls.label;
    return c.invalid && (c.dirty || c.touched);
  }
  get hrefError(): boolean {
    const c = this.form.controls.href;
    return c.invalid && (c.dirty || c.touched);
  }

  ngOnInit(): void { this.loadItems(); }

  loadItems(): void {
    this.loading.set(true);
    this.http
      .get<ApiResponse<NavItem[]>>(`${environment.apiUrl}/admin/navigation`)
      .subscribe({
        next: res => {
          this.items.set(res.data ?? []);
          this.loading.set(false);
        },
        error: () => {
          this.toast.error('Error', 'Failed to load navigation items.');
          this.loading.set(false);
        },
      });
  }

  openAdd(): void {
    this.editingItem.set(null);
    this.form.reset({ label: '', href: '', isVisible: true });
    this.panelOpen.set(true);
  }

  openEdit(item: NavItem): void {
    this.editingItem.set(item);
    this.form.reset({ label: item.label, href: item.href, isVisible: item.isVisible });
    this.panelOpen.set(true);
  }

  closePanel(): void {
    this.panelOpen.set(false);
    this.editingItem.set(null);
  }

  saveItem(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { label, href, isVisible } = this.form.value;
    const editing = this.editingItem();
    const body = { label: label!, href: href!, isVisible: isVisible ?? true };

    this.saving.set(true);
    const req$ = editing
      ? this.http.put<ApiResponse<NavItem>>(`${environment.apiUrl}/admin/navigation/${editing.id}`, body)
      : this.http.post<ApiResponse<NavItem>>(`${environment.apiUrl}/admin/navigation`, body);

    req$.subscribe({
      next: () => {
        this.toast.success('Saved', editing ? 'Item updated.' : 'Item added.');
        this.saving.set(false);
        this.closePanel();
        this.loadItems();
      },
      error: () => {
        this.toast.error('Error', 'Failed to save.');
        this.saving.set(false);
      },
    });
  }

  toggleVisibility(item: NavItem): void {
    const newVal = !item.isVisible;
    this.items.update(arr => arr.map(i => i.id === item.id ? { ...i, isVisible: newVal } : i));

    this.http
      .patch<ApiResponse<object>>(`${environment.apiUrl}/admin/navigation/${item.id}/visibility`, { isVisible: newVal })
      .subscribe({
        error: () => {
          this.items.update(arr => arr.map(i => i.id === item.id ? { ...i, isVisible: item.isVisible } : i));
          this.toast.error('Error', 'Failed to update visibility.');
        },
      });
  }

  confirmDelete(item: NavItem): void {
    if (!confirm(`Delete "${item.label}"?`)) return;
    this.http
      .delete<ApiResponse<object>>(`${environment.apiUrl}/admin/navigation/${item.id}`)
      .subscribe({
        next: () => {
          this.toast.success('Deleted', `"${item.label}" removed.`);
          this.loadItems();
        },
        error: () => this.toast.error('Error', 'Failed to delete.'),
      });
  }

  onDrop(event: CdkDragDrop<NavItem[]>): void {
    const arr = [...this.items()];
    moveItemInArray(arr, event.previousIndex, event.currentIndex);
    this.items.set(arr);

    this.http
      .put<ApiResponse<object>>(`${environment.apiUrl}/admin/navigation/reorder`, { ids: arr.map(i => i.id) })
      .subscribe({
        error: () => {
          this.toast.error('Error', 'Failed to save order.');
          this.loadItems();
        },
      });
  }
}
