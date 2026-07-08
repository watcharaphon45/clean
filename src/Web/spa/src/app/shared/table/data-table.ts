import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import {
  type ColumnDef,
  type PaginationState,
  type RowData,
  type SortingState,
  type Updater,
  createAngularTable,
  FlexRenderDirective,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
} from '@tanstack/angular-table';

export type ColumnAlign = 'left' | 'center' | 'right';

// Typed `meta` on every column def — lets callers set per-column text alignment
// (and future presentation flags) with autocomplete: `{ meta: { align: 'right' } }`.
declare module '@tanstack/table-core' {
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: ColumnAlign;
  }
}

/**
 * Generic, headless-powered data table (TanStack Table + Material-styled shell).
 *
 * Pass `columns` (TanStack `ColumnDef`) + `data`; sorting and client-side pagination
 * are handled internally. Cells render whatever a column's `cell`/`header` returns —
 * a string, or a component via `flexRenderComponent(...)` for rich/coloured cells.
 */
@Component({
  selector: 'app-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FlexRenderDirective, MatIconModule, MatButtonModule],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class DataTable<T> {
  readonly data = input.required<T[]>();
  readonly columns = input.required<ColumnDef<T, any>[]>();
  readonly sortable = input(true, { transform: booleanAttribute });
  readonly pageable = input(true, { transform: booleanAttribute });
  readonly pageSize = input(10);
  readonly emptyText = input('No data to display');

  private readonly sorting = signal<SortingState>([]);
  // Resets to page 0 whenever the caller changes pageSize; caller paging persists otherwise.
  private readonly pagination = linkedSignal<PaginationState>(() => ({
    pageIndex: 0,
    pageSize: this.pageSize(),
  }));

  private readonly setSorting = (updater: Updater<SortingState>) =>
    this.sorting.update((prev) => (updater instanceof Function ? updater(prev) : updater));
  private readonly setPagination = (updater: Updater<PaginationState>) =>
    this.pagination.update((prev) => (updater instanceof Function ? updater(prev) : updater));

  protected readonly table = createAngularTable<T>(() => ({
    data: this.data(),
    columns: this.columns(),
    state: {
      sorting: this.sorting(),
      pagination: this.pagination(),
    },
    enableSorting: this.sortable(),
    onSortingChange: this.setSorting,
    onPaginationChange: this.setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: this.pageable() ? getPaginationRowModel() : undefined,
  }));

  /** "1–5 of 12" style range for the current page. */
  protected rangeLabel(): string {
    const { pageIndex, pageSize } = this.table.getState().pagination;
    const total = this.table.getFilteredRowModel().rows.length;
    const start = total === 0 ? 0 : pageIndex * pageSize + 1;
    const end = Math.min((pageIndex + 1) * pageSize, total);
    return `${start}–${end} of ${total}`;
  }
}
