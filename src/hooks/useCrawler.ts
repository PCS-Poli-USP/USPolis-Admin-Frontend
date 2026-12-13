import { SubjectCrawlResponse } from '../models/http/responses/subject.response.models';
import { useCallback, useMemo, useState } from 'react';
import useSubjectsService from './API/services/useSubjectsService';
import {
  CrawlSubject,
  UpdateCrawlSubject,
} from '../models/http/requests/subject.request.models';
import useCustomToast from './useCustomToast';
import SubjectErrorParser from './subjectErrorParser';

const useCrawler = () => {
  const service = useSubjectsService();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SubjectCrawlResponse>();
  const showToast = useCustomToast();
  const errorParser = useMemo(() => new SubjectErrorParser(), []);

  const create = useCallback(
    async (building_id: number, data: CrawlSubject): Promise<boolean> => {
      setLoading(true);
      try {
        const response = await service.crawl(building_id, data);
        setResult(response.data);
        return true;
      } catch (error) {
        showToast('Erro', errorParser.parseCrawlError(error), 'error');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [service, showToast, errorParser],
  );

  const update = useCallback(
    async (data: UpdateCrawlSubject): Promise<boolean> => {
      setLoading(true);
      try {
        const response = await service.updateCrawl(data);
        setResult(response.data);
        return true;
      } catch (error) {
        showToast('Erro', errorParser.parseUpdateCrawlError(error), 'error');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [service, showToast, errorParser],
  );

  return {
    result,
    loading,
    create,
    update,
  };
};

export default useCrawler;
