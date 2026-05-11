import { APP_CONFIG } from '@config';

/**
 * Format currency to VND
 */
export const formatCurrency = (amount: number): string => {
  if (!amount && amount !== 0) return '';

  return new Intl.NumberFormat(APP_CONFIG.LOCALE, {
    style: 'currency',
    currency: APP_CONFIG.CURRENCY,
  }).format(amount);
};

/**
 * Format number with thousand separator
 */
export const formatNumber = (number: number): string => {
  if (!number && number !== 0) return '';

  return new Intl.NumberFormat(APP_CONFIG.LOCALE).format(number);
};

/**
 * Parse formatted currency string to number
 */
export const parseCurrency = (currencyString: string): number => {
  if (!currencyString) return 0;
  return parseFloat(currencyString.replace(/[^\d.-]/g, ''));
};
