import { Input, labelClass } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import type { InputHTMLAttributes, ReactNode } from "react";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  rightElement?: ReactNode;
}

export function FormField({ label, error, rightElement, className, ...props }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor={props.id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <Input
          className={cn(
            error ? "border-danger focus:border-danger focus:ring-danger" : "",
            rightElement ? "pr-10" : "",
            className
          )}
          state={error ? "error" : "default"}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted">
            {rightElement}
          </div>
        )}
      </div>
      {error && (
        <Text variant="caption" className="text-danger">
          {error}
        </Text>
      )}
    </div>
  );
}
