import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  MatAutocomplete,
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface SelectOption {
  value: string | number;
  label: string;
}

/**
 * Reusable searchable dropdown (combobox) built on Angular Material's autocomplete.
 * - Type in the display field to filter options by label.
 * - Clear the selection with the X button.
 * - Only values that exist in `options` can be committed (free text is rejected on blur).
 * Works with template-driven ([(ngModel)]) and reactive (formControlName) forms.
 */
@Component({
  selector: 'app-select-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './select-input.html',
  styleUrl: './select-input.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectInput), multi: true },
  ],
})
export class SelectInput implements ControlValueAccessor {
  readonly label = input('');
  readonly placeholder = input('');
  readonly hint = input('');
  readonly required = input(false);
  readonly options = input<SelectOption[]>([]);

  /** Bound to the input: holds the selected option object, or the typed string while searching. */
  protected readonly inputControl = new FormControl<string | SelectOption>('', { nonNullable: true });
  protected readonly selectedValue = signal<string | number | null>(null);
  protected readonly hasValue = signal(false);

  /** Current search term (updated as the user types). */
  private readonly term = signal('');

  private readonly autocomplete = viewChild.required(MatAutocomplete);

  protected readonly filteredOptions = computed(() => {
    const term = this.term().trim().toLowerCase();
    const options = this.options();
    return term ? options.filter((option) => option.label.toLowerCase().includes(term)) : options;
  });

  private onChange: (value: string | number | null) => void = () => {};
  protected onTouched: () => void = () => {};

  /** Renders the selected option as its label (fixes the "[object Object]" display). */
  protected readonly displayFn = (option: SelectOption | string | null): string =>
    option && typeof option === 'object' ? option.label : (option ?? '');

  writeValue(value: string | number | null): void {
    const option = this.options().find((o) => o.value === value) ?? null;
    this.selectedValue.set(value ?? null);
    this.inputControl.setValue(option ?? '', { emitEvent: false });
    this.term.set('');
    this.hasValue.set(option !== null);
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (isDisabled) {
      this.inputControl.disable({ emitEvent: false });
    } else {
      this.inputControl.enable({ emitEvent: false });
    }
  }

  protected onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.term.set(text);
    this.hasValue.set(text.length > 0);
  }

  protected onSelected(event: MatAutocompleteSelectedEvent): void {
    const option = event.option.value as SelectOption;
    this.selectedValue.set(option.value);
    this.term.set('');
    this.hasValue.set(true);
    this.onChange(option.value);
  }

  protected onBlur(): void {
    // Reject free text: if the user typed without selecting, revert to the committed option.
    if (typeof this.inputControl.value === 'string') {
      const option = this.options().find((o) => o.value === this.selectedValue()) ?? null;
      this.inputControl.setValue(option ?? '', { emitEvent: false });
      this.hasValue.set(option !== null);
    }
    this.term.set('');
    this.onTouched();
  }

  protected clear(): void {
    this.selectedValue.set(null);
    this.inputControl.setValue('', { emitEvent: false });
    this.term.set('');
    this.hasValue.set(false);
    // Clear the option highlight in the (still-open) panel, not just the field value.
    this.autocomplete().options.forEach((option) => option.deselect());
    this.onChange(null);
  }
}
