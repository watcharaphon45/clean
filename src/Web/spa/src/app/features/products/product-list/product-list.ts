import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ColumnDef, DataTable, flexRenderComponent } from '../../../shared/table';
import { ProductDto, ProductsService } from '../products.service';

type StockStatus = 'ok' | 'low' | 'out';

/** Derive a stock status + label from the raw stock count (presentation lives on the client). */
function statusOf(stock: number): StockStatus {
  if (stock <= 0) return 'out';
  if (stock <= 20) return 'low';
  return 'ok';
}

function labelOf(status: StockStatus): string {
  return status === 'ok' ? 'In stock' : status === 'low' ? 'Low stock' : 'Out of stock';
}

/** Coloured stock-status chip, rendered into the table via `flexRenderComponent`. */
@Component({
  selector: 'app-product-status-cell',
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
export class ProductStatusCell {
  readonly status = input<StockStatus>('ok');
  readonly label = input('');
}

interface Kpi {
  label: string;
  value: string;
  hint: string;
  icon: string;
  tone: 'teal' | 'green' | 'amber' | 'red';
}

@Component({
  selector: 'app-product-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule, DataTable],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList implements OnInit, OnDestroy {
  private readonly productsService = inject(ProductsService);
  private readonly cdr = inject(ChangeDetectorRef);
  private subscription?: Subscription;

  protected rows: ProductDto[] = [];
  protected kpis: Kpi[] = [];
  protected loading = true;

  ngOnInit(): void {
    this.subscription = this.productsService.getProducts().subscribe({
      next: (products) => {
        console.log(products);
        this.rows = products;
        console.log(this.rows);
        this.kpis = this.buildKpis(products);
        this.loading = false;
        this.cdr.markForCheck(); // OnPush: tell Angular this component needs re-checking
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private buildKpis(rows: ProductDto[]): Kpi[] {
    const count = (status: StockStatus) => rows.filter((r) => statusOf(r.stock) === status).length;
    return [
      { label: 'Total products', value: `${rows.length}`, hint: 'In catalog', icon: 'inventory_2', tone: 'teal' },
      { label: 'In stock', value: `${count('ok')}`, hint: 'Healthy levels', icon: 'check_circle', tone: 'green' },
      { label: 'Low stock', value: `${count('low')}`, hint: 'Reorder soon', icon: 'warning', tone: 'amber' },
      { label: 'Out of stock', value: `${count('out')}`, hint: 'Needs restock', icon: 'error', tone: 'red' },
    ];
  }

  protected readonly columns: ColumnDef<ProductDto, any>[] = [
    { accessorKey: 'name', header: 'Product' },
    { accessorKey: 'category', header: 'Category' },
    {
      accessorKey: 'price',
      header: 'Price',
      meta: { align: 'right' },
      cell: (info) => '฿' + (info.getValue() as number).toLocaleString('en-US'),
    },
    { accessorKey: 'stock', header: 'Stock', meta: { align: 'right' } },
    {
      id: 'status',
      header: 'Status',
      enableSorting: false,
      meta: { align: 'center' },
      cell: (info) => {
        const status = statusOf(info.row.original.stock);
        return flexRenderComponent(ProductStatusCell, { inputs: { status, label: labelOf(status) } });
      },
    },
  ];
}
