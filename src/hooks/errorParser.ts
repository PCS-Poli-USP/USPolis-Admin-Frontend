/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosErrorResponse } from '../models/http/responses/common.response.models';

export class ErrorParser {
  protected errors: AxiosErrorResponse[];
  protected model_name: string;

  constructor(model_name: string) {
    this.errors = [];
    this.model_name = model_name;
  }

  addError(error: AxiosErrorResponse) {
    this.errors.push(error);
  }

  getErrors() {
    return this.errors;
  }

  isAxiosErrorResponse(error: any): error is AxiosErrorResponse {
    return error.isAxiosError && error.response !== undefined;
  }

  getDetailFromError(error: any): string {
    if (this.isAxiosErrorResponse(error)) {
      return ErrorParser.formatDetail((error.response?.data as any)?.detail);
    }
    return 'Erro inesperado';
  }

  /**
   * FastAPI's `detail` is a string for most errors, a list of `{msg}` for
   * validation errors (422) and, for some errors, an object with a `message`.
   */
  static formatDetail(detail: unknown): string {
    if (typeof detail === 'string' && detail) return detail;
    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => (typeof item === 'string' ? item : item?.msg))
        .filter((message) => typeof message === 'string' && message);
      if (messages.length > 0) return messages.join('; ');
    }
    if (
      detail &&
      typeof detail === 'object' &&
      typeof (detail as { message?: unknown }).message === 'string'
    ) {
      return (detail as { message: string }).message;
    }
    return 'Erro inesperado';
  }

  parseGetError(error: any) {
    const detail = this.getDetailFromError(error);
    return `Erro ao buscar ${this.model_name}: ${detail}`;
  }

  parseCreateError(error: any) {
    const detail = this.getDetailFromError(error);
    return `Erro ao criar ${this.model_name}: ${detail}`;
  }

  parseUpdateError(error: any) {
    const detail = this.getDetailFromError(error);
    return `Erro ao atualizar ${this.model_name}: ${detail}`;
  }

  parseDeleteError(error: any) {
    const detail = this.getDetailFromError(error);
    return `Erro ao deletar ${this.model_name}: ${detail}`;
  }
}
