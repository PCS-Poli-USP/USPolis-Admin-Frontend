import {
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  Menu,
  MenuButton,
  MenuDivider,
  MenuGroup,
  MenuItem,
  MenuList,
  Spacer,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import DataTable from '../../components/common/DataTable/dataTable.component';
import Dialog from '../../components/common/Dialog/dialog.component';
import Loading from '../../components/common/Loading/loading.component';
import { useContext, useEffect, useRef, useState } from 'react';
import { getClassesColumns } from './Tables/class.table';
import { ClassResponse } from '../../models/http/responses/class.response.models';
import useClasses from '../../hooks/classes/useClasses';
import ClassModal from './ClassModal/class.modal';
import useSubjects from '../../hooks/useSubjetcts';
import useCalendars from '../../hooks/useCalendars';
import { Row } from '@tanstack/react-table';
import { ScheduleResponse } from '../../models/http/responses/schedule.response.models';
import { AllocateClassModal } from './AllocateClassModal';
import ClassOccurrencesModal from './ClassOccurrencesModal';
import PageContent from '../../components/common/PageContent';
import CrawlerUpdateModal from './CrawlerUpdateModal/crawler.update.modal';
import useCrawler from '../../hooks/useCrawler';
import { appContext } from '../../context/AppContext';
import { canManageClass } from '../../utils/access/access';
import CrawlerResultModal from '../../components/common/CrawlerModal/crawler.result.modal';
import { CrawlerType } from '../../utils/enums/subjects.enum';
import PageHeaderWithFilter from '../../components/common/PageHeaderWithFilter';
import usePageHeaderWithFilter from '../../components/common/PageHeaderWithFilter/usePageHeaderWithFilter';
import { LuDownload, LuHand, LuTimer } from 'react-icons/lu';
import CrawlerJupiterModal from '../../components/common/CrawlerModal/crawler.jupiter.modal';
import { AddIcon } from '@chakra-ui/icons';
import { IoTrashBinOutline } from 'react-icons/io5';
import AllocationReuseModal from './AllocationReuseModal/allocation.reuse.modal';
import useBuildings from '../../hooks/useBuildings';
import ClassCardList from './ClassCardList';

function Classes() {
  const context = useContext(appContext);

  const {
    isOpen: isOpenDeleteClass,
    onOpen: onOpenDeleteClass,
    onClose: onCloseDeleteClass,
  } = useDisclosure();
  const {
    isOpen: isOpenDeleteSelectedClasses,
    onOpen: onOpenDeleteSelectedClasses,
    onClose: onCloseDeleteSelectedClasses,
  } = useDisclosure();
  const {
    isOpen: isOpenOccurrencesModal,
    onOpen: onOpenOccurrencesModal,
    onClose: onCloseOccurrencesModal,
  } = useDisclosure();
  const {
    isOpen: isOpenAllocEdit,
    onOpen: onOpenAllocEdit,
    onClose: onCloseAllocEdit,
  } = useDisclosure();
  const {
    isOpen: isOpenClassModal,
    onOpen: onOpenClassModal,
    onClose: onCloseClassModal,
  } = useDisclosure();
  const {
    isOpen: isOpenJupiterUpdateModal,
    onOpen: onOpenJupiterUpdateModal,
    onClose: onCloseJupiterUpdateModal,
  } = useDisclosure();
  const {
    isOpen: isOpenJupiterModal,
    onOpen: onOpenJupiterModal,
    onClose: onCloseJupiterModal,
  } = useDisclosure();
  const {
    isOpen: isOpenCrawlerJupiterModal,
    onOpen: onOpenCrawlerJupiterModal,
    onClose: onCloseCrawlerJupiterModal,
  } = useDisclosure();
  const {
    isOpen: isOpenAllocationReuseModal,
    onOpen: onOpenAllocationReuseModal,
    onClose: onCloseAllocationReuseModal,
  } = useDisclosure();
  const {
    isOpen: isOpenOptionsDrawer,
    onOpen: onOpenOptionsDrawer,
    onClose: onCloseOptionsDrawer,
  } = useDisclosure();

  const { start, setStart, end, setEnd } = usePageHeaderWithFilter();

  const [selectedClass, setSelectedClass] = useState<ClassResponse | undefined>(
    undefined,
  );
  const [, setSelectedSchedule] = useState<ScheduleResponse | undefined>(
    undefined,
  );
  const [isUpdateClass, setIsUpdateClass] = useState(false);
  const [crawlerType, setCrawlerType] = useState<CrawlerType | undefined>(
    CrawlerType.JUPITER,
  );

  const { loading: loadingBuildings, buildings } = useBuildings();
  const { loading: loadingSubjects, subjects, getSubjects } = useSubjects();
  const { calendars, loading: loadingCalendars } = useCalendars();
  const { loading, classes, getClasses, deleteClass, deleteManyClass } =
    useClasses();
  const originalClasses = useRef<ClassResponse[]>([]);

  const { loading: isCrawling, result, create, update } = useCrawler();

  const [checkMap, setCheckMap] = useState<boolean[]>(classes.map(() => false));
  const disableMap = classes.map((cls) => !canManageClass(context.access, cls));

  const columns = getClassesColumns({
    handleCheckAllClick,
    handleCheckboxClick,
    handleDuplicateClick,
    handleEditClick,
    handleAllocationEditClick,
    handleDeleteClassClick,
    handleEditOccurrencesClick,
    checkMap,
    disableMap,
  });

  function handleRegisterClick() {
    onOpenClassModal();
  }

  function handleDeleteClassClick(data: ClassResponse) {
    setSelectedClass(data);
    onOpenDeleteClass();
  }

  function handleEditOccurrencesClick(data: ClassResponse) {
    setSelectedClass(data);
    onOpenOccurrencesModal();
  }

  async function handleDeleteClass() {
    if (selectedClass) {
      await deleteClass(selectedClass.id);
      setSelectedClass(undefined);
      onCloseDeleteClass();
    }
  }

  function handleAllocationEditClick(data: ClassResponse) {
    setSelectedClass(data);
    setSelectedSchedule(data.schedules[1]);
    onOpenAllocEdit();
  }

  function handleDuplicateClick(data: ClassResponse) {
    const selected: ClassResponse = {
      ...data,
      professors: [...data.professors],
      schedules: data.schedules.map((schedule) => {
        return { ...schedule, allocated: false };
      }),
    };
    setSelectedClass(selected);
    setIsUpdateClass(false);
    onOpenClassModal();
  }

  function handleEditClick(data: ClassResponse) {
    setSelectedClass(data);
    setIsUpdateClass(true);
    onOpenClassModal();
  }

  async function handleCrawlerSave(
    subjectsList: string[],
    building_id: number,
    calendar_ids: number[],
    type: CrawlerType,
  ) {
    const success = await create(building_id, {
      subject_codes: subjectsList,
      calendar_ids,
      type,
    });
    // On failure the error toast explains it; the result modal would show
    // an empty (or the previous) result.
    if (success) onOpenJupiterModal();
    getClasses();
    getSubjects();
  }

  function handleDeleteSelectedClassesClick() {
    onOpenDeleteSelectedClasses();
  }

  function handleDeleteSelectedClasses() {
    const classes_ids = classes
      .filter((_, index) => checkMap[index])
      .map((cls) => cls.id);
    deleteManyClass(classes_ids);
    setCheckMap((prev) => prev.filter((val) => !val));
    onCloseDeleteSelectedClasses();
  }

  function handleCheckAllClick(data: Row<ClassResponse>[], value: boolean) {
    const newCheckMap = [...checkMap];
    const filteredIds = data.map((cls) => Number(cls.original.id));
    filteredIds.forEach((id) => {
      const index = classes.findIndex((cls) => cls.id === id);
      if (index >= 0) newCheckMap[index] = value;
    });
    setCheckMap(newCheckMap);
  }

  function handleCheckboxClick(id: number, value: boolean) {
    const index = classes.findIndex((cls) => cls.id === id);
    if (index < 0) return;
    const newCheckMap = [...checkMap];
    newCheckMap[index] = value;
    setCheckMap(newCheckMap);
  }

  async function handleUpdateJupiterConfirm(codes: string[]) {
    if (!crawlerType) return;
    const success = await update({ subject_codes: codes, type: crawlerType });
    onCloseJupiterUpdateModal();
    if (success) onOpenJupiterModal();
    getClasses();
  }

  useEffect(() => {
    if (!originalClasses.current.length) {
      originalClasses.current = classes;
    }
  }, [classes]);

  return (
    <PageContent horizontalScroll>
      <Loading isOpen={isCrawling} onClose={() => {}} />
      <ClassModal
        isOpen={isOpenClassModal}
        onClose={() => {
          setSelectedClass(undefined);
          onCloseClassModal();
          setIsUpdateClass(false);
        }}
        isUpdate={isUpdateClass}
        refetch={() => getClasses(start, end)}
        subjects={subjects}
        calendars={calendars}
        selectedClass={selectedClass}
      />
      <CrawlerUpdateModal
        codes={classes
          .map((cls) => cls.subject_code)
          .filter((value, index, self) => self.indexOf(value) === index)}
        isOpen={isOpenJupiterUpdateModal}
        onClose={onCloseJupiterUpdateModal}
        handleConfirm={handleUpdateJupiterConfirm}
        loading={isCrawling}
        type={crawlerType}
        setCrawlerType={setCrawlerType}
      />
      <CrawlerResultModal
        isOpen={isOpenJupiterModal}
        onClose={onCloseJupiterModal}
        data={result}
        type={crawlerType}
      />
      {selectedClass && (
        <AllocateClassModal
          isOpen={isOpenAllocEdit}
          onClose={onCloseAllocEdit}
          refresh={() => getClasses(start, end)}
          class_={selectedClass}
        />
      )}
      {selectedClass && (
        <ClassOccurrencesModal
          selectedClass={selectedClass}
          isOpen={isOpenOccurrencesModal}
          onClose={() => {
            setSelectedClass(undefined);
            onCloseOccurrencesModal();
          }}
        />
      )}
      <CrawlerJupiterModal
        subjects={subjects}
        isOpen={isOpenCrawlerJupiterModal}
        onClose={onCloseCrawlerJupiterModal}
        onSave={handleCrawlerSave}
        crawlerType={crawlerType}
        setCrawlerType={setCrawlerType}
        calendars={calendars}
        loadingCalendars={loadingCalendars}
      />
      <AllocationReuseModal
        isOpen={isOpenAllocationReuseModal}
        onClose={onCloseAllocationReuseModal}
        data={undefined}
        subjects={subjects}
        // eslint-disable-next-line react-hooks/refs
        classes={originalClasses.current}
        // GET /users/my-buildings: the buildings the user belongs to.
        buildings={buildings}
        refetch={() => getClasses()}
      />
      <Drawer
        isOpen={isOpenOptionsDrawer}
        onClose={onCloseOptionsDrawer}
        placement='bottom'
        size='full'
      >
        <DrawerOverlay />
        <DrawerContent
          h='80vh'
          maxH='80vh'
          bg='uspolis.white'
          borderTopRadius='16px'
          overflow='hidden'
        >
          <DrawerCloseButton />
          <DrawerHeader borderBottomWidth='1px'>Opções</DrawerHeader>
          <DrawerBody overflowY='auto' py={5}>
            <VStack align='stretch' spacing={5}>
              <VStack align='stretch' spacing={3}>
                <Text fontWeight='semibold'>Adição</Text>
                <Button
                  variant='outline'
                  justifyContent='flex-start'
                  leftIcon={<LuHand />}
                  onClick={() => {
                    onCloseOptionsDrawer();
                    handleRegisterClick();
                  }}
                >
                  Manual
                </Button>
                <Button
                  variant='outline'
                  justifyContent='flex-start'
                  leftIcon={<LuTimer />}
                  onClick={() => {
                    onCloseOptionsDrawer();
                    onOpenCrawlerJupiterModal();
                  }}
                >
                  Júpiter/Janus
                </Button>
              </VStack>
              <VStack align='stretch' spacing={3}>
                <Text fontWeight='semibold'>Atualizar</Text>
                <Button
                  variant='outline'
                  justifyContent='flex-start'
                  leftIcon={<LuTimer />}
                  onClick={() => {
                    onCloseOptionsDrawer();
                    onOpenJupiterUpdateModal();
                  }}
                >
                  Júpiter/Janus
                </Button>
              </VStack>
              <VStack align='stretch' spacing={3}>
                <Text fontWeight='semibold'>Remover</Text>
                <Button
                  variant='outline'
                  justifyContent='flex-start'
                  leftIcon={<IoTrashBinOutline />}
                  onClick={() => {
                    onCloseOptionsDrawer();
                    handleDeleteSelectedClassesClick();
                  }}
                >
                  Selecionados
                </Button>
              </VStack>
              <VStack align='stretch' spacing={3}>
                <Text fontWeight='semibold'>Alocações</Text>
                <Button
                  variant='outline'
                  justifyContent='flex-start'
                  leftIcon={<LuDownload />}
                  isLoading={
                    loading ||
                    loadingSubjects ||
                    loadingBuildings ||
                    context.loading
                  }
                  onClick={() => {
                    onCloseOptionsDrawer();
                    onOpenAllocationReuseModal();
                  }}
                >
                  Reaproveitar
                </Button>
              </VStack>
            </VStack>
          </DrawerBody>
          <DrawerFooter borderTopWidth='1px'>
            <Button colorScheme='blue' w='full' onClick={onCloseOptionsDrawer}>
              Fechar
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <Box w='100%' minW='344px'>
        <Flex
          align='center'
          direction={{ base: 'column', md: 'row' }}
          gap={{ base: 3, md: 0 }}
        >
          <PageHeaderWithFilter
            title='Turmas'
            start={start}
            end={end}
            setStart={setStart}
            setEnd={setEnd}
            onConfirm={(start, end) => {
              getClasses(start, end);
            }}
          />
          <Spacer />
          <Box display={{ base: 'none', md: 'block' }}>
            <Menu>
              <MenuButton
                as={Button}
                colorScheme='blue'
                leftIcon={<AddIcon />}
                borderRadius={'20px'}
              >
                Opções
              </MenuButton>
              <MenuList w={'300px'} border={'1px'} bgColor={'uspolis.white'}>
                <MenuGroup title='Adição' fontSize={'lg'} gap={'5px'}>
                  <MenuDivider />
                  <MenuItem
                    as={Button}
                    bgColor={'uspolis.white'}
                    justifyContent={'flex-start'}
                    onClick={handleRegisterClick}
                    leftIcon={<LuHand />}
                    _hover={{ textColor: 'uspolis.white' }}
                  >
                    Manual
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem
                    as={Button}
                    bgColor={'uspolis.white'}
                    justifyContent={'flex-start'}
                    leftIcon={<LuTimer />}
                    onClick={onOpenCrawlerJupiterModal}
                    _hover={{ textColor: 'uspolis.white' }}
                  >
                    Júpiter/Janus
                  </MenuItem>
                </MenuGroup>
                <MenuDivider />
                <MenuGroup title='Atualizar' fontSize={'lg'} gap={'5px'}>
                  <MenuDivider />
                  <MenuItem
                    as={Button}
                    bgColor={'uspolis.white'}
                    justifyContent={'flex-start'}
                    onClick={onOpenJupiterUpdateModal}
                    leftIcon={<LuTimer />}
                    _hover={{ textColor: 'uspolis.white' }}
                  >
                    Júpiter/Janus
                  </MenuItem>
                </MenuGroup>
                <MenuDivider />
                <MenuGroup title='Remover' fontSize={'lg'} gap={'5px'}>
                  <MenuDivider />
                  <MenuItem
                    as={Button}
                    justifyContent={'flex-start'}
                    bgColor={'uspolis.white'}
                    onClick={handleDeleteSelectedClassesClick}
                    leftIcon={<IoTrashBinOutline />}
                    _hover={{ textColor: 'uspolis.white' }}
                  >
                    Selecionados
                  </MenuItem>
                </MenuGroup>
                <MenuDivider />
                <MenuGroup title='Alocações' fontSize={'lg'} gap={'5px'}>
                  <MenuDivider />
                  <MenuItem
                    as={Button}
                    justifyContent={'flex-start'}
                    bgColor={'uspolis.white'}
                    onClick={() => {
                      onOpenAllocationReuseModal();
                    }}
                    leftIcon={<LuDownload />}
                    _hover={{ textColor: 'uspolis.white' }}
                    isLoading={
                      loading ||
                      loadingSubjects ||
                      loadingBuildings ||
                      context.loading
                    }
                  >
                    Reaproveitar
                  </MenuItem>
                </MenuGroup>
              </MenuList>
            </Menu>
          </Box>
          <Button
            display='none'
            colorScheme='blue'
            leftIcon={<AddIcon />}
            borderRadius='20px'
            w={{ base: 'full', md: 'auto' }}
            onClick={onOpenOptionsDrawer}
          >
            Opções
          </Button>
        </Flex>
        <Dialog
          isOpen={isOpenDeleteClass}
          onClose={onCloseDeleteClass}
          onConfirm={handleDeleteClass}
          title={`Deseja remover ${selectedClass?.subject_code} - ${selectedClass?.code}?`}
          warningText='ATENÇÃO: TODOS OS DADOS DA TURMA SERÃO PERDIDOS, ASSIM COMO AS INFORMAÇÕES NO APLICATIVO'
        />
        <Dialog
          isOpen={isOpenDeleteSelectedClasses}
          onClose={onCloseDeleteSelectedClasses}
          onConfirm={handleDeleteSelectedClasses}
          title={`Deseja remover todas as turmas selecionadas (${
            checkMap.filter((val) => val).length
          })`}
          warningText={`ATENÇÃO: QUALQUER TURMA SELECIONADA SERÁ PERDIDA! ${
            checkMap.filter((val) => val).length
          } TURMAS SERÃO REMOVIDAS!`}
        />
        <Box display={{ base: 'none', md: 'block' }} w='100%'>
          <DataTable
            loading={loading}
            data={classes.map((cls, index) => ({ ...cls, index: index }))}
            columns={columns}
            columnPinning={{
              left: ['id', 'mark', 'subject_code', 'code'],
              right: ['options'],
            }}
          />
        </Box>
        <Box display={{ base: 'block', md: 'none' }} w='100%'>
          <ClassCardList
            classes={classes}
            loading={loading}
            disableMap={disableMap}
            onDuplicate={handleDuplicateClick}
            onEdit={handleEditClick}
            onAllocationEdit={handleAllocationEditClick}
            onDelete={handleDeleteClassClick}
            onEditOccurrences={handleEditOccurrencesClick}
            toolbarAction={
              <Button
                colorScheme='blue'
                leftIcon={<AddIcon />}
                onClick={onOpenOptionsDrawer}
                w='full'
              >
                Opções
              </Button>
            }
          />
        </Box>
      </Box>
    </PageContent>
  );
}

export default Classes;
