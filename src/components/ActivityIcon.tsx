'use client';

import {
  Phone,
  Calendar,
  Mail,
  CheckSquare,
  Clock,
  Coffee,
} from 'lucide-react';
import { ACTIVITY_TYPES, type ActivityType } from '@/types';

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Phone,
  Calendar,
  Mail,
  CheckSquare,
  Clock,
  Coffee,
};

interface ActivityIconProps {
  type: string;
  size?: number;
  showBg?: boolean;
}

export default function ActivityIcon({ type, size = 16, showBg = true }: ActivityIconProps) {
  const config = ACTIVITY_TYPES[type as ActivityType] || ACTIVITY_TYPES.task;
  const Icon = iconMap[config.icon] || CheckSquare;

  if (!showBg) {
    return <Icon size={size} className={config.color} />;
  }

  return (
    <div className={`${config.bgColor} ${config.color} rounded-lg p-1.5 inline-flex items-center justify-center`}>
      <Icon size={size} />
    </div>
  );
}
