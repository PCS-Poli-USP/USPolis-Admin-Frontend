import CommonValidator from '../../utils/common/common.validator';
import { SubjectType } from '../../utils/enums/subjects.enum';

export default class SubjectValidator extends CommonValidator {
  static isInvalidCode(value: string): boolean {
    return value.length !== 7;
  }

  /**
   * Splits typed subject codes (separated by commas, semicolons, spaces or
   * line breaks), trims and uppercases them, and drops empty, invalid and
   * repeated ones, keeping the typed order.
   */
  static parseCodes(value: string): string[] {
    const codes: string[] = [];
    value.split(/[\s,;]+/).forEach((raw) => {
      const code = raw.trim().toUpperCase();
      if (code && !this.isInvalidCode(code) && !codes.includes(code)) {
        codes.push(code);
      }
    });
    return codes;
  }

  static isInvalidName(value: string): boolean {
    return this.isEmptyString(value);
  }

  static isInvalidProfessor(value: string): boolean {
    return value.length < 3;
  }

  static isInvalidProfessorList(professors: string[]): boolean {
    if (this.isEmptyArray(professors)) return false;
    professors.forEach((professor) => {
      if (this.isInvalidProfessor(professor)) return true;
    });
    return false;
  }

  static isInvalidType(value: string): boolean {
    return !SubjectType.values().includes(value as SubjectType);
  }

  static isInvalidCredit(value: number): boolean {
    return value < 0;
  }
}
