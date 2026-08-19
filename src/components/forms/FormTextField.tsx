import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { cn } from "@/lib/utils";

interface FormTextFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  type?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "default" | "sm";
  labelClassName?: string;
  itemClassName?: string;
  inputClassName?: string;
}

export function FormTextField<T extends FieldValues>({
  control,
  name,
  label,
  type = "text",
  placeholder,
  min,
  max,
  disabled = false,
  size = "default",
  labelClassName,
  itemClassName,
  inputClassName,
}: FormTextFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={itemClassName}>
          <FormLabel
            className={cn(
              "text-xs font-semibold text-muted-foreground",
              labelClassName,
            )}
          >
            {label}
          </FormLabel>
          <FormControl>
            <Input
              type={type}
              min={min}
              max={max}
              disabled={disabled}
              placeholder={placeholder}
              className={cn(size === "sm" && "h-9 text-xs", inputClassName)}
              {...field}
              value={field.value ?? ""}
              onChange={(event) => {
                if (type === "number") {
                  const next = event.target.value;
                  field.onChange(next === "" ? 0 : Number(next));
                  return;
                }
                field.onChange(event.target.value);
              }}
            />
          </FormControl>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  );
}
