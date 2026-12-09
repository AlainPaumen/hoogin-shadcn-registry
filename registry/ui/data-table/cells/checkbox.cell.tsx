// @hoogin/data-table-cells — do not edit; to change it, fork it (see the shadcn-hoogin skill)
import { FormattedCell } from "./formatted.cell";
import { checkBoxFormatter } from "./formatters.utils";

export function CheckboxCell({ value }: { value?: boolean }) {
    return <FormattedCell value={value} align="center" format={(value) => checkBoxFormatter(value)} />
}
