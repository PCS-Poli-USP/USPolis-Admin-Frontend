import { SubjectType } from '../../../utils/enums/subjects.enum';
import { BuildingResponse } from './building.response.models';

export interface SubjectResponseBase {
  id: number;
  code: string;
  name: string;
  professors: string[];
  type: SubjectType;
  class_credit: number;
  work_credit: number;
}

export interface SubjectResponse extends SubjectResponseBase {
  building_ids: number[];
  buildings: BuildingResponse[];
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SubjectUnfetchResponse extends SubjectResponseBase {}

export interface SubjectCrawlResponse {
  codes: string[];
  sucess: string[];
  failed: string[];
  errors: string[];
  update: boolean;
}

/** `detail` of the 409 returned when creating a subject whose code exists. */
export interface SubjectAlreadyExistsDetail {
  message: string;
  error: 'SUBJECT_ALREADY_EXISTS';
  subject_id: number;
  subject_code: string;
  subject_name: string;
  building_ids: number[];
  building_names: string[];
}
