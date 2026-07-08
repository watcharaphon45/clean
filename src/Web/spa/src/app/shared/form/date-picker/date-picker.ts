import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  DateAdapter,
  MAT_DATE_LOCALE,
  NativeDateAdapter,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';

/**
 * Date adapter that parses typed `dd/mm/yyyy` text correctly.
 * The stock NativeDateAdapter delegates to `Date.parse`, which always assumes
 * mm/dd/yyyy and would swap day/month (e.g. 01/02/2002 -> 02/01/2002).
 * Formatting/calendar behaviour is inherited unchanged (driven by the locale).
 */
class DdMmYyyyDateAdapter extends NativeDateAdapter {
  override parse(value: unknown): Date | null {
    if (typeof value === 'string') {
      const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!match) {
        return null;
      }
      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(match[3]);
      const date = new Date(year, month - 1, day);
      // Reject impossible dates such as 31/02/2002.
      const isValid =
        date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
      return isValid ? date : null;
    }
    return super.parse(value);
  }
}

/**
 * Reusable date field wrapping Angular Material's datepicker (Date value).
 *
 * The text input is masked to accept digits only (max 8), auto-formatted as
 * dd/mm/yyyy, and parsed with the en-GB locale so day/month/year order matches.
 * An internal FormControl bridges the value to the outer form via
 * ControlValueAccessor; a native date adapter is shipped so it works standalone.
 */
@Component({
  selector: 'app-date-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatDatepickerModule],
  templateUrl: './date-picker.html',
  styleUrl: './date-picker.scss',
  providers: [
    provideNativeDateAdapter(),
    { provide: DateAdapter, useClass: DdMmYyyyDateAdapter }, // parse dd/mm/yyyy correctly
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' }, // dd/MM/yyyy display order
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DatePicker), multi: true },
  ],
})
export class DatePicker implements ControlValueAccessor {
  readonly label = input('');
  readonly placeholder = input('');
  readonly hint = input('');
  readonly required = input(false);

  protected readonly control = new FormControl<Date | null>(null);

  private onChange: (value: Date | null) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    this.control.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((value) => this.onChange(value));
  }

  writeValue(value: Date | string | null): void {
    this.control.setValue(value ? new Date(value) : null, { emitEvent: false });
  }

  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (isDisabled) {
      this.control.disable({ emitEvent: false });
    } else {
      this.control.enable({ emitEvent: false });
    }
  }

  /** Allow only digits and editing keys — blocks letters and other characters. */
  protected onKeydown(event: KeyboardEvent): void {
    const editingKeys = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
      'ArrowLeft', 'ArrowRight', 'Home', 'End',
    ];
    if (editingKeys.includes(event.key) || event.ctrlKey || event.metaKey) {
      return;
    }
    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  /** Mask free text into dd/mm/yyyy, keeping at most 8 digits. */
  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const digits = target.value.replace(/\D/g, '').slice(0, 8);

    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }

    if (formatted !== target.value) {
      target.value = formatted;
    }
  }
}
