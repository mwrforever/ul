import { useEffect, useMemo, useRef, useState } from 'react';

interface IPaymentPinInputProps {
  value?: string;
  onChange?: (value: string) => void;
  length?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  mask?: boolean;
  className?: string;
}

const onlyDigits = (value: string, maxLength: number): string => {
  return value.replace(/\D/g, '').slice(0, maxLength);
};

const PaymentPinInput = ({
  value = '',
  onChange,
  length = 6,
  disabled = false,
  autoFocus = false,
  mask = true,
  className,
}: IPaymentPinInputProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = useState(false);
  const normalizedValue = useMemo(() => onlyDigits(value, length), [value, length]);

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRef.current?.focus();
    }
  }, [autoFocus, disabled]);

  const focusInput = () => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className={[
        'payment-pin',
        focused ? 'payment-pin-focused' : '',
        disabled ? 'payment-pin-disabled' : '',
        className || '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={focusInput}
      onKeyDown={(event) => {
        if ((event.key === 'Enter' || event.key === ' ') && !disabled) {
          event.preventDefault();
          focusInput();
        }
      }}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label="Payment PIN input"
    >
      <input
        ref={inputRef}
        className="payment-pin-native-input"
        type="tel"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        value={normalizedValue}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(event) => onChange?.(onlyDigits(event.target.value, length))}
      />
      {Array.from({ length }).map((_, index) => {
        const char = normalizedValue[index] ?? '';
        const filled = Boolean(char);
        return (
          <div key={`pin-cell-${index}`} className={`payment-pin-cell ${filled ? 'filled' : ''}`}>
            {filled ? (mask ? <span className="payment-pin-dot" aria-hidden="true" /> : char) : ''}
          </div>
        );
      })}
    </div>
  );
};

export default PaymentPinInput;
