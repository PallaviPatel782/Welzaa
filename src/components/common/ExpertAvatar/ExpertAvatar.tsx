import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { AppFastImage } from '../AppFastImage';
import { AppText } from '../AppText';
import { theme } from '../../../config/theme';
import { getExpertInitials, resolveRemoteImageUrl } from '../../../utils/formatters';

export interface ExpertAvatarProps {
  uri?: string | null;
  name?: string | null;
  AvatarComponent?: React.FC<any> | null;
  size?: number;
  width?: number;
  height?: number;
  borderRadius?: number;
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
}

export const ExpertAvatar: React.FC<ExpertAvatarProps> = ({
  uri,
  name,
  AvatarComponent,
  size = 52,
  width,
  height,
  borderRadius,
  fontSize,
  style,
}) => {
  const finalWidth = width ?? size;
  const finalHeight = height ?? size;
  const finalRadius = borderRadius ?? Math.round(Math.min(finalWidth, finalHeight) / 2);
  const finalFontSize =
    fontSize ?? Math.max(16, Math.round(Math.min(finalWidth, finalHeight) * 0.36));

  const resolvedUri = useMemo(() => resolveRemoteImageUrl(uri), [uri]);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [resolvedUri]);

  const initials = useMemo(() => getExpertInitials(name), [name]);

  const boxStyle: ViewStyle = {
    width: finalWidth,
    height: finalHeight,
    borderRadius: finalRadius,
  };

  if (resolvedUri && !imageError) {
    return (
      <View style={[styles.container, boxStyle, style]}>
        <AppFastImage
          source={{ uri: resolvedUri }}
          style={{ width: finalWidth, height: finalHeight }}
          resizeMode="cover"
          onError={() => setImageError(true)}
        />
      </View>
    );
  }

  if (AvatarComponent && typeof AvatarComponent === 'function') {
    return (
      <View style={[styles.container, boxStyle, style]}>
        <AvatarComponent width={finalWidth} height={finalHeight} />
      </View>
    );
  }

  return (
    <View style={[styles.placeholder, boxStyle, style]}>
      <AppText style={[styles.initialsText, { fontSize: finalFontSize }]}>
        {initials}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: theme.colors.purpleBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    overflow: 'hidden',
    backgroundColor: theme.colors.purpleBg,
    borderWidth: 1,
    borderColor: theme.colors.avatarBorderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.purple,
    letterSpacing: 0.5,
  },
});
