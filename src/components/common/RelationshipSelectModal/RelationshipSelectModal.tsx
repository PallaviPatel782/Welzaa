import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TouchableWithoutFeedback,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { theme } from '../../../config/theme';

export const RELATIONSHIP_OPTIONS: string[] = [
  'Mother',
  'Father',
  'Legal Guardian',
  'Stepparent',
  'Grandparent',
  'Foster Parent',
  'Other',
];

export interface RelationshipSelectModalProps {
  visible: boolean;
  selectedRelationship?: string;
  onSelect: (relationship: string) => void;
  onClose: () => void;
  options?: string[];
  title?: string;
  contentStyle?: StyleProp<ViewStyle>;
}

export const RelationshipSelectModal: React.FC<RelationshipSelectModalProps> = ({
  visible,
  selectedRelationship,
  onSelect,
  onClose,
  options = RELATIONSHIP_OPTIONS,
  title = 'Select Relationship',
  contentStyle,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.modalContent, contentStyle]}>
              <Text style={styles.modalTitle}>{title}</Text>
              <FlatList
                data={options}
                keyExtractor={(item) => item}
                renderItem={({ item }) => {
                  const isSelected = selectedRelationship === item;
                  return (
                    <TouchableOpacity
                      style={styles.optionItem}
                      activeOpacity={0.7}
                      onPress={() => {
                        onSelect(item);
                        onClose();
                      }}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          isSelected && styles.selectedOptionText,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlayModal,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxHeight: 380,
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    paddingVertical: 12,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.black,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderGray,
  },
  optionItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  optionText: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.black,
  },
  selectedOptionText: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.purple,
  },
});
