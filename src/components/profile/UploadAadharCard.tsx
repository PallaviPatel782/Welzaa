import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Modal,
  StatusBar,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { AppText } from '../common';
import { theme } from '../../config/theme';
import IdCardIconSvg from '../../assets/icons/idCardIcon.svg';
import UploadIconSvg from '../../assets/icons/uploadIcon.svg';
import useAuthStore from '../../store/useAuthStore';

interface UploadAadharCardProps {
  imageUri?: string | null;
  onImageChange?: (uri: string) => void;
  onUploadPress?: () => void;
}

export const UploadAadharCard: React.FC<UploadAadharCardProps> = ({
  imageUri,
  onImageChange,
  onUploadPress,
}) => {
  const insets = useSafeAreaInsets();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const accessToken = useAuthStore(state => state.accessToken);

  const imageSource = React.useMemo(() => {
    if (!imageUri) return null;
    const isRemote =
      imageUri.startsWith('http://') || imageUri.startsWith('https://');
    if (isRemote) {
      return {
        uri: imageUri,
        headers: accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : undefined,
      };
    }
    return { uri: imageUri };
  }, [imageUri, accessToken]);

  const handleSelectImage = async () => {
    if (onUploadPress) {
      onUploadPress();
      return;
    }

    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1000,
        maxHeight: 1000,
        selectionLimit: 1,
      });

      if (result.assets && result.assets.length > 0 && result.assets[0].uri) {
        if (onImageChange) {
          onImageChange(result.assets[0].uri);
        }
      }
    } catch (error) {
      console.log('Aadhar image picker error:', error);
    }
  };

  const handleCardPress = () => {
    if (imageSource) {
      setIsPreviewOpen(true);
    } else {
      handleSelectImage();
    }
  };

  return (
    <View style={styles.container}>
      <AppText style={styles.label}>Aadhar Card</AppText>
      <TouchableOpacity
        style={[styles.cardBox, imageUri ? styles.cardBoxSelected : null]}
        activeOpacity={0.85}
        onPress={handleCardPress}
      >
        <View style={styles.leftSection}>
          {imageSource ? (
            <Image source={imageSource} style={styles.thumbnail} />
          ) : (
            <IdCardIconSvg width={22} height={22} color={theme.colors.dark} />
          )}
          <View style={styles.textColumn}>
            <AppText style={styles.titleText}>Aadhar Card</AppText>
            <AppText style={styles.subtext}>
              {imageUri
                ? 'Front side uploaded (Tap to view)'
                : 'Upload front side'}
            </AppText>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.uploadButton, imageUri ? styles.uploadedButton : null]}
          activeOpacity={0.8}
          onPress={handleSelectImage}
        >
          <UploadIconSvg
            width={14}
            height={14}
            color={
              imageUri
                ? theme.colors.badgeGreenText
                : theme.colors.amberDarkText
            }
          />
          <AppText
            style={[styles.uploadText, imageUri ? styles.uploadedText : null]}
          >
            {imageUri ? 'Change' : 'Upload'}
          </AppText>
        </TouchableOpacity>
      </TouchableOpacity>

      <Modal
        visible={isPreviewOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsPreviewOpen(false)}
        statusBarTranslucent={true}
      >
        <StatusBar barStyle="light-content" />
        <View
          style={[
            styles.modalBackdrop,
            {
              paddingTop: Math.max(insets.top, 24) + 12,
              paddingBottom: Math.max(insets.bottom, 16) + 12,
            },
          ]}
        >
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleContainer}>
              <AppText style={styles.modalTitle}>Aadhar Card</AppText>
              <AppText style={styles.modalSubtitle}>Front side view</AppText>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              activeOpacity={0.7}
              onPress={() => setIsPreviewOpen(false)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <AppText style={styles.closeButtonText}>✕</AppText>
            </TouchableOpacity>
          </View>
          <TouchableWithoutFeedback onPress={() => setIsPreviewOpen(false)}>
            <View style={styles.imageContainer}>
              {imageSource && (
                <TouchableWithoutFeedback>
                  <Image
                    source={imageSource}
                    style={styles.enlargedImage}
                    resizeMode="contain"
                  />
                </TouchableWithoutFeedback>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontFamily: theme.fonts.semibold,
    fontSize: 11,
    color: theme.colors.greenIcon,
    marginBottom: 4,
  },
  cardBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 58,
    backgroundColor: theme.colors.white,
  },
  cardBoxSelected: {
    borderColor: theme.colors.green,
    backgroundColor: theme.colors.softSage,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  thumbnail: {
    width: 36,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.dividerBorder,
  },
  textColumn: {
    justifyContent: 'center',
  },
  titleText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 13,
    color: theme.colors.dark,
  },
  subtext: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: theme.colors.gray,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.amberStar,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  uploadedButton: {
    backgroundColor: theme.colors.green,
  },
  uploadText: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: theme.colors.amberDarkText,
  },
  uploadedText: {
    color: theme.colors.badgeGreenText,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: theme.colors.blackAlpha95,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    zIndex: 10,
  },
  modalTitleContainer: {
    flex: 1,
  },
  modalTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.white,
  },
  modalSubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.timeGray,
    marginTop: 2,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.whiteAlpha20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  closeButtonText: {
    fontSize: 16,
    color: theme.colors.white,
    fontFamily: theme.fonts.bold,
    lineHeight: 18,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  enlargedImage: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
  },
});
