import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import relativeTime from 'dayjs/plugin/relativeTime';
import { DATE_FORMAT } from '@config';

dayjs.extend(relativeTime);
dayjs.locale('vi');

type DateType = string | Date | dayjs.Dayjs;

/**
 * Format date to display format
 */
export const formatDate = (date: DateType, format: string = DATE_FORMAT.DISPLAY): string => {
  if (!date) return '';
  return dayjs(date).format(format);
};

/**
 * Format date with time
 */
export const formatDateTime = (date: DateType): string => {
  return formatDate(date, DATE_FORMAT.DISPLAY_WITH_TIME);
};

/**
 * Format time only
 */
export const formatTime = (date: DateType): string => {
  return formatDate(date, DATE_FORMAT.TIME);
};

/**
 * Get relative time (e.g., "2 hours ago")
 */
export const getRelativeTime = (date: DateType): string => {
  return dayjs(date).fromNow();
};

/**
 * Check if date is today
 */
export const isToday = (date: DateType): boolean => {
  return dayjs(date).isSame(dayjs(), 'day');
};

/**
 * Check if date is in the past
 */
export const isPast = (date: DateType): boolean => {
  return dayjs(date).isBefore(dayjs());
};

/**
 * Check if date is in the future
 */
export const isFuture = (date: DateType): boolean => {
  return dayjs(date).isAfter(dayjs());
};

/**
 * Get days between two dates
 */
export const getDaysBetween = (start: DateType, end: DateType): number => {
  return dayjs(end).diff(dayjs(start), 'day');
};
