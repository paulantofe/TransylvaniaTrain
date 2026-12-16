import { forwardRef, type InputHTMLAttributes } from 'react';

export interface TextInputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ label, id, className = '', ...props }, ref) => {
    const classes = ['text-input__control', className]
      .filter(Boolean)
      .join(' ');

    return (
      <div className="text-input">
        <label className="text-input__label" htmlFor={id}>
          {label}
        </label>
        <input ref={ref} id={id} className={classes} {...props} />
      </div>
    );
  },
);

TextInput.displayName = 'TextInput';
