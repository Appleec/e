import getTag from '../lang/getTag';

/**
 * The generic date constructor. Replicates the Date constructor. Used to build
 * generic functions.
 *
 * @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
 */
interface GenericDateConstructor<DateType extends Date = Date> {
  /**
   * The date constructor. Creates date with the current date and time.
   *
   * @returns The date instance
   */
  new (): DateType;

  /**
   * The date constructor. Creates date with the passed date, number of
   * milliseconds or string to parse.
   *
   * @param value - The date, number of milliseconds or string to parse
   *
   * @returns The date instance
   */
  new (value: Date | number | string): DateType;

  /**
   * The date constructor. Creates date with the passed date values (year,
   * month, etc.) Note that the month is 0-indexed.
   *
   * @param year - The year
   * @param month - The month. Note that the month is 0-indexed.
   * @param date - The day of the month
   * @param hours - The hours
   * @param minutes - The minutes
   * @param seconds - The seconds
   * @param ms - The milliseconds
   *
   * @returns The date instance
   */
  new (
    year: number,
    month: number,
    date?: number,
    hours?: number,
    minutes?: number,
    seconds?: number,
    ms?: number,
  ): DateType;
}

/**
 * Convert date string to date
 *
 * @name toDate
 * @since 0.3.0
 * @category Time
 * @summary Convert the given argument to an instance of Date.
 *
 * @description
 * Convert the given argument to an instance of Date.
 *
 * If the argument is an instance of Date, the function returns its clone.
 *
 * If the argument is a number, it is treated as a timestamp.
 *
 * If the argument is none of the above, the function returns Invalid Date.
 *
 * **Note**: *all* Date arguments passed to any *date-fns* function is processed by `toDate`.
 *
 * @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
 *
 * @param value - The value to convert
 *
 * @returns The parsed date in the local time zone
 *
 * @example
 * // Clone the date:
 * const result = toDate(new Date(2014, 1, 11, 11, 30, 30))
 * //=> Tue Feb 11 2014 11:30:30
 *
 * @example
 * // Convert the timestamp to date:
 * const result = toDate(1392098430000)
 * //=> Tue Feb 11 2014 11:30:30
 */
function toDate<DateType extends Date>(
  value: DateType | number | string,
): DateType {
  const argStr = getTag(value);

  // Clone the date
  if (
    value instanceof Date ||
    (typeof value === "object" && argStr === "[object Date]")
  ) {
    // Prevent the date to lose the milliseconds when passed to new Date() in IE10
    return new (value.constructor as GenericDateConstructor<DateType>)(
      +value,
    );
  } else if (
    typeof value === "number" ||
    argStr === "[object Number]"
  ) {
     // TODO: Can we get rid of as?
    return new Date(value) as DateType;
  } else if (
    typeof value === "string" ||
    argStr === "[object String]"
  ) {
    // TODO: Can we get rid of as?
    const str = value.trim();

    // Timestamp string format
    if (!Number.isNaN(+str)) return new Date(+str) as DateType;

    // Replaces hyphens with forward slashes only for non-standard ISO strings (excluding 'T'), ensuring compatibility with iOS/Safari.
    const normalized = str.indexOf('T') === -1
      ? str.replace(/-/g, '/')
      : str;

    return new Date(normalized) as DateType;
  } else {
    // TODO: Can we get rid of as?
    return new Date(NaN) as DateType;
  }
}

// TODO: Next plan to support special timestamp, eg: 202201011200
// function toDate<T extends Date>(value: T | number | string): T {
//     // if (!value) return value;
//
//     // isDate
//     if (isDate(value)) return value as T;
//
//     // isNaN
//     if (!Number.isNaN(+value)) return new Date(+value) as T;
//
//     value = value.toString().replace(/-/g, '/');
//
//     return new Date(value) as T;
// }

// console.log('=>', toDate('2022-01-01'));
// console.log('=>', toDate(1392098430000));
// console.log('=>', toDate('1392098430000'));

export default toDate;
