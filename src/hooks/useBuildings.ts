import useCustomToast from '../hooks/useCustomToast';
import {
  CreateBuilding,
  UpdateBuilding,
} from '../models/http/requests/building.request.models';
import { BuildingResponse } from '../models/http/responses/building.response.models';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { sortBuildingsResponse } from '../utils/buildings/building.sorter';
import useBuildingsService from './API/services/useBuildingsService';
import BuildingErrorParser from './buildingErrorParser';

const useBuildings = (initialFetch = true) => {
  const service = useBuildingsService();
  const [loading, setLoading] = useState(false);
  const [buildings, setBuildings] = useState<BuildingResponse[]>([]);

  const showToast = useCustomToast();
  const errorParser = useMemo(() => new BuildingErrorParser(), []);

  const getAllBuildings = useCallback(async () => {
    setLoading(true);
    await service
      .getAll()
      .then((response) => {
        setBuildings(response.data.sort(sortBuildingsResponse));
      })
      .catch(() => {
        showToast('Erro', 'Erro ao carregar prédios', 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast, service]);

  const getBuildings = useCallback(async () => {
    setLoading(true);
    await service
      .getMyBuildings()
      .then((response) => {
        setBuildings(response.data.sort(sortBuildingsResponse));
      })
      .catch(() => {
        showToast('Erro', 'Erro ao carregar seus prédios', 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast, service]);

  const createBuilding = useCallback(
    async (data: CreateBuilding) => {
      setLoading(true);
      await service
        .create(data)
        .then(() => {
          showToast(
            'Sucesso',
            `Prédio ${data.name} criado com sucesso!`,
            'success',
          );
          getBuildings();
        })
        .catch((error) => {
          showToast('Erro', errorParser.parseCreateError(error), 'error');
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [getBuildings, showToast, service, errorParser],
  );

  const updateBuilding = useCallback(
    async (id: number, data: UpdateBuilding) => {
      setLoading(true);
      await service
        .update(id, data)
        .then(() => {
          showToast('Sucesso', `Prédio atualizado com sucesso!`, 'success');
          getBuildings();
        })
        .catch((error) => {
          showToast('Erro', errorParser.parseUpdateError(error), 'error');
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [getBuildings, showToast, service, errorParser],
  );

  const deleteBuilding = useCallback(
    async (id: number) => {
      setLoading(true);
      await service
        .deleteById(id)
        .then(() => {
          showToast('Sucesso!', 'Sucesso ao remover prédio', 'success');

          getBuildings();
        })
        .catch((error) => {
          showToast('Erro!', errorParser.parseDeleteError(error), 'error');
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [getBuildings, showToast, service, errorParser],
  );

  useEffect(() => {
    if (initialFetch) getBuildings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    loading,
    buildings,
    getBuildings,
    getAllBuildings,
    createBuilding,
    updateBuilding,
    deleteBuilding,
  };
};

export default useBuildings;
