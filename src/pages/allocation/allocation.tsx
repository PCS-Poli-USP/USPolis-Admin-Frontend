import {
  Checkbox,
  Collapse,
  Flex,
  Grid,
  GridItem,
  IconButton,
  Text,
  Tooltip,
  useDisclosure,
  useMediaQuery,
} from '@chakra-ui/react';
import Loading from '../../components/common/Loading/loading.component';
import { appContext } from '../../context/AppContext';
import { useContext, useEffect, useRef, useState } from 'react';
import { Event } from './interfaces/allocation.interfaces';
import useAllocation from '../../pages/allocation/hooks/useAllocation';
import PageContent from '../../components/common/PageContent';
import CustomCalendar from './CustomCalendar';
import AllocationHeader from './AllocationHeader';
import moment, { Moment } from 'moment';
import { Resource } from '../../models/http/responses/allocation.response.models';
import { DateClickArg, EventResizeDoneArg } from '@fullcalendar/interaction';
import useBuildings from '../../hooks/useBuildings';
import useClassrooms from '../../hooks/classrooms/useClassrooms';
import ReservationModal from '../../pages/reservations/ReservationModal/reservation.modal';
import { ReservationResponse } from '../../models/http/responses/reservation.response.models';
import {
  canActAt,
  loadReservationForDataClick,
} from './utils/allocation.utils';
import {
  belongsTo,
  belongsToAnyBuilding,
  canOnClassroom,
} from '../../utils/access/access';
import { ClassroomAction } from '../../utils/enums/actions.enums';
import { EventDropArg } from '@fullcalendar/core';
import EventDragModal from './EventDragModal';
import useSubjects from '../../hooks/useSubjetcts';
import { uiContext } from '../../context/UIContext';
import { ChevronLeftIcon, ChevronRightIcon } from '@chakra-ui/icons';
import { DateCalendar } from '@mui/x-date-pickers';
import FullCalendar from '@fullcalendar/react';
import { AllocationEventType } from '../../utils/enums/allocation.event.type.enum';

type ViewOption = {
  value: string;
  label: string;
};

const viewOptions: ViewOption[] = [
  { value: 'resourceTimelineDay', label: 'Sala / Dia' },
  { value: 'resourceTimelineWeek', label: 'Sala / Semana' },
  { value: 'timeGridDay', label: 'Dia' },
  { value: 'timeGridWeek', label: 'Geral' },
];

function Allocation() {
  const [isMobile] = useMediaQuery('(max-width: 800px)');
  const { loading, setLoading, loggedUser, access } = useContext(appContext);
  const { isOpenMenu } = useContext(uiContext);

  const {
    isOpen: isOpenSolicitation,
    onOpen: onOpenSolicitation,
    onClose: onCloseSolicitation,
  } = useDisclosure();

  const {
    isOpen: isOpenReservation,
    onOpen: onOpenReservation,
    onClose: onCloseReservation,
  } = useDisclosure();

  const {
    isOpen: isOpenEventModal,
    onOpen: onOpenEventModal,
    onClose: onCloseEventModal,
  } = useDisclosure();

  const {
    isOpen: isOpenDrawer,
    onOpen: onOpenDrawer,
    onClose: onCloseDrawer,
    onToggle: onToggleDrawer,
  } = useDisclosure();

  const [alreadyChange, setAlreadyChange] = useState(false);
  const [setupInitialFilters, setSetupInitialFilters] = useState(false);

  const [reservation, setReservation] = useState<ReservationResponse>();
  const [mobileEventRequest, setMobileEventRequest] = useState<{
    eventId: string;
    sequence: number;
  } | null>(null);
  const [buildingSearchValue, setBuildingSearchValue] = useState('');
  const [classroomSearchValue, setClassroomSearchValue] = useState('');
  const [nameSearchValue, setNameSearchValue] = useState('');
  const [classSearchValue, setClassSearchValue] = useState('');

  const [currentStartDate, setCurrentStartDate] = useState<string>(
    moment().format('YYYY-MM-DD'),
  );
  const [currentEndDate, setCurrentEndDate] = useState<string>(
    moment().format('YYYY-MM-DD'),
  );

  const [currentView, setCurrentView] = useState<ViewOption>(viewOptions[0]);

  const [clickedDate, setClickedDate] = useState<string>();
  const [dragEvent, setDragEvent] = useState<EventDropArg>();
  const calendarRef = useRef<FullCalendar>(null!);

  const [showEventTypeMap, setShowEventTypeMap] = useState<
    Map<AllocationEventType, boolean>
  >(new Map(AllocationEventType.getValues().map((type) => [type, true])));
  const [activeDrawerTooltip, setActiveDrawerTooltip] = useState<string | null>(
    null,
  );
  const [showEmptyLines, setShowEmptyLines] = useState(true);
  const [calendarKey, setCalendarKey] = useState(0);

  function handleMobileEventClick(eventId: string) {
    setMobileEventRequest((current) => ({
      eventId,
      sequence: (current?.sequence ?? 0) + 1,
    }));
  }

  const {
    loading: loadingAllocation,
    loadingE,
    loadingR,
    events,
    resources,
    getEvents,
  } = useAllocation(true, true, currentStartDate, currentEndDate);
  const {
    loading: loadingBuildings,
    buildings,
    getAllBuildings,
  } = useBuildings(false);
  const {
    loading: loadingSubjects,
    subjects,
    getAllSubjectsActives,
  } = useSubjects(false);
  const {
    loading: loadingClassrooms,
    classrooms,
    getAllClassrooms,
  } = useClassrooms(false);

  const [filteredEvents, setFilteredEvents] = useState<Event[]>(events);
  const [filteredResources, setFilteredResources] =
    useState<Resource[]>(resources);

  function filterEvents(
    building: string,
    classroom: string,
    name: string,
    class_: string,
  ) {
    let newEvents = [...events];
    const buildingValue = building.toLowerCase();
    const classroomValue = classroom.toLowerCase();
    const nameValue = name.toLowerCase();
    const classValue = class_.toLowerCase();

    if (buildingValue) {
      newEvents = newEvents.filter((event) => {
        const data =
          event.extendedProps.class_data ||
          event.extendedProps.reservation_data;
        return data && data.building.toLowerCase() === buildingValue;
      });
    }
    if (classroomValue) {
      newEvents = newEvents.filter((event) => {
        const data =
          event.extendedProps.class_data ||
          event.extendedProps.reservation_data;
        return data && data.classroom.toLowerCase() === classroomValue;
      });
    }
    if (nameValue) {
      newEvents = newEvents.filter((event) => {
        const nameFilterResult =
          event.title.toLowerCase().includes(nameValue) ||
          event.extendedProps.class_data?.code
            .toLowerCase()
            .includes(nameValue) ||
          event.extendedProps.reservation_data?.title
            .toLowerCase()
            .includes(nameValue) ||
          event.extendedProps.reservation_data?.subject_code?.includes(
            nameValue,
          );
        return nameFilterResult;
      });
    }
    if (classValue) {
      newEvents = newEvents.filter((event) => {
        const classFilterResult =
          (event.extendedProps.class_data &&
            event.extendedProps.class_data?.code
              .toLowerCase()
              .includes(classValue)) ||
          event.extendedProps.reservation_data?.class_codes?.some((code) =>
            code.includes(classValue),
          );
        return classFilterResult;
      });
    }
    setFilteredEvents(newEvents);
  }

  function handleDateClick(info: DateClickArg) {
    if (!loggedUser) return;
    const date = info.dateStr;
    setClickedDate(moment(date).format('YYYY-MM-DD'));
    const building = info.resource?._resource.parentId;
    const classroom = info.resource?._resource.title;
    if (!building || !classroom) return;
    // Booking the clicked classroom takes RESERVE on it.
    if (
      !canActAt(
        access,
        ClassroomAction.RESERVE,
        classrooms,
        building,
        classroom,
      )
    )
      return;
    setReservation(
      loadReservationForDataClick(
        classroom,
        building,
        date,
        classrooms,
        buildings,
      ),
    );
    onOpenReservation();
  }

  // Moving an occurrence takes ALLOCATE on the classroom it leaves and on
  // the one it goes to (backend check_can_allocate).
  function canMoveEvent(arg: EventDropArg) {
    const originId: number | undefined =
      arg.oldEvent.extendedProps.classroom_id;
    if (
      originId !== undefined &&
      !canOnClassroom(access, ClassroomAction.ALLOCATE, originId)
    )
      return false;
    // Dropped on another row: its classroom is the target.
    const target = arg.newResource?._resource;
    if (!target || !target.parentId) return true;
    return canActAt(
      access,
      ClassroomAction.ALLOCATE,
      classrooms,
      target.parentId,
      target.title,
    );
  }

  function handleEventDrop(arg: EventDropArg) {
    if (
      currentView.value !== 'resourceTimelineDay' &&
      currentView.value !== 'resourceTimelineWeek'
    ) {
      arg.revert();
      return;
    }
    if (!canMoveEvent(arg)) {
      arg.revert();
      return;
    }
    setDragEvent(arg);
    onOpenEventModal();
  }

  function handleEventResize(arg: EventResizeDoneArg) {
    arg.revert();
  }

  function getResources() {
    const baseResources =
      buildingSearchValue || classroomSearchValue
        ? filteredResources
        : resources;

    if (showEmptyLines) {
      return baseResources;
    }

    const eventResourceIds = new Set(
      events.map((event) => event.resourceId).filter(Boolean),
    );
    const isEventResource = (resource: Resource) => {
      if (eventResourceIds.has(resource.id)) {
        return true;
      }
      if (resource.parentId) {
        const compositeId = `${resource.parentId}-${resource.title}`;
        return eventResourceIds.has(compositeId);
      }
      return false;
    };
    const parentIdsWithEvents = new Set<string>();

    baseResources.forEach((resource) => {
      if (resource.parentId && isEventResource(resource)) {
        parentIdsWithEvents.add(resource.parentId);
      }
    });

    return baseResources.filter((resource) => {
      if (!resource.parentId) {
        return parentIdsWithEvents.has(resource.id);
      }
      return isEventResource(resource);
    });
  }

  useEffect(() => {
    let filtered = [...resources];
    if (buildingSearchValue) {
      filtered = filtered.filter(
        (resource) =>
          resource.title
            .toLowerCase()
            .includes(buildingSearchValue.toLowerCase()) ||
          (resource.parentId &&
            resource.parentId
              .toLowerCase()
              .includes(buildingSearchValue.toLowerCase())),
      );
    }
    if (classroomSearchValue) {
      filtered = filtered.filter(
        (resource) =>
          resource.title
            .toLowerCase()
            .includes(classroomSearchValue.toLowerCase()) || !resource.parentId,
      );
    }
    setFilteredResources(filtered);
  }, [buildingSearchValue, classroomSearchValue, resources]);

  useEffect(() => {
    filterEvents(
      buildingSearchValue,
      classroomSearchValue,
      nameSearchValue,
      classSearchValue,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    events,
    buildingSearchValue,
    classroomSearchValue,
    nameSearchValue,
    classSearchValue,
  ]);

  useEffect(() => {
    if (loggedUser) {
      getAllBuildings();
      getAllSubjectsActives();
      getAllClassrooms();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loggedUser]);

  useEffect(() => {
    if (isOpenMenu && isOpenDrawer) {
      onCloseDrawer();
      setAlreadyChange(false);
    }
    if (!isOpenMenu && !isOpenDrawer && !alreadyChange) {
      setTimeout(() => {
        onOpenDrawer();
        setAlreadyChange(true);
      }, 200);
    }

    // Force drawer to open when menu closes to avoid render bug when
    // the drawer is first closed and menu is open, after that closing the menu causes
    // Calendar not render correctly on all avaliable
    if (isOpenMenu) {
      setAlreadyChange(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpenMenu, isOpenDrawer]);

  useEffect(() => {
    if (setupInitialFilters) return;

    const buildingResources = resources
      .filter((resource) => !resource.parentId)
      .sort((a, b) => a.title.localeCompare(b.title));

    if (buildingResources.length > 0) {
      // The first building the user belongs to (admins: the default).
      const initialBuilding =
        access && !access.is_admin
          ? [...buildings]
              .sort((a, b) => a.name.localeCompare(b.name))
              .find((building) => belongsTo(access, building.id)) || null
          : null;
      const defaultBuilding = initialBuilding
        ? buildingResources.find(
            (building) => building.title == initialBuilding.name,
          )
        : buildingResources.find((building) => building.title === 'Biênio');

      if (defaultBuilding) {
        setBuildingSearchValue(defaultBuilding.title);
        setSetupInitialFilters(true);
      }
    }
  }, [setupInitialFilters, resources, access, buildings]);

  useEffect(() => {
    setCalendarKey((prev) => prev + 1);
  }, [showEmptyLines, currentView, events, resources, filteredResources]);

  const calendarEvents = isMobile
    ? events
    : buildingSearchValue ||
        classroomSearchValue ||
        nameSearchValue ||
        classSearchValue
      ? filteredEvents.filter((event) => showEventTypeMap.get(event.type))
      : events.filter((event) => showEventTypeMap.get(event.type));

  return (
    <PageContent>
      <Loading
        isOpen={loading || loadingAllocation}
        onClose={() => setLoading(false)}
      />

      <Grid
        templateAreas={
          isMobile
            ? `"header"
               "main"`
            : `"drawer header"
               "drawer main"`
        }
        gridTemplateRows={'1 1fr'}
        gridTemplateColumns={
          isMobile ? '1fr' : `${isOpenDrawer ? 250 : 65}px 1fr`
        }
        w={'calc(100% - 0rem)'}
        h={'calc(90vh - 60px)'}
        id='allocation-grid'
        gap={'5px'}
      >
        <GridItem p={2} area={'header'} display='flex' alignItems='center'>
          <AllocationHeader
            isOpen={isOpenSolicitation}
            onOpen={onOpenSolicitation}
            onClose={onCloseSolicitation}
            onAllocationClick={handleMobileEventClick}
            buildingSearchValue={buildingSearchValue}
            setBuildingSearchValue={setBuildingSearchValue}
            classroomSearchValue={classroomSearchValue}
            setClassroomSearchValue={setClassroomSearchValue}
            nameSearchValue={nameSearchValue}
            setNameSearchValue={setNameSearchValue}
            classSearchValue={classSearchValue}
            setClassSearchValue={setClassSearchValue}
            events={
              buildingSearchValue ||
              classroomSearchValue ||
              nameSearchValue ||
              classSearchValue
                ? filteredEvents
                : events
            }
            buildingResources={resources
              .filter((resource) => !resource.parentId)
              .sort((a, b) => a.title.localeCompare(b.title))}
            classroomResources={resources.filter(
              (resource) => !!resource.parentId,
            )}
            subjects={subjects}
            loadingSubjects={loadingSubjects}
            buildings={buildings}
            loadingBuildings={loadingBuildings}
            loadingSolicitation={loadingSubjects || loadingClassrooms}
          />
        </GridItem>

        <GridItem area={'drawer'} hidden={isMobile} paddingRight={'10px'}>
          <Flex justify={'flex-end'}>
            <Tooltip
              placement='right'
              label={
                isOpenDrawer ? 'Fechar configurações' : 'Abrir configurações'
              }
            >
              <IconButton
                aria-label='Expandir menu'
                mt={'10px'}
                variant={'outline'}
                colorScheme='blue'
                color={'uspolis.blue'}
                onClick={() => {
                  onToggleDrawer();
                }}
                disabled={isOpenMenu}
                icon={isOpenDrawer ? <ChevronLeftIcon /> : <ChevronRightIcon />}
              />
            </Tooltip>
          </Flex>
          {!isOpenDrawer && (
            <Flex direction={'column'} mt={'350px'} gap={'10px'}>
              <Tooltip
                marginLeft={'40px'}
                placement='right'
                label={' Exibir linhas vazias'}
                isOpen={activeDrawerTooltip === 'empty-lines'}
              >
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEmptyLines}
                  onMouseEnter={() => setActiveDrawerTooltip('empty-lines')}
                  onMouseLeave={() => setActiveDrawerTooltip(null)}
                  onBlur={() => setActiveDrawerTooltip(null)}
                  onChange={() => {
                    setShowEmptyLines((prev) => !prev);
                  }}
                >
                  {showEmptyLines ? '👁️' : '👁️⃠'}
                </Checkbox>
              </Tooltip>

              <Tooltip
                placement='right'
                label={
                  showEventTypeMap.get(AllocationEventType.SUBJECT)
                    ? 'Ocultar disciplinas'
                    : 'Exibir disciplinas'
                }
                marginLeft={'40px'}
                isOpen={activeDrawerTooltip === 'subject'}
              >
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEventTypeMap.get(AllocationEventType.SUBJECT)}
                  onMouseEnter={() => setActiveDrawerTooltip('subject')}
                  onMouseLeave={() => setActiveDrawerTooltip(null)}
                  onBlur={() => setActiveDrawerTooltip(null)}
                  onChange={(e) => {
                    const newMap = new Map(showEventTypeMap);
                    newMap.set(AllocationEventType.SUBJECT, e.target.checked);
                    setShowEventTypeMap(newMap);
                  }}
                >
                  📚
                </Checkbox>
              </Tooltip>

              <Tooltip
                placement='right'
                label={
                  showEventTypeMap.get(AllocationEventType.EXAM)
                    ? 'Ocultar provas'
                    : 'Exibir provas'
                }
                marginLeft={'40px'}
                isOpen={activeDrawerTooltip === 'exam'}
              >
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEventTypeMap.get(AllocationEventType.EXAM)}
                  onMouseEnter={() => setActiveDrawerTooltip('exam')}
                  onMouseLeave={() => setActiveDrawerTooltip(null)}
                  onBlur={() => setActiveDrawerTooltip(null)}
                  onChange={(e) => {
                    const newMap = new Map(showEventTypeMap);
                    newMap.set(AllocationEventType.EXAM, e.target.checked);
                    setShowEventTypeMap(newMap);
                  }}
                >
                  📝
                </Checkbox>
              </Tooltip>

              <Tooltip
                placement='right'
                label={
                  showEventTypeMap.get(AllocationEventType.EVENT)
                    ? 'Ocultar eventos'
                    : 'Exibir eventos'
                }
                marginLeft={'40px'}
                isOpen={activeDrawerTooltip === 'event'}
              >
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEventTypeMap.get(AllocationEventType.EVENT)}
                  onMouseEnter={() => setActiveDrawerTooltip('event')}
                  onMouseLeave={() => setActiveDrawerTooltip(null)}
                  onBlur={() => setActiveDrawerTooltip(null)}
                  onChange={(e) => {
                    const newMap = new Map(showEventTypeMap);
                    newMap.set(AllocationEventType.EVENT, e.target.checked);
                    setShowEventTypeMap(newMap);
                  }}
                >
                  📅
                </Checkbox>
              </Tooltip>

              <Tooltip
                placement='right'
                label={
                  showEventTypeMap.get(AllocationEventType.MEETING)
                    ? 'Ocultar reuniões'
                    : 'Exibir reuniões'
                }
                marginLeft={'40px'}
                isOpen={activeDrawerTooltip === 'meeting'}
              >
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEventTypeMap.get(AllocationEventType.MEETING)}
                  onMouseEnter={() => setActiveDrawerTooltip('meeting')}
                  onMouseLeave={() => setActiveDrawerTooltip(null)}
                  onBlur={() => setActiveDrawerTooltip(null)}
                  onChange={(e) => {
                    const newMap = new Map(showEventTypeMap);
                    newMap.set(AllocationEventType.MEETING, e.target.checked);
                    setShowEventTypeMap(newMap);
                  }}
                >
                  👥
                </Checkbox>
              </Tooltip>
            </Flex>
          )}
          <Collapse in={isOpenDrawer} animateOpacity>
            <Flex
              direction={'column'}
              w={isOpenDrawer ? '250px' : '50px'}
              justify={'flex-start'}
              align={'flex-start'}
              gap={'10px'}
            >
              <DateCalendar
                showDaysOutsideCurrentMonth
                sx={{
                  width: '240px',
                  height: '290px',
                  // YearCalendar hardcodes its own width to MUI's dialog
                  // width (320px) regardless of the parent's sx, which
                  // overflows this 240px box and gets clipped by the
                  // Collapse wrapper - force it to size to its container.
                  '& .MuiYearCalendar-root': {
                    width: '100%',
                  },
                }}
                value={moment(currentStartDate)}
                onChange={(val: Moment) => {
                  const date = val.format('YYYY-MM-DD');
                  setCurrentStartDate(date);
                  setCurrentEndDate(date);
                  calendarRef.current
                    .getApi()
                    .gotoDate(
                      new Date(
                        val.add(1, 'days').format('YYYY-MM-DD'),
                      ).toISOString(),
                    );
                }}
              />
              <Flex direction={'column'} pl={'10px'} w={'100%'} gap={'10px'}>
                <Text fontWeight={'bold'} mb={'10px'} fontSize={'lg'}>
                  Configurações Gerais:
                </Text>
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEmptyLines}
                  onChange={() => {
                    setShowEmptyLines((prev) => !prev);
                  }}
                >
                  Exibir linhas vazias
                </Checkbox>
                <Text fontWeight={'bold'} mb={'10px'} fontSize={'lg'}>
                  Exibir Categorias:
                </Text>
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEventTypeMap.get(AllocationEventType.SUBJECT)}
                  onChange={(e) => {
                    const newMap = new Map(showEventTypeMap);
                    newMap.set(AllocationEventType.SUBJECT, e.target.checked);
                    setShowEventTypeMap(newMap);
                  }}
                >
                  📚 Disciplinas
                </Checkbox>
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEventTypeMap.get(AllocationEventType.EXAM)}
                  onChange={(e) => {
                    const newMap = new Map(showEventTypeMap);
                    newMap.set(AllocationEventType.EXAM, e.target.checked);
                    setShowEventTypeMap(newMap);
                  }}
                >
                  📝 Provas
                </Checkbox>
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEventTypeMap.get(AllocationEventType.EVENT)}
                  onChange={(e) => {
                    const newMap = new Map(showEventTypeMap);
                    newMap.set(AllocationEventType.EVENT, e.target.checked);
                    setShowEventTypeMap(newMap);
                  }}
                >
                  📅 Eventos
                </Checkbox>
                <Checkbox
                  fontWeight={'bold'}
                  isChecked={showEventTypeMap.get(AllocationEventType.MEETING)}
                  onChange={(e) => {
                    const newMap = new Map(showEventTypeMap);
                    newMap.set(AllocationEventType.MEETING, e.target.checked);
                    setShowEventTypeMap(newMap);
                  }}
                >
                  👥 Reuniões
                </Checkbox>
              </Flex>
            </Flex>
          </Collapse>
        </GridItem>

        <GridItem
          px='2'
          pb='2'
          area={'main'}
          justifyContent='flex-end'
          border={'1px solid'}
          borderRadius={'20px'}
          mt={'10px'}
          padding={'20px'}
          mb={'20px'}
        >
          {loggedUser && (
            <ReservationModal
              onClose={() => {
                onCloseSolicitation();
              }}
              isOpen={isOpenSolicitation}
              isUpdate={false}
              isSolicitation={true}
              classrooms={classrooms}
              buildings={buildings}
              selectedReservation={undefined}
              refetch={() => {}}
              subjects={subjects}
              loading={loadingSubjects || loadingClassrooms}
            />
          )}
          {loggedUser && (
            <EventDragModal
              isOpen={isOpenEventModal}
              onClose={onCloseEventModal}
              dragEvent={dragEvent}
              handleCancel={() => {
                if (dragEvent) {
                  dragEvent.revert();
                  setDragEvent(undefined);
                }
              }}
              refetch={async () => {
                await getEvents(currentStartDate, currentEndDate);
              }}
            />
          )}

          {loggedUser && (
            <ReservationModal
              isUpdate={false}
              classrooms={classrooms}
              buildings={buildings}
              refetch={async () => {
                if (belongsToAnyBuilding(access)) {
                  await getEvents(currentStartDate, currentEndDate);
                }
              }}
              isOpen={isOpenReservation}
              onClose={onCloseReservation}
              selectedReservation={reservation}
              initialDate={clickedDate}
              subjects={subjects}
              loading={loadingClassrooms || loadingSubjects || loadingBuildings}
              isSolicitation={false}
            />
          )}

          <CustomCalendar
            key={calendarKey}
            calendarRef={calendarRef}
            events={calendarEvents}
            resources={getResources()}
            handleDateClick={handleDateClick}
            handleEventDrop={handleEventDrop}
            handleEventResize={handleEventResize}
            hasBuildingFilter={!!buildingSearchValue}
            update={async (start, end) => {
              if (loadingAllocation) return;
              await getEvents(start, end);
            }}
            start={currentStartDate}
            setStart={setCurrentStartDate}
            end={currentEndDate}
            setEnd={setCurrentEndDate}
            view={currentView}
            setView={setCurrentView}
            isMobile={isMobile}
            mobileEventRequest={mobileEventRequest}
            onMobileEventRequestHandled={() => setMobileEventRequest(null)}
            loading={loadingAllocation || loading || loadingE || loadingR}
          />
        </GridItem>
      </Grid>
    </PageContent>
  );
}
export default Allocation;
