/* eslint-disable @typescript-eslint/no-explicit-any */
import { ErrorParser } from './errorParser';
import { SubjectAlreadyExistsDetail } from '../models/http/responses/subject.response.models';

class SubjectErrorParser extends ErrorParser {
  constructor() {
    super('Disciplina');
  }

  parseCrawlError(error: any) {
    const detail = this.getDetailFromError(error);
    return `Erro ao buscar disciplinas no Júpiter/Janus: ${detail}`;
  }

  parseUpdateCrawlError(error: any) {
    const detail = this.getDetailFromError(error);
    return `Erro ao atualizar disciplinas pelo Júpiter/Janus: ${detail}`;
  }

  parseAddBuildingsError(error: any) {
    const detail = this.getDetailFromError(error);
    return `Erro ao adicionar a disciplina ao prédio: ${detail}`;
  }

  /** The 409 of a create whose code already exists, possibly on another building. */
  getAlreadyExistsDetail(error: any): SubjectAlreadyExistsDetail | undefined {
    if (!this.isAxiosErrorResponse(error)) return undefined;
    const detail = (error.response?.data as any)?.detail;
    if (
      error.response?.status === 409 &&
      detail?.error === 'SUBJECT_ALREADY_EXISTS'
    ) {
      return detail as SubjectAlreadyExistsDetail;
    }
    return undefined;
  }
}

export default SubjectErrorParser;
