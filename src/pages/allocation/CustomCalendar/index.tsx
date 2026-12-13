import { Box, Progress, useColorMode, useDisclosure } from '@chakra-ui/react';
import { useContext, useEffect, useState } from 'react';

import FullCalendar from '@fullcalendar/react'; // must go before plugins
import { EventApi, DatesSetArg, EventDropArg } from '@fullcalendar/core';
import interactionPlugin, {
  DateClickArg,
  EventResizeDoneArg,
} from '@fullcalendar/interaction';
import resourceTimelinePlugin from '@fullcalendar/resource-timeline';
import timeGridPlugin from '@fullcalendar/timegrid';
import rrulePlugin from '@fullcalendar/rrule';
import DatePickerModal from '../../../components/allocation/datePicker.modal';
import ViewPickerModal from './ViewPickerModal/view.picker.modal';
import EventContent from './EventContent/eventContent';
import { Resource, Event } from '../interfaces/allocation.interfaces';
import EventModal from './EventModal/event.modal';
import moment from 'moment';
import { useFeatureGuideContext } from '../../../context/FeatureGuideContext';
import { TourGuideEvents, TourGuideResources } from './utils';
import { FG_STEP_INDEXES } from '../../../context/FeatureGuideContext/utils';
import './styles.css';
import { ReservationResponse } from '../../../models/http/responses/reservation.response.models';
import useBuildings from '../../../hooks/useBuildings';
import useSubjects from '../../../hooks/useSubjetcts';
import useClassrooms from '../../../hooks/classrooms/useClassrooms';
import useReservations from '../../../hooks/reservations/useReservations';
import ReservationModal from '../../reservations/ReservationModal/reservation.modal';
import Dialog from '../../../components/common/Dialog/dialog.component';
import { appContext } from '../../../context/AppContext';
import { canOnClassroom } from '../../../utils/access/access';
import { ClassroomAction } from '../../../utils/enums/actions.enums';
import useReservationOccurrences from '../../../hooks/useReservationOccurrences';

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
interface CustomCalendarProps {
  calendarRef: React.RefObject<FullCalendar>;
  events: Event[];
  resources: Resource[];
  hasBuildingFilter: boolean;
  handleDateClick: (info: DateClickArg) => void;
  handleEventDrop: (arg: EventDropArg) => void;
  handleEventResize: (arg: EventResizeDoneArg) => void;
  update: (start: string, end: string) => Promise<void>;
  start: string;
  setStart: (start: string) => void;
  end: string;
  setEnd: (end: string) => void;
  view: ViewOption;
  setView: (view: ViewOption) => void;
  isMobile: boolean;
  mobileEventRequest?: { eventId: string; sequence: number } | null;
  onMobileEventRequestHandled?: () => void;
  loading?: boolean;
}

function CustomCalendar({
  calendarRef,
  events,
  resources,
  hasBuildingFilter,
  handleDateClick,
  handleEventDrop,
  handleEventResize,
  update,
  start,
  setStart,
  end,
  setEnd,
  isMobile,
  view,
  setView,
  mobileEventRequest,
  onMobileEventRequestHandled,
  loading = false,
}: CustomCalendarProps) {
  const { registerControlFn, state } = useFeatureGuideContext();
  const { colorMode } = useColorMode();
  const { access } = useContext(appContext);
  const { updateOccurrences } = useReservationOccurrences();

  // const calendarRef = useRef<FullCalendar>(null!);
  const [selectedEvent, setSelectedEvent] = useState<EventApi>();
  const [isUpdate, setIsUpdate] = useState(false);
  const [selectedReservation, setSelectedReservation] =
    useState<ReservationResponse>();
  const [reservationToDelete, setReservationToDelete] = useState<number>();
  const [reservationTitleToDelete, setReservationTitleToDelete] =
    useState<string>();
  const [resourcesExpanded, setResourcesExpanded] = useState(
    hasBuildingFilter || true,
  );
  const [isGuideMode, setIsGuideMode] = useState(false);
  const { buildings, getBuildings } = useBuildings(false);
  const { classrooms, getClassrooms } = useClassrooms(false);
  const {
    subjects,
    loading: loadingSubjects,
    getSubjects,
  } = useSubjects(false);
  const [deleteMode, setDeleteMode] = useState<'reservation' | 'occurrence'>();
  const { deleteReservation, getReservation, getReservationFull } =
    useReservations(false);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isOpenViewPicker,
    onOpen: onOpenViewPicker,
    onClose: onCloseViewPicker,
  } = useDisclosure();
  const {
    isOpen: isOpenModal,
    onOpen: onOpenModal,
    onClose: onCloseModal,
  } = useDisclosure();

  useEffect(() => {
    if (!mobileEventRequest) return;

    const event = calendarRef.current
      ?.getApi()
      .getEventById(mobileEventRequest.eventId);
    if (!event) return;

    setSelectedEvent(event);
    onOpenModal();
    onMobileEventRequestHandled?.();
  }, [
    calendarRef,
    mobileEventRequest,
    onMobileEventRequestHandled,
    onOpenModal,
  ]);

  const {
    isOpen: isOpenReservationModal,
    onOpen: onOpenReservationModal,
    onClose: onCloseReservationModal,
  } = useDisclosure();

  const {
    isOpen: isOpenDeleteDialog,
    onOpen: onOpenDeleteDialog,
    onClose: onCloseDeleteDialog,
  } = useDisclosure();

  function setCalendarDate(ISOdate: string) {
    setStart(ISOdate);
    setEnd(ISOdate);
    calendarRef.current.getApi().gotoDate(ISOdate);
  }

  function setCalendarView(view: string) {
    if (view === 'resourceTimelineDay' || view === 'timeGridDay') {
      setCalendarDate(new Date().toISOString());
    }
    const calendarAPI = calendarRef.current.getApi();
    calendarAPI.changeView(view);
  }

  const handleDatesSet = async (info: DatesSetArg) => {
    const newStart = moment(info.startStr).format('YYYY-MM-DD');
    const newEnd = moment(info.endStr).subtract(1, 'days').format('YYYY-MM-DD');
    if (start !== newStart || end !== newEnd) {
      setStart(newStart);
      setEnd(newEnd);
      await update(newStart, newEnd);
    }
  };

  // Editing a booking takes RESERVE on its classroom (the event carries the
  // classroom id). A booking with no classroom yet: admins only, here.
  function canManageReservationEvent(event?: EventApi): boolean {
    if (!event?.extendedProps.reservation_data) return false;
    const classroomId: number | undefined = event.extendedProps.classroom_id;
    if (classroomId === undefined) return !!access?.is_admin;
    return canOnClassroom(access, ClassroomAction.RESERVE, classroomId);
  }

  async function handleEditReservation() {
    if (!selectedEvent) return;
    const reservation = selectedEvent.extendedProps.reservation_data;
    if (!reservation || !canManageReservationEvent(selectedEvent)) return;
    const data = await getReservation(reservation.reservation_id);
    if (!data) return;
    setSelectedReservation(data);
    setIsUpdate(true);
    onCloseModal();
    getBuildings();
    getClassrooms();
    getSubjects();
    onOpenReservationModal();
  }

  function handleDeleteReservation() {
    if (!selectedEvent) return;
    const reservation = selectedEvent.extendedProps.reservation_data;
    if (!reservation || !canManageReservationEvent(selectedEvent)) return;
    setDeleteMode('reservation');
    setReservationToDelete(reservation.reservation_id);
    setReservationTitleToDelete(reservation.title);
    onCloseModal();
    onOpenDeleteDialog();
  }

  function handleDeleteOccurrence() {
    if (!selectedEvent) return;

    const reservation = selectedEvent.extendedProps.reservation_data;

    if (!reservation || !canManageReservationEvent(selectedEvent)) return;

    setDeleteMode('occurrence');
    setReservationToDelete(reservation.reservation_id);
    setReservationTitleToDelete(reservation.title);

    onCloseModal();
    onOpenDeleteDialog();
  }

  async function handleDeleteConfirm() {
    if (!reservationToDelete || !deleteMode) return;

    if (deleteMode === 'reservation') {
      await deleteReservation(reservationToDelete);
    } else {
      const reservation = await getReservationFull(reservationToDelete);

      if (!reservation || !selectedEvent) return;

      const occurrenceDate = moment(selectedEvent.start!).format('YYYY-MM-DD');

      const dates = reservation.schedule.occurrences
        .map((occurrence) => moment(occurrence.date).format('YYYY-MM-DD'))
        .filter((date: string) => date !== occurrenceDate);

      await updateOccurrences(reservationToDelete, {
        dates,
      });
    }

    await update(start, end);

    setReservationToDelete(undefined);
    setReservationTitleToDelete(undefined);
    setDeleteMode(undefined);

    onCloseDeleteDialog();
  }

  const goNext = () => {
    if (calendarRef.current) {
      calendarRef.current.getApi().next();
    }
  };

  const goPrev = () => {
    if (calendarRef.current) {
      calendarRef.current.getApi().prev();
    }
  };

  const formatedResources = resources.map((res) => {
    if (res.parentId === null) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { parentId, ...rest } = res;
      return rest;
    }
    return res;
  });

  useEffect(() => {
    registerControlFn(() => {
      if (calendarRef.current) {
        setIsGuideMode(true);
        setResourcesExpanded(true);
        setCalendarView(viewOptions[0].value);
        setView(viewOptions[0]);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (
      state.stepIndex !== FG_STEP_INDEXES.ALLOCATION_DRAG_AND_DROP &&
      state.stepIndex !== FG_STEP_INDEXES.RESERVATION_BY_ALLOCATION &&
      state.stepIndex !== FG_STEP_INDEXES.AUTOMATIC_CLASS_CREATION
    ) {
      setIsGuideMode(false);
    }

    if (state.stepIndex === FG_STEP_INDEXES.AUTOMATIC_CLASS_CREATION) {
      setIsGuideMode(true);
      setResourcesExpanded(true);
      setCalendarView(viewOptions[0].value);
      setView(viewOptions[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(() => {
    const calendarEl = calendarRef.current?.getApi().el as HTMLElement | null;
    if (!calendarEl) {
      return;
    }

    const scrollers = Array.from(
      calendarEl.querySelectorAll<HTMLElement>('.fc-scroller'),
    );

    const updateStickyState = () => {
      const isWindowScrolled = window.scrollY > 0;
      const isCalendarScrolled = scrollers.some((el) => el.scrollTop > 0);
      calendarEl.classList.toggle(
        'fc-scrolled',
        isWindowScrolled || isCalendarScrolled,
      );
    };

    updateStickyState();
    window.addEventListener('scroll', updateStickyState, { passive: true });
    scrollers.forEach((el) =>
      el.addEventListener('scroll', updateStickyState, { passive: true }),
    );

    return () => {
      window.removeEventListener('scroll', updateStickyState);
      scrollers.forEach((el) =>
        el.removeEventListener('scroll', updateStickyState),
      );
    };
  }, [calendarRef, view.value, isMobile]);

  return (
    <Box
      paddingBottom={4}
      zIndex={-1}
      w={'100%'}
      display={isMobile ? 'none' : undefined}
    >
      <DatePickerModal
        isOpen={isOpen}
        onClose={onClose}
        onSelectDate={setCalendarDate}
      />
      <ViewPickerModal
        isOpen={isOpenViewPicker}
        onClose={onCloseViewPicker}
        options={viewOptions}
        view={view}
        onSelectView={(view) => {
          setCalendarView(view.value);
          setView(view);
        }}
      />
      <EventModal
        isOpen={isOpenModal}
        onClose={onCloseModal}
        event={selectedEvent}
        canManage={canManageReservationEvent(selectedEvent)}
        onEdit={handleEditReservation}
        onDeleteReservation={handleDeleteReservation}
        onDeleteOccurrence={handleDeleteOccurrence}
      />
      <ReservationModal
        isOpen={isOpenReservationModal}
        onClose={() => {
          onCloseReservationModal();
          setSelectedReservation(undefined);
          setIsUpdate(false);
        }}
        isUpdate={isUpdate}
        isSolicitation={false}
        classrooms={classrooms}
        buildings={buildings}
        selectedReservation={selectedReservation}
        refetch={() => update(start, end)}
        subjects={subjects}
        loading={loadingSubjects}
      />
      <Dialog
        isOpen={isOpenDeleteDialog}
        onClose={() => {
          onCloseDeleteDialog();
          setReservationToDelete(undefined);
          setReservationTitleToDelete(undefined);
          setDeleteMode(undefined);
        }}
        title={
          deleteMode === 'occurrence'
            ? `Excluir ocorrência de ${reservationTitleToDelete ?? ''}`
            : `Excluir reserva ${reservationTitleToDelete ?? ''}`
        }
        warningText='Essa ação é irreversível!'
        onConfirm={handleDeleteConfirm}
      />
      {loading && <Progress size='sm' mb={'10px'} isIndeterminate />}

      <FullCalendar
        initialDate={start}
        ref={calendarRef}
        schedulerLicenseKey='GPL-My-Project-Is-Open-Source'
        plugins={[
          interactionPlugin,
          timeGridPlugin,
          resourceTimelinePlugin,
          rrulePlugin,
        ]}
        stickyHeaderDates={true}
        selectable={true}
        editable={true}
        droppable={true}
        eventOverlap={true}
        nowIndicator={true}
        dateClick={handleDateClick}
        eventDrop={handleEventDrop}
        eventResize={handleEventResize}
        initialView={view.value}
        locale='pt-br'
        height='auto'
        slotMinTime='07:00'
        firstDay={1}
        headerToolbar={
          isMobile
            ? {
                left: 'goToView goToDate',
                center: 'title',
                right: 'customPrev,customNext',
              }
            : {
                left: 'resourceTLDayView resourceTLWeekView timeGridDayView timeGridWeekView',
                center: 'title',
                right: 'goToView goToDate customPrev,customNext today',
              }
        }
        customButtons={{
          goToView: {
            text: isMobile ? view.label : 'Escolher visualização',
            click: () => {
              onOpenViewPicker();
            },
          },
          resourceTLDayView: {
            text: 'Sala / Dia',
            click: () => {
              setCalendarView(viewOptions[0].value);
              setView(viewOptions[0]);
            },
          },
          resourceTLWeekView: {
            text: 'Sala / Semana',
            click: () => {
              setCalendarView(viewOptions[1].value);
              setView(viewOptions[1]);
            },
          },
          timeGridDayView: {
            text: 'Dia',
            click: () => {
              setCalendarView(viewOptions[2].value);
              setView(viewOptions[2]);
            },
          },
          timeGridWeekView: {
            text: 'Geral',
            click: () => {
              setCalendarView(viewOptions[3].value);
              setView(viewOptions[3]);
            },
          },
          goToDate: {
            text: isMobile ? 'Data' : 'Escolher data',
            click: () => onOpen(),
          },
          customPrev: {
            text: '<',
            click: goPrev, // Usa a função customizada
          },
          customNext: {
            text: '>',
            click: goNext, // Usa a função customizada
          },
        }}
        views={{
          timeGridWeek: {
            slotLabelFormat: { hour: '2-digit', minute: '2-digit' },
            eventMaxStack: 1,
            titleFormat: isMobile
              ? {
                  year: 'numeric',
                  month: 'short',
                }
              : { year: 'numeric', month: 'long' },
          },
          timeGridDay: {
            slotDuration: '00:30',
            slotLabelFormat: { hour: '2-digit', minute: '2-digit' },
            eventTimeFormat: { hour: '2-digit', minute: '2-digit' },
            titleFormat: isMobile
              ? {
                  day: '2-digit',
                  month: 'short',
                }
              : {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                },
          },
          resouceTimeLineWeek: {
            slotDuration: '01:00',
            duration: { days: 5 },
            slotLabelFormat: { hour: 'numeric', minute: 'numeric' },
            eventTimeFormat: { hour: '2-digit', minute: '2-digit' },
            titleFormat: isMobile
              ? {
                  day: '2-digit',
                  month: 'short',
                }
              : {
                  weekday: 'long',
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                },
          },
          resourceTimelineDay: {
            slotDuration: '01:00',
            slotLabelFormat: { hour: '2-digit', minute: '2-digit' },
            eventTimeFormat: { hour: '2-digit', minute: '2-digit' },
            titleFormat: isMobile
              ? {
                  day: '2-digit',
                  month: 'short',
                }
              : {
                  weekday: 'long',
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                },
          },
        }}
        buttonText={{
          today: 'Hoje',
        }}
        events={isGuideMode ? TourGuideEvents : events}
        eventContent={EventContent}
        eventClick={(info) => {
          setSelectedEvent(info.event);
          onOpenModal();
        }}
        eventColor={colorMode === 'dark' ? '#1a535c' : '#408080'}
        displayEventTime
        resources={isGuideMode ? TourGuideResources : formatedResources}
        resourcesInitiallyExpanded={resourcesExpanded}
        resourceAreaWidth='150px'
        resourceAreaHeaderContent='Prédios / Salas'
        datesSet={handleDatesSet}
      />
    </Box>
  );
}

export default CustomCalendar;
