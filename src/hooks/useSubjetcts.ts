import useCustomToast from '../hooks/useCustomToast';
import {
  CreateSubject,
  UpdateSubject,
} from '../models/http/requests/subject.request.models';
import {
  SubjectAlreadyExistsDetail,
  SubjectResponse,
  SubjectResponseBase,
} from '../models/http/responses/subject.response.models';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { sortSubjectsResponse } from '../utils/subjects/subjects.sorter';
import useSubjectsService from './API/services/useSubjectsService';
import SubjectErrorParser from './subjectErrorParser';

export type CreateSubjectResult =
  | { status: 'created' }
  | { status: 'already_exists'; detail: SubjectAlreadyExistsDetail }
  | { status: 'error' };

const useSubjects = (initialFetch = true) => {
  const service = useSubjectsService();
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState<SubjectResponse[]>([]);
  const [subjectsCore, setSubjectsCore] = useState<SubjectResponseBase[]>([]);

  const showToast = useCustomToast();
  const errorParser = useMemo(() => new SubjectErrorParser(), []);

  const getAllSubjects = useCallback(async () => {
    setLoading(true);
    await service
      .get()
      .then((response) => {
        setSubjects(response.data.sort(sortSubjectsResponse));
      })
      .catch((error) => {
        showToast('Erro', errorParser.parseGetError(error), 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast, service, errorParser]);

  const getAllSubjectsCore = useCallback(async () => {
    setLoading(true);
    await service
      .getCore()
      .then((response) => {
        setSubjectsCore(response.data.sort(sortSubjectsResponse));
      })
      .catch((error) => {
        showToast('Erro', errorParser.parseGetError(error), 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast, service, errorParser]);

  const getAllSubjectsActives = useCallback(
    async (start?: string, end?: string) => {
      setLoading(true);
      await service
        .getActive(start, end)
        .then((response) => {
          setSubjects(response.data.sort(sortSubjectsResponse));
        })
        .catch((error) => {
          showToast('Erro', errorParser.parseGetError(error), 'error');
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [showToast, service, errorParser],
  );

  const getSubjects = useCallback(async () => {
    setLoading(true);
    await service
      .getMine()
      .then((response) => {
        setSubjects(response.data.sort(sortSubjectsResponse));
      })
      .catch((error) => {
        showToast('Erro', errorParser.parseGetError(error), 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast, service, errorParser]);

  /**
   * When the code already exists (possibly only on buildings the user can't
   * see), no toast is shown: the caller gets the existing subject's details to
   * offer adding it to the user's buildings (`addSubjectBuildings`).
   */
  const createSubject = useCallback(
    async (data: CreateSubject): Promise<CreateSubjectResult> => {
      setLoading(true);
      try {
        await service.create(data);
        showToast(
          'Sucesso',
          `Disciplina ${data.name} criada com sucesso!`,
          'success',
        );
        getSubjects();
        return { status: 'created' };
      } catch (error) {
        const detail = errorParser.getAlreadyExistsDetail(error);
        if (detail) return { status: 'already_exists', detail };
        showToast('Erro', errorParser.parseCreateError(error), 'error');
        return { status: 'error' };
      } finally {
        setLoading(false);
      }
    },
    [getSubjects, showToast, service, errorParser],
  );

  const addSubjectBuildings = useCallback(
    async (id: number, building_ids: number[]): Promise<boolean> => {
      setLoading(true);
      try {
        const response = await service.addBuildings(id, { building_ids });
        showToast(
          'Sucesso',
          `Disciplina ${response.data.code} adicionada ao seu prédio!`,
          'success',
        );
        getSubjects();
        return true;
      } catch (error) {
        showToast('Erro', errorParser.parseAddBuildingsError(error), 'error');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [getSubjects, showToast, service, errorParser],
  );

  const updateSubject = useCallback(
    async (id: number, data: UpdateSubject): Promise<boolean> => {
      setLoading(true);
      try {
        await service.update(id, data);
        showToast('Sucesso', `Disciplina atualizada com sucesso!`, 'success');
        getSubjects();
        return true;
      } catch (error) {
        showToast('Erro', errorParser.parseUpdateError(error), 'error');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [getSubjects, showToast, service, errorParser],
  );

  const deleteSubject = useCallback(
    async (id: number) => {
      setLoading(true);
      await service
        .deleteById(id)
        .then(() => {
          showToast('Sucesso!', 'Sucesso ao remover disciplina', 'success');

          getSubjects();
        })
        .catch((error) => {
          showToast('Erro!', errorParser.parseDeleteError(error), 'error');
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [getSubjects, showToast, service, errorParser],
  );

  useEffect(() => {
    if (initialFetch) getSubjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    loading,
    subjects,
    subjectsCore,
    getAllSubjects,
    getAllSubjectsCore,
    getAllSubjectsActives,
    getSubjects,
    createSubject,
    addSubjectBuildings,
    updateSubject,
    deleteSubject,
  };
};

export default useSubjects;
