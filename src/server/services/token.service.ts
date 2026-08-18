import crypto from 'crypto';

export class TokenService {
  /**
   * Generates a secure, human-friendly 6-digit numerical token.
   */
  public static generatePrintToken(): string {
    const min = 100000;
    const max = 999999;
    const randomInt = crypto.randomInt(min, max + 1);
    return randomInt.toString();
  }

  /**
   * Calculates expiry timestamp based on configured minutes.
   */
  public static getExpiryTimestamp(minutes: number = 10): number {
    return Date.now() + minutes * 60 * 1000;
  }
}
