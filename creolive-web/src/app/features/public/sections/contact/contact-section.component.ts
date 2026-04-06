import { Component, inject, OnInit, signal } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { LucideAngularModule, Mail, Phone, MapPin, CheckCircle } from 'lucide-angular';
import { ApiService } from '../../../../core/services/api.service';
import { SiteSettingsService } from '../../../../core/services/site-settings.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Service } from '../../../../core/models/service.model';
import { SocialMedia } from '../../../../core/models/social-media.model';
import { InputFieldComponent } from '../../../../shared/components/input-field/input-field.component';
import { TextareaFieldComponent } from '../../../../shared/components/textarea-field/textarea-field.component';
import { SelectFieldComponent, SelectOption } from '../../../../shared/components/select-field/select-field.component';
import { RadioGroupComponent, RadioOption } from '../../../../shared/components/radio-group/radio-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { RevealDirective } from '../../../../shared/directives/reveal.directive';

const BUDGET_OPTIONS: SelectOption[] = [
  { value: 'under-1k',  label: 'Under $1,000' },
  { value: '1k-5k',     label: '$1,000 – $5,000' },
  { value: '5k-10k',    label: '$5,000 – $10,000' },
  { value: '10k-25k',   label: '$10,000 – $25,000' },
  { value: '25k-plus',  label: '$25,000+' },
  { value: 'discuss',   label: 'Let\'s Discuss' },
];

const CONTACT_METHOD_OPTIONS: RadioOption[] = [
  { value: 'email',     label: 'Email' },
  { value: 'phone',     label: 'Phone' },
  { value: 'whatsapp',  label: 'WhatsApp' },
];

@Component({
  selector: 'app-contact-section',
  standalone: true,
  imports: [
    NgIf, NgFor, ReactiveFormsModule, LucideAngularModule,
    InputFieldComponent, TextareaFieldComponent, SelectFieldComponent,
    RadioGroupComponent, ButtonComponent,
    RevealDirective,
  ],
  template: `
    <section class="contact" id="contact" aria-labelledby="contact-title">
      <div class="contact__inner">

        <!-- Left: info -->
        <div class="contact__info" appReveal="fadeInLeft">
          <span class="contact__eyebrow">Get in Touch</span>
          <h2 id="contact-title" class="contact__title">Let's Build Something Amazing</h2>
          <p class="contact__subtitle">
            Ready to take your digital presence to the next level? Drop us a message and we'll get back to you within 24 hours.
          </p>

          <div class="contact__details">
            <div class="contact__detail">
              <div class="contact__detail-icon">
                <lucide-icon [img]="mailIcon" size="18" aria-hidden="true" />
              </div>
              <div>
                <p class="contact__detail-label">Email Us</p>
                <a [href]="'mailto:' + (settings.settings()?.contactEmail || 'hello@creolivedigital.com')" class="contact__detail-value">
                  {{ settings.settings()?.contactEmail || 'hello&#64;creolivedigital.com' }}
                </a>
              </div>
            </div>

            <div class="contact__detail">
              <div class="contact__detail-icon">
                <lucide-icon [img]="phoneIcon" size="18" aria-hidden="true" />
              </div>
              <div>
                <p class="contact__detail-label">Call Us</p>
                <a [href]="'tel:' + (settings.settings()?.contactPhone || '')" class="contact__detail-value">
                  {{ settings.settings()?.contactPhone || '+1 (234) 567-8900' }}
                </a>
              </div>
            </div>

            <div class="contact__detail">
              <div class="contact__detail-icon">
                <lucide-icon [img]="mapPinIcon" size="18" aria-hidden="true" />
              </div>
              <div>
                <p class="contact__detail-label">Our Location</p>
                <p class="contact__detail-value">{{ settings.settings()?.address || 'Remote-First · Global' }}</p>
              </div>
            </div>
          </div>

          <!-- Social links -->
          <div *ngIf="socialLinks().length" class="contact__social">
            <p class="contact__social-label">Follow Us</p>
            <div class="contact__social-links">
              <a
                *ngFor="let link of socialLinks()"
                [href]="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="contact__social-link"
                [attr.aria-label]="link.platform"
              >{{ link.platform[0] }}</a>
            </div>
          </div>
        </div>

        <!-- Right: form -->
        <div class="contact__form-card" appReveal="fadeInRight">

          <!-- Success state -->
          <div *ngIf="submitted()" class="contact__success">
            <div class="contact__success-icon">
              <lucide-icon [img]="checkIcon" size="32" aria-hidden="true" />
            </div>
            <h3 class="contact__success-title">Message Sent!</h3>
            <p class="contact__success-desc">
              Thank you for reaching out. We'll get back to you within 24 hours.
            </p>
            <button class="contact__success-reset" type="button" (click)="resetForm()">
              Send Another Message
            </button>
          </div>

          <!-- Form -->
          <form *ngIf="!submitted()" [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>

            <!-- Honeypot -->
            <input type="text" name="website" tabindex="-1" autocomplete="off" class="contact__honeypot" aria-hidden="true" />

            <div class="contact__form-row">
              <app-input-field
                label="Full Name"
                placeholder="John Smith"
                [required]="true"
                formControlName="fullName"
                [control]="form.controls.fullName"
                [errorMessage]="'Full name is required'"
              />
              <app-input-field
                label="Email Address"
                type="email"
                placeholder="john@example.com"
                [required]="true"
                formControlName="email"
                [control]="form.controls.email"
                [errorMessage]="getEmailError()"
              />
            </div>

            <div class="contact__form-row">
              <app-input-field
                label="Phone Number"
                type="tel"
                placeholder="+1 (234) 567-8900"
                formControlName="phone"
                [control]="form.controls.phone"
                [errorMessage]="'Enter a valid phone number (min 10 digits)'"
              />
              <app-select-field
                label="Service Interested In"
                placeholder="Select a service"
                [options]="serviceOptions()"
                formControlName="serviceId"
                [control]="form.controls.serviceId"
              />
            </div>

            <app-select-field
              label="Budget Range"
              placeholder="Select budget range"
              [options]="budgetOptions"
              formControlName="budget"
              [control]="form.controls.budget"
            />

            <app-textarea-field
              label="Project Description"
              placeholder="Tell us about your project, goals, and timeline..."
              [required]="true"
              formControlName="message"
              [control]="form.controls.message"
              [errorMessage]="'Please describe your project (min 20 characters)'"
              [rows]="5"
            />

            <app-radio-group
              label="Preferred Contact Method"
              [options]="contactMethodOptions"
              [horizontal]="true"
              formControlName="contactMethod"
            />

            <div class="contact__form-submit">
              <app-button
                type="submit"
                variant="primary"
                size="lg"
                [fullWidth]="true"
                [loading]="submitting()"
                [disabled]="cooldownRemaining() > 0"
              >
                {{ cooldownRemaining() > 0 ? 'Wait ' + cooldownRemaining() + 's...' : 'Send Message' }}
              </app-button>
            </div>

          </form>
        </div>

      </div>
    </section>
  `,
  styleUrl: './contact-section.component.scss',
})
export class ContactSectionComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  readonly settings = inject(SiteSettingsService);

  readonly serviceOptions = signal<SelectOption[]>([]);
  readonly socialLinks = signal<SocialMedia[]>([]);
  readonly submitting = signal(false);
  readonly submitted = signal(false);
  readonly cooldownRemaining = signal(0);

  readonly budgetOptions = BUDGET_OPTIONS;
  readonly contactMethodOptions = CONTACT_METHOD_OPTIONS;
  readonly mailIcon = Mail;
  readonly phoneIcon = Phone;
  readonly mapPinIcon = MapPin;
  readonly checkIcon = CheckCircle;

  readonly form = this.fb.group({
    fullName:      ['', [Validators.required, Validators.minLength(2)]],
    email:         ['', [Validators.required, Validators.email]],
    phone:         ['', [Validators.minLength(10)]],
    serviceId:     [''],
    budget:        [''],
    message:       ['', [Validators.required, Validators.minLength(20)]],
    contactMethod: ['email'],
  });

  ngOnInit(): void {
    this.settings.load();
    this.api.get<Service[]>('/services').subscribe({
      next: data => {
        this.serviceOptions.set(
          data.filter(s => s.isActive).map(s => ({ value: String(s.id), label: s.title }))
        );
      },
      error: () => {},
    });
    this.api.get<SocialMedia[]>('/social-media').subscribe({
      next: data => this.socialLinks.set(data.filter(s => s.isActive)),
      error: () => {},
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const v = this.form.value;
    const contactMap: Record<string, string> = { email: 'Email', phone: 'Phone', whatsapp: 'WhatsApp' };
    const payload = {
      fullName:         v.fullName,
      email:            v.email,
      phone:            v.phone ?? '',
      serviceId:        v.serviceId ? Number(v.serviceId) : null,
      budgetRange:      v.budget ?? '',
      message:          v.message,
      preferredContact: contactMap[v.contactMethod ?? ''] ?? 'Email',
      website:          (document.querySelector('.contact__honeypot') as HTMLInputElement)?.value ?? '',
    };
    this.api.post('/contact', payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.submitted.set(true);
        this.toast.success('Message sent!', 'We\'ll get back to you within 24 hours.');
        this.startCooldown(30);
      },
      error: (err) => {
        this.submitting.set(false);
        if (err?.status === 429) {
          this.toast.warning('Too many submissions', 'Please wait 10 minutes before trying again.');
        } else {
          this.toast.error('Submission failed', 'Please check the form and try again.');
        }
      },
    });
  }

  resetForm(): void {
    this.form.reset({ contactMethod: 'email' });
    this.submitted.set(false);
  }

  getEmailError(): string {
    const ctrl = this.form.controls.email;
    if (ctrl.errors?.['required']) return 'Email is required';
    if (ctrl.errors?.['email']) return 'Enter a valid email address';
    return '';
  }

  private startCooldown(seconds: number): void {
    this.cooldownRemaining.set(seconds);
    const timer = setInterval(() => {
      this.cooldownRemaining.update(v => {
        if (v <= 1) { clearInterval(timer); return 0; }
        return v - 1;
      });
    }, 1000);
  }
}
