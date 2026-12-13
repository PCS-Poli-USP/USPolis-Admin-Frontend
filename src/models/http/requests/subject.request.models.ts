import { CrawlerType, SubjectType } from '../../../utils/enums/subjects.enum';

export interface CrawlSubject {
  subject_codes: string[];
  calendar_ids: number[];
  type: CrawlerType;
  /** false = only create/update the subject and link it to the building */
  include_classes?: boolean;
}

export interface UpdateCrawlSubject {
  subject_codes: string[];
  type: CrawlerType;
}

export interface CreateSubject {
  building_ids: number[];
  code: string;
  name: string;
  professors: Array<string>;
  type: SubjectType;
  class_credit: number;
  work_credit: number;
}

export interface UpdateSubject extends CreateSubject {}

export interface AddSubjectBuildings {
  building_ids: number[];
}
