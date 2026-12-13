import DataTable from '../../components/common/DataTable/dataTable.component';
import {
  Button,
  Flex,
  HStack,
  Spacer,
  Text,
  useDisclosure,
} from '@chakra-ui/react';
import { LuHand, LuTimer } from 'react-icons/lu';
import { useContext, useState } from 'react';
import Dialog from '../../components/common/Dialog/dialog.component';
import { SubjectResponse } from '../../models/http/responses/subject.response.models';
import { getSubjectColumns } from './Tables/subject.table';
import useSubjects from '../../hooks/useSubjetcts';
import SubjectModal from './SubjectModal/subject.modal';
import useBuildings from '../../hooks/useBuildings';
import PageContent from '../../components/common/PageContent';
import { UsersValidator } from '../../utils/users/users.validator';
import { appContext } from '../../context/AppContext';
import useCrawler from '../../hooks/useCrawler';
import { CrawlerType } from '../../utils/enums/subjects.enum';
import CrawlerJupiterModal from '../../components/common/CrawlerModal/crawler.jupiter.modal';
import CrawlerResultModal from '../../components/common/CrawlerModal/crawler.result.modal';

function Subjects() {
  const context = useContext(appContext);
  const { loading, subjects, getSubjects, deleteSubject } = useSubjects();
  const validator = new UsersValidator(context.loggedUser);

  const disableMap: boolean[] = subjects.map(
    (subject) => !validator.checkUserBuildingPermission(subject.building_ids),
  );

  const columns = getSubjectColumns({
    handleEditButton: handleEditSubjectButton,
    handleDeleteButton: handleDeleteSubjectButton,
    handleDuplicateClick: handleDuplicateClick,
    disableMap: disableMap,
  });

  const {
    isOpen: isOpenRegisterSubjectModal,
    onOpen: onOpenRegisterSubjectModal,
    onClose: onCloseRegisterSubjectModal,
  } = useDisclosure();

  const {
    isOpen: isOpenDeleteSubjectDialog,
    onOpen: onOpenDeleteSubjectDialog,
    onClose: onCloseDeleteSubjectDialog,
  } = useDisclosure();

  const [isUpdateSubject, setIsUpdateSubject] = useState<boolean>(false);
  const [selectedSubject, setSelectedSubject] = useState<
    SubjectResponse | undefined
  >(undefined);

  const { buildings } = useBuildings();

  const {
    isOpen: isOpenCrawlerModal,
    onOpen: onOpenCrawlerModal,
    onClose: onCloseCrawlerModal,
  } = useDisclosure();
  const {
    isOpen: isOpenCrawlerResultModal,
    onOpen: onOpenCrawlerResultModal,
    onClose: onCloseCrawlerResultModal,
  } = useDisclosure();
  const [crawlerType, setCrawlerType] = useState<CrawlerType | undefined>(
    CrawlerType.JUPITER,
  );
  const { loading: isCrawling, result, create: crawl } = useCrawler();

  async function handleCrawlerSave(
    subjectsList: string[],
    building_id: number,
    _calendar_ids: number[],
    type: CrawlerType,
  ) {
    const success = await crawl(building_id, {
      subject_codes: subjectsList,
      calendar_ids: [],
      type,
      include_classes: false,
    });
    if (success) onOpenCrawlerResultModal();
    getSubjects();
  }

  function handleCreateSubjectButton() {
    setIsUpdateSubject(false);
    onOpenRegisterSubjectModal();
  }

  function handleEditSubjectButton(data: SubjectResponse) {
    setIsUpdateSubject(true);
    setSelectedSubject(data);
    onOpenRegisterSubjectModal();
  }

  function handleDeleteSubjectButton(data: SubjectResponse) {
    onOpenDeleteSubjectDialog();
    setSelectedSubject(data);
  }

  async function handleDeleteSubject() {
    if (!selectedSubject) return;
    deleteSubject(selectedSubject.id);
    getSubjects();
  }

  function handleDuplicateClick(data: SubjectResponse) {
    setIsUpdateSubject(false);
    setSelectedSubject(data);
    onOpenRegisterSubjectModal();
  }

  return (
    <PageContent>
      <Flex align='center'>
        <Text fontSize={'4xl'} mb={4}>
          Disciplinas
        </Text>
        <Spacer />
        <HStack>
          <Button
            onClick={handleCreateSubjectButton}
            variant={'outline'}
            leftIcon={<LuHand />}
          >
            Cadastrar manualmente
          </Button>
          <Button
            onClick={onOpenCrawlerModal}
            colorScheme={'blue'}
            leftIcon={<LuTimer />}
            isLoading={isCrawling}
            loadingText={'Importando...'}
          >
            Importar do Júpiter/Janus
          </Button>
        </HStack>
      </Flex>
      <DataTable
        loading={loading}
        data={subjects}
        columns={columns}
        columnPinning={{ left: ['id', 'code'], right: ['options'] }}
      />
      <CrawlerJupiterModal
        mode={'subjects'}
        subjects={subjects}
        isOpen={isOpenCrawlerModal}
        onClose={onCloseCrawlerModal}
        onSave={handleCrawlerSave}
        crawlerType={crawlerType}
        setCrawlerType={setCrawlerType}
      />
      <CrawlerResultModal
        isOpen={isOpenCrawlerResultModal}
        onClose={onCloseCrawlerResultModal}
        data={result}
        type={crawlerType}
      />
      <SubjectModal
        buildings={buildings}
        isOpen={isOpenRegisterSubjectModal}
        onClose={() => {
          setSelectedSubject(undefined);
          setIsUpdateSubject(false);
          onCloseRegisterSubjectModal();
        }}
        refetch={getSubjects}
        isUpdate={isUpdateSubject}
        selectedSubject={selectedSubject}
      />
      <Dialog
        title={`Deletar disciplina ${selectedSubject?.code}`}
        warningText={
          'Essa mudança é irreversível e irá apagar todas as turmas dessa disciplina, juntamente com suas alocações!'
        }
        isOpen={isOpenDeleteSubjectDialog}
        onClose={() => {
          setSelectedSubject(undefined);
          onCloseDeleteSubjectDialog();
        }}
        onConfirm={() => {
          handleDeleteSubject();
          setSelectedSubject(undefined);
          onCloseDeleteSubjectDialog();
        }}
      />
    </PageContent>
  );
}

export default Subjects;
