import { StyleSheet } from 'react-native';
import { theme } from '../../../../config/theme';

export const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  introText: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.subtextSlate,
    marginBottom: 14,
  },
  fixedBottomContainer: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
    backgroundColor: theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  genderSection: {
    marginTop: 16,
    marginBottom: 20,
  },
  genderTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: theme.colors.black,
    marginBottom: 6,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: theme.colors.white,
  },
  radioCircleSelected: {
    borderColor: theme.colors.purple,
  },
  radioInnerCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.purple,
  },
  radioLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.black,
  },
  radioLabelSelected: {
    fontFamily: theme.fonts.semibold,
    color: theme.colors.black,
  },
});
