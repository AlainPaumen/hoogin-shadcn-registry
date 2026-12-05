// @hoogin/data-table-cells — do not edit; to change it, fork it (see the shadcn-hoogin skill)
import { FormattedCell } from "./formatted.cell";
import { currencyFormatter } from "./formatters.utils";

export function CurrencyCell({ value }: { value: number }) {
    return <FormattedCell value={value} align="right" format={(value) => currencyFormatter(value)} />
}
