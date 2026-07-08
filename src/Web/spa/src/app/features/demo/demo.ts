import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AreaBox,
  Checkbox,
  DatePicker,
  NumberBox,
  SelectInput,
  SelectOption,
  TextBox,
} from '../../shared/form';
import { ColumnDef, DataTable, flexRenderComponent } from '../../shared/table';

type StockStatus = 'ok' | 'low' | 'out';

interface ProductRow {
  name: string;
  category: string;
  price: number;
  stock: number;
  status: StockStatus;
  statusLabel: string;
}

/** Rich, coloured status cell rendered into the table via `flexRenderComponent`. */
@Component({
  selector: 'app-demo-status-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="chip chip--{{ status() }}">{{ label() }}</span>`,
  styles: `
    .chip {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 600;
      line-height: 1.4;
    }
    .chip--ok {
      background: var(--app-success-bg);
      color: var(--app-success);
    }
    .chip--low {
      background: var(--app-warning-bg);
      color: var(--app-warning);
    }
    .chip--out {
      background: var(--app-danger-bg);
      color: var(--app-danger);
    }
  `,
})
export class DemoStatusCell {
  readonly status = input<StockStatus>('ok');
  readonly label = input('');
}

/**
 * Showcase ("kitchen sink") page for the shared form components.
 * Every control is bound to a single reactive form so its live value is visible.
 */
@Component({
  selector: 'app-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    JsonPipe,
    TextBox,
    NumberBox,
    SelectInput,
    DatePicker,
    Checkbox,
    AreaBox,
    DataTable,
  ],
  templateUrl: './demo.html',
  styleUrl: './demo.scss',
})
export class Demo {
  private readonly fb = inject(FormBuilder);

  protected readonly form = this.fb.group({
    name: ['Prenatal Multivitamin', Validators.required],
    price: [890, [Validators.required, Validators.min(0)]],
    quantity: [12],
    category: ['vitamins'],
    launchDate: [null],
    isActive: [true],
    description: [''],
  });

  protected readonly categories: SelectOption[] = [
    { value: 'vitamins', label: 'Vitamins' },
    { value: 'tests', label: 'Test kits' },
    { value: 'supplements', label: 'Supplements' },
  ];

  /** Demo dataset for the shared data table (sortable + paginated). */
  protected readonly tableRows: ProductRow[] = [
    { name: 'Prenatal Multivitamin', category: 'Vitamins', price: 890, stock: 128, status: 'ok', statusLabel: 'In stock' },
    { name: 'Ovulation Predictor Kit', category: 'Test kits', price: 1290, stock: 64, status: 'ok', statusLabel: 'In stock' },
    { name: 'Fertility Support for Men', category: 'Supplements', price: 1050, stock: 18, status: 'low', statusLabel: 'Low stock' },
    { name: 'Folic Acid 400mcg', category: 'Vitamins', price: 320, stock: 240, status: 'ok', statusLabel: 'In stock' },
    { name: 'Pregnancy Test Strips', category: 'Test kits', price: 250, stock: 0, status: 'out', statusLabel: 'Out of stock' },
    { name: 'CoQ10 200mg', category: 'Supplements', price: 1480, stock: 12, status: 'low', statusLabel: 'Low stock' },
    { name: 'Omega-3 DHA', category: 'Supplements', price: 760, stock: 96, status: 'ok', statusLabel: 'In stock' },
    { name: 'Iron + Vitamin C', category: 'Vitamins', price: 410, stock: 8, status: 'low', statusLabel: 'Low stock' },
    { name: 'Basal Thermometer', category: 'Test kits', price: 590, stock: 0, status: 'out', statusLabel: 'Out of stock' },
    { name: 'Vitamin D3 2000IU', category: 'Vitamins', price: 350, stock: 175, status: 'ok', statusLabel: 'In stock' },
    { name: 'Myo-Inositol Powder', category: 'Supplements', price: 990, stock: 31, status: 'ok', statusLabel: 'In stock' },
    { name: 'hCG Test Cassette', category: 'Test kits', price: 180, stock: 5, status: 'low', statusLabel: 'Low stock' },
  ];

  protected readonly tableColumns: ColumnDef<ProductRow, any>[] = [
    { accessorKey: 'name', header: 'Product' },
    { accessorKey: 'category', header: 'Category' },
    {
      accessorKey: 'price',
      header: 'Price',
      meta: { align: 'right' },
      cell: (info) => '฿' + (info.getValue() as number).toLocaleString('en-US'),
    },
    // { accessorKey: 'stock', header: 'Stock', meta: { align: 'right' } },
    {
      accessorKey: 'status',
      header: 'Status',
      enableSorting: false,
      meta: { align: 'center' },
      cell: (info) =>
        flexRenderComponent(DemoStatusCell, {
          inputs: { status: info.row.original.status, label: info.row.original.statusLabel },
        }),
    },
  ];

  protected readonly snippets = {
    textBox:
      '<app-text-box\n' +
      '  label="Product name"\n' +
      '  formControlName="name"\n' +
      '  [required]="true"\n' +
      '  hint="สูงสุด 200 ตัวอักษร" />',
    numberBox:
      '<!-- decimals=2 + currency → 1,234.50 -->\n' +
      '<app-number-box\n' +
      '  label="Price (฿)"\n' +
      '  formControlName="price"\n' +
      '  [decimals]="2"\n' +
      '  currency />\n\n' +
      '<!-- integer ธรรมดา (decimals=0) -->\n' +
      '<app-number-box\n' +
      '  label="Quantity"\n' +
      '  formControlName="quantity" />',
    select:
      '<!-- พิมพ์ค้นหาได้ + กด X เคลียร์ -->\n' +
      '<app-select-input\n' +
      '  label="Category"\n' +
      '  formControlName="category"\n' +
      '  [options]="categories" />',
    datePicker:
      '<!-- พิมพ์ dd/mm/yyyy หรือเลือกจากปฏิทิน -->\n' +
      '<app-date-picker\n' +
      '  label="Launch date"\n' +
      '  formControlName="launchDate" />',
    checkbox:
      '<app-checkbox\n' +
      '  label="Active"\n' +
      '  formControlName="isActive" />',
    areaBox:
      '<app-area-box\n' +
      '  label="Description"\n' +
      '  formControlName="description"\n' +
      '  [rows]="4" />',
    grid:
      '<!-- 2 คอลัมน์เท่ากัน (มือถือเต็มแถว) -->\n' +
      '<div class="row">\n' +
      '  <div class="col-12 col-md-6">…</div>\n' +
      '  <div class="col-12 col-md-6">…</div>\n' +
      '</div>\n\n' +
      '<!-- offset: เว้นคอลัมน์ว่างด้านซ้าย + ปรับ gutter -->\n' +
      '<div class="row" style="--grid-gap: 12px">\n' +
      '  <div class="col-md-6 offset-md-3">…</div>\n' +
      '</div>',
    table:
      '// column defs (TanStack ColumnDef)\n' +
      "columns: ColumnDef<Row, any>[] = [\n" +
      "  { accessorKey: 'name', header: 'Product' },\n" +
      "  // meta.align → จัดชิดซ้าย/ขวา/กึ่งกลาง ราย column\n" +
      "  { accessorKey: 'price', header: 'Price',\n" +
      "    meta: { align: 'right' },\n" +
      "    cell: (i) => '฿' + i.getValue() },\n" +
      "  // rich cell → component รับ props per-row\n" +
      "  { accessorKey: 'status', header: 'Status', enableSorting: false,\n" +
      "    meta: { align: 'center' },\n" +
      '    cell: (i) => flexRenderComponent(StatusCell,\n' +
      '      { inputs: { status: i.row.original.status } }) },\n' +
      '];\n\n' +
      '<!-- ใช้งาน: sort/pagination จัดการให้ในตัว -->\n' +
      '<app-data-table [data]="rows" [columns]="columns" [pageSize]="5" />',
  };
}
