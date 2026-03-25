import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgFor, NgClass } from '@angular/common';

export interface RadioOption {
  value: string;
  label: string;
}

let nextId = 0;

@Component({
  selector: 'app-radio-group',
  standalone: true,
  imports: [NgFor, NgClass],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => RadioGroupComponent),
    multi: true,
  }],
  template: `
    <fieldset class="radio-group" [class.radio-group--horizontal]="horizontal">
      <legend class="radio-group__legend">{{ label }}</legend>
      <div class="radio-group__options" [ngClass]="horizontal ? 'radio-group__options--horizontal' : ''">
        <label
          *ngFor="let opt of options"
          class="radio-group__option"
          [class.radio-group__option--checked]="value === opt.value"
        >
          <input
            type="radio"
            [name]="groupName"
            [value]="opt.value"
            [checked]="value === opt.value"
            [disabled]="disabled"
            class="radio-group__input"
            (change)="onSelect(opt.value)"
            (blur)="onTouched()"
          />
          <span class="radio-group__custom-radio" aria-hidden="true"></span>
          {{ opt.label }}
        </label>
      </div>
    </fieldset>
  `,
  styleUrl: './radio-group.component.scss',
})
export class RadioGroupComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() options: RadioOption[] = [];
  @Input() horizontal = false;

  readonly groupName = `radio-${nextId++}`;

  value = '';
  disabled = false;

  private onChangeFn: (v: string) => void = () => {};
  onTouched: () => void = () => {};

  writeValue(value: string): void { this.value = value ?? ''; }
  registerOnChange(fn: (v: string) => void): void { this.onChangeFn = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled = isDisabled; }

  onSelect(value: string): void {
    this.value = value;
    this.onChangeFn(value);
  }
}
