import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  X,
  Image as ImageIcon,
  Video,
  Sparkles,
  Send,
  Users,
  Hash,
  Upload,
  Play,
  Film,
  Volume2,
  VolumeX,
  Subtitles,
  Camera,
  MapPin,
  Sliders,
  Flame,
  Trophy,
  Rocket,
  Mountain,
  Briefcase,
  Link2,
  Check,
  ChevronDown,
  ChevronRight,
  Pencil,
} from 'lucide-react';
import { Post } from '../types/social';
import { CURRENT_USER } from '../data/mockData';

export type CreatePostMode = 'post' | 'photo' | 'video' | 'story';

interface CreatePostModalProps {
  isOpen: boolean;
  initialMode?: CreatePostMode;
  initialTag?: string | null;
  onClose: () => void;
  onPublishPost: (post: Post) => void;
}

const PHOTO_GALLERY_PRESETS = [
  {
    label: 'Forest Light',
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Code Studio',
    url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Night Sky',
    url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Robotics Rig',
    url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Alpine Peaks',
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Coastal Waves',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'City Skyline',
    url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Espresso Craft',
    url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
  },
];

const VIDEO_STUDIO_CLIPS = [
  {
    label: 'Cinema Reel',
    duration: '0:42',
    thumbnail: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Camera Rig',
    duration: '1:15',
    thumbnail: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Studio Sound',
    duration: '0:58',
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Edit Suite',
    duration: '0:34',
    thumbnail: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Silicon Lab',
    duration: '1:04',
    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Desk Setup',
    duration: '0:29',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Valley Drone',
    duration: '0:51',
    thumbnail: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Dev Session',
    duration: '1:22',
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
  },
];

const STORY_COVER_PRESETS = [
  {
    label: 'Hackathon Demo',
    url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Launch Day',
    url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Summit Trail',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Team Sprint',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Build Space',
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Founders Table',
    url: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Workshop Live',
    url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Global Mesh',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
  },
];

const PHOTO_FILTERS = [
  { id: 'original', label: 'Original', css: '' },
  { id: 'vivid', label: 'Vivid', css: 'saturate-150 contrast-110' },
  { id: 'warm', label: 'Warm', css: 'sepia-[.25] saturate-125 brightness-105' },
  { id: 'bw', label: 'B&W', css: 'grayscale contrast-125' },
  { id: 'cool', label: 'Cool', css: 'hue-rotate-15 saturate-110 contrast-105' },
] as const;

type PhotoFilterId = (typeof PHOTO_FILTERS)[number]['id'];

const STORY_CATEGORIES = [
  {
    id: 'hackathon',
    label: 'Hackathon Win',
    icon: Trophy,
    defaultTags: 'Hackathon, BuildInPublic, DemoDay',
    headlinePlaceholder: 'Story headline (e.g. Shipped a mesh agent in 36 hours)',
    milestonePlaceholder: 'Key win (e.g. 1st Place · 42ms p99)',
    bodyPlaceholder: 'Share what your team built, what broke at 3 AM, and how the demo landed...',
  },
  {
    id: 'launch',
    label: 'Build & Launch',
    icon: Rocket,
    defaultTags: 'Launch, Engineering, Systems',
    headlinePlaceholder: 'Story headline (e.g. Launching v2.0 of our inference router)',
    milestonePlaceholder: 'Milestone (e.g. 3.4x throughput · 1.2k stars)',
    bodyPlaceholder: 'Walk through the architecture choices, benchmarks, and lessons from shipping...',
  },
  {
    id: 'trail',
    label: 'Trail & Off-Grid',
    icon: Mountain,
    defaultTags: 'Hiking, OffGrid, WeekendReset',
    headlinePlaceholder: 'Story headline (e.g. Sunrise loop along Marin Headlands)',
    milestonePlaceholder: 'Trail stat (e.g. 12.4 mi · 2,100 ft gain)',
    bodyPlaceholder: 'Share the trail conditions, views, or how stepping offline recharged you...',
  },
  {
    id: 'workplace',
    label: 'Workplace Story',
    icon: Briefcase,
    defaultTags: 'Workplace, Leadership, Culture',
    headlinePlaceholder: 'Story headline (e.g. Replacing standups with async memos)',
    milestonePlaceholder: 'Impact (e.g. +6 hrs deep work/week)',
    bodyPlaceholder: 'What changed for your team, what surprised you, and what worked best?',
  },
] as const;

type StoryCategoryId = (typeof STORY_CATEGORIES)[number]['id'];

const COMMUNITIES = [
  'Artificial Intelligence',
  'Systems & Kernel Architecture',
  'Robotics & Embodied AI',
  'Founders & Open Source',
  'Edge Inference & Silicon',
];

const AUDIENCE_OPTIONS = ['Public', 'Connections Only', ...COMMUNITIES];

const formatSecondsToDuration = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:45';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  initialMode = 'post',
  initialTag = null,
  onClose,
  onPublishPost,
}) => {
  const [mode, setMode] = useState<CreatePostMode>(initialMode);
  const [selectedCommunity, setSelectedCommunity] = useState(COMMUNITIES[0]);

  // General Post state
  const [postContent, setPostContent] = useState('');
  const [postTags, setPostTags] = useState('AI, Engineering, Systems');

  // Photo Composer state
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoUrlDraft, setPhotoUrlDraft] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoLocation, setPhotoLocation] = useState('');
  const [photoAudience, setPhotoAudience] = useState<string>('Public');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilterId>('original');
  const [photoTags, setPhotoTags] = useState('Photography, Lab, BuildInPublic');
  const [showPhotoUrlInput, setShowPhotoUrlInput] = useState(false);
  const [showAllPhotoPicks, setShowAllPhotoPicks] = useState(false);
  const photoFileInputRef = useRef<HTMLInputElement>(null);

  // Video Studio state
  const [videoUrl, setVideoUrl] = useState('');
  const [videoUrlDraft, setVideoUrlDraft] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoLocation, setVideoLocation] = useState('');
  const [videoAudience, setVideoAudience] = useState<string>('Public');
  const [videoDescription, setVideoDescription] = useState('');
  const [videoDuration, setVideoDuration] = useState('0:48');
  const [videoAspect, setVideoAspect] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [videoMuted, setVideoMuted] = useState(false);
  const [autoCaptions, setAutoCaptions] = useState(true);
  const [videoTags, setVideoTags] = useState('Video, Demo, Engineering');
  const [showVideoUrlInput, setShowVideoUrlInput] = useState(false);
  const [showAllVideoClips, setShowAllVideoClips] = useState(false);
  const videoFileInputRef = useRef<HTMLInputElement>(null);

  // Story Composer state
  const [storyCategory, setStoryCategory] = useState<StoryCategoryId>('hackathon');
  const [storyCoverUrl, setStoryCoverUrl] = useState('');
  const [storyCoverUrlDraft, setStoryCoverUrlDraft] = useState('');
  const [showStoryUrlInput, setShowStoryUrlInput] = useState(false);
  const [showAllStoryCovers, setShowAllStoryCovers] = useState(false);
  const [storyHeadline, setStoryHeadline] = useState('');
  const [storyMilestone, setStoryMilestone] = useState('');
  const [storyAudience, setStoryAudience] = useState<string>('Public');
  const [storyBody, setStoryBody] = useState('');
  const [storyLink, setStoryLink] = useState('');
  const [storyTags, setStoryTags] = useState<string>(STORY_CATEGORIES[0].defaultTags);
  const storyFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      if (initialTag) {
        const cleaned = initialTag.trim().replace(/^#+/, '');
        if (cleaned) {
          setPostTags(`${cleaned}, Startups, Engineering`);
        }
      }
    }
  }, [isOpen, initialMode, initialTag]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parseTags = (raw: string, fallback: string[]) => {
    const parsed = raw
      .split(/[, #]+/)
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);
    return parsed.length > 0 ? parsed : fallback;
  };

  const resetAllForms = () => {
    setPostContent('');
    setPhotoUrl('');
    setPhotoUrlDraft('');
    setPhotoCaption('');
    setPhotoLocation('');
    setPhotoAudience('Public');
    setPhotoFilter('original');
    setShowPhotoUrlInput(false);
    setShowAllPhotoPicks(false);
    setVideoUrl('');
    setVideoUrlDraft('');
    setVideoTitle('');
    setVideoLocation('');
    setVideoAudience('Public');
    setVideoDescription('');
    setVideoDuration('0:48');
    setVideoAspect('16:9');
    setVideoMuted(false);
    setAutoCaptions(true);
    setShowVideoUrlInput(false);
    setShowAllVideoClips(false);
    setStoryCoverUrl('');
    setStoryCoverUrlDraft('');
    setShowStoryUrlInput(false);
    setShowAllStoryCovers(false);
    setStoryHeadline('');
    setStoryMilestone('');
    setStoryAudience('Public');
    setStoryBody('');
    setStoryLink('');
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();

    let finalContent = '';
    let finalTags: string[] = [];
    let finalMediaType: 'image' | 'video' | undefined;
    let finalMediaUrl: string | undefined;
    let finalDuration: string | undefined;

    if (mode === 'video') {
      if (!videoUrl.trim() && !videoTitle.trim() && !videoDescription.trim()) return;
      const parts: string[] = [];
      if (videoTitle.trim()) parts.push(videoTitle.trim());
      if (videoDescription.trim()) parts.push(videoDescription.trim());
      if (videoLocation.trim()) parts.push(`Location: ${videoLocation.trim()}`);
      const badges: string[] = [];
      if (autoCaptions) badges.push('CC Enabled');
      if (videoMuted) badges.push('Silent Clip');
      if (videoAspect !== '16:9') badges.push(`${videoAspect} Reel`);
      if (badges.length > 0) parts.push(badges.join(' · '));
      finalContent = parts.join('\n\n') || 'Shared a new video clip with the community.';
      finalTags = parseTags(videoTags, ['Video', 'Demo']);
      if (videoUrl.trim()) {
        finalMediaType = 'video';
        finalMediaUrl = videoUrl.trim();
        finalDuration = videoDuration;
      }
    } else if (mode === 'photo') {
      if (!photoUrl.trim() && !photoCaption.trim()) return;
      const parts: string[] = [];
      if (photoCaption.trim()) parts.push(photoCaption.trim());
      if (photoLocation.trim()) parts.push(`Location: ${photoLocation.trim()}`);
      finalContent = parts.join('\n\n') || 'Shared a new photo snapshot.';
      finalTags = parseTags(photoTags, ['Photo', 'Community']);
      if (photoUrl.trim()) {
        finalMediaType = 'image';
        finalMediaUrl = photoUrl.trim();
      }
    } else if (mode === 'story') {
      if (!storyCoverUrl.trim() && !storyHeadline.trim() && !storyBody.trim()) return;
      const activeCat = STORY_CATEGORIES.find((c) => c.id === storyCategory) || STORY_CATEGORIES[0];
      const parts: string[] = [];
      if (storyHeadline.trim()) {
        parts.push(`${activeCat.label} — ${storyHeadline.trim()}`);
      } else {
        parts.push(activeCat.label);
      }
      if (storyMilestone.trim()) {
        parts.push(`Highlight: ${storyMilestone.trim()}`);
      }
      if (storyBody.trim()) {
        parts.push(storyBody.trim());
      }
      if (storyLink.trim()) {
        parts.push(`Project Link: ${storyLink.trim()}`);
      }
      finalContent = parts.join('\n\n');
      finalTags = parseTags(storyTags, ['Hackathon', 'Story']);
      if (storyCoverUrl.trim()) {
        finalMediaType = 'image';
        finalMediaUrl = storyCoverUrl.trim();
      }
    } else {
      if (!postContent.trim()) return;
      finalContent = postContent.trim();
      finalTags = parseTags(postTags, ['Innovation', 'Tech']);
    }

    const resolvedCommunity =
      mode === 'photo'
        ? photoAudience
        : mode === 'video'
        ? videoAudience
        : mode === 'story'
        ? storyAudience
        : selectedCommunity;

    const newPost: Post = {
      id: `post_user_${Date.now()}`,
      authorId: CURRENT_USER.id,
      authorName: CURRENT_USER.name,
      authorAvatar: CURRENT_USER.avatar,
      authorHeadline: CURRENT_USER.customStatus || 'Head of AI Product & Systems Architecture',
      communityName: resolvedCommunity,
      timestamp: 'Just now',
      content: finalContent,
      tags: finalTags,
      mediaType: finalMediaType,
      mediaUrl: finalMediaUrl,
      videoDuration: finalDuration,
      reactions: {
        like: 1,
      },
      userReaction: 'like',
      comments: [],
      totalCommentsCount: 0,
      sharesCount: 0,
    };

    onPublishPost(newPost);
    resetAllForms();
    onClose();
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUrl(URL.createObjectURL(file));
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoUrl(URL.createObjectURL(file));
    if (!videoTitle.trim()) {
      setVideoTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleStoryCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStoryCoverUrl(URL.createObjectURL(file));
  };

  const isPlayableVideoSource = (url: string) =>
    url.startsWith('blob:') ||
    url.startsWith('data:video/') ||
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url);

  // =========================================================================
  // 1. VIDEO STUDIO INTERFACE (Compact Photo-Style Layout · Indigo-Violet Accent)
  // =========================================================================
  if (mode === 'video') {
    const canPublishVideo = Boolean(videoUrl.trim() || videoTitle.trim() || videoDescription.trim());
    const isPresetVideo = VIDEO_STUDIO_CLIPS.some((clip) => clip.thumbnail === videoUrl);
    const hasCustomVideo = Boolean(videoUrl.trim() && !isPresetVideo);
    const visibleVideoClips = showAllVideoClips
      ? VIDEO_STUDIO_CLIPS
      : VIDEO_STUDIO_CLIPS.slice(0, 4);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2.5 animate-in fade-in duration-150">
        <div className="absolute inset-0" onClick={onClose} />

        <div className="relative z-10 w-full max-w-[426px] bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl border border-indigo-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[93vh]">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-4 py-3.5 bg-gradient-to-r from-indigo-50/90 via-violet-50/40 to-white dark:from-indigo-950/35 dark:via-slate-900 dark:to-slate-900 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              aria-label="Back from Share Video"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 flex items-center justify-center shrink-0">
                <Film className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-slate-900 dark:text-white text-[18.5px] tracking-[-0.015em] font-display leading-tight">
                  Share a Video
                </h2>
                <p className="text-[13px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  Upload a clip, add a caption, and share with your community
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handlePublish} className="overflow-y-auto no-scrollbar px-4 py-3.5 space-y-3.5 flex-1">
            <input
              ref={videoFileInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoFileChange}
              className="hidden"
            />

            {/* Custom Video Preview OR Dropzone */}
            {hasCustomVideo ? (
              <div className="space-y-2.5">
                <div
                  className={`relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center ${
                    videoAspect === '9:16'
                      ? 'aspect-[9/12] max-w-[210px] mx-auto'
                      : videoAspect === '1:1'
                      ? 'aspect-square max-w-[240px] mx-auto'
                      : 'aspect-[16/10] w-full'
                  }`}
                >
                  {isPlayableVideoSource(videoUrl) ? (
                    <video
                      src={videoUrl}
                      controls
                      muted={videoMuted}
                      playsInline
                      onLoadedMetadata={(e) => {
                        const dur = (e.currentTarget as HTMLVideoElement).duration;
                        if (dur) setVideoDuration(formatSecondsToDuration(dur));
                      }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <img
                        src={videoUrl}
                        alt="Selected video preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent flex items-center justify-center">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg pl-0.5">
                          <Play className="w-5 h-5 fill-current" />
                        </div>
                      </div>
                      <span className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[12px] font-mono tabular-nums">
                        {videoDuration}
                      </span>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setVideoUrl('')}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white cursor-pointer"
                    title="Change video"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Video Framing & Audio Controls */}
                <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-slate-500 dark:text-slate-400">
                      <Sliders className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      Frame:
                    </span>
                    {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setVideoAspect(ratio)}
                        className={`px-2.5 py-1 rounded-full text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          videoAspect === ratio
                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-700'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setVideoMuted((prev) => !prev)}
                      className={`px-2.5 py-1 rounded-full text-[13px] font-semibold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                        videoMuted
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50'
                      }`}
                    >
                      {videoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                      <span>{videoMuted ? 'Muted' : 'Audio'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoCaptions((prev) => !prev)}
                      className={`px-2.5 py-1 rounded-full text-[13px] font-semibold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                        autoCaptions
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50'
                      }`}
                    >
                      <Subtitles className="w-3.5 h-3.5" />
                      <span>CC</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl border-2 border-dashed border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/15 px-4 py-5 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 flex items-center justify-center mx-auto">
                    <Video className="w-5 h-5" />
                  </div>
                  <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-slate-900 dark:text-slate-100 leading-snug">
                    Add a video from your device
                  </p>
                  <div className="flex items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => videoFileInputRef.current?.click()}
                      className="px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-[14px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 active:scale-95"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVideoUrlInput((prev) => !prev)}
                      className="px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-[14px] font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <Link2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      <span>Video URL</span>
                    </button>
                  </div>
                </div>

                {showVideoUrlInput && (
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={videoUrlDraft}
                      onChange={(e) => setVideoUrlDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && videoUrlDraft.trim()) {
                          e.preventDefault();
                          setVideoUrl(videoUrlDraft.trim());
                          setShowVideoUrlInput(false);
                        }
                      }}
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      placeholder="https://example.com/demo-clip.mp4"
                      className="flex-1 min-w-0 text-[14px] placeholder:text-[14px] bg-slate-50 dark:bg-slate-800 px-3.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      disabled={!videoUrlDraft.trim()}
                      onClick={() => {
                        if (!videoUrlDraft.trim()) return;
                        setVideoUrl(videoUrlDraft.trim());
                        setShowVideoUrlInput(false);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[13.5px] font-semibold disabled:opacity-45 cursor-pointer shrink-0"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Quick Studio Clips Strip */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white">
                  Quick studio clips
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllVideoClips((prev) => !prev)}
                  className="inline-flex items-center gap-0.5 text-[13.5px] font-semibold text-slate-900 dark:text-white hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer transition-colors"
                >
                  <span>{showAllVideoClips ? 'Show less' : 'See all'}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${showAllVideoClips ? 'rotate-90' : ''}`}
                  />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {visibleVideoClips.map((clip) => {
                  const isSelected = videoUrl === clip.thumbnail;
                  return (
                    <button
                      key={clip.label}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setVideoUrl('');
                        } else {
                          setVideoUrl(clip.thumbnail);
                          setVideoDuration(clip.duration);
                          setVideoTitle(clip.label);
                        }
                      }}
                      title={clip.label}
                      className={`group relative rounded-[13px] aspect-square transition-all cursor-pointer ${
                        isSelected
                          ? 'p-[2px] border-2 border-indigo-600 dark:border-indigo-400 shadow-xs'
                          : 'border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400'
                      }`}
                    >
                      <div className="relative w-full h-full rounded-[10px] overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={clip.thumbnail}
                          alt={clip.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-950/75 text-[10.5px] font-mono text-white tabular-nums">
                          {clip.duration}
                        </span>
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-indigo-600 text-white border-[1.5px] border-white flex items-center justify-center shadow-sm">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Caption Box with Pencil Icon & Character Counter */}
            <div className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500 transition-colors px-3.5 py-3">
              <div className="flex items-start gap-2.5">
                <Pencil className="w-4.5 h-4.5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                <textarea
                  value={videoDescription}
                  onChange={(e) => setVideoDescription(e.target.value.slice(0, 500))}
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  placeholder="Write a caption for your video..."
                  maxLength={500}
                  rows={2}
                  className="w-full min-h-[72px] resize-none bg-transparent text-[14.5px] font-normal text-slate-900 dark:text-slate-100 placeholder:text-[14.5px] placeholder:text-slate-400 focus:outline-none pb-4 leading-relaxed"
                />
              </div>
              <span className="absolute bottom-2.5 right-3.5 text-[12.5px] font-medium text-slate-400 dark:text-slate-500 tabular-nums pointer-events-none">
                {videoDescription.length}/500
              </span>
            </div>

            {/* Location + Who can see this? */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0 min-h-[58px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500 transition-colors">
                <MapPin className="w-[18px] h-[18px] text-[#5A6577] dark:text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={videoLocation}
                  onChange={(e) => setVideoLocation(e.target.value)}
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  placeholder="Add location"
                  className="flex-1 min-w-0 w-full text-[14px] font-medium bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-[14px] placeholder:font-medium placeholder:text-slate-700 dark:placeholder:text-slate-300 focus:outline-none"
                />
              </div>
              <div className="relative min-w-0 min-h-[58px] flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500 transition-colors">
                <Users className="w-[18px] h-[18px] text-[#5A6577] dark:text-slate-400 shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[11.5px] font-medium leading-tight text-slate-500 dark:text-slate-400 truncate">
                    Who can see this?
                  </span>
                  <span className="block text-[14px] font-semibold leading-tight text-slate-900 dark:text-white truncate mt-0.5">
                    {videoAudience}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <select
                  aria-label="Who can see this?"
                  value={videoAudience}
                  onChange={(e) => setVideoAudience(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                >
                  {AUDIENCE_OPTIONS.map((option) => (
                    <option key={option} value={option} className="bg-white dark:bg-slate-900">
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-1.5 py-1.5">
              <Hash className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
              <input
                type="text"
                value={videoTags}
                onChange={(e) => setVideoTags(e.target.value)}
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                placeholder="Video, Demo, Engineering"
                className="flex-1 text-[14px] font-medium bg-transparent text-slate-800 dark:text-slate-200 placeholder:text-[14px] placeholder:font-medium placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full text-[14.5px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canPublishVideo}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-[14.5px] font-semibold shadow-md shadow-indigo-600/20 transition-all active:scale-95 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Post Video</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. PHOTO COMPOSER INTERFACE (Compact Gallery Lightbox · Indigo-Violet Accent)
  // =========================================================================
  if (mode === 'photo') {
    const activeFilterObj =
      PHOTO_FILTERS.find((f) => f.id === photoFilter) || PHOTO_FILTERS[0];
    const canPublishPhoto = Boolean(photoUrl.trim() || photoCaption.trim());
    const isPresetPhoto = PHOTO_GALLERY_PRESETS.some((preset) => preset.url === photoUrl);
    const hasCustomPhoto = Boolean(photoUrl.trim() && !isPresetPhoto);
    const visiblePhotoPicks = showAllPhotoPicks
      ? PHOTO_GALLERY_PRESETS
      : PHOTO_GALLERY_PRESETS.slice(0, 4);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2.5 animate-in fade-in duration-150">
        <div className="absolute inset-0" onClick={onClose} />

        <div className="relative z-10 w-full max-w-[426px] bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl border border-indigo-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[93vh]">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-4 py-3.5 bg-gradient-to-r from-indigo-50/90 via-violet-50/40 to-white dark:from-indigo-950/35 dark:via-slate-900 dark:to-slate-900 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              aria-label="Back from Share Photo"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 flex items-center justify-center shrink-0">
                <Camera className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-slate-900 dark:text-white text-[18.5px] tracking-[-0.015em] font-display leading-tight">
                  Share a Photo
                </h2>
                <p className="text-[13px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  Upload a snapshot, add a caption, and share with your community
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handlePublish} className="overflow-y-auto no-scrollbar px-4 py-3.5 space-y-3.5 flex-1">
            <input
              ref={photoFileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoFileChange}
              className="hidden"
            />

            {/* Custom Uploaded Photo Preview OR Dropzone */}
            {hasCustomPhoto ? (
              <div className="space-y-2.5">
                <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 aspect-[16/10] flex items-center justify-center">
                  <img
                    src={photoUrl}
                    alt="Selected photo preview"
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-all duration-200 ${activeFilterObj.css}`}
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white cursor-pointer"
                    title="Change photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Visual Filter Bar */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                    <Sliders className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    Look:
                  </span>
                  {PHOTO_FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPhotoFilter(f.id)}
                      className={`px-2.5 py-1 rounded-full text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        photoFilter === f.id
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl border-2 border-dashed border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/15 px-4 py-5 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 flex items-center justify-center mx-auto">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-slate-900 dark:text-slate-100 leading-snug">
                    Add a photo from your device
                  </p>
                  <div className="flex items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => photoFileInputRef.current?.click()}
                      className="px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-[14px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 active:scale-95"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPhotoUrlInput((prev) => !prev)}
                      className="px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-[14px] font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <Link2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      <span>Image URL</span>
                    </button>
                  </div>
                </div>

                {showPhotoUrlInput && (
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={photoUrlDraft}
                      onChange={(e) => setPhotoUrlDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && photoUrlDraft.trim()) {
                          e.preventDefault();
                          setPhotoUrl(photoUrlDraft.trim());
                          setShowPhotoUrlInput(false);
                        }
                      }}
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      placeholder="https://example.com/photo.jpg"
                      className="flex-1 min-w-0 text-[14px] placeholder:text-[14px] bg-slate-50 dark:bg-slate-800 px-3.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      disabled={!photoUrlDraft.trim()}
                      onClick={() => {
                        if (!photoUrlDraft.trim()) return;
                        setPhotoUrl(photoUrlDraft.trim());
                        setShowPhotoUrlInput(false);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[13.5px] font-semibold disabled:opacity-45 cursor-pointer shrink-0"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Quick Gallery Picks */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white">
                  Quick gallery picks
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllPhotoPicks((prev) => !prev)}
                  className="inline-flex items-center gap-0.5 text-[13.5px] font-semibold text-slate-900 dark:text-white hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer transition-colors"
                >
                  <span>{showAllPhotoPicks ? 'Show less' : 'See all'}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${showAllPhotoPicks ? 'rotate-90' : ''}`}
                  />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {visiblePhotoPicks.map((preset) => {
                  const isSelected = photoUrl === preset.url;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPhotoUrl(isSelected ? '' : preset.url)}
                      title={preset.label}
                      className={`group relative rounded-[13px] aspect-square transition-all cursor-pointer ${
                        isSelected
                          ? 'p-[2px] border-2 border-indigo-600 dark:border-indigo-400 shadow-xs'
                          : 'border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400'
                      }`}
                    >
                      <div className="relative w-full h-full rounded-[10px] overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={preset.url}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-indigo-600 text-white border-[1.5px] border-white flex items-center justify-center shadow-sm">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Caption Box with Pencil Icon & Character Counter */}
            <div className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500 transition-colors px-3.5 py-3">
              <div className="flex items-start gap-2.5">
                <Pencil className="w-4.5 h-4.5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                <textarea
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value.slice(0, 500))}
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  placeholder="Write a caption for your photo..."
                  maxLength={500}
                  rows={2}
                  className="w-full min-h-[72px] resize-none bg-transparent text-[14.5px] font-normal text-slate-900 dark:text-slate-100 placeholder:text-[14.5px] placeholder:text-slate-400 focus:outline-none pb-4 leading-relaxed"
                />
              </div>
              <span className="absolute bottom-2.5 right-3.5 text-[12.5px] font-medium text-slate-400 dark:text-slate-500 tabular-nums pointer-events-none">
                {photoCaption.length}/500
              </span>
            </div>

            {/* Location + Who can see this? */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0 min-h-[58px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500 transition-colors">
                <MapPin className="w-[18px] h-[18px] text-[#5A6577] dark:text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={photoLocation}
                  onChange={(e) => setPhotoLocation(e.target.value)}
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  placeholder="Add location"
                  className="flex-1 min-w-0 w-full text-[14px] font-medium bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-[14px] placeholder:font-medium placeholder:text-slate-700 dark:placeholder:text-slate-300 focus:outline-none"
                />
              </div>
              <div className="relative min-w-0 min-h-[58px] flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500 transition-colors">
                <Users className="w-[18px] h-[18px] text-[#5A6577] dark:text-slate-400 shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[11.5px] font-medium leading-tight text-slate-500 dark:text-slate-400 truncate">
                    Who can see this?
                  </span>
                  <span className="block text-[14px] font-semibold leading-tight text-slate-900 dark:text-white truncate mt-0.5">
                    {photoAudience}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <select
                  aria-label="Who can see this?"
                  value={photoAudience}
                  onChange={(e) => setPhotoAudience(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                >
                  {AUDIENCE_OPTIONS.map((option) => (
                    <option key={option} value={option} className="bg-white dark:bg-slate-900">
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-1.5 py-1.5">
              <Hash className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
              <input
                type="text"
                value={photoTags}
                onChange={(e) => setPhotoTags(e.target.value)}
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                placeholder="Photography, Lab, BuildInPublic"
                className="flex-1 text-[14px] font-medium bg-transparent text-slate-800 dark:text-slate-200 placeholder:text-[14px] placeholder:font-medium placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full text-[14.5px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canPublishPhoto}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-[14.5px] font-semibold shadow-md shadow-indigo-600/20 transition-all active:scale-95 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Post Photo</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. STORY INTERFACE (Parallel to Photo & Video Style · Enlarged Bars)
  // =========================================================================
  if (mode === 'story') {
    const activeCat =
      STORY_CATEGORIES.find((c) => c.id === storyCategory) || STORY_CATEGORIES[0];
    const ActiveCatIcon = activeCat.icon;
    const canPublishStory = Boolean(
      storyCoverUrl.trim() || storyHeadline.trim() || storyBody.trim()
    );
    const isPresetStoryCover = STORY_COVER_PRESETS.some((preset) => preset.url === storyCoverUrl);
    const hasCustomStoryCover = Boolean(storyCoverUrl.trim() && !isPresetStoryCover);
    const visibleStoryCovers = showAllStoryCovers
      ? STORY_COVER_PRESETS
      : STORY_COVER_PRESETS.slice(0, 4);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2.5 animate-in fade-in duration-150">
        <div className="absolute inset-0" onClick={onClose} />

        <div className="relative z-10 w-full max-w-[426px] bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl border border-indigo-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[93vh]">
          {/* Header parallel to Photo & Video */}
          <div className="flex items-center gap-2.5 px-4 py-3.5 bg-gradient-to-r from-indigo-50/90 via-violet-50/40 to-white dark:from-indigo-950/35 dark:via-slate-900 dark:to-slate-900 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              aria-label="Back from Story"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Flame className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-slate-900 dark:text-white text-[15px] leading-tight">
                  Story
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  Add a cover moment, choose a story type, and share your win
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handlePublish} className="overflow-y-auto no-scrollbar px-4 py-3.5 space-y-3.5 flex-1">
            <input
              ref={storyFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleStoryCoverChange}
              className="hidden"
            />

            {/* Custom Story Cover Preview OR Dropzone */}
            {hasCustomStoryCover ? (
              <div className="space-y-2.5">
                <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 aspect-[16/10] flex items-center justify-center">
                  <img
                    src={storyCoverUrl}
                    alt="Story cover preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[11px] font-bold flex items-center gap-1 shadow-sm">
                    <ActiveCatIcon className="w-3 h-3" />
                    <span>{activeCat.label}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStoryCoverUrl('')}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white cursor-pointer"
                    title="Change cover image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl border-2 border-dashed border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/15 px-4 py-5 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <p className="text-[14px] font-bold text-slate-800 dark:text-slate-100 leading-snug">
                    Add a story cover from your device
                  </p>
                  <div className="flex items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => storyFileInputRef.current?.click()}
                      className="px-4.5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-[13px] font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 active:scale-95"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Cover</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowStoryUrlInput((prev) => !prev)}
                      className="px-4.5 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[13px] font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <Link2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      <span>Cover URL</span>
                    </button>
                  </div>
                </div>

                {showStoryUrlInput && (
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={storyCoverUrlDraft}
                      onChange={(e) => setStoryCoverUrlDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && storyCoverUrlDraft.trim()) {
                          e.preventDefault();
                          setStoryCoverUrl(storyCoverUrlDraft.trim());
                          setShowStoryUrlInput(false);
                        }
                      }}
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      placeholder="https://example.com/story-cover.jpg"
                      className="flex-1 min-w-0 text-[14px] placeholder:text-[14px] bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      disabled={!storyCoverUrlDraft.trim()}
                      onClick={() => {
                        if (!storyCoverUrlDraft.trim()) return;
                        setStoryCoverUrl(storyCoverUrlDraft.trim());
                        setShowStoryUrlInput(false);
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[13px] font-semibold disabled:opacity-45 cursor-pointer shrink-0"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Quick Story Covers parallel to Quick gallery picks */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-bold text-slate-800 dark:text-slate-100">
                  Quick story covers
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllStoryCovers((prev) => !prev)}
                  className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer"
                >
                  <span>{showAllStoryCovers ? 'Show less' : 'See all'}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${showAllStoryCovers ? 'rotate-90' : ''}`}
                  />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {visibleStoryCovers.map((preset) => {
                  const isSelected = storyCoverUrl === preset.url;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setStoryCoverUrl(isSelected ? '' : preset.url)}
                      title={preset.label}
                      className={`group relative rounded-[13px] aspect-square transition-all cursor-pointer ${
                        isSelected
                          ? 'p-[2px] border-2 border-indigo-600 dark:border-indigo-400 shadow-xs'
                          : 'border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400'
                      }`}
                    >
                      <div className="relative w-full h-full rounded-[10px] overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={preset.url}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-indigo-600 text-white border-[1.5px] border-white flex items-center justify-center shadow-sm">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Enlarged Story Type Pill Bar */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                <Flame className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Type:
              </span>
              {STORY_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = storyCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setStoryCategory(cat.id);
                      setStoryTags(cat.defaultTags);
                    }}
                    className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Enlarged Headline Bar */}
            <input
              type="text"
              value={storyHeadline}
              onChange={(e) => setStoryHeadline(e.target.value)}
              data-nest-modal-field="14"
              data-create-nest-placeholder="14"
              placeholder={activeCat.headlinePlaceholder}
              className="w-full min-h-[48px] bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3.5 py-3 text-[14px] font-semibold text-slate-900 dark:text-slate-100 placeholder:text-[14px] placeholder:font-normal placeholder-slate-400 border border-slate-200/80 dark:border-slate-800 focus:outline-none focus:border-indigo-500"
            />

            {/* Story Narrative Box parallel to Photo & Video Caption Box */}
            <div className="relative rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500 transition-colors px-3.5 py-3">
              <div className="flex items-start gap-2.5">
                <Pencil className="w-4.5 h-4.5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                <textarea
                  value={storyBody}
                  onChange={(e) => setStoryBody(e.target.value.slice(0, 500))}
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  placeholder={activeCat.bodyPlaceholder}
                  maxLength={500}
                  rows={2}
                  className="w-full min-h-[68px] resize-none bg-transparent text-[14px] text-slate-900 dark:text-slate-100 placeholder:text-[14px] placeholder-slate-400 focus:outline-none pb-3.5 leading-relaxed"
                />
              </div>
              <span className="absolute bottom-2.5 right-3.5 text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums pointer-events-none">
                {storyBody.length}/500
              </span>
            </div>

            {/* Parallel 2-Column Row: Milestone + Who can see this? */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0 min-h-[52px] flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500">
                <Trophy className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <input
                  type="text"
                  value={storyMilestone}
                  onChange={(e) => setStoryMilestone(e.target.value)}
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  placeholder={activeCat.milestonePlaceholder}
                  className="flex-1 min-w-0 w-full text-[14px] bg-transparent text-slate-800 dark:text-slate-200 placeholder:text-[14px] placeholder-slate-400 focus:outline-none"
                />
              </div>
              <div className="relative min-w-0 min-h-[52px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500">
                <Users className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[12px] leading-tight text-slate-400 dark:text-slate-500">
                    Who can see this?
                  </span>
                  <span className="block text-[14px] font-medium leading-tight text-slate-800 dark:text-slate-100 truncate mt-0.5">
                    {storyAudience}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <select
                  aria-label="Who can see this?"
                  value={storyAudience}
                  onChange={(e) => setStoryAudience(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                >
                  {AUDIENCE_OPTIONS.map((option) => (
                    <option key={option} value={option} className="bg-white dark:bg-slate-900">
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Enlarged Demo / Repo Link Bar */}
            <div className="min-w-0 min-h-[48px] flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 focus-within:border-indigo-500">
              <Link2 className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <input
                type="url"
                value={storyLink}
                onChange={(e) => setStoryLink(e.target.value)}
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                placeholder="Demo / repo link (optional)"
                className="flex-1 min-w-0 w-full text-[14px] bg-transparent text-slate-800 dark:text-slate-200 placeholder:text-[14px] placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Bottom Tags Row parallel to Photo & Video */}
            <div className="flex items-center gap-2.5 px-1.5 py-1.5">
              <Hash className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <input
                type="text"
                value={storyTags}
                onChange={(e) => setStoryTags(e.target.value)}
                data-nest-modal-field="14"
                data-create-nest-placeholder="14"
                placeholder="Tags (Story, BuildInPublic, DemoDay)"
                className="flex-1 text-[14px] bg-transparent text-slate-700 dark:text-slate-300 placeholder:text-[14px] placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Footer parallel to Photo & Video */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full text-[13px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canPublishStory}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-[13px] font-bold shadow-md shadow-indigo-600/20 transition-all active:scale-95 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Post Story</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. STANDARD TEXT POST COMPOSER (Quick Thought + Mode Switchers)
  // =========================================================================
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 animate-in fade-in duration-150">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col font-sans">
        {/* Modal Header */}
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Back from Create a Post"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-[19px] font-bold tracking-tight text-slate-900 dark:text-white font-display leading-tight">
              Create a Post
            </h2>
          </div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handlePublish} className="p-5 flex flex-col gap-4">
          {/* Author Row */}
          <div className="flex items-center gap-3">
            <img
              src={CURRENT_USER.avatar}
              alt={CURRENT_USER.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20"
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-900 dark:text-white text-[14.5px]">
                {CURRENT_USER.name}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={selectedCommunity}
                  onChange={(e) => setSelectedCommunity(e.target.value)}
                  data-nest-modal-field="13"
                  className="text-[13px] text-slate-900 dark:text-white bg-slate-100/90 dark:bg-slate-800/80 font-medium px-2.5 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-800 focus:outline-none cursor-pointer"
                >
                  {COMMUNITIES.map((c) => (
                    <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Content Textarea */}
          <textarea
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            data-nest-modal-field="14"
            data-create-nest-placeholder="14"
            placeholder="What's happening in your engineering orbit? Share insights, architecture patterns, or quick updates..."
            rows={4}
            className="w-full resize-none bg-[#F8FAFC] dark:bg-slate-800/70 rounded-2xl px-4 py-3 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200/80 dark:border-slate-800 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 leading-relaxed transition-colors"
            autoFocus
          />

          {/* Tags row */}
          <div className="flex items-center gap-2 px-1">
            <Hash className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={postTags}
              onChange={(e) => setPostTags(e.target.value)}
              data-nest-modal-field="14"
              data-create-nest-placeholder="14"
              placeholder="Tags separated by commas (e.g. AI, CUDA, Hardware)"
              className="flex-1 text-[14px] bg-transparent text-slate-700 dark:text-slate-300 placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          {/* Action Row with Direct Switchers to Dedicated Photo / Video Interfaces */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex-wrap">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMode('photo')}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13.5px] font-medium text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-800 hover:text-sky-600 transition-colors cursor-pointer"
                title="Switch to Photo composer"
              >
                <ImageIcon className="w-4 h-4 text-sky-500" />
                <span>Photo</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('video')}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13.5px] font-medium text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-600 transition-colors cursor-pointer"
                title="Switch to Video composer"
              >
                <Video className="w-4 h-4 text-emerald-500" />
                <span>Video</span>
              </button>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-[14px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!postContent.trim()}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-[14px] font-semibold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Publish</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
