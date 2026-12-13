import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Button,
  Text,
  VStack,
} from '@chakra-ui/react';
import { useRef } from 'react';
import { SubjectAlreadyExistsDetail } from '../../../models/http/responses/subject.response.models';

interface SubjectExistsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
  detail?: SubjectAlreadyExistsDetail;
  /** Names of the buildings selected in the form, the ones to add. */
  targetBuildingNames: string[];
}

export default function SubjectExistsDialog({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  detail,
  targetBuildingNames,
}: SubjectExistsDialogProps) {
  const cancelRef = useRef(null);
  const currentBuildings = detail?.building_names.join(', ') || 'nenhum prédio';
  const targets = targetBuildingNames.join(', ');

  return (
    <AlertDialog
      leastDestructiveRef={cancelRef}
      onClose={onClose}
      isOpen={isOpen}
      isCentered
      size={'lg'}
    >
      <AlertDialogOverlay />
      <AlertDialogContent>
        <AlertDialogHeader>Disciplina já cadastrada</AlertDialogHeader>
        <AlertDialogBody>
          <VStack align={'stretch'} spacing={3}>
            <Text>
              A disciplina{' '}
              <b>
                {detail?.subject_code} - {detail?.subject_name}
              </b>{' '}
              já está cadastrada no USPolis, nos prédios:{' '}
              <b>{currentBuildings}</b>. Por isso ela não aparecia na sua lista.
            </Text>
            <Text>
              Deseja adicioná-la a <b>{targets}</b>? Os dados atuais da
              disciplina (nome, professores e créditos) são mantidos, e o que
              foi preenchido no formulário não é usado.
            </Text>
            <Text fontSize={'sm'} color={'gray.500'}>
              Para cadastrar também as turmas, use{' '}
              <b>Turmas › Opções › Júpiter/Janus</b>.
            </Text>
          </VStack>
        </AlertDialogBody>
        <AlertDialogFooter>
          <Button
            ref={cancelRef}
            onClick={onClose}
            variant='outline'
            size='sm'
            isDisabled={isLoading}
          >
            Voltar
          </Button>
          <Button
            ml={2}
            onClick={onConfirm}
            colorScheme='blue'
            size='sm'
            isLoading={isLoading}
          >
            Adicionar ao meu prédio
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
