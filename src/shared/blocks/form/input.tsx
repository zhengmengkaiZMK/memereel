import type { ComponentProps } from 'react';
import { ControllerRenderProps } from 'react-hook-form';

import { Input as InputComponent } from '@/shared/components/ui/input';
import { FormField } from '@/shared/types/blocks/form';

export function Input({
  field,
  formField,
  data: _data,
  ...controlProps
}: {
  field: FormField;
  formField: ControllerRenderProps<Record<string, unknown>, string>;
  data?: unknown;
} & ComponentProps<'input'>) {
  return (
    <InputComponent
      {...controlProps}
      name={formField.name}
      ref={formField.ref}
      onBlur={formField.onBlur}
      value={formField.value as string}
      onChange={formField.onChange}
      type={field.type || 'text'}
      placeholder={field.placeholder}
      className="bg-background placeholder:text-base-content/50 rounded-md"
      {...field.attributes}
    />
  );
}
