import {
  Alert,
  AlertDescription,
  AlertIcon,
  Button,
  HStack,
  Link,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  VStack,
} from '@chakra-ui/react';

import { useEffect, useState } from 'react';
import { SubjectType } from '../../../utils/enums/subjects.enum';
import { SubjectForm, SubjectModalProps } from './subject.modal.interface';
import { FormProvider, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform//resolvers/yup';
import { defaultValues, schema } from './subject.modal.form';
import { Input, SelectInput } from '../../../components/common';
import { CreateSubject } from '../../../models/http/requests/subject.request.models';
import useSubjects from '../../../hooks/useSubjetcts';
import { MultiSelectInput } from '../../../components/common/form/MultiSelectInput';
import ListInput from '../../../components/common/form/ListInput';
import { ClassValidator } from '../../../utils/classes/classes.validator';
import { sortProfessors } from '../../../utils/subjects/subjects.sorter';
import {
  SubjectAlreadyExistsDetail,
  SubjectResponse,
} from '../../../models/http/responses/subject.response.models';
import SubjectExistsDialog from './subject.exists.dialog';

const DOCS_URL = import.meta.env.VITE_USPOLIS_DOCS_URL;

export default function SubjectModal(props: SubjectModalProps) {
  const form = useForm<SubjectForm>({
    defaultValues: defaultValues,
    resolver: yupResolver(schema),
  });

  const { trigger, getValues, reset, clearErrors } = form;
  const { createSubject, updateSubject, addSubjectBuildings, loading } =
    useSubjects(false);
  const [existingSubject, setExistingSubject] = useState<
    SubjectAlreadyExistsDetail | undefined
  >(undefined);

  function formatFormData(data: SubjectForm): CreateSubject {
    const formated_data: CreateSubject = { ...data };
    return formated_data;
  }

  function formatSelectedSubject(data: SubjectResponse): SubjectResponse {
    const formated: SubjectResponse = {
      ...data,
    };
    return formated;
  }

  useEffect(() => {
    if (props.selectedSubject) {
      reset({ ...formatSelectedSubject(props.selectedSubject) });
    }
  }, [props.selectedSubject, reset]);

  async function handleSaveClick() {
    const isValid = await trigger();
    if (!isValid) return;
    const values = getValues();
    // On failure the modal stays open with what was typed.
    if (props.isUpdate && props.selectedSubject) {
      const updated = await updateSubject(
        props.selectedSubject.id,
        formatFormData(values),
      );
      if (!updated) return;
    } else {
      const result = await createSubject(formatFormData(values));
      if (result.status === 'already_exists') {
        setExistingSubject(result.detail);
        return;
      }
      if (result.status === 'error') return;
    }
    props.refetch();
    handleCloseModal();
  }

  async function handleAddExistingSubject() {
    if (!existingSubject) return;
    const added = await addSubjectBuildings(
      existingSubject.subject_id,
      getValues('building_ids'),
    );
    if (!added) return;
    setExistingSubject(undefined);
    props.refetch();
    handleCloseModal();
  }

  function getSelectedBuildingNames(): string[] {
    const selected = getValues('building_ids') || [];
    return props.buildings
      .filter((building) => selected.includes(building.id))
      .map((building) => building.name);
  }

  function handleCloseModal() {
    clearErrors();
    reset(defaultValues);
    props.onClose();
  }

  return (
    <Modal
      isOpen={props.isOpen}
      onClose={handleCloseModal}
      size={'2xl'}
      closeOnOverlayClick={false}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          {props.isUpdate ? 'Editar Disciplina' : 'Cadastrar Disciplina'}
        </ModalHeader>
        <ModalCloseButton />
        <FormProvider {...form}>
          <form>
            <ModalBody pb={6}>
              <VStack
                spacing={5}
                alignItems={'flex-start'}
                align={'stretch'}
                w={'full'}
              >
                {!props.isUpdate && (
                  <Alert status='info' borderRadius={'md'}>
                    <AlertIcon />
                    <AlertDescription fontSize={'sm'}>
                      Prefira importar do Júpiter/Janus: o botão{' '}
                      <b>Importar do Júpiter/Janus</b> desta página preenche
                      nome, créditos e professores, e{' '}
                      <b>Turmas › Opções › Júpiter/Janus</b> traz também as
                      turmas.{' '}
                      <Link
                        href={`${DOCS_URL}/oferings/subjects/#importar-do-jupiter-janus`}
                        isExternal
                        textDecoration={'underline'}
                      >
                        Ver passo a passo
                      </Link>
                    </AlertDescription>
                  </Alert>
                )}
                <MultiSelectInput
                  label={'Prédios'}
                  name={'building_ids'}
                  options={props.buildings.map((building) => ({
                    value: building.id,
                    label: building.name,
                  }))}
                />
                <Input
                  label={'Código da Disciplina'}
                  name={'code'}
                  type={'text'}
                  disabled={props.isUpdate}
                  placeholder='Código da disciplina'
                />
                <Input
                  label={'Nome da Disciplina'}
                  name={'name'}
                  type={'text'}
                  placeholder='Nome da disciplina'
                />

                <SelectInput
                  label={'Tipo de turma'}
                  name={'type'}
                  options={SubjectType.values().map((type) => ({
                    value: type,
                    label: SubjectType.translate(type),
                  }))}
                />

                <HStack spacing={4} w={'full'}>
                  <Input
                    label={'Créditos Aula'}
                    name={'class_credit'}
                    type={'number'}
                    placeholder='Quantidade de créditos aula'
                  />

                  <Input
                    label={'Créditos Trabalho'}
                    name={'work_credit'}
                    type={'number'}
                    placeholder='Quantidade de créditos trabalho'
                  />
                </HStack>

                <ListInput
                  listLabel={'Professores adicionados'}
                  valueErrorMessage={'Professor inválido'}
                  label={'Professores'}
                  name={'professors'}
                  sorter={sortProfessors}
                  isInvalid={ClassValidator.isInvalidProfessor}
                  placeholder={'Digite o nome do professor'}
                  mt={4}
                />
              </VStack>
            </ModalBody>
          </form>
        </FormProvider>

        <ModalFooter>
          <Button onClick={handleCloseModal} mr={'10px'} colorScheme='red'>
            Cancelar
          </Button>
          <Button
            colorScheme='blue'
            onClick={handleSaveClick}
            isLoading={loading && !existingSubject}
          >
            {props.isUpdate ? 'Atualizar' : 'Cadastrar'}
          </Button>
        </ModalFooter>
      </ModalContent>
      <SubjectExistsDialog
        isOpen={!!existingSubject}
        onClose={() => setExistingSubject(undefined)}
        onConfirm={handleAddExistingSubject}
        isLoading={loading}
        detail={existingSubject}
        targetBuildingNames={existingSubject ? getSelectedBuildingNames() : []}
      />
    </Modal>
  );
}
