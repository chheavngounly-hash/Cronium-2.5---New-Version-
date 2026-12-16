import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  CalendarCheck,
  MapPin,
  Users,
  Search,
  SlidersHorizontal,
  X,
  Check,
  Globe,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Lock,
  Radio,
  Plus,
} from 'lucide-react';
import { CommunityEvent, Community, ServerMember, User, UserPlan } from '../types';
import { INITIAL_COMMUNITY_EVENTS } from '../data/mockEventsData';
import {
  portraitMateoSilva,
  portraitAstridLindholm,
  portraitKenjiTakahashi,
  portraitCamilleLaurent,
} from '../data/mockData';
import { notificationService } from '../services/notifications';
import { EventDetailsModal } from './EventDetailsModal';
import { createEvent, fetchEvents, isServerEvent, setEventRsvp } from '../api/events';
import { errorMessage } from '../api/client';
import { reportError } from './ErrorToast';
import { CreateEventModal } from './CreateEventModal';
import { MemberProfileModal } from './MemberProfileModal';

interface CommunityEventsModalProps {
  isOpen: boolean;
  onClose: () => void;
  joinedCommunities: Community[];
  hasPrompted?: boolean;
  onNavigateToHome?: () => void;
  onOpenCommunity?: (community: Community) => void;
  onOpenDirectChat?: (user: User) => void;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  initialEventId?: string;
  initialEventNonce?: number;
}

interface ParsedDateTile {
  weekday: string;
  day: string;
  month: string;
}

const parseEventDateTile = (dateStr: string): ParsedDateTile => {
  // Expected format e.g. "Thu, Nov 22 • 6:30 PM PST"
  const match = dateStr.match(/([A-Za-z]{3})[a-z]*,\s*([A-Za-z]{3})[a-z]*\s+(\d{1,2})/);
  if (match) {
    return {
      weekday: match[1].toUpperCase(),
      month: match[2].toUpperCase(),
      day: match[3],
    };
  }
  return {
    weekday: 'THU',
    day: '22',
    month: 'NOV',
  };
};

const TOP_EVENT_EMBEDDED_COVER = '/assets/aistudio/event_pytorch_cover.png';

export const CommunityEventsModal: React.FC<CommunityEventsModalProps> = ({
  isOpen,
  onClose,
  joinedCommunities,
  hasPrompted = false,
  onNavigateToHome,
  onOpenDirectChat,
  userPlan = 'free',
  onUnlockPlan,
  initialEventId,
  initialEventNonce,
}) => {
  const [events, setEvents] = useState<CommunityEvent[]>(INITIAL_COMMUNITY_EVENTS);

  // Events people created are loaded from the server and listed before the sample events.
  // Going / not going is saved for both.
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    fetchEvents()
      .then(({ events: saved, rsvps }) => {
        if (cancelled) return;
        const going = new Set(rsvps);
        const samples = INITIAL_COMMUNITY_EVENTS.map((e) => {
          const isRsvpd = going.has(e.id);
          const extra = isRsvpd && !e.isRsvpd ? 1 : !isRsvpd && e.isRsvpd ? -1 : 0;
          return { ...e, isRsvpd, attendeesCount: Math.max(0, e.attendeesCount + extra) };
        });
        setEvents((prev) => [
          // Keep events still being saved on this device.
          ...prev.filter((e) => e.id.startsWith('pending_')),
          ...saved,
          ...samples,
        ]);
      })
      .catch((err) => {
        if (!cancelled) reportError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const [activeTab, setActiveTab] = useState<'all' | 'joined'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [locationFilter, setLocationFilter] = useState<'all' | 'online' | 'in-person' | 'hybrid'>('all');
  const [communityScope, setCommunityScope] = useState<'all' | 'my-servers'>('all');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedProfileMember, setSelectedProfileMember] = useState<ServerMember | null>(null);
  const [selectedProfileContext, setSelectedProfileContext] = useState<string>('Events');
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const listContainerRef = useRef<HTMLDivElement>(null);
  const lastEventDeepLinkNonceRef = useRef<number>(0);

  React.useEffect(() => {
    if (!isOpen || !initialEventNonce || initialEventNonce === lastEventDeepLinkNonceRef.current) return;
    lastEventDeepLinkNonceRef.current = initialEventNonce;
    if (initialEventId) {
      setSelectedEventId(initialEventId);
    }
  }, [isOpen, initialEventId, initialEventNonce]);

  const openHostProfile = (evt: CommunityEvent) => {
    const hostGuest = evt.guests?.find((g) => g.isHost);
    const slug = evt.hostName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    setSelectedProfileContext(evt.communityName || 'Events');
    setSelectedProfileMember({
      id: hostGuest?.id || `host_${slug}`,
      name: evt.hostName,
      avatar: evt.hostAvatar || hostGuest?.avatar || '',
      status: 'online',
      role: evt.hostRole || hostGuest?.role || 'Event Host',
      company: hostGuest?.company || evt.communityName,
      headline: `${evt.hostRole || 'Event Host'} · ${hostGuest?.company || evt.communityName}`,
      bio: evt.hostBio || `Hosting ${evt.title} in ${evt.communityName}.`,
      location: evt.city || 'Global',
      skills: evt.tags || [],
      contributionsCount: 24,
      joinedDate: 'Active host',
      verified: true,
      openToConnect: true,
    });
  };

  if (!isOpen) return null;

  const hasJoinedCommunities = joinedCommunities.length > 0;
  const isEventsUnlocked = hasJoinedCommunities;

  const selectedEvent = events.find((e) => e.id === selectedEventId) || null;

  // Build a set of joined community names & IDs
  const joinedNames = new Set(joinedCommunities.map((c) => c.name.toLowerCase()));
  const joinedIds = new Set(joinedCommunities.map((c) => c.id));

  // Enrich events with joined-server status
  const enrichedEvents = events.map((evt) => {
    const isActuallyJoined =
      (evt.communityId && joinedIds.has(evt.communityId)) ||
      joinedNames.has(evt.communityName.toLowerCase()) ||
      evt.isWithinJoinedServer;
    return {
      ...evt,
      isWithinJoinedServer: isActuallyJoined,
    };
  });

  // "Joined" tab tracks events the user has registered/RSVPed to attend
  const joinedEvents = enrichedEvents.filter((e) => e.isRsvpd);

  const hasActiveFilters = locationFilter !== 'all' || communityScope !== 'all';

  // Filter based on active tab, search query, format filter, and community scope
  const filteredEvents = enrichedEvents.filter((evt) => {
    if (activeTab === 'joined' && !evt.isRsvpd) return false;
    if (communityScope === 'my-servers' && !evt.isWithinJoinedServer) return false;

    const isHybrid = evt.locationType === 'hybrid';
    const isOnline = !isHybrid && (evt.eventMode === 'online' || evt.locationType === 'virtual');
    const isInPerson = !isHybrid && !isOnline;

    if (locationFilter === 'online' && !isOnline) return false;
    if (locationFilter === 'in-person' && !isInPerson) return false;
    if (locationFilter === 'hybrid' && !isHybrid) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = evt.title.toLowerCase().includes(q);
      const matchComm = evt.communityName.toLowerCase().includes(q);
      const matchHost = evt.hostName.toLowerCase().includes(q);
      const matchCity = evt.city?.toLowerCase().includes(q);
      const matchDesc = evt.description.toLowerCase().includes(q);
      const matchTags = evt.tags.some((t) => t.toLowerCase().includes(q));
      return matchTitle || matchComm || matchHost || matchCity || matchDesc || matchTags;
    }

    return true;
  });

  // Display all matching events immediately by default
  const visibleEvents = filteredEvents;

  const handleToggleRsvp = (eventId: string) => {
    const current = events.find((e) => e.id === eventId);
    if (!current || eventId.startsWith('pending_')) return;
    const nextGoing = !current.isRsvpd;
    setEventRsvp(eventId, nextGoing)
      .then((result) => {
        if (isServerEvent(eventId)) {
          setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, ...result } : e)));
        }
      })
      .catch((err) => {
        reportError(`Your RSVP for ${current.title} did not save. ${errorMessage(err)}`);
        setEvents((prev) =>
          prev.map((e) =>
            e.id === eventId ? { ...e, isRsvpd: current.isRsvpd, attendeesCount: current.attendeesCount } : e
          )
        );
      });
    notificationService.playSentChime();
    setEvents((prev) => {
      let targetEvent: CommunityEvent | null = null;
      let willJoin = false;
      const updated = prev.map((e) => {
        if (e.id === eventId) {
          targetEvent = e;
          const nextRsvp = !e.isRsvpd;
          willJoin = nextRsvp;
          const nextAttendees = nextRsvp
            ? e.attendeesCount + 1
            : Math.max(0, e.attendeesCount - 1);
          return {
            ...e,
            isRsvpd: nextRsvp,
            attendeesCount: nextAttendees,
          };
        }
        return e;
      });

      if (targetEvent) {
        const ev = targetEvent as CommunityEvent;
        if (willJoin) {
          setTimeout(() => {
            notificationService.notify({
              title: `Joined ${ev.title}`,
              body: `You are attending ${ev.title} (${ev.dateStr}) in ${ev.communityName}. RSVP confirmed!`,
              avatar: ev.coverImage || ev.communityAvatar,
              type: 'event',
              targetTab: 'servers',
              targetAction: 'events',
              eventId: ev.id,
            });
          }, 0);

          // Sample events keep the prototype's sample activity; real events show only real RSVPs.
          if (!isServerEvent(ev.id)) {
          const otherAttendees = [
            { name: 'Mateo Silva', avatar: portraitMateoSilva },
            { name: 'Astrid Lindholm', avatar: portraitAstridLindholm },
            { name: 'Kenji Takahashi', avatar: portraitKenjiTakahashi },
            { name: 'Camille Laurent', avatar: portraitCamilleLaurent },
          ];
          const randomPeer = otherAttendees[Math.floor(Math.random() * otherAttendees.length)];

          setTimeout(() => {
            notificationService.notify({
              title: `${randomPeer.name} joined ${ev.title}`,
              body: `${randomPeer.name} just registered to attend "${ev.title}" in ${ev.communityName}.`,
              avatar: randomPeer.avatar,
              type: 'event',
              targetTab: 'servers',
              targetAction: 'events',
              eventId: ev.id,
            });
          }, 2600);
          }
        } else {
          setTimeout(() => {
            notificationService.notify({
              title: `Removed Attendance`,
              body: `Removed attendance for "${ev.title}".`,
              avatar: ev.coverImage || ev.communityAvatar,
              type: 'event',
              targetTab: 'servers',
              targetAction: 'events',
              eventId: ev.id,
            });
          }, 0);
        }
      }

      return updated;
    });
  };

  const handleShareEvent = async (evt: CommunityEvent) => {
    const text = `Join us at "${evt.title}" (${evt.dateStr}) hosted by ${evt.hostName}!`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: evt.title,
          text,
          url: window.location.href,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      notificationService.playSentChime();
      notificationService.notify({
        title: 'Event Link Copied',
        body: `Copied invite link for "${evt.title}".`,
        avatar: evt.coverImage || evt.communityAvatar,
        type: 'event',
        targetTab: 'servers',
        targetAction: 'events',
        eventId: evt.id,
      });
    } catch {
      // ignore
    }
  };

  const handleCreateEvent = (draft: CommunityEvent) => {
    const tempId = `pending_${Date.now()}`;
    const newEvent: CommunityEvent = { ...draft, id: tempId };
    notificationService.playSentChime();
    setEvents((prev) => [newEvent, ...prev]);
    createEvent(draft)
      .then((saved) => setEvents((prev) => prev.map((e) => (e.id === tempId ? saved : e))))
      .catch((err) => {
        setEvents((prev) => prev.filter((e) => e.id !== tempId));
        reportError(`${draft.title} was not published. ${errorMessage(err)}`);
      });
    setActiveTab('all');
    setSearchQuery('');
    setLocationFilter('all');
    setCommunityScope('all');
    notificationService.notify({
      id: `evt_created_${newEvent.id}`,
      title: `Event Published: ${newEvent.title}`,
      body: `${newEvent.dateStr} · ${newEvent.venueOrPlatform}`,
      avatar: newEvent.coverImage || newEvent.hostAvatar,
      type: 'event',
      targetTab: 'servers',
      targetAction: 'events',
      eventId: newEvent.id,
    });
    listContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getModeLabel = (evt: CommunityEvent): { label: string; type: 'online' | 'in-person' | 'hybrid' } => {
    if (evt.locationType === 'hybrid') {
      return { label: 'Hybrid', type: 'hybrid' };
    }
    if (evt.eventMode === 'online' || evt.locationType === 'virtual') {
      return { label: 'Online', type: 'online' };
    }
    return { label: 'In-Person', type: 'in-person' };
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Events"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-white dark:bg-slate-900 rounded-[24px] px-4 pt-4 pb-4 shadow-[0_24px_60px_-16px_rgba(30,24,72,0.22)] border border-slate-200/80 dark:border-slate-800 text-left relative overflow-hidden max-h-[92vh] flex flex-col font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Row */}
        <div className="flex items-center justify-between gap-2.5 pb-3.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-slate-600 hover:text-[#14112C] hover:bg-[#F5F2FF] dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="Back"
              aria-label="Back from Events"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="w-9 h-9 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-4.5 h-4.5 stroke-[2]" />
            </div>
            <h2 className="text-[20px] font-bold text-[#14112C] dark:text-white tracking-tight leading-none truncate">
              Events
            </h2>
          </div>

          {isEventsUnlocked && (
            <button
              type="button"
              onClick={() => setShowCreateEventModal(true)}
              className="px-4 py-2 rounded-full bg-[#633BF5] hover:bg-[#552EE8] text-white text-[13.5px] font-semibold inline-flex items-center gap-1 shadow-[0_6px_16px_-6px_rgba(91,53,248,0.55)] transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              aria-label="Add new event"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add</span>
            </button>
          )}
        </div>

        {/* Pre-Unlock Interface when user has not prompted & joined communities yet */}
        {!isEventsUnlocked ? (
          <div className="overflow-y-auto flex-1 min-h-0 pt-2 pb-2">
            <div className="flex flex-col items-center text-center px-1">
              {/* Custom Calendar + Live Session Lock Emblem */}
              <div className="relative mb-5 mt-1">
                <div className="w-[88px] h-[88px] rounded-[26px] bg-gradient-to-br from-[#F5F2FF] via-[#ECE5FF] to-[#ECE5FF] dark:from-indigo-950 dark:via-violet-950/90 dark:to-slate-900 border border-[#DDD0FF] dark:border-indigo-800/80 shadow-[0_14px_30px_-14px_rgba(91,53,248,0.38)] flex flex-col items-center justify-center relative">
                  <div className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-[#ECE5FF] dark:border-indigo-900 flex flex-col items-center justify-center leading-none">
                    <span className="text-[8px] font-extrabold uppercase tracking-wider text-[#633BF5] dark:text-indigo-400">
                      LIVE
                    </span>
                    <Calendar className="w-5 h-5 text-[#14112C] dark:text-white mt-0.5 stroke-[2.1]" />
                  </div>
                </div>
                <span className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-[#ECE5FF] dark:border-indigo-800 shadow-sm flex items-center justify-center text-[#633BF5] dark:text-indigo-400">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#633BF5] text-white ring-3 ring-white dark:ring-slate-900 shadow-sm flex items-center justify-center">
                  <Lock className="w-3.5 h-3.5 stroke-[2.4]" />
                </span>
              </div>

              {/* Contextual Heading & Message */}
              <h3 className="text-[20px] font-bold text-[#14112C] dark:text-white tracking-tight leading-snug max-w-[300px]">
                Join a nest to{' '}
                <span className="text-[#633BF5] dark:text-indigo-400">unlock events</span>
              </h3>

              <p className="mt-2.5 text-[13.5px] text-[#5D5876] dark:text-slate-400 leading-[1.55] max-w-[330px]">
                Join or create at least one nest to browse upcoming live rooms, speaker sessions, and local member meetups.
              </p>

              {/* Subtle Teaser of What Unlocks */}
              <div className="w-full mt-4 flex items-center justify-center flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F2FF] dark:bg-slate-800 text-[#524E6B] dark:text-slate-300 text-[11px] font-semibold">
                  <Radio className="w-3 h-3 text-[#633BF5] dark:text-indigo-400" />
                  <span>Live Rooms</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F2FF] dark:bg-slate-800 text-[#524E6B] dark:text-slate-300 text-[11px] font-semibold">
                  <MapPin className="w-3 h-3 text-[#633BF5] dark:text-indigo-400" />
                  <span>Local Meetups</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F2FF] dark:bg-slate-800 text-[#524E6B] dark:text-slate-300 text-[11px] font-semibold">
                  <Users className="w-3 h-3 text-[#633BF5] dark:text-indigo-400" />
                  <span>Speaker Sprints</span>
                </span>
              </div>

              {/* Primary CTA & Dismiss */}
              <div className="w-full mt-5 space-y-2">
                {onNavigateToHome && (
                  <button
                    type="button"
                    onClick={onNavigateToHome}
                    className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#633BF5] via-[#633BF5] to-[#633BF5] hover:from-[#552EE8] hover:to-[#633BF5] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_24px_-8px_rgba(91,53,248,0.58)] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <span>
                      {hasPrompted ? 'Explore Matched Communities' : 'Explore or Create Nests'}
                    </span>
                    <ArrowRight className="w-4 h-4 stroke-[2.3]" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-full text-xs font-semibold text-[#6F6A89] dark:text-slate-400 hover:text-[#14112C] dark:hover:text-white hover:bg-[#F5F2FF] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Maybe later
                </button>
              </div>
            </div>
          </div>
        ) : (
        <>
        {/* Segmented Pill Tabs: All Events | Joined [count] */}
        <div className="pb-3.5 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-2.5 px-5 rounded-full text-sm font-semibold border transition-all cursor-pointer whitespace-nowrap text-center ${
                activeTab === 'all'
                  ? 'bg-[#633BF5] border-transparent text-white shadow-[0_6px_18px_-6px_rgba(91,53,248,0.55)]'
                  : 'bg-[#F5F5FA] dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-800 text-[#524E6B] dark:text-slate-300 hover:bg-[#ECECF5] dark:hover:bg-slate-800'
              }`}
            >
              All Events
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('joined')}
              className={`flex-1 py-2.5 px-5 rounded-full text-sm font-semibold border transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
                activeTab === 'joined'
                  ? 'bg-[#633BF5] border-transparent text-white shadow-[0_6px_18px_-6px_rgba(91,53,248,0.55)]'
                  : 'bg-[#F5F5FA] dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-800 text-[#524E6B] dark:text-slate-300 hover:bg-[#ECECF5] dark:hover:bg-slate-800'
              }`}
            >
              <span>Joined</span>
              <span
                className={`min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-semibold tabular-nums inline-flex items-center justify-center ${
                  activeTab === 'joined'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#EAE8F4] dark:bg-slate-700 text-[#524E6B] dark:text-slate-200'
                }`}
              >
                {joinedEvents.length}
              </span>
            </button>
          </div>
        </div>

        {/* Unified Full-Width Search Pill Bar with Inline Filter Button */}
        <div className="pb-4 shrink-0 space-y-2.5">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-[#8D89A3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-search-bar-font="13"
              placeholder="Search events..."
              className="w-full h-11 pl-10 pr-[76px] text-[13px] placeholder:text-[13px] bg-[#F5F5FA] dark:bg-slate-800/80 rounded-full border border-slate-200/80 dark:border-slate-800 text-[#14112C] dark:text-white placeholder-[#8D89A3] focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-all"
            />
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#8D89A3] hover:text-[#14112C] dark:hover:text-white p-1 rounded-full cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center transition-all cursor-pointer relative ${
                  showFilters || hasActiveFilters
                    ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white shadow-xs'
                    : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                }`}
                title="Filter events"
                aria-label="Filter events"
                aria-expanded={showFilters}
              >
                <SlidersHorizontal className="w-4 h-4" />
                {hasActiveFilters && !showFilters && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#633BF5] ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>
            </div>
          </div>

          {/* Expandable Filter Controls */}
          {showFilters && (
            <div className="p-3.5 rounded-2xl bg-[#F7F6FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#524E6B] dark:text-slate-300">
                  Format
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocationFilter('all');
                      setCommunityScope('all');
                    }}
                    className="text-xs font-semibold text-[#633BF5] dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="flex items-center flex-wrap gap-1.5">
                {(['all', 'online', 'in-person', 'hybrid'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLocationFilter(mode)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      locationFilter === mode
                        ? 'bg-[#633BF5] text-white'
                        : 'bg-white dark:bg-slate-900 text-[#524E6B] dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:border-[#DDD0FF]'
                    }`}
                  >
                    {mode === 'all'
                      ? 'All Formats'
                      : mode === 'online'
                      ? 'Online'
                      : mode === 'in-person'
                      ? 'In-Person'
                      : 'Hybrid'}
                  </button>
                ))}
              </div>

              <div className="flex items-center flex-wrap gap-1.5 pt-1 border-t border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCommunityScope('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    communityScope === 'all'
                      ? 'bg-[#633BF5] text-white'
                      : 'bg-white dark:bg-slate-900 text-[#524E6B] dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:border-[#DDD0FF]'
                  }`}
                >
                  All Communities
                </button>
                <button
                  type="button"
                  onClick={() => setCommunityScope('my-servers')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    communityScope === 'my-servers'
                      ? 'bg-[#633BF5] text-white'
                      : 'bg-white dark:bg-slate-900 text-[#524E6B] dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:border-[#DDD0FF]'
                  }`}
                >
                  My Nests Only
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Event Cards Area */}
        <div
          ref={listContainerRef}
          className="overflow-y-auto no-scrollbar space-y-3.5 flex-1 min-h-0 pb-1"
        >
          {visibleEvents.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-[24px] border border-slate-200/80 dark:border-slate-800 bg-[#F5F2FF] dark:bg-slate-900/60 space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-[#ECE5FF] dark:bg-indigo-950/70 text-[#633BF5] dark:text-indigo-400 flex items-center justify-center mx-auto">
                <Calendar className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-[#14112C] dark:text-white">
                {activeTab === 'joined' ? 'No joined events yet' : 'No matching events found'}
              </p>
              <p className="text-xs text-[#6F6A89] dark:text-slate-400 max-w-[260px] mx-auto leading-relaxed">
                {activeTab === 'joined'
                  ? 'Tap Attend on any meetup in All Events to reserve your spot and track it here.'
                  : 'Try adjusting your search keywords or clearing your active filters.'}
              </p>
              {activeTab === 'joined' ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className="mt-1 px-4 py-2 rounded-full bg-[#633BF5] hover:bg-[#552EE8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Browse All Events
                </button>
              ) : (
                hasActiveFilters || searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setLocationFilter('all');
                      setCommunityScope('all');
                    }}
                    className="mt-1 px-4 py-2 rounded-full bg-[#ECE5FF] hover:bg-[#ECE5FF] dark:bg-indigo-950 text-[#552EE8] dark:text-indigo-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Clear Filters
                  </button>
                ) : null
              )}
            </div>
          ) : (
            visibleEvents.map((evt) => {
              const dateTile = parseEventDateTile(evt.dateStr);
              const modeInfo = getModeLabel(evt);
              const hasImgError = Boolean(failedImages[evt.id]);
              const isWideEmbeddedCover =
                evt.coverImage === TOP_EVENT_EMBEDDED_COVER && !hasImgError;

              return (
                <article
                  key={evt.id}
                  onClick={() => setSelectedEventId(evt.id)}
                  className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_10px_30px_-14px_rgba(30,24,72,0.14)] hover:shadow-[0_14px_34px_-12px_rgba(91,53,248,0.18)] hover:border-[#DDD0FF] dark:hover:border-indigo-700/80 transition-all overflow-hidden cursor-pointer group"
                >
                  {/* Event Hero Cover Photo */}
                  <div className="h-[196px] w-full relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#ECE5FF] via-[#ECE5FF] to-[#F1F5F9] dark:from-indigo-950 dark:via-slate-900 dark:to-slate-800">
                    {!hasImgError && evt.coverImage ? (
                      <img
                        src={evt.coverImage}
                        alt={evt.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [evt.id]: true }))
                        }
                        className={`w-full h-full object-cover object-center transition-transform duration-300 ${
                          isWideEmbeddedCover
                            ? 'scale-[1.22] group-hover:scale-[1.24]'
                            : 'group-hover:scale-[1.02]'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#633BF5]/60 dark:text-indigo-400/60 p-4">
                        <Calendar className="w-9 h-9" />
                        <span className="text-xs font-semibold text-center line-clamp-1">
                          {evt.communityName}
                        </span>
                      </div>
                    )}

                    {/* Floating Date Calendar Tile & Green Mode Pill */}
                    <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-[16px] px-3.5 py-2.5 min-w-[62px] shadow-[0_6px_18px_-4px_rgba(15,23,42,0.18)] flex flex-col items-center justify-center leading-none">
                      <span className="text-[11px] font-bold tracking-wider text-[#5B5675] dark:text-slate-400 uppercase">
                        {dateTile.weekday}
                      </span>
                      <span className="text-[24px] font-extrabold text-[#14112C] dark:text-white leading-tight tabular-nums my-0.5">
                        {dateTile.day}
                      </span>
                      <span className="text-[11px] font-bold tracking-wider text-[#5B5675] dark:text-slate-400 uppercase">
                        {dateTile.month}
                      </span>
                    </div>

                    <span className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm text-[#14112C] dark:text-white text-xs font-semibold flex items-center gap-1.5 shadow-[0_4px_14px_-4px_rgba(15,23,42,0.2)]">
                      {modeInfo.type === 'online' ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      ) : modeInfo.type === 'in-person' ? (
                        <MapPin className="w-3 h-3 shrink-0 text-[#633BF5] dark:text-indigo-400" />
                      ) : (
                        <Globe className="w-3 h-3 shrink-0 text-emerald-500" />
                      )}
                      <span>{modeInfo.label}</span>
                    </span>
                  </div>

                  {/* Card Details Content */}
                  <div className="px-4.5 pt-4.5 pb-5 space-y-3">
                    {/* Event Title */}
                    <h3 className="text-[16.5px] font-bold text-[#14112C] dark:text-white leading-snug tracking-tight line-clamp-2">
                      {evt.title}
                    </h3>

                    {/* Date & Attendees Row */}
                    <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-[13px] font-medium text-[#5D5876] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#6F6A89] dark:text-slate-400 shrink-0" />
                        <span>{evt.dateStr}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-px bg-[#DFDCEB] dark:bg-slate-700"
                      />
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-[#6F6A89] dark:text-slate-400 shrink-0" />
                        <span>{evt.attendeesCount} attending</span>
                      </span>
                    </div>

                    {/* Topic Hashtags */}
                    {evt.tags && evt.tags.length > 0 && (
                      <div className="flex items-center flex-wrap gap-2 pt-0.5">
                        {evt.tags.slice(0, 2).map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-3 py-1 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 text-xs font-medium whitespace-nowrap"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Host & Attend Action Row */}
                    <div className="pt-1.5 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openHostProfile(evt);
                        }}
                        className="flex items-center gap-2.5 min-w-0 text-left rounded-full py-0.5 pr-2 -ml-0.5 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer group/host"
                        title={`View ${evt.hostName}'s profile`}
                      >
                        {evt.hostAvatar ? (
                          <img
                            src={evt.hostAvatar}
                            alt={evt.hostName}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover ring-1 ring-[#E6E3F2] dark:ring-slate-700 group-hover/host:ring-[#633BF5] shrink-0 transition-all"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#ECE5FF] dark:bg-indigo-950 text-[#633BF5] dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0">
                            {evt.hostName.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <span className="text-[13px] font-medium text-[#5D5876] dark:text-slate-400 group-hover/host:text-[#633BF5] dark:group-hover/host:text-indigo-300 truncate transition-colors">
                          Hosted by {evt.hostName}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleRsvp(evt.id);
                        }}
                        className={`px-5 py-2.5 rounded-full text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.97] cursor-pointer shrink-0 whitespace-nowrap ${
                          evt.isRsvpd
                            ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                            : 'bg-[#633BF5] hover:bg-[#552EE8] text-white shadow-[0_8px_18px_-6px_rgba(91,53,248,0.55)]'
                        }`}
                        title={
                          evt.isRsvpd
                            ? 'Click to cancel attendance'
                            : 'Click to register to attend'
                        }
                      >
                        {evt.isRsvpd ? (
                          <>
                            <Check className="w-4 h-4 stroke-[2.5] shrink-0" />
                            <span>Attending</span>
                          </>
                        ) : (
                          <>
                            <CalendarCheck className="w-4 h-4 shrink-0" />
                            <span>Attend</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
        </>
        )}
      </div>

      {/* Full Event Details Modal */}
      <EventDetailsModal
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEventId(null)}
        onToggleAttend={handleToggleRsvp}
        onShare={handleShareEvent}
        onOpenDirectChat={
          onOpenDirectChat
            ? (user) => {
                setSelectedEventId(null);
                onClose();
                onOpenDirectChat(user);
              }
            : undefined
        }
        userPlan={userPlan}
        onUnlockPlan={onUnlockPlan}
      />

      {/* Add Event Modal */}
      <CreateEventModal
        isOpen={showCreateEventModal}
        onClose={() => setShowCreateEventModal(false)}
        joinedCommunities={joinedCommunities}
        onCreateEvent={handleCreateEvent}
      />

      {/* Clickable Host Profile Modal */}
      {selectedProfileMember && (
        <MemberProfileModal
          member={selectedProfileMember}
          serverName={selectedProfileContext}
          onClose={() => setSelectedProfileMember(null)}
          onDirectMessage={
            onOpenDirectChat
              ? (member) => {
                  setSelectedProfileMember(null);
                  onClose();
                  onOpenDirectChat({
                    id: member.id,
                    name: member.name,
                    avatar: member.avatar,
                    status: member.status,
                    customStatus: member.role || member.headline,
                    bio: member.bio,
                    safetyNumber: member.safetyNumber,
                  });
                }
              : undefined
          }
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[70]"
        />
      )}
    </div>
  );
};
