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
      ? 'w-9 h-9 rounded-[12px]'
      : size === 'lg'
        ? 'w-12 h-12 rounded-[16px]'
        : 'w-11 h-11 rounded-[14px]';

  const glyphSizeClass =
    size === 'sm' ? 'w-[18px] h-[18px]' : size === 'lg' ? 'w-6 h-6' : 'w-[22px] h-[22px]';

  const key = (icon || '').trim();

  const renderGlyph = () => {
    const purpleClass = `${glyphSizeClass} text-[#5B35F8] dark:text-[#9D78FF] stroke-[1.9]`;
    const emeraldClass = `${glyphSizeClass} text-[#15803D] dark:text-emerald-400 stroke-[2]`;

    switch (key) {
      case '🏆':
        return <Award className={purpleClass} />;
      case '🌟':
      case '☀️':
        return <Sun className={purpleClass} />;
      case '🌿':
      case '🪴':
      case '🌱':
      case '🍅':
        return <Sprout className={emeraldClass} />;
      case '☕':
        return <Coffee className={purpleClass} />;
      case '📜':
        return <ScrollText className={purpleClass} />;
      case '🚀':
        return <Rocket className={purpleClass} />;
      case '🎓':
        return <GraduationCap className={purpleClass} />;
      case '🌐':
      case '🌍':
        return <Globe className={purpleClass} />;
      case '⚡':
        return <Zap className={purpleClass} />;
      case '💡':
        return <Lightbulb className={purpleClass} />;
      case '🤖':
        return <Bot className={purpleClass} />;
      case '🛡️':
        return <Shield className={purpleClass} />;
      case '🎯':
        return <Target className={purpleClass} />;
      case '⭐':
        return <Star className={purpleClass} />;
      case '🏅':
      case '🎖️':
        return <Medal className={purpleClass} />;
      case '🎨':
        return <Palette className={purpleClass} />;
      case '🎧':
        return <Headphones className={purpleClass} />;
      case '📻':
        return <Radio className={purpleClass} />;
      case '🛰️':
        return <Satellite className={purpleClass} />;
      case '⌨️':
        return <Keyboard className={purpleClass} />;
      case '⛰️':
        return <Mountain className={purpleClass} />;
      case '🕰️':
        return <Clock className={purpleClass} />;
      case '🔭':
        return <Telescope className={purpleClass} />;
      case '🍞':
        return <Flame className={purpleClass} />;
      default:
        return <Sparkles className={purpleClass} />;
    }
  };

  return (
    <div
      className={`${containerSizeClass} bg-[#F2EFFF] dark:bg-violet-950/65 flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      {renderGlyph()}
    </div>
  );
};
