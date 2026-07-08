import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/**
 * Reusable numeric field. Built on a plain text input (like TextBox — no native
 * number spinner) that accepts digits only.
 *
 *  - `decimals` — number of decimal places. `0` (default) = integer only;
 *    any value `> 0` enables a decimal point limited to that many places.
 *  - `currency` — bare attribute; on blur, group with thousands separators
 *    (padded to `decimals` places).
 *
 * While focused the field shows a plain, editable number.
 * Emits a `number | null` value and works with template-driven and reactive forms.
 */
@Component({
  selector: 'app-number-box',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatFormFieldModule, MatInputModule],
  templateUrl: './number-box.html',
  styleUrl: './number-box.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumberBox), multi: true },
  ],
})
export class NumberBox implements ControlValueAccessor {
  readonly label = input('');
  readonly placeholder = input('');
  readonly hint = input('');
  readonly required = input(false);
  /** Decimal places: 0 = integer only, > 0 = allow that many decimals. */
  readonly decimals = input(0);
  /** Add the bare `currency` attribute to group the number with thousands separators on blur. */
  readonly currency = input(false, { transform: booleanAttribute });

  protected readonly display = signal('');
  protected readonly disabled = signal(false);

  /** Source-of-truth numeric value (the display string is derived from it). */
  private value: number | null = null;

  private onChange: (value: number | null) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: number | null): void {
    this.value = value ?? null;
    this.display.set(this.formatForDisplay(this.value));
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  /** On focus, show the plain (ungrouped) number so it is easy to edit. */
  protected onFocus(): void {
    this.display.set(this.value === null ? '' : String(this.value));
  }

  /** Allow only digits (and one dot when decimals are enabled) plus editing keys. */
  protected onKeydown(event: KeyboardEvent): void {
    const editingKeys = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
      'ArrowLeft', 'ArrowRight', 'Home', 'End',
    ];
    if (editingKeys.includes(event.key) || event.ctrlKey || event.metaKey) {
      return;
    }
    if (event.key === '.') {
      const target = event.target as HTMLInputElement;
      if (this.decimals() > 0 && !target.value.includes('.')) {
        return;
      }
      event.preventDefault();
      return;
    }
    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  /** Sanitize the text (handles paste too) and emit the parsed number. */
  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const sanitized = this.sanitize(target.value);
    if (sanitized !== target.value) {
      target.value = sanitized;
    }
    this.display.set(sanitized);
    this.value = this.toNumber(sanitized);
    this.onChange(this.value);
  }

  /** On blur, show the (optionally grouped) formatted number. */
  protected onBlur(): void {
    this.display.set(this.formatForDisplay(this.value));
    this.onTouched();
  }

  private sanitize(raw: string): string {
    const maxDecimals = this.decimals();
    if (maxDecimals <= 0) {
      return raw.replace(/\D/g, '');
    }

    // Decimal: keep digits and a single dot, capped at `decimals` places.
    const cleaned = raw.replace(/[^\d.]/g, '');
    const firstDot = cleaned.indexOf('.');
    if (firstDot === -1) {
      return cleaned;
    }

    const intPart = cleaned.slice(0, firstDot);
    const fracPart = cleaned
      .slice(firstDot + 1)
      .replace(/\./g, '')
      .slice(0, maxDecimals);
    return `${intPart}.${fracPart}`;
  }

  private toNumber(text: string): number | null {
    if (text === '' || text === '.') {
      return null;
    }
    const parsed = Number(text);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private formatForDisplay(value: number | null): string {
    if (value === null || Number.isNaN(value)) {
      return '';
    }
    // Without `currency`, show the plain number as-is.
    if (!this.currency()) {
      return String(value);
    }
    // With `currency`, group with thousands separators (padded to `decimals`).
    const fractionDigits = Math.max(0, this.decimals());
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
      useGrouping: true,
    }).format(value);
  }
}
