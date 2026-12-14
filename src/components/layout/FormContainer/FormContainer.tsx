import React, {
  forwardRef,
  useRef,
  useState,
  useEffect,
  useImperativeHandle,
} from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  Platform,
  StyleProp,
  ViewStyle,
  View,
} from 'react-native';
import { styles } from './styles';

export interface FormContainerProps {
  children: React.ReactNode;
  footer?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardVerticalOffset?: number;
  scrollEnabled?: boolean;
  scrollToEndOnKeyboard?: boolean;
  extraScrollHeight?: number;
  refreshControl?: React.ReactElement<any>;
}

export const FormContainer = forwardRef<any, FormContainerProps>(
  (
    {
      children,
      footer,
      style,
      contentContainerStyle,
      keyboardVerticalOffset = Platform.OS === 'ios' ? 0 : 0,
      scrollEnabled = true,
      scrollToEndOnKeyboard = false,
      extraScrollHeight = 24,
      refreshControl,
    },
    ref
  ) => {
    const internalScrollRef = useRef<any>(null);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    useImperativeHandle(ref, () => internalScrollRef.current);

    useEffect(() => {
      const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
      const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

      const showSub = Keyboard.addListener(showEvent, (e) => {
        const height = e.endCoordinates.height;
        setKeyboardHeight(height);
        if (scrollToEndOnKeyboard) {
          setTimeout(() => {
            internalScrollRef.current?.scrollToEnd({ animated: true });
          }, 100);
        }
      });

      const hideSub = Keyboard.addListener(hideEvent, () => {
        setKeyboardHeight(0);
      });

      return () => {
        showSub.remove();
        hideSub.remove();
      };
    }, [scrollToEndOnKeyboard]);

    return (
      <KeyboardAvoidingView
        style={[
          styles.keyboardView,
          style,
          Boolean(footer) && Platform.OS === 'android' && keyboardHeight > 0 && {
            paddingBottom: keyboardHeight,
          },
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <ScrollView
          ref={internalScrollRef}
          style={styles.container}
          contentContainerStyle={[
            styles.scrollContent,
            contentContainerStyle,
            !footer && keyboardHeight > 0 && {
              paddingBottom: extraScrollHeight + keyboardHeight,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          scrollEnabled={scrollEnabled}
          refreshControl={refreshControl}
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        >
          <View style={styles.innerView}>{children}</View>
        </ScrollView>
        {footer}
      </KeyboardAvoidingView>
    );
  }
);

FormContainer.displayName = 'FormContainer';


