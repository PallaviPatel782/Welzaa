import React from 'react';

export const getSessionDoctorAvatar = (
  sessionOrDoctor?: { doctorName?: string; avatarKey?: string; AvatarComponent?: any } | string | null
): React.FC<any> | null => {
  if (!sessionOrDoctor) return null;

  if (typeof sessionOrDoctor === 'object') {
    if (sessionOrDoctor.AvatarComponent && typeof sessionOrDoctor.AvatarComponent === 'function') {
      return sessionOrDoctor.AvatarComponent;
    }
  }

  return null;
};
