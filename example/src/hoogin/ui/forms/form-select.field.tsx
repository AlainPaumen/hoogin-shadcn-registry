// @hoogin/form-fields — do not edit; to change it, fork it (see the shadcn-hoogin skill)
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import {
  FormField,
  type FormFieldProps,
  type KeysOfType,
} from "@/hoogin/ui/forms/form.field"

type SelectOption = {
  value: string
  label: string
}

export function FormSelectField<
  TFormData,
  TName extends KeysOfType<TFormData, string>,
>({
  form,
  name,
  label,
  description,
  required,
  validators,
  disabled,
  placeholder,
  ariaLabel,
  options,
  className,
}: Omit<FormFieldProps<TFormData, TName>, "children"> & {
  disabled?: boolean
  placeholder?: string
  ariaLabel?: string
  options: SelectOption[]
}) {
  return (
    <FormField
      form={form}
      name={name}
      label={label}
      description={description}
      required={required}
      validators={validators}
      className={className}
    >
      {(field) => (
        <Select
          items={options}
          value={(field.state.value as string) || undefined}
          onValueChange={(value) =>
            field.handleChange(value as typeof field.state.value)
          }
          onOpenChange={() => field.handleBlur()}
          disabled={disabled}
        >
          <SelectTrigger
            aria-invalid={field.invalid || undefined}
            aria-labelledby={label ? `${field.name}-label` : undefined}
            aria-label={label ? undefined : ariaLabel}
            aria-describedby={field.invalid ? `${field.name}-error` : undefined}
            className={cn("w-full", className)}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  label={option.label}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
    </FormField>
  )
}
