import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './types';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { navigationRef } from './navigationRef';
import {
  setMainAppReady,
  consumePendingNotification,
  handleNotificationClick,
} from '../utils/notificationService';
import {
  SosScreen,
  NotificationScreen,
  ExpertDetailScreen,
  WalletScreen,
  AddMoneyScreen,
  TransactionDetailsScreen,
  ReferAFriendScreen,
  PersonalInformationScreen,
  MoodHistoryScreen,
  JournalEntriesScreen,
  NewJournalEntryScreen,
  JournalDetailScreen,
  EditJournalEntryScreen,
  WellnessArticleDetailScreen,
  SendFeedbackScreen,
  FaqScreen,
  AboutUsScreen,
  PrivacyPolicyScreen,
  TermsConditionsScreen,
  DeleteAccountScreen,
  SessionDetailsScreen,
  JoinSessionScreen,
  VideoCallScreen,
  RescheduleSessionScreen,
  CancelSessionScreen,
  RefundPolicyScreen,
  SessionChatScreen,
  BookSessionMarketplaceScreen,
  BookSessionWelzaaInstantScreen,
  SelectTimeSlotScreen,
  ApplyCouponScreen,
  PaymentOptionsScreen,
  SessionBookedScreen,
  GetToKnowYouScreen,
  FindingExpertScreen,
  ManageAddressScreen,
  LeaveReviewScreen,
} from '../screens/main';
import { LocationAccessScreen } from '../screens/auth/locationAccess/LocationAccessScreen';
import { YourConcernsScreen } from '../screens/auth/yourConcerns';
import { ActiveCallOverlay } from '../components/session';
import useAuthStore from '../store/useAuthStore';

const Stack = createNativeStackNavigator<RootStackParamList>();

const WelzaaExpertRedirectScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  useEffect(() => {
    navigation.replace('Main', {
      screen: 'Expert',
      params: {
        viewMode: 'welzaa',
        initialCategory: route.params?.initialCategory,
      },
    });
  }, [navigation, route.params]);

  return null;
};

export const RootNavigator: React.FC = () => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        setMainAppReady(true);
        const pendingNotif = consumePendingNotification();
        if (pendingNotif) {
          handleNotificationClick(pendingNotif);
        }
      }}
    >
      <Stack.Navigator
        initialRouteName={isAuthenticated ? 'Main' : 'Auth'}
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="Main" component={MainTabNavigator} />
        <Stack.Screen name="WelzaaExpert" component={WelzaaExpertRedirectScreen} />
        <Stack.Screen name="YourConcerns">
          {({ navigation }) => (
            <YourConcernsScreen
              onContinue={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Main');
                }
              }}
              onExploreLater={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Main');
                }
              }}
              onBack={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Main');
                }
              }}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="ManageAddress" component={ManageAddressScreen} />
        <Stack.Screen name="LocationAccess" component={LocationAccessScreen} />
        <Stack.Screen name="Sos">
          {({ navigation }) => <SosScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="Notification">
          {({ navigation }) => <NotificationScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="ExpertDetail" component={ExpertDetailScreen} />
        <Stack.Screen name="Wallet" component={WalletScreen} />
        <Stack.Screen name="AddMoney" component={AddMoneyScreen} />
        <Stack.Screen name="TransactionDetails" component={TransactionDetailsScreen} />
        <Stack.Screen name="ReferAFriend" component={ReferAFriendScreen} />
        <Stack.Screen name="PersonalInformation" component={PersonalInformationScreen} />
        <Stack.Screen name="MoodHistory" component={MoodHistoryScreen} />
        <Stack.Screen name="JournalEntries" component={JournalEntriesScreen} />
        <Stack.Screen name="NewJournalEntry" component={NewJournalEntryScreen} />
        <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
        <Stack.Screen name="EditJournalEntry" component={EditJournalEntryScreen} />
        <Stack.Screen name="WellnessArticleDetail" component={WellnessArticleDetailScreen} />
        <Stack.Screen name="SendFeedback" component={SendFeedbackScreen} />
        <Stack.Screen name="Faq" component={FaqScreen} />
        <Stack.Screen name="AboutUs" component={AboutUsScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
        <Stack.Screen name="SessionDetails" component={SessionDetailsScreen} />
        <Stack.Screen name="JoinSession" component={JoinSessionScreen} />
        <Stack.Screen name="VideoCall" component={VideoCallScreen} />
        <Stack.Screen name="LeaveReview" component={LeaveReviewScreen} />
        <Stack.Screen name="RescheduleSession" component={RescheduleSessionScreen} />
        <Stack.Screen name="CancelSession" component={CancelSessionScreen} />
        <Stack.Screen name="RefundPolicy" component={RefundPolicyScreen} />
        <Stack.Screen name="SessionChat" component={SessionChatScreen} />
        <Stack.Screen name="BookSessionMarketplace" component={BookSessionMarketplaceScreen} />
        <Stack.Screen name="BookSessionWelzaaInstant" component={BookSessionWelzaaInstantScreen} />
        <Stack.Screen name="SelectTimeSlot" component={SelectTimeSlotScreen} />
        <Stack.Screen name="ApplyCoupon" component={ApplyCouponScreen} />
        <Stack.Screen name="PaymentOptions" component={PaymentOptionsScreen} />
        <Stack.Screen name="SessionBooked" component={SessionBookedScreen} />
        <Stack.Screen name="GetToKnowYou" component={GetToKnowYouScreen} />
        <Stack.Screen name="FindingExpert" component={FindingExpertScreen} />
      </Stack.Navigator>
      <ActiveCallOverlay />
    </NavigationContainer>
  );
};

