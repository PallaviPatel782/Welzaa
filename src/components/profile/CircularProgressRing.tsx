import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AvatarProgressRingSvg } from '../../assets/icons';

interface CircularProgressRingProps {
  size?: number;
  strokeWidth?: number;
  progress?: number;
  strokeColor?: string;
  trackColor?: string;
}

export const CircularProgressRing: React.FC<CircularProgressRingProps> = ({
  size = 82,
}) => {
  return (
    <View style={[styles.container, { width: size, height: size }]} pointerEvents="none">
      <AvatarProgressRingSvg width={size} height={size} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
