import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Share2,
  Check,
  ChevronDown,
  Link2,
  ArrowUpRight,
  Mic,
  MicOff,
  Hand,
  Radio,
} from 'lucide-react';
import { CommunityEvent, EventGuest, ServerMember, User, UserPlan } from '../types';
import {
  portraitMarcusVance,
  portraitAnnaSan,
  portraitElenaRostova,
} from '../data/mockData';
import { MemberProfileModal } from './MemberProfileModal';

interface EventDetailsModalProps {
  event: CommunityEvent | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleAttend: (eventId: string) => void;
  onShare: (event: CommunityEvent) => void;
  onOpenDirectChat?: (user: User) => void;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
}

interface ParsedDateTile {
  weekday: string;
  day: string;
  month: string;
}

const parseEventDateTile = (dateStr: string): ParsedDateTile => {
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

const formatStartSubtitle = (dateStr: string): string => {
  if (dateStr.includes('•')) {
    return dateStr.replace(/\s*•\s*/, ' at ');
  }
  return dateStr;
};

const formatDisplayUrl = (url?: string): string => {
  if (!url) return '';
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
};

const TOP_EVENT_EMBEDDED_COVER = '/assets/aistudio/event_pytorch_cover.png';

const FALLBACK_ATTENDEES: EventGuest[] = [
  {
    id: 'g_marcus_fallback',
    name: 'Dr. Marcus Vance',
    avatar: portraitMarcusVance,
    role: 'Distributed Systems Fellow',
    company: 'Cronium Systems',
  },
  {
    id: 'g_anna_fallback',
    name: 'Anna San',
    avatar: portraitAnnaSan,
    role: 'Lead Systems Architect',
    company: 'Cerebras Systems',
  },
  {
    id: 'g_elena_fallback',
    name: 'Elena Rostova',
    avatar: portraitElenaRostova,
    role: 'Applied Cryptography Researcher',
    company: 'ETH Zurich',
  },
];

export const EventDetailsModal: React.FC<EventDetailsModalProps> = ({
  event,
  isOpen,
  onClose,
  onToggleAttend,
  onShare,
  onOpenDirectChat,
  userPlan = 'free',
  onUnlockPlan,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [addedToCalendar, setAddedToCalendar] = useState(false);
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);
  const [isPrereqsExpanded, setIsPrereqsExpanded] = useState(false);
  const [showLiveRoomSheet, setShowLiveRoomSheet] = useState(false);
  const [selectedProfileMember, setSelectedProfileMember] = useState<ServerMember | null>(null);
  const [activeRoom, setActiveRoom] = useState<'cronium' | 'meet' | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Reset transient modal state and scroll to top whenever a different event opens
  useEffect(() => {
    setCopiedLink(false);
    setAddedToCalendar(false);
    setIsOverviewExpanded(false);
    setIsPrereqsExpanded(false);
    setShowLiveRoomSheet(false);
    setSelectedProfileMember(null);
    setActiveRoom(null);
    setIsMuted(true);
    setHandRaised(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [event?.id, isOpen]);

  const attendeeProfiles = useMemo<EventGuest[]>(() => {
    if (!event) return FALLBACK_ATTENDEES;
    const pool: EventGuest[] = [];
    const seen = new Set<string>();
    const addPerson = (person: EventGuest) => {
      const key = person.name.trim().toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      pool.push(person);
    };

    const hostGuest = event.guests?.find((g) => g.isHost);
    if (event.hostAvatar || hostGuest) {
      addPerson({
        id: hostGuest?.id || `host_${event.id}`,
        name: event.hostName,
        avatar: event.hostAvatar || hostGuest?.avatar || portraitMarcusVance,
        role: event.hostRole || hostGuest?.role || 'Event Host',
        company: hostGuest?.company || event.communityName,
        isHost: true,
      });
    }
    if (event.guests) {
      event.guests.forEach((g) => {
        if (g.avatar) addPerson(g);
      });
    }
    FALLBACK_ATTENDEES.forEach(addPerson);
    return pool.slice(0, 3);
  }, [event]);

  if (!isOpen || !event) return null;

  const isHybrid = event.locationType === 'hybrid';
  const isOnline = !isHybrid && (event.eventMode === 'online' || event.locationType === 'virtual');
  const sessionPillLabel = isOnline
    ? 'Live Session'
    : isHybrid
    ? 'Hybrid Live'
    : event.city?.split(',')[0] || 'In-Person';

  const dateTile = parseEventDateTile(event.dateStr);
  const hasEmbeddedCoverOverlay = event.coverImage === TOP_EVENT_EMBEDDED_COVER;
  const primaryOverview = (event.fullDescription || event.description || '').trim();
  const extraDescription =
    event.fullDescription && event.description && event.fullDescription.trim() !== event.description.trim()
      ? event.description.trim()
      : '';
  const hasExtraDescription = Boolean(extraDescription);
  const collapsedOverview = hasExtraDescription
    ? primaryOverview
    : primaryOverview.length > 180
      ? primaryOverview.slice(0, 145).replace(/\s+\S*$/, '').replace(/(?:\.\.\.|…)+$/, '').trimEnd()
      : primaryOverview;
  const canToggleOverview =
    hasExtraDescription || primaryOverview.length > collapsedOverview.length + 12;

  const openPersonProfile = (person: {
    id?: string;
    name: string;
    avatar?: string;
    role?: string;
    company?: string;
    bio?: string;
  }) => {
    const slug = person.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const isEventHost = person.name.trim().toLowerCase() === event.hostName.trim().toLowerCase();
    const role = person.role || (isEventHost ? event.hostRole : 'Community Member');
    const company = person.company || event.communityName;
    setSelectedProfileMember({
      id: person.id || `evt_member_${slug}`,
      name: person.name,
      avatar: person.avatar || (isEventHost ? event.hostAvatar || '' : ''),
      status: 'online',
      role,
      company,
      headline: `${role} · ${company}`,
      bio: person.bio || (isEventHost ? event.hostBio : undefined) || '',
      location: event.city || 'Global',
      skills: event.tags || [],
      contributionsCount: 18,
      joinedDate: 'Active member',
      verified: true,
      openToConnect: true,
    });
  };

  const handleCopyLink = () => {
    const url = event.onlineJoinUrl || window.location.href;
    try {
      navigator.clipboard.writeText(url);
    } catch {
      // ignore clipboard errors
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAddToCalendar = () => {
    try {
      const sanitizedTitle = event.title.replace(/[,;\n]/g, ' ');
      const locationText = event.onlineJoinUrl || event.venueOrPlatform;
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Cronium//Community Events//EN',
        'BEGIN:VEVENT',
        `SUMMARY:${sanitizedTitle}`,
        `DESCRIPTION:${(event.fullDescription || event.description).replace(/\n/g, ' ')}`,
        `LOCATION:${locationText}`,
        'DTSTART:20261122T183000Z',
        'DTEND:20261122T203000Z',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${event.id}.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // fallback to visual confirmation only
    }
    setAddedToCalendar(true);
    setTimeout(() => setAddedToCalendar(false), 2500);
  };

  const findSpeakerGuest = (speakerName?: string): EventGuest | null => {
    if (!speakerName) return null;
    const lower = speakerName.toLowerCase();
    const matchedGuest = event.guests?.find(
      (g) => g.name.toLowerCase() === lower || g.name.toLowerCase().includes(lower) || lower.includes(g.name.toLowerCase())
    );
    if (matchedGuest) return matchedGuest;
    if (
      event.hostName.toLowerCase() === lower ||
      event.hostName.toLowerCase().includes(lower) ||
      lower.includes(event.hostName.toLowerCase())
    ) {
      return {
        id: 'host_speaker',
        name: event.hostName,
        avatar: event.hostAvatar || portraitMarcusVance,
        role: event.hostRole,
        isHost: true,
      };
    }
    return null;
  };

  const getRoomOptions = () => {
    return [
      {
        id: 'cronium' as const,
        title: 'Join Cronium Live Audio & Screen Room',
        subtitle: 'Main live audio room with screen sharing and group chat',
      },
      {
        id: 'meet' as const,
        title: 'Join Google Meet Live Room',
        subtitle: `Video call room with ${event.hostName.split(' ')[0]}'s slides and live Q&A`,
      },
    ];
  };

  const hostGuest = event.guests?.find((g) => g.isHost);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-white dark:bg-slate-900 rounded-[24px] shadow-[0_24px_64px_-16px_rgba(15,23,42,0.4)] overflow-hidden border border-slate-200/80 dark:border-slate-800 max-h-[92vh] flex flex-col text-left relative font-sans animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Navigation Bar */}
        <div className="px-3.5 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="Back"
            aria-label="Back to Events"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2]" />
          </button>

          <div className="min-w-0 flex-1 flex justify-center">
            <span className="px-4 py-1 rounded-full bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 text-[13px] font-medium text-slate-800 dark:text-slate-200 truncate max-w-[240px]">
              {event.communityName}
            </span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onShare(event)}
              className="w-8 h-8 rounded-full text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              title="Share Event"
              aria-label="Share Event"
            >
              <Share2 className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        {/* Scrollable Event Content */}
        <div
          ref={scrollContainerRef}
          className="overflow-y-auto no-scrollbar px-2 pt-3 pb-6 flex-1 min-h-0"
        >
          {/* Event Hero Cover Photo — matched width & outline to Events preview */}
          <div className="relative h-[196px] w-full rounded-[20px] overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)]">
            <img
              src={event.coverImage}
              alt={event.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-center ${
                hasEmbeddedCoverOverlay ? 'scale-[1.22]' : ''
              }`}
            />

            {/* Floating Top-Left Date Tile (non-purple weekday) */}
            <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-[16px] px-3.5 py-2.5 min-w-[62px] shadow-[0_6px_18px_-4px_rgba(15,23,42,0.2)] flex flex-col items-center justify-center leading-none">
              <span className="text-[11px] font-bold tracking-wider text-[#5B5675] dark:text-slate-400 uppercase">
                {dateTile.weekday}
              </span>
              <span className="text-[24px] font-extrabold text-[#111827] dark:text-white leading-tight tabular-nums my-0.5">
                {dateTile.day}
              </span>
              <span className="text-[11px] font-bold tracking-wider text-[#5B5675] dark:text-slate-400 uppercase">
                {dateTile.month}
              </span>
            </div>

            {/* Floating Top-Right Live Session Badge */}
            <span className="absolute top-3 right-3 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm text-[#111827] dark:text-white text-[12.5px] font-semibold flex items-center gap-1.5 shadow-[0_4px_14px_-4px_rgba(15,23,42,0.18)]">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline || isHybrid ? 'bg-emerald-500' : 'bg-slate-600'
                }`}
              />
              <span>{sessionPillLabel}</span>
            </span>
          </div>

          <div className="px-2.5">
          {/* Schedule Date & Main Title (date kept non-purple) */}
          <div className="pt-5">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
              <span className="text-[14px] font-semibold text-[#5B5675] dark:text-slate-400">
                {event.dateStr}
              </span>
            </div>

            <h2 className="text-[16.5px] font-bold text-[#111827] dark:text-white leading-snug tracking-tight">
              {event.title}
            </h2>
          </div>

          {/* Attendees Avatar Stack + Copy Link */}
          <div className="pt-4 pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex -space-x-2.5 shrink-0">
                {attendeeProfiles.map((attendee) => (
                  <button
                    key={attendee.id}
                    type="button"
                    onClick={() => openPersonProfile(attendee)}
                    title={`View ${attendee.name}'s profile`}
                    aria-label={`View ${attendee.name}'s profile`}
                    className="relative rounded-full focus:outline-none focus:ring-2 focus:ring-[#633BF5] hover:z-10 hover:scale-105 transition-transform cursor-pointer"
                  >
                    <img
                      src={attendee.avatar}
                      alt={attendee.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-white dark:ring-slate-900 bg-slate-100"
                    />
                  </button>
                ))}
              </div>
              <div className="min-w-0">
                <span className="text-[14.5px] font-semibold text-[#5D5876] dark:text-slate-400 block leading-tight tabular-nums">
                  {event.attendeesCount.toLocaleString()} attending
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className={`px-4 py-2 rounded-full border text-[13px] font-semibold flex items-center gap-1.5 transition-colors duration-200 cursor-pointer active:scale-95 shrink-0 ${
                copiedLink
                  ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200/90 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                  : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 stroke-[2.5]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Overview Section */}
          <div className="py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-[15.5px] font-bold text-[#111827] dark:text-white mb-2">
              Overview
            </h3>
            <p className="text-[14px] text-slate-700 dark:text-slate-300 leading-[1.62]">
              {isOverviewExpanded ? (
                <>
                  {primaryOverview}
                  {hasExtraDescription && (
                    <span className="block mt-2 text-slate-700 dark:text-slate-300">
                      {extraDescription}
                    </span>
                  )}
                </>
              ) : (
                collapsedOverview
              )}
              {canToggleOverview && (
                <button
                  type="button"
                  onClick={() => setIsOverviewExpanded((prev) => !prev)}
                  className={`${
                    isOverviewExpanded ? 'ml-1.5' : ''
                  } text-[13.5px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:underline cursor-pointer inline transition-colors`}
                >
                  {isOverviewExpanded ? 'See less' : '...See more'}
                </button>
              )}
            </p>
          </div>

          {/* Prerequisites Accordion */}
          {event.prerequisites && event.prerequisites.length > 0 && (
            <div className="border-b border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsPrereqsExpanded((prev) => !prev)}
                className="w-full py-4 flex items-center justify-between gap-2 text-left cursor-pointer group"
                aria-expanded={isPrereqsExpanded}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-emerald-500 shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                  <span className="text-[14.5px] font-semibold text-[#111827] dark:text-white">
                    Prerequisites ({event.prerequisites.length})
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                    isPrereqsExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isPrereqsExpanded && (
                <ul className="pb-4 pl-9 space-y-2 animate-in fade-in duration-150">
                  {event.prerequisites.map((prereq, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed"
                    >
                      <span className="h-[1.625em] flex items-center shrink-0" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-800 dark:bg-slate-200 translate-y-[0.5px]" />
                      </span>
                      <span>{prereq}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Schedule & Speakers Section */}
          {event.schedule && event.schedule.length > 0 && (
            <div className="py-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-[15.5px] font-bold text-[#111827] dark:text-white">
                  Schedule &amp; Speakers
                </h3>
                <span className="text-[13px] font-medium text-slate-400">
                  {event.schedule.length} {event.schedule.length === 1 ? 'session' : 'sessions'}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {event.schedule.map((item, idx) => {
                  const matchedSpeaker = findSpeakerGuest(item.speaker);
                  const speakerActivityRole = matchedSpeaker?.role?.trim() || 'Session Lead';

                  return (
                    <div
                      key={idx}
                      className="py-4 first:pt-1 last:pb-0 flex items-start gap-3.5"
                    >
                      <div className="w-[68px] shrink-0 pt-0.5">
                        <span className="text-[13.5px] font-medium text-slate-500 dark:text-slate-400 tabular-nums block">
                          {item.time}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-2.5">
                        <h4 className="text-[14.5px] font-bold text-[#111827] dark:text-white leading-snug">
                          {item.title}
                        </h4>

                        {matchedSpeaker ? (
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => openPersonProfile(matchedSpeaker)}
                              className="inline-flex items-center gap-2 text-left cursor-pointer focus:outline-none"
                              title={`View ${matchedSpeaker.name}'s profile`}
                            >
                              <img
                                src={matchedSpeaker.avatar}
                                alt={matchedSpeaker.name}
                                referrerPolicy="no-referrer"
                                className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200/80 dark:ring-slate-700 shrink-0"
                              />
                              <span className="text-[13.5px] font-medium text-slate-700 dark:text-slate-200">
                                {matchedSpeaker.name}
                              </span>
                            </button>
                            {matchedSpeaker.isHost ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[12px] font-medium">
                                Host
                              </span>
                            ) : speakerActivityRole ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[12px] font-medium">
                                {speakerActivityRole}
                              </span>
                            ) : null}
                          </div>
                        ) : item.speaker ? (
                          <button
                            type="button"
                            onClick={() =>
                              openPersonProfile({
                                name: item.speaker!,
                                role: 'Event Speaker',
                                company: event.communityName,
                              })
                            }
                            className="text-[13.5px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer text-left"
                          >
                            {item.description || `Speaker: ${item.speaker}`}
                          </button>
                        ) : (
                          item.description && (
                            <p className="text-[13.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                              {item.description}
                            </p>
                          )
                        )}

                        {matchedSpeaker && item.description && (
                          <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Location / Platform + Calendar Action */}
          <div className="py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-transparent border border-slate-200/90 dark:border-slate-700 text-[#633BF5] dark:text-indigo-400 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 stroke-[1.85]" />
              </div>
              <div className="min-w-0">
                <span className="text-[14.5px] font-bold text-[#111827] dark:text-white block leading-snug">
                  {event.venueOrPlatform}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddToCalendar}
              className={`px-4 py-2 rounded-full border text-[13px] font-semibold text-slate-800 dark:text-slate-200 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 flex items-center gap-1 ${
                addedToCalendar
                  ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-700 dark:hover:bg-slate-600 border-slate-200/90 dark:border-slate-700'
                  : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700'
              }`}
            >
              {addedToCalendar ? (
                <>
                  <Check className="w-3.5 h-3.5 text-slate-800 dark:text-slate-200 stroke-[2.5]" />
                  <span>Added</span>
                </>
              ) : (
                <span>+ Calendar</span>
              )}
            </button>
          </div>

          {/* Hosted By Row (host name kept non-purple) */}
          <div className="pt-4 pb-1 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() =>
                  openPersonProfile({
                    id: hostGuest?.id,
                    name: event.hostName,
                    avatar: event.hostAvatar,
                    role: event.hostRole,
                    company: hostGuest?.company || event.communityName,
                    bio: event.hostBio,
                  })
                }
                className="shrink-0 cursor-pointer focus:outline-none"
                title={`View ${event.hostName}'s profile`}
                aria-label={`View ${event.hostName}'s profile`}
              >
                {event.hostAvatar ? (
                  <img
                    src={event.hostAvatar}
                    alt={event.hostName}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover ring-1 ring-slate-200/85 dark:ring-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#EFF3F8] dark:bg-slate-800 flex items-center justify-center font-bold text-[#5A6577] dark:text-slate-300 text-xs shrink-0">
                    {event.hostName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </button>
              <span className="text-[14.5px] text-slate-500 dark:text-slate-400 truncate">
                Hosted by{' '}
                <button
                  type="button"
                  onClick={() =>
                    openPersonProfile({
                      id: hostGuest?.id,
                      name: event.hostName,
                      avatar: event.hostAvatar,
                      role: event.hostRole,
                      company: hostGuest?.company || event.communityName,
                      bio: event.hostBio,
                    })
                  }
                  className="font-bold text-[#111827] dark:text-white cursor-pointer focus:outline-none"
                  title={`View ${event.hostName}'s profile`}
                >
                  {event.hostName}
                </button>
              </span>
            </div>
          </div>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="px-4 py-3.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onToggleAttend(event.id)}
            className={`px-5 py-3 rounded-full text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap border ${
              event.isRsvpd
                ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 border-transparent text-[#1E293B] dark:text-slate-100'
                : 'bg-[#F5F2FF] dark:bg-indigo-950/60 border-[#DDD0FF] dark:border-indigo-800 text-[#633BF5] dark:text-indigo-300 hover:bg-[#ECE5FF]'
            }`}
          >
            {event.isRsvpd ? (
              <>
                <Check className="w-4 h-4 text-[#1E293B] dark:text-slate-100 stroke-[2.5]" />
                <span>Attending</span>
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4" />
                <span>Attend</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveRoom(null);
              setShowLiveRoomSheet(true);
            }}
            className="flex-1 py-3 px-5 rounded-full bg-gradient-to-r from-[#633BF5] via-[#633BF5] to-[#633BF5] hover:from-[#552EE8] hover:to-[#633BF5] text-white text-[14.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_24px_-8px_rgba(107,49,248,0.6)] transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap"
          >
            <span>Join Live Room</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>

        {/* Join Live Room Bottom Sheet */}
        {showLiveRoomSheet && (
          <div
            className="absolute inset-0 z-20 flex flex-col justify-end bg-slate-950/45 backdrop-blur-[1.5px] animate-in fade-in duration-150"
            onClick={() => setShowLiveRoomSheet(false)}
          >
            <div
              className="bg-white dark:bg-slate-900 rounded-t-[28px] px-5 pt-3 pb-6 shadow-[0_-16px_44px_-12px_rgba(15,23,42,0.28)] border-t border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom-6 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Indicator */}
              <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-3.5" />

              {/* Back Arrow & Status Pill */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowLiveRoomSheet(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Back from Live Room Options"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-400 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{activeRoom ? 'Connected Live' : 'Live Session Ready'}</span>
                </span>
              </div>

              {/* Venue Title & Start Time */}
              <h3 className="text-[18px] font-bold text-[#14112C] dark:text-white tracking-tight mt-2.5 leading-snug">
                {event.venueOrPlatform}
              </h3>
              <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1">
                Starts {formatStartSubtitle(event.dateStr)}
              </p>

              <div className="border-t border-slate-200/80 dark:border-slate-800 my-4" />

              {!activeRoom ? (
                <div className="space-y-3">
                  {getRoomOptions().map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setActiveRoom(room.id)}
                      className="w-full text-left px-4 py-4 rounded-[18px] bg-[#F8F9FC] dark:bg-slate-800/70 hover:bg-[#F5F2FF] dark:hover:bg-indigo-950/40 border border-slate-200/80 dark:border-slate-800 hover:border-[#DDD0FF] dark:hover:border-indigo-700 transition-all flex items-center justify-between gap-3 cursor-pointer group active:scale-[0.99]"
                    >
                      <div className="min-w-0">
                        <span className="text-[14.5px] font-bold text-[#14112C] dark:text-white block leading-snug">
                          {room.title}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 block mt-1">
                          {room.subtitle}
                        </span>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#633BF5] dark:text-indigo-400 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-4 rounded-[18px] bg-[#F8F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                          <Radio className="w-4 h-4 stroke-[1.85]" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[13.5px] font-bold text-[#14112C] dark:text-white block truncate">
                            {activeRoom === 'cronium'
                              ? 'Cronium Live Audio & Screen Room'
                              : 'Google Meet Live Room'}
                          </span>
                          <span className="text-[11.5px] text-emerald-600 dark:text-emerald-400 font-medium block">
                            {event.attendeesCount} attending live • Private stream
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        className={`flex-1 py-2.5 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                          isMuted
                            ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                            : 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] border-transparent text-white shadow-xs'
                        }`}
                      >
                        {isMuted ? (
                          <>
                            <MicOff className="w-3.5 h-3.5" />
                            <span>Muted</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5" />
                            <span>Mic Live</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setHandRaised((prev) => !prev)}
                        className={`flex-1 py-2.5 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                          handRaised
                            ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] border-transparent text-white shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <Hand className="w-3.5 h-3.5" />
                        <span>{handRaised ? 'Hand Raised' : 'Raise Hand'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveRoom(null)}
                      className="flex-1 py-2.5 px-4 rounded-full border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-50 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      Switch Room
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoom(null);
                        setShowLiveRoomSheet(false);
                      }}
                      className="flex-1 py-2.5 px-4 rounded-full bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Leave Stage
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Full Clickable Member Profile Modal (for attendees, speakers, and hosts) */}
        {selectedProfileMember && (
          <MemberProfileModal
            member={selectedProfileMember}
            serverName={event.communityName}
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
            zIndexClass="z-[75]"
          />
        )}
      </div>
    </div>
  );
};
