import { CardTokenPayload } from '../types';

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function detectCardBrand(digits: string): string {
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'American Express';
  if (/^6(?:011|5)/.test(digits)) return 'Discover';
  return 'Card';
}

export function passesLuhn(digits: string): boolean {
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);
    if (Number.isNaN(digit)) return false;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function validateAndTokenizeCard(input: {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
}): { ok: true; token: CardTokenPayload } | { ok: false; error: string } {
  const holder = input.cardholderName.trim();
  const digits = input.cardNumber.replace(/\D/g, '');
  const cvvDigits = input.cvv.replace(/\D/g, '');
  const expiryMatch = input.expiry.trim().match(/^(\d{2})\/(\d{2})$/);

  if (holder.length < 2) {
    return { ok: false, error: 'Please enter the cardholder full name.' };
  }
  if (!passesLuhn(digits)) {
    return { ok: false, error: 'Please enter a valid card number.' };
  }
  if (!expiryMatch) {
    return { ok: false, error: 'Please enter a valid expiration date (MM/YY).' };
  }

  const month = parseInt(expiryMatch[1], 10);
  const year = 2000 + parseInt(expiryMatch[2], 10);
  if (month < 1 || month > 12) {
    return { ok: false, error: 'Expiration month must be between 01 and 12.' };
  }
  const now = new Date();
  const expEnd = new Date(year, month, 0, 23, 59, 59);
  if (expEnd < now) {
    return { ok: false, error: 'This card has expired.' };
  }

  if (cvvDigits.length < 3 || cvvDigits.length > 4) {
    return { ok: false, error: 'Please enter a valid 3 or 4 digit security code (CVV).' };
  }

  // Raw PAN and CVV are intentionally discarded here; only safe tokenized metadata leaves the form.
  return {
    ok: true,
    token: {
      cardBrand: detectCardBrand(digits),
      cardLast4: digits.slice(-4),
      cardholderName: holder,
    },
  };
}
