import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  MapPin,
  Link2,
  Plus,
  Trash2,
  X,
  Upload,
  Hash,
  CheckCircle2,
  ListChecks,
  UserCheck,
  Radio,
} from 'lucide-react';
import { Community, CommunityEvent, EventScheduleItem } from '../types';
import { CURRENT_USER } from '../data/mockData';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  joinedCommunities: Community[];
  onCreateEvent: (event: CommunityEvent) => void;
}

const COVER_PRESETS = [
  {
    id: 'featured',
    label: 'Evening Event',
    url: '/assets/aistudio/image_d67077f5.png',
  },
  {
    id: 'demo',
    label: 'Demo Day',
    url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'summit',
    label: 'Summit Stage',
    url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'workshop',
    label: 'Workshop',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
  },
];

const TIMEZONES = ['PST', 'EST', 'CST', 'MST', 'UTC', 'GMT', 'CET', 'JST'];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getDefaultDateValue = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatTime12h = (time24: string): string => {
  const [hRaw, mRaw] = time24.split(':');
  const h = Number(hRaw);
  const m = mRaw || '00';
  if (Number.isNaN(h)) return '6:30 PM';
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m} ${period}`;
};

const buildFormattedDateStr = (dateVal: string, timeVal: string, tz: string): string => {
  const parts = dateVal.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    const weekday = WEEKDAY_NAMES[dt.getDay()];
    const month = MONTH_NAMES[dt.getMonth()];
    const day = dt.getDate();
    return `${weekday}, ${month} ${day} • ${formatTime12h(timeVal)} ${tz}`;
  }
  return `Thu, Nov 26 • ${formatTime12h(timeVal)} ${tz}`;
};

const parsePreviewTile = (dateVal: string) => {
  const parts = dateVal.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return {
      weekday: WEEKDAY_NAMES[dt.getDay()].toUpperCase(),
      day: String(dt.getDate()),
      month: MONTH_NAMES[dt.getMonth()].toUpperCase(),
    };
  }
  return { weekday: 'THU', day: '26', month: 'NOV' };
};

export const CreateEventModal: React.FC<CreateEventModalProps> = ({
  isOpen,
  onClose,
  joinedCommunities,
  onCreateEvent,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState('');
  const [selectedCommunityId, setSelectedCommunityId] = useState<string>(
    joinedCommunities[0]?.id || 'custom'
  );
  const [customCommunityName, setCustomCommunityName] = useState('');
  const [dateValue, setDateValue] = useState<string>(getDefaultDateValue);
  const [timeValue, setTimeValue] = useState<string>('18:30');
  const [timezone, setTimezone] = useState<string>('PST');
  const [format, setFormat] = useState<'online' | 'in-person' | 'hybrid'>('online');
  const [venueOrPlatform, setVenueOrPlatform] = useState('Cronium Live Room & Google Meet');
  const [city, setCity] = useState('San Francisco, CA');
  const [onlineJoinUrl, setOnlineJoinUrl] = useState('https://cronium.live/community-session');
  const [overview, setOverview] = useState('');
  const [coverImage, setCoverImage] = useState<string>(COVER_PRESETS[0].url);

  const [tags, setTags] = useState<string[]>(['AI', 'Community']);
  const [tagInput, setTagInput] = useState('');

  const [prerequisites, setPrerequisites] = useState<string[]>([]);
  const [prereqInput, setPrereqInput] = useState('');

  const [schedule, setSchedule] = useState<EventScheduleItem[]>([
    { time: '6:30 PM', title: 'Welcome & Kickoff', speaker: CURRENT_USER.name, description: '' },
  ]);

  const [hostName, setHostName] = useState(CURRENT_USER.name);
  const [hostRole, setHostRole] = useState(CURRENT_USER.customStatus || 'Community Host');
  const [hostBio, setHostBio] = useState(
    CURRENT_USER.bio || 'Community organizer hosting technical deep dives, sprints, and peer sessions.'
  );

  if (!isOpen) return null;

  const previewTile = parsePreviewTile(dateValue);
  const chosenCommunity = joinedCommunities.find((c) => c.id === selectedCommunityId);
  const resolvedCommunityName =
    chosenCommunity?.name || customCommunityName.trim() || joinedCommunities[0]?.name || 'Cronium Community';

  const handleFormatChange = (nextFormat: 'online' | 'in-person' | 'hybrid') => {
    setFormat(nextFormat);
    if (nextFormat === 'online' && (!venueOrPlatform.trim() || venueOrPlatform === 'Downtown Innovation Hub')) {
      setVenueOrPlatform('Cronium Live Room & Google Meet');
    } else if (nextFormat === 'in-person' && venueOrPlatform === 'Cronium Live Room & Google Meet') {
      setVenueOrPlatform('Downtown Innovation Hub');
    } else if (nextFormat === 'hybrid' && venueOrPlatform === 'Downtown Innovation Hub') {
      setVenueOrPlatform('Cronium Spatial Audio Stage & Local Hub');
    }
  };

  const handleAddTag = () => {
    const cleaned = tagInput.trim().replace(/^#+/, '');
    if (!cleaned) return;
    if (!tags.some((t) => t.toLowerCase() === cleaned.toLowerCase()) && tags.length < 6) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput('');
  };

  const handleAddPrereq = () => {
    const cleaned = prereqInput.trim();
    if (!cleaned) return;
    setPrerequisites((prev) => [...prev, cleaned]);
    setPrereqInput('');
  };

  const handleAddScheduleRow = () => {
    setSchedule((prev) => [
      ...prev,
      { time: '', title: '', speaker: '', description: '' },
    ]);
  };

  const handleUpdateScheduleRow = (
    idx: number,
    field: keyof EventScheduleItem,
    value: string
  ) => {
    setSchedule((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveScheduleRow = (idx: number) => {
    setSchedule((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUploadCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const canPublish =
    title.trim().length > 0 &&
    venueOrPlatform.trim().length > 0 &&
    overview.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPublish) return;

    const cleanSchedule = schedule
      .filter((s) => s.title.trim().length > 0)
      .map((s) => ({
        time: s.time.trim() || formatTime12h(timeValue),
        title: s.title.trim(),
        speaker: s.speaker?.trim() || undefined,
        description: s.description?.trim() || undefined,
      }));

    const cleanOverview = overview.trim();
    const shortDesc =
      cleanOverview.length > 150 ? `${cleanOverview.slice(0, 147).trim()}...` : cleanOverview;

    const finalTags =
      tags.length > 0 ? tags : [chosenCommunity?.category || 'Community', format === 'online' ? 'Live' : 'Meetup'];

    const newEvent: CommunityEvent = {
      id: `evt_custom_${Date.now()}`,
      title: title.trim(),
      description: shortDesc,
      fullDescription: cleanOverview,
      communityId: chosenCommunity?.id,
      communityName: resolvedCommunityName,
      communityAvatar: chosenCommunity?.avatar,
      isWithinJoinedServer: Boolean(chosenCommunity),
      dateStr: buildFormattedDateStr(dateValue, timeValue, timezone),
      locationType:
        format === 'online' ? 'virtual' : format === 'hybrid' ? 'hybrid' : 'in-person',
      eventMode: format === 'in-person' ? 'in-person' : 'online',
      venueOrPlatform: venueOrPlatform.trim(),
      city: format === 'online' ? city.trim() || undefined : city.trim() || 'San Francisco, CA',
      onlineJoinUrl:
        format === 'in-person'
          ? undefined
          : onlineJoinUrl.trim() || 'https://cronium.live/community-session',
      attendeesCount: 1,
      coverImage: coverImage || COVER_PRESETS[0].url,
      tags: finalTags,
      isRsvpd: true,
      hostName: hostName.trim() || CURRENT_USER.name,
      hostRole: hostRole.trim() || 'Community Host',
      hostAvatar: CURRENT_USER.avatar,
      hostBio: hostBio.trim() || undefined,
      prerequisites: prerequisites.length > 0 ? prerequisites : undefined,
      schedule: cleanSchedule.length > 0 ? cleanSchedule : undefined,
      guests: [
        {
          id: `host_${Date.now()}`,
          name: hostName.trim() || CURRENT_USER.name,
          avatar: CURRENT_USER.avatar,
          role: hostRole.trim() || 'Lead Host',
          company: resolvedCommunityName,
          isHost: true,
        },
      ],
    };

    onCreateEvent(newEvent);

    // Reset form for next event creation
    setTitle('');
    setOverview('');
    setPrerequisites([]);
    setPrereqInput('');
    setTags(['AI', 'Community']);
    setSchedule([
      { time: '6:30 PM', title: 'Welcome & Kickoff', speaker: CURRENT_USER.name, description: '' },
    ]);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add Event"
      className="fixed inset-0 z-[60] flex items-center justify-center p-2.5 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[92vh] bg-white dark:bg-slate-900 rounded-[24px] shadow-[0_24px_64px_-16px_rgba(15,23,42,0.4)] border border-slate-200/80 dark:border-slate-800 flex flex-col text-left overflow-hidden font-sans"
      >
        {/* Mobile grab handle */}
        <div className="hidden pt-2.5 pb-0.5 justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Sticky Top Header */}
        <div className="px-3.5 pt-3 pb-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A6577] hover:text-[#14112C] hover:bg-[#EFF3F8] dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              aria-label="Back to Events"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="min-w-0">
              <h2 className="text-[19px] font-bold text-[#14112C] dark:text-white tracking-tight font-display leading-tight truncate">
                Add Event
              </h2>
            </div>
          </div>
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 space-y-4 no-scrollbar">
          {/* Live Cover Preview + Preset / Upload Controls */}
          <div className="space-y-2.5">
            <div className="relative h-[156px] w-full rounded-[18px] overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800">
              <img
                src={coverImage}
                alt="Event cover preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              {/* Floating Preview Date Tile */}
              <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-[14px] px-2.5 py-1.5 min-w-[48px] shadow-md flex flex-col items-center justify-center leading-none">
                <span className="text-[9.5px] font-bold tracking-wider text-[#633BF5] dark:text-indigo-400 uppercase">
                  {previewTile.weekday}
                </span>
                <span className="text-[19px] font-extrabold text-[#14112C] dark:text-white leading-tight tabular-nums my-0.5">
                  {previewTile.day}
                </span>
                <span className="text-[9px] font-semibold tracking-wider text-slate-400 uppercase">
                  {previewTile.month}
                </span>
              </div>
              {/* Floating Format Badge */}
              <span className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm text-[#14112C] dark:text-white text-[12.5px] font-semibold flex items-center gap-1.5 shadow-[0_4px_14px_-4px_rgba(15,23,42,0.2)]">
                {format === 'online' ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                ) : format === 'in-person' ? (
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#5A6577] dark:text-slate-400" />
                ) : (
                  <Globe className="w-3.5 h-3.5 shrink-0 text-[#5A6577] dark:text-slate-400" />
                )}
                <span>
                  {format === 'online' ? 'Online' : format === 'in-person' ? 'In-Person' : 'Hybrid'}
                </span>
              </span>
              {/* Upload Cover Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-full bg-slate-950/75 hover:bg-slate-950/90 text-white text-[12.5px] font-semibold flex items-center gap-1.5 backdrop-blur-sm transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Cover</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadCover}
                className="hidden"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {COVER_PRESETS.map((preset) => {
                const selected = coverImage === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCoverImage(preset.url)}
                    className={`px-3 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                      selected
                        ? 'bg-[#633BF5] text-white'
                        : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Event Title */}
          <div className="space-y-1.5">
            <label
              htmlFor="add-event-title"
              className="block text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
            >
              Event Title
            </label>
            <input
              id="add-event-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={90}
              required
              placeholder="e.g., Distributed Systems & Triton Kernel Workshop"
              data-nest-modal-field="14"
              data-create-nest-placeholder="14"
              className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
            />
          </div>

          {/* Community / Server */}
          <div className="space-y-1.5">
            <label
              htmlFor="add-event-community"
              className="block text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
            >
              Nest / Community
            </label>
            {joinedCommunities.length > 0 ? (
              <select
                id="add-event-community"
                value={selectedCommunityId}
                onChange={(e) => setSelectedCommunityId(e.target.value)}
                data-nest-modal-field="14"
                className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors cursor-pointer"
              >
                {joinedCommunities.map((comm) => (
                  <option key={comm.id} value={comm.id}>
                    {comm.name}
                  </option>
                ))}
                <option value="custom">Custom community name...</option>
              </select>
            ) : null}
            {(selectedCommunityId === 'custom' || joinedCommunities.length === 0) && (
              <input
                type="text"
                value={customCommunityName}
                onChange={(e) => setCustomCommunityName(e.target.value)}
                placeholder="Enter community or nest name..."
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
              />
            )}
          </div>

          {/* Date, Time & Timezone */}
          <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5">
              <Calendar className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
              <span>Date &amp; Time</span>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <input
                type="date"
                value={dateValue}
                onChange={(e) => setDateValue(e.target.value)}
                aria-label="Event date"
                data-nest-modal-field="14"
                className="col-span-5 min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-2.5 py-2.5 text-[14px] text-slate-900 dark:text-white focus:outline-none focus:border-[#633BF5]"
              />
              <input
                type="time"
                value={timeValue}
                onChange={(e) => setTimeValue(e.target.value)}
                aria-label="Event start time"
                data-nest-modal-field="14"
                className="col-span-4 min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-2.5 py-2.5 text-[14px] text-slate-900 dark:text-white focus:outline-none focus:border-[#633BF5]"
              />
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                aria-label="Timezone"
                data-nest-modal-field="14"
                className="col-span-3 min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-2 py-2.5 text-[14px] text-slate-900 dark:text-white focus:outline-none focus:border-[#633BF5] cursor-pointer"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Format & Venue / Location Details */}
          <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5">
              <Radio className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
              <span>Format &amp; Location</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {(
                [
                  { key: 'online', label: 'Online' },
                  { key: 'in-person', label: 'In-Person' },
                  { key: 'hybrid', label: 'Hybrid' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleFormatChange(opt.key)}
                  className={`py-2 px-2 rounded-lg text-[13.5px] font-semibold transition-all cursor-pointer ${
                    format === opt.key
                      ? 'bg-white dark:bg-slate-900 text-[#633BF5] dark:text-violet-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="add-event-venue"
                  className="block text-[13.5px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 px-0.5"
                >
                  Venue or Platform
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#5A6577] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="add-event-venue"
                    type="text"
                    value={venueOrPlatform}
                    onChange={(e) => setVenueOrPlatform(e.target.value)}
                    required
                    placeholder="e.g., Cronium Live Room & Google Meet"
                    data-nest-modal-field="14"
                    data-create-nest-placeholder="14"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                  />
                </div>
              </div>

              {format !== 'online' && (
                <div>
                  <label
                    htmlFor="add-event-city"
                    className="block text-[13.5px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 px-0.5"
                  >
                    City / Location
                  </label>
                  <input
                    id="add-event-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., San Francisco, CA"
                    data-nest-modal-field="14"
                    data-create-nest-placeholder="14"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                  />
                </div>
              )}

              {format !== 'in-person' && (
                <div>
                  <label
                    htmlFor="add-event-url"
                    className="block text-[13.5px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 px-0.5"
                  >
                    Live Room / Join Link
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-[#5A6577] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="add-event-url"
                      type="text"
                      value={onlineJoinUrl}
                      onChange={(e) => setOnlineJoinUrl(e.target.value)}
                      placeholder="https://cronium.live/..."
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Overview */}
          <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <label
              htmlFor="add-event-overview"
              className="block text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
            >
              Overview
            </label>
            <textarea
              id="add-event-overview"
              rows={3}
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              required
              placeholder="Describe what attendees will learn, build, or discuss during this session..."
              data-nest-modal-field="14"
              data-create-nest-placeholder="14"
              className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
            />
          </div>

          {/* Topic Tags */}
          <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5">
              <Hash className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
              <span>Topic Tags</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add a tag (e.g., PyTorch, Robotics)..."
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                className="flex-1 min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3.5 py-2.5 rounded-xl bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 text-[13px] font-medium transition-colors cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex items-center flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 text-[13px] font-medium"
                  >
                    <span>#{tag}</span>
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                      className="hover:text-rose-600 cursor-pointer"
                      aria-label={`Remove tag ${tag}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Prerequisites */}
          <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                <ListChecks className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                <span>Prerequisites</span>
                <span className="font-normal text-slate-400 dark:text-slate-500 text-[13px]">(Optional)</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={prereqInput}
                onChange={(e) => setPrereqInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPrereq();
                  }
                }}
                placeholder="e.g., Bring laptop with Python 3.11+ installed"
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                className="flex-1 min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
              />
              <button
                type="button"
                onClick={handleAddPrereq}
                className="px-3.5 py-2.5 rounded-xl bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 text-[13px] font-medium transition-colors cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
            {prerequisites.length > 0 && (
              <ul className="space-y-1.5">
                {prerequisites.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-[13px] text-slate-700 dark:text-slate-200"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5A6577] dark:text-slate-400 shrink-0" />
                      <span className="truncate">{item}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPrerequisites((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[#5A6577] dark:text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                      aria-label="Remove prerequisite"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Schedule & Speakers */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                <Clock className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                <span>Schedule &amp; Speakers</span>
              </div>
              <button
                type="button"
                onClick={handleAddScheduleRow}
                className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#5A6577] dark:text-slate-400" />
                <span>Add Session</span>
              </button>
            </div>

            <div className="space-y-3">
              {schedule.map((session, idx) => (
                <div
                  key={idx}
                  className={`space-y-2 ${
                    idx > 0 ? 'pt-2.5 border-t border-slate-200/80 dark:border-slate-800' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={session.time}
                      onChange={(e) => handleUpdateScheduleRow(idx, 'time', e.target.value)}
                      placeholder="6:30 PM"
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="w-[100px] shrink-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5]"
                    />
                    <input
                      type="text"
                      value={session.title}
                      onChange={(e) => handleUpdateScheduleRow(idx, 'title', e.target.value)}
                      placeholder="Session title..."
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="flex-1 min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5]"
                    />
                    {schedule.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveScheduleRow(idx)}
                        className="p-2 rounded-xl text-[#5A6577] dark:text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer shrink-0"
                        aria-label="Remove session"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={session.speaker || ''}
                      onChange={(e) => handleUpdateScheduleRow(idx, 'speaker', e.target.value)}
                      placeholder="Speaker name (optional)"
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="w-full min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5]"
                    />
                    <input
                      type="text"
                      value={session.description || ''}
                      onChange={(e) => handleUpdateScheduleRow(idx, 'description', e.target.value)}
                      placeholder="Brief notes (optional)"
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="w-full min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Host Details */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5">
              <UserCheck className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
              <span>Host Details</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="Host name"
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                className="w-full min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5]"
              />
              <input
                type="text"
                value={hostRole}
                onChange={(e) => setHostRole(e.target.value)}
                placeholder="Host role"
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                className="w-full min-w-0 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5]"
              />
            </div>
            <textarea
              rows={3}
              value={hostBio}
              onChange={(e) => setHostBio(e.target.value)}
              placeholder="Short host bio..."
              data-nest-modal-field="14"
              data-create-nest-placeholder="14"
              className="block w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
            />
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="px-3.5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
          <button
            type="submit"
            disabled={!canPublish}
            className="w-full min-h-[48px] py-3 px-5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[15px] font-bold shadow-[0_8px_20px_rgba(91,60,245,0.28)] transition-all active:scale-[0.98] cursor-pointer"
          >
            Publish Event
          </button>
        </div>
      </form>
    </div>
  );
};
