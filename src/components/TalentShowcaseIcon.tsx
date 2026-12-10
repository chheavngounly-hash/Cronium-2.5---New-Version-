import React from 'react';
import {
  Award,
  Sun,
  Sprout,
  Coffee,
  Rocket,
  GraduationCap,
  ScrollText,
  Globe,
  Zap,
  Lightbulb,
  Bot,
  Shield,
  Target,
  Star,
  Medal,
  Palette,
  Headphones,
  Radio,
  Satellite,
  Keyboard,
  Mountain,
  Clock,
  Telescope,
  Flame,
  Sparkles,
} from 'lucide-react';

export interface TalentShowcaseIconOption {
  value: string;
  label: string;
}

export const TALENT_SHOWCASE_ICON_OPTIONS: TalentShowcaseIconOption[] = [
  { value: '🏆', label: 'Award' },
  { value: '🌟', label: 'Innovator' },
  { value: '🌿', label: 'Botanical / Hardware' },
  { value: '☕', label: 'Lifestyle / Craft' },
  { value: '📜', label: 'Paper / Patent' },
  { value: '🚀', label: 'Launch' },
  { value: '🎓', label: 'Academic' },
  { value: '🌐', label: 'Global' },
  { value: '⚡', label: 'Performance' },
  { value: '💡', label: 'Invention' },
  { value: '🤖', label: 'AI / Robotics' },
  { value: '🛡️', label: 'Security' },
];

interface TalentShowcaseIconProps {
  icon?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const TalentShowcaseIcon: React.FC<TalentShowcaseIconProps> = ({
  icon = '🏆',
  size = 'md',
  className = '',
}) => {
  const containerSizeClass =
    size === 'sm'
      ? 'w-6 h-6'
      : size === 'lg'
        ? 'w-8 h-8'
        : 'w-7 h-7';

  const glyphSizeClass =
    size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-6 h-6' : 'w-[22px] h-[22px]';

  const key = (icon || '').trim();

  const renderGlyph = () => {
    const iconClass = `${glyphSizeClass} text-slate-500 dark:text-slate-400 stroke-[1.9]`;

    switch (key) {
      case '🏆':
        return <Award className={iconClass} />;
      case '🌟':
      case '☀️':
        return <Sun className={iconClass} />;
      case '🌿':
      case '🪴':
      case '🌱':
      case '🍅':
        return <Sprout className={iconClass} />;
      case '☕':
        return <Coffee className={iconClass} />;
      case '📜':
        return <ScrollText className={iconClass} />;
      case '🚀':
        return <Rocket className={iconClass} />;
      case '🎓':
        return <GraduationCap className={iconClass} />;
      case '🌐':
      case '🌍':
        return <Globe className={iconClass} />;
      case '⚡':
        return <Zap className={iconClass} />;
      case '💡':
        return <Lightbulb className={iconClass} />;
      case '🤖':
        return <Bot className={iconClass} />;
      case '🛡️':
        return <Shield className={iconClass} />;
      case '🎯':
        return <Target className={iconClass} />;
      case '⭐':
        return <Star className={iconClass} />;
      case '🏅':
      case '🎖️':
        return <Medal className={iconClass} />;
      case '🎨':
        return <Palette className={iconClass} />;
      case '🎧':
        return <Headphones className={iconClass} />;
      case '📻':
        return <Radio className={iconClass} />;
      case '🛰️':
        return <Satellite className={iconClass} />;
      case '⌨️':
        return <Keyboard className={iconClass} />;
      case '⛰️':
        return <Mountain className={iconClass} />;
      case '🕰️':
        return <Clock className={iconClass} />;
      case '🔭':
        return <Telescope className={iconClass} />;
      case '🍞':
        return <Flame className={iconClass} />;
      default:
        return <Sparkles className={iconClass} />;
    }
  };

  return (
    <div
      className={`${containerSizeClass} flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      {renderGlyph()}
    </div>
  );
};
