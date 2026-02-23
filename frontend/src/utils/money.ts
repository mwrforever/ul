export const normalizeYuanInput = (value: string | number | null | undefined): string => {
  const raw = String(value ?? '').replace(/[^\d.]/g, '');
  if (!raw) {
    return '';
  }
  const [intPartRaw, decimalRaw = ''] = raw.split('.');
  const intPart = intPartRaw.replace(/^0+(?=\d)/, '').slice(0, 12) || '0';
  const decimalPart = decimalRaw.slice(0, 2);
  return decimalPart ? `${intPart}.${decimalPart}` : intPart;
};

export const yuanToFenString = (value: string | number): string => {
  const normalized = normalizeYuanInput(value);
  if (!normalized) {
    return '0';
  }
  const [intPart, decimalPart = ''] = normalized.split('.');
  const fenDecimal = `${decimalPart}00`.slice(0, 2);
  const fen = `${intPart}${fenDecimal}`.replace(/^0+(?=\d)/, '');
  return fen || '0';
};

export const formatYuan = (value: string | number | null | undefined): string => {
  const normalized = normalizeYuanInput(value);
  if (!normalized) {
    return '0.00';
  }
  const [intPart, decimalPart = ''] = normalized.split('.');
  return `${intPart}.${`${decimalPart}00`.slice(0, 2)}`;
};
