import React from 'react';
import roboticsServerAvatar from '../assets/images/robotics_server_avatar_1791485923118.jpg';
import startupServerAvatar from '../assets/images/startup_server_avatar_1791485940370.jpg';
import alpineExplorersAvatar from '../assets/images/alpine_explorers_avatar_1794780880243.jpg';

export interface ServerAvatarProps {
  name?: string;
  avatar?: string;
  community?: { name: string; avatar?: string };
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'rounded' | 'circle' | 'squircle';
  className?: string;
  isOnline?: boolean;
}

/**
 * Some bundled Nest badge illustrations have a circular emblem framed by white/light
 * square corners. When rendered in a slightly-rounded square preview (or even circle),
 * gently scaling inside an overflow-hidden frame fills every corner cleanly edge-to-edge
 * so no Nest preview ever looks circular.
 */
export function getServerAvatarImageScaleClass(
  src?: string,
  shape: 'rounded' | 'circle' | 'squircle' = 'rounded'
): string {
  if (!src) return '';
  const lower = src.toLowerCase();

  if (src === roboticsServerAvatar || lower.includes('robotics_server_avatar')) {
    return shape === 'circle' ? 'scale-[1.12]' : 'scale-[1.44]';
  }
  if (src === startupServerAvatar || lower.includes('startup_server_avatar')) {
    return shape === 'circle' ? 'scale-[1.18]' : 'scale-[1.54]';
  }
  if (src === alpineExplorersAvatar || lower.includes('alpine_explorers_avatar')) {
    return shape === 'circle' ? 'scale-[1.06]' : 'scale-[1.46]';
  }
  return '';
}

export const ServerAvatar: React.FC<ServerAvatarProps> = ({
  name,
  avatar,
  community,
  size = 'md',
  shape = 'rounded',
  className = '',
  isOnline = false,
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);
  const finalName = name || community?.name || '';
  const finalAvatar = avatar || community?.avatar;

  React.useEffect(() => {
    setImgFailed(false);
  }, [finalAvatar]);

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl',
  };

  const roundedRadiusBySize = {
    xs: 'rounded-[6px]',
    sm: 'rounded-[8px]',
    md: 'rounded-[9px]',
    lg: 'rounded-[10px]',
    xl: 'rounded-[12px]',
  };

  const shapeClass =
    shape === 'circle'
      ? 'rounded-full'
      : shape === 'squircle'
      ? 'rounded-[14px]'
      : roundedRadiusBySize[size];

  const initial = finalName ? finalName.charAt(0).toUpperCase() : '?';
  const imgScaleClass = getServerAvatarImageScaleClass(finalAvatar, shape);

  return (
    <div className={`relative shrink-0 ${sizeClasses[size]} ${className}`}>
      <div className={`w-full h-full overflow-hidden shadow-sm ${shapeClass}`}>
        {finalAvatar && !imgFailed ? (
          <img
            src={finalAvatar}
            alt={finalName}
            decoding="async"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${imgScaleClass}`}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-bold bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
            {initial}
          </div>
        )}
      </div>

      {isOnline && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
      )}
    </div>
  );
};
