import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { LucideAngularModule, Plus, Pencil, Trash2, GripVertical, ExternalLink } from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response.model';
import { ToastService } from '../../../core/services/toast.service';

interface Category { id: number; name: string; slug: string; }
interface PortfolioImage { id: number; imageUrl: string; sortOrder: number; }
interface PortfolioItem {
  id: number; categoryId: number; categoryName: string;
  title: string; description: string; thumbnailUrl: string;
  projectUrl: string; isActive: boolean; sortOrder: number;
  images: PortfolioImage[];
}

type Tab = 'items' | 'categories';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, DragDropModule, LucideAngularModule],
  template: `
    @if (panelOpen()) {
      <div class="panel-backdrop" (click)="closePanel()"></div>
    }

    <div class="pm">
      <!-- Tab bar -->
      <div class="tab-bar">
        <button class="tab-btn" [class.tab-btn--active]="activeTab() === 'items'" (click)="activeTab.set('items')">
          Portfolio Items ({{ items().length }})
        </button>
        <button class="tab-btn" [class.tab-btn--active]="activeTab() === 'categories'" (click)="activeTab.set('categories')">
          Categories ({{ categories().length }})
        </button>
        <div class="tab-bar__spacer"></div>
        <button class="btn btn--primary" (click)="openAdd()">
          <lucide-icon [img]="PlusIcon" size="16" aria-hidden="true" />
          {{ activeTab() === 'items' ? 'Add Item' : 'Add Category' }}
        </button>
      </div>

      <!-- Filter by category (items tab) -->
      @if (activeTab() === 'items') {
        <div class="filter-row">
          <span class="filter-label">Filter:</span>
          <button class="filter-btn" [class.filter-btn--active]="!filterCategoryId()" (click)="filterCategoryId.set(null)">All</button>
          @for (cat of categories(); track cat.id) {
            <button class="filter-btn" [class.filter-btn--active]="filterCategoryId() === cat.id" (click)="filterCategoryId.set(cat.id)">{{ cat.name }}</button>
          }
        </div>

        <!-- Portfolio grid -->
        @if (loading()) {
          <div class="grid-skeleton">
            @for (_ of [1,2,3,4,5,6]; track $index) { <div class="skeleton-card"></div> }
          </div>
        } @else if (!filteredItems().length) {
          <div class="empty-state">
            <p>No portfolio items yet.</p>
            <button class="btn btn--primary" (click)="openAdd()">
              <lucide-icon [img]="PlusIcon" size="16" /> Add First Item
            </button>
          </div>
        } @else {
          <div class="portfolio-grid">
            @for (item of filteredItems(); track item.id) {
              <div class="portfolio-card" [class.portfolio-card--inactive]="!item.isActive">
                @if (item.thumbnailUrl) {
                  <img [src]="item.thumbnailUrl" [alt]="item.title" class="portfolio-card__thumb" />
                } @else {
                  <div class="portfolio-card__no-img">No image</div>
                }
                <div class="portfolio-card__body">
                  <span class="portfolio-card__cat">{{ item.categoryName }}</span>
                  <h3 class="portfolio-card__title">{{ item.title }}</h3>
                  <div class="portfolio-card__actions">
                    <button class="icon-btn" (click)="openEdit(item)" aria-label="Edit">
                      <lucide-icon [img]="PencilIcon" size="14" aria-hidden="true" />
                    </button>
                    <button class="icon-btn icon-btn--danger" (click)="confirmDelete(item)" aria-label="Delete">
                      <lucide-icon [img]="Trash2Icon" size="14" aria-hidden="true" />
                    </button>
                    @if (item.projectUrl) {
                      <a [href]="item.projectUrl" target="_blank" class="icon-btn" aria-label="View project">
                        <lucide-icon [img]="ExternalLinkIcon" size="14" aria-hidden="true" />
                      </a>
                    }
                  </div>
                </div>
                @if (!item.isActive) {
                  <span class="portfolio-card__inactive-badge">Inactive</span>
                }
              </div>
            }
          </div>
        }
      }

      <!-- Categories tab -->
      @if (activeTab() === 'categories') {
        <div class="cat-list">
          @for (cat of categories(); track cat.id) {
            <div class="cat-row">
              <div class="cat-row__info">
                <span class="cat-row__name">{{ cat.name }}</span>
                <span class="cat-row__slug">{{ cat.slug }}</span>
              </div>
              <div class="cat-row__actions">
                <button class="icon-btn" (click)="openEditCategory(cat)" aria-label="Edit">
                  <lucide-icon [img]="PencilIcon" size="14" aria-hidden="true" />
                </button>
                <button class="icon-btn icon-btn--danger" (click)="confirmDeleteCategory(cat)" aria-label="Delete">
                  <lucide-icon [img]="Trash2Icon" size="14" aria-hidden="true" />
                </button>
              </div>
            </div>
          }
          @if (!categories().length && !loading()) {
            <div class="empty-state"><p>No categories yet.</p></div>
          }
        </div>
      }
    </div>

    <!-- Slide-over panel (items) -->
    @if (panelMode() === 'item') {
      <aside class="slide-panel" [class.slide-panel--open]="panelOpen()" role="dialog" aria-modal="true">
        <div class="slide-panel__header">
          <h2 class="slide-panel__title">{{ editingItem() ? 'Edit Item' : 'Add Item' }}</h2>
          <button class="slide-panel__close" (click)="closePanel()" aria-label="Close">✕</button>
        </div>
        <form [formGroup]="itemForm" (ngSubmit)="saveItem()" class="slide-panel__body">
          <div class="field">
            <label class="field__label">Title <span class="req">*</span></label>
            <input type="text" class="field__input" [class.field__input--error]="fi['title'].invalid && fi['title'].touched"
              formControlName="title" maxlength="100" />
            <span class="field__hint">{{ itemForm.controls['title'].value?.length ?? 0 }}/100</span>
          </div>
          <div class="field">
            <label class="field__label">Category <span class="req">*</span></label>
            <select class="field__input" formControlName="categoryId">
              <option value="">— select —</option>
              @for (cat of categories(); track cat.id) {
                <option [value]="cat.id">{{ cat.name }}</option>
              }
            </select>
          </div>
          <div class="field">
            <label class="field__label">Description</label>
            <textarea class="field__input field__textarea" formControlName="description" rows="4" maxlength="2000"></textarea>
            <span class="field__hint">{{ itemForm.controls['description'].value?.length ?? 0 }}/2000</span>
          </div>
          <div class="field">
            <label class="field__label">Thumbnail URL</label>
            <input type="text" class="field__input" formControlName="thumbnailUrl" placeholder="/uploads/..." />
            @if (itemForm.controls['thumbnailUrl'].value) {
              <img [src]="itemForm.controls['thumbnailUrl'].value" alt="Preview" class="img-preview" />
            }
          </div>
          <div class="field">
            <label class="field__label">Project URL</label>
            <input type="text" class="field__input" formControlName="projectUrl" placeholder="https://..." />
          </div>
          <div class="field">
            <label class="field__label">Sort Order</label>
            <input type="number" class="field__input" formControlName="sortOrder" min="1" />
          </div>
          <div class="field field--row">
            <span class="field__label">Active</span>
            <button type="button" class="toggle" [class.toggle--on]="itemForm.controls['isActive'].value"
              (click)="itemForm.controls['isActive'].setValue(!itemForm.controls['isActive'].value)"
              [attr.aria-checked]="itemForm.controls['isActive'].value" role="switch">
              <span class="toggle__thumb"></span>
            </button>
          </div>

          <!-- Gallery images (edit mode) -->
          @if (editingItem()) {
            <div class="field">
              <label class="field__label">Gallery Images</label>
              <div class="gallery-edit" cdkDropList (cdkDropListDropped)="onGalleryDrop($event)">
                @for (img of editingItem()!.images; track img.id) {
                  <div class="gallery-edit__item" cdkDrag>
                    <lucide-icon [img]="GripIcon" size="14" cdkDragHandle aria-label="Drag" />
                    <img [src]="img.imageUrl" alt="" class="gallery-edit__thumb" />
                    <button type="button" class="icon-btn icon-btn--danger icon-btn--sm" (click)="deleteImage(img)" aria-label="Remove image">
                      <lucide-icon [img]="Trash2Icon" size="12" />
                    </button>
                  </div>
                }
              </div>
              <div class="add-image-row">
                <input type="text" class="field__input" [(ngModel)]="newImageUrl" [ngModelOptions]="{standalone: true}" placeholder="Image URL to add" />
                <button type="button" class="btn btn--ghost btn--sm" (click)="addImage()">Add</button>
              </div>
            </div>
          }

          <div class="slide-panel__footer">
            <button type="button" class="btn btn--ghost" (click)="closePanel()">Cancel</button>
            <button type="submit" class="btn btn--primary" [disabled]="saving()">{{ saving() ? 'Saving…' : 'Save' }}</button>
          </div>
        </form>
      </aside>
    }

    <!-- Slide-over panel (category) -->
    @if (panelMode() === 'category') {
      <aside class="slide-panel slide-panel--narrow" [class.slide-panel--open]="panelOpen()" role="dialog" aria-modal="true">
        <div class="slide-panel__header">
          <h2 class="slide-panel__title">{{ editingCategory() ? 'Edit Category' : 'Add Category' }}</h2>
          <button class="slide-panel__close" (click)="closePanel()" aria-label="Close">✕</button>
        </div>
        <form [formGroup]="catForm" (ngSubmit)="saveCategory()" class="slide-panel__body">
          <div class="field">
            <label class="field__label">Name <span class="req">*</span></label>
            <input type="text" class="field__input" [class.field__input--error]="fc['name'].invalid && fc['name'].touched"
              formControlName="name" />
          </div>
          <div class="slide-panel__footer">
            <button type="button" class="btn btn--ghost" (click)="closePanel()">Cancel</button>
            <button type="submit" class="btn btn--primary" [disabled]="saving()">{{ saving() ? 'Saving…' : 'Save' }}</button>
          </div>
        </form>
      </aside>
    }
  `,
  styles: [`
    .pm { display: flex; flex-direction: column; gap: 1rem; }

    .tab-bar {
      display: flex; align-items: center; gap: 0.5rem;
      background: var(--bg-surface,#fff); border: 1px solid var(--border-color,#e2e5ea);
      border-radius: 12px; padding: 0.75rem 1.25rem;
    }
    .tab-bar__spacer { flex: 1; }
    .tab-btn {
      padding: 0.4rem 0.85rem; border-radius: 8px;
      border: 1px solid transparent; background: transparent;
      font-size: 0.82rem; font-weight: 600;
      color: var(--text-secondary,#6b7280); cursor: pointer;
      transition: background .15s, color .15s;
    }
    .tab-btn--active {
      background: var(--color-primary,#00b4d8);
      color: #fff;
    }
    .tab-btn:not(.tab-btn--active):hover { background: var(--bg-page,#f0f2f5); color: var(--text-primary,#111318); }

    .filter-row { display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center; }
    .filter-label { font-size: 0.75rem; font-weight: 600; color: var(--text-secondary,#6b7280); }
    .filter-btn {
      padding: 3px 12px; border-radius: 999px;
      border: 1px solid var(--border-color,#e2e5ea); background: transparent;
      font-size: 0.75rem; font-weight: 600; color: var(--text-secondary,#6b7280); cursor: pointer;
      transition: background .15s;
    }
    .filter-btn--active { background: var(--color-primary,#00b4d8); border-color: var(--color-primary,#00b4d8); color: #fff; }

    /* Grid */
    .portfolio-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
    .portfolio-card {
      background: var(--bg-surface,#fff); border: 1px solid var(--border-color,#e2e5ea);
      border-radius: 12px; overflow: hidden; position: relative;
      transition: box-shadow .2s;
    }
    .portfolio-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,.1); }
    .portfolio-card--inactive { opacity: .6; }
    .portfolio-card__thumb { width: 100%; height: 150px; object-fit: cover; display: block; }
    .portfolio-card__no-img {
      height: 150px; background: var(--bg-page,#f0f2f5);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.78rem; color: var(--text-secondary,#9ca3af);
    }
    .portfolio-card__body { padding: 0.75rem; }
    .portfolio-card__cat { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-primary,#00b4d8); }
    .portfolio-card__title { font-size: 0.85rem; font-weight: 600; color: var(--text-primary,#111318); margin: 0.2rem 0 0.5rem; }
    .portfolio-card__actions { display: flex; gap: 0.25rem; }
    .portfolio-card__inactive-badge {
      position: absolute; top: 8px; right: 8px;
      background: rgba(220,38,38,.85); color: #fff;
      font-size: 0.65rem; font-weight: 700; padding: 2px 7px;
      border-radius: 999px; text-transform: uppercase;
    }

    /* Categories */
    .cat-list { background: var(--bg-surface,#fff); border: 1px solid var(--border-color,#e2e5ea); border-radius: 12px; overflow: hidden; }
    .cat-row {
      display: flex; align-items: center; padding: 0.85rem 1.25rem;
      border-bottom: 1px solid var(--border-color,#f0f1f3);
    }
    .cat-row:last-child { border-bottom: none; }
    .cat-row__info { flex: 1; }
    .cat-row__name { font-weight: 600; font-size: 0.88rem; color: var(--text-primary,#111318); display: block; }
    .cat-row__slug { font-family: monospace; font-size: 0.73rem; color: var(--text-secondary,#6b7280); display: block; }
    .cat-row__actions { display: flex; gap: 0.25rem; }

    /* Common */
    .icon-btn {
      width: 30px; height: 30px; border-radius: 6px;
      background: transparent; border: 1px solid transparent;
      color: var(--text-secondary,#6b7280); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: background .15s;
    }
    .icon-btn:hover { background: var(--bg-page,#f0f2f5); color: var(--text-primary,#111318); }
    .icon-btn--danger:hover { background: rgba(220,38,38,.08); color: #dc2626; }
    .icon-btn--sm { width: 24px; height: 24px; }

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
    .btn--sm { padding: 0.35rem 0.65rem; font-size: 0.78rem; }

    .grid-skeleton { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
    .skeleton-card {
      height: 220px; border-radius: 12px;
      background: linear-gradient(90deg, var(--border-color,#e5e7eb) 25%,#f3f4f6 50%,var(--border-color,#e5e7eb) 75%);
      background-size: 200% 100%; animation: shimmer 1.4s infinite;
    }
    @keyframes shimmer { to { background-position: -200% 0; } }
    .empty-state { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 3rem; text-align: center; }
    .empty-state p { font-size: 0.9rem; color: var(--text-secondary,#6b7280); }

    .panel-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 299; }
    .slide-panel {
      position: fixed; top: 0; right: 0; height: 100vh;
      width: min(540px, 100vw);
      background: var(--bg-surface,#fff); border-left: 1px solid var(--border-color,#e2e5ea);
      box-shadow: -8px 0 32px rgba(0,0,0,.12); z-index: 300;
      display: flex; flex-direction: column;
      transform: translateX(100%); transition: transform .3s cubic-bezier(0.4,0,0.2,1);
    }
    .slide-panel--narrow { width: min(380px, 100vw); }
    .slide-panel--open { transform: translateX(0); }

    .slide-panel__header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color,#e2e5ea);
    }
    .slide-panel__title { font-size: 1rem; font-weight: 700; color: var(--text-primary,#111318); margin: 0; }
    .slide-panel__close { background: transparent; border: none; color: var(--text-secondary,#6b7280); cursor: pointer; font-size: 1rem; padding: 4px 8px; border-radius: 6px; }
    .slide-panel__body { flex: 1; display: flex; flex-direction: column; padding: 1.5rem; gap: 1.25rem; overflow-y: auto; }
    .slide-panel__footer { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: auto; padding-top: 1rem; border-top: 1px solid var(--border-color,#e2e5ea); }

    .field { display: flex; flex-direction: column; gap: 0.4rem; }
    .field--row { flex-direction: row; align-items: center; justify-content: space-between; }
    .field__label { font-size: 0.82rem; font-weight: 600; color: var(--text-primary,#111318); }
    .req { color: #dc2626; }
    .field__input {
      padding: 0.6rem 0.85rem; border: 1px solid var(--border-color,#e2e5ea); border-radius: 8px;
      font-size: 0.85rem; color: var(--text-primary,#111318); background: var(--bg-surface,#fff);
      outline: none; transition: border-color .15s;
    }
    .field__input:focus { border-color: var(--color-primary,#00b4d8); }
    .field__input--error { border-color: #dc2626; }
    .field__textarea { resize: vertical; font-family: inherit; }
    .field__hint { font-size: 0.72rem; color: var(--text-secondary,#9ca3af); }

    .img-preview { width: 100%; max-height: 120px; object-fit: cover; border-radius: 8px; border: 1px solid var(--border-color,#e2e5ea); margin-top: 0.4rem; }

    .toggle { width: 44px; height: 24px; border-radius: 999px; border: 1px solid var(--border-color,#e2e5ea); background: var(--border-color,#e5e7eb); cursor: pointer; position: relative; padding: 0; transition: background .2s; }
    .toggle--on { background: var(--color-primary,#00b4d8); border-color: var(--color-primary,#00b4d8); }
    .toggle__thumb { position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform .2s; }
    .toggle--on .toggle__thumb { transform: translateX(20px); }

    .gallery-edit { display: flex; flex-direction: column; gap: 6px; }
    .gallery-edit__item {
      display: flex; align-items: center; gap: 8px;
      background: var(--bg-page,#f0f2f5); border-radius: 8px; padding: 6px 8px;
    }
    .gallery-edit__thumb { width: 48px; height: 36px; object-fit: cover; border-radius: 5px; flex-shrink: 0; }

    .add-image-row { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
    .add-image-row .field__input { flex: 1; }
  `],
})
export class PortfolioAdminComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  protected readonly PlusIcon = Plus;
  protected readonly PencilIcon = Pencil;
  protected readonly Trash2Icon = Trash2;
  protected readonly GripIcon = GripVertical;
  protected readonly ExternalLinkIcon = ExternalLink;

  readonly activeTab       = signal<Tab>('items');
  readonly items           = signal<PortfolioItem[]>([]);
  readonly categories      = signal<Category[]>([]);
  readonly loading         = signal(true);
  readonly saving          = signal(false);
  readonly panelOpen       = signal(false);
  readonly panelMode       = signal<'item' | 'category'>('item');
  readonly editingItem     = signal<PortfolioItem | null>(null);
  readonly editingCategory = signal<Category | null>(null);
  readonly filterCategoryId = signal<number | null>(null);

  readonly filteredItems = computed(() => {
    const cid = this.filterCategoryId();
    return cid ? this.items().filter(i => i.categoryId === cid) : this.items();
  });

  newImageUrl = '';

  readonly itemForm = this.fb.group({
    title:        ['', [Validators.required, Validators.maxLength(100)]],
    categoryId:   ['', [Validators.required]],
    description:  ['', [Validators.maxLength(2000)]],
    thumbnailUrl: [''],
    projectUrl:   [''],
    sortOrder:    [1],
    isActive:     [true],
  });

  readonly catForm = this.fb.group({
    name: ['', [Validators.required]],
  });

  get fi() { return this.itemForm.controls; }
  get fc() { return this.catForm.controls; }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.http.get<ApiResponse<Category[]>>(`${environment.apiUrl}/admin/portfolio/categories`).subscribe({
      next: res => this.categories.set(res.data ?? []),
    });
    this.http.get<ApiResponse<PortfolioItem[]>>(`${environment.apiUrl}/admin/portfolio`).subscribe({
      next: res => { this.items.set(res.data ?? []); this.loading.set(false); },
      error: () => { this.toast.error('Error', 'Failed to load portfolio.'); this.loading.set(false); },
    });
  }

  openAdd(): void {
    if (this.activeTab() === 'categories') {
      this.panelMode.set('category');
      this.editingCategory.set(null);
      this.catForm.reset({ name: '' });
    } else {
      this.panelMode.set('item');
      this.editingItem.set(null);
      const maxOrder = Math.max(0, ...this.items().map(i => i.sortOrder));
      this.itemForm.reset({ title: '', categoryId: '', description: '', thumbnailUrl: '', projectUrl: '', sortOrder: maxOrder + 1, isActive: true });
    }
    this.panelOpen.set(true);
  }

  openEdit(item: PortfolioItem): void {
    this.panelMode.set('item');
    this.editingItem.set(item);
    this.itemForm.reset({
      title: item.title, categoryId: String(item.categoryId),
      description: item.description, thumbnailUrl: item.thumbnailUrl,
      projectUrl: item.projectUrl, sortOrder: item.sortOrder, isActive: item.isActive,
    });
    this.panelOpen.set(true);
  }

  openEditCategory(cat: Category): void {
    this.panelMode.set('category');
    this.editingCategory.set(cat);
    this.catForm.reset({ name: cat.name });
    this.panelOpen.set(true);
  }

  closePanel(): void { this.panelOpen.set(false); this.editingItem.set(null); this.editingCategory.set(null); }

  saveItem(): void {
    if (this.itemForm.invalid) { this.itemForm.markAllAsTouched(); return; }
    const v = this.itemForm.value;
    const body = { ...v, categoryId: Number(v.categoryId) };
    const editing = this.editingItem();
    this.saving.set(true);

    const req$ = editing
      ? this.http.put<ApiResponse<PortfolioItem>>(`${environment.apiUrl}/admin/portfolio/${editing.id}`, body)
      : this.http.post<ApiResponse<PortfolioItem>>(`${environment.apiUrl}/admin/portfolio`, body);

    req$.subscribe({
      next: () => {
        this.toast.success('Saved', editing ? 'Item updated.' : 'Item added.');
        this.saving.set(false);
        this.closePanel();
        this.load();
      },
      error: () => { this.toast.error('Error', 'Failed to save.'); this.saving.set(false); },
    });
  }

  saveCategory(): void {
    if (this.catForm.invalid) { this.catForm.markAllAsTouched(); return; }
    const editing = this.editingCategory();
    const body = this.catForm.value;
    this.saving.set(true);

    const req$ = editing
      ? this.http.put<ApiResponse<Category>>(`${environment.apiUrl}/admin/portfolio/categories/${editing.id}`, body)
      : this.http.post<ApiResponse<Category>>(`${environment.apiUrl}/admin/portfolio/categories`, body);

    req$.subscribe({
      next: () => {
        this.toast.success('Saved', editing ? 'Category updated.' : 'Category added.');
        this.saving.set(false);
        this.closePanel();
        this.load();
      },
      error: () => { this.toast.error('Error', 'Failed to save.'); this.saving.set(false); },
    });
  }

  confirmDelete(item: PortfolioItem): void {
    if (!confirm(`Delete "${item.title}"?`)) return;
    this.http.delete<ApiResponse<object>>(`${environment.apiUrl}/admin/portfolio/${item.id}`).subscribe({
      next: () => { this.toast.success('Deleted', `"${item.title}" removed.`); this.load(); },
      error: () => this.toast.error('Error', 'Failed to delete.'),
    });
  }

  confirmDeleteCategory(cat: Category): void {
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    this.http.delete<ApiResponse<object>>(`${environment.apiUrl}/admin/portfolio/categories/${cat.id}`).subscribe({
      next: () => { this.toast.success('Deleted', `"${cat.name}" removed.`); this.load(); },
      error: () => this.toast.error('Error', 'Failed to delete.'),
    });
  }

  addImage(): void {
    if (!this.newImageUrl.trim() || !this.editingItem()) return;
    this.http.post<ApiResponse<PortfolioImage>>(`${environment.apiUrl}/admin/portfolio/${this.editingItem()!.id}/images`, { imageUrl: this.newImageUrl }).subscribe({
      next: res => {
        if (res.data) {
          this.editingItem.update(item => item ? { ...item, images: [...item.images, res.data!] } : item);
        }
        this.newImageUrl = '';
        this.toast.success('Added', 'Image added to gallery.');
      },
      error: () => this.toast.error('Error', 'Failed to add image.'),
    });
  }

  deleteImage(img: PortfolioImage): void {
    if (!this.editingItem()) return;
    this.http.delete<ApiResponse<object>>(`${environment.apiUrl}/admin/portfolio/${this.editingItem()!.id}/images/${img.id}`).subscribe({
      next: () => {
        this.editingItem.update(item => item ? { ...item, images: item.images.filter(i => i.id !== img.id) } : item);
      },
      error: () => this.toast.error('Error', 'Failed to delete image.'),
    });
  }

  onGalleryDrop(event: CdkDragDrop<PortfolioImage[]>): void {
    if (!this.editingItem()) return;
    const arr = [...this.editingItem()!.images];
    moveItemInArray(arr, event.previousIndex, event.currentIndex);
    this.editingItem.update(item => item ? { ...item, images: arr } : item);
    this.http.put<ApiResponse<object>>(`${environment.apiUrl}/admin/portfolio/${this.editingItem()!.id}/images/reorder`, { ids: arr.map(i => i.id) }).subscribe({
      error: () => this.toast.error('Error', 'Failed to save order.'),
    });
  }
}
