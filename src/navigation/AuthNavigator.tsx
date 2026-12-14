import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthStackParamList } from './types';
import {
  SplashScreen,
  WelcomeScreen,
  SignupScreen,
  LoginScreen,
  OtpScreen,
  ParentConsentScreen,
  LocationAccessScreen,
  ProfileSetupScreen,
  YourConcernsScreen,
} from '../screens/auth';
import { ConsentVerifiedModal } from '../components/common';
import {
  PrivacyPolicyScreen,
  TermsConditionsScreen,
} from '../screens/main/profile';
import { LocationData } from '../utils/locationHelper';
import useAuthStore from '../store/useAuthStore';
import { profileService } from '../services/profileService';
import { getOnboardingRoute } from '../utils/onboardingHelper';
import { getSecureTokens } from '../utils/secureStorage';

export { getOnboardingRoute };

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator: React.FC = () => {
  const rootNav = useNavigation<any>();
  const [mobileNumber, setMobileNumber] = useState('');
  const [authMode, setAuthMode] = useState<
    'signup' | 'login' | 'parentConsent'
  >('signup');
  const [isConsentModalVisible, setIsConsentModalVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string>('');

  return (
    <>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Splash" options={{ animation: 'fade' }}>
          {({ navigation }) => (
            <SplashScreen
              onFinish={async () => {
                const { accessToken } = useAuthStore.getState();
                const secureTokens = await getSecureTokens();
                const token = accessToken || secureTokens.accessToken;

                if (token) {
                  try {
                    const res = await profileService.getProfile();
                    const customer = (res?.data as any)?.customer || res?.data;
                    const target = getOnboardingRoute(customer);
                    if (target === 'Main') {
                      rootNav.reset({
                        index: 0,
                        routes: [{ name: 'Main' }],
                      });
                      return;
                    } else {
                      navigation.replace(target.screen, target.params);
                      return;
                    }
                  } catch (err: any) {
                    console.log('Token check failed during splash:', err);
                    const statusCode =
                      err?.statusCode || err?.status || err?.response?.status;
                    if (statusCode === 401) {
                      await useAuthStore.getState().logout();
                      navigation.replace('Signup');
                      return;
                    }

                    const currentUser = useAuthStore.getState().user;
                    const target = getOnboardingRoute(currentUser);
                    if (target === 'Main' || !target) {
                      rootNav.reset({
                        index: 0,
                        routes: [{ name: 'Main' }],
                      });
                    } else {
                      navigation.replace(target.screen, target.params);
                    }
                    return;
                  }
                }

                const hasSeenWelcome = await AsyncStorage.getItem(
                  'welzaa_has_seen_welcome',
                );
                if (hasSeenWelcome === 'true') {
                  navigation.replace('Signup');
                } else {
                  await AsyncStorage.setItem('welzaa_has_seen_welcome', 'true');
                  navigation.replace('Welcome');
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Welcome">
          {({ navigation }) => (
            <WelcomeScreen
              onComplete={async () => {
                await AsyncStorage.setItem('welzaa_has_seen_welcome', 'true');
                navigation.navigate('Signup');
              }}
              onLogin={async () => {
                await AsyncStorage.setItem('welzaa_has_seen_welcome', 'true');
                navigation.navigate('Login');
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Signup">
          {({ navigation }) => (
            <SignupScreen
              showBack={false}
              onSendOtp={data => {
                setMobileNumber(data.mobileNumber);
                setAuthMode('signup');
                navigation.navigate('Otp', {
                  mobileNumber: data.mobileNumber,
                  authMode: 'signup',
                  is18Plus: data.is18Plus,
                  fromSignup: true,
                });
              }}
              onNavigateToLogin={() => {
                navigation.navigate('Login');
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Login">
          {({ navigation }) => (
            <LoginScreen
              onSendOtp={data => {
                setMobileNumber(data.mobileNumber);
                setAuthMode('login');
                navigation.navigate('Otp', {
                  mobileNumber: data.mobileNumber,
                  authMode: 'login',
                  fromSignup: false,
                });
              }}
              onNavigateToSignup={() => {
                navigation.navigate('Signup');
              }}
              onBack={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.replace('Signup');
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Otp">
          {({ navigation, route }) => {
            const currentAuthMode = route.params?.authMode || authMode;

            return (
              <OtpScreen
                mobileNumber={route.params?.mobileNumber || mobileNumber}
                onVerifySuccess={async () => {
                  let currentUser = useAuthStore.getState().user;
                  if (!currentUser && useAuthStore.getState().accessToken) {
                    try {
                      const res = await profileService.getProfile();
                      currentUser = (res?.data as any)?.customer || res?.data;
                    } catch (e) {
                      console.log('Error fetching user profile after OTP:', e);
                    }
                  }

                  const isMinorNow = useAuthStore.getState().isMinor;
                  const is18 =
                    route.params?.is18Plus !== undefined
                      ? Boolean(route.params.is18Plus)
                      : !isMinorNow;

                  if (currentAuthMode === 'login') {
                    rootNav.reset({
                      index: 0,
                      routes: [{ name: 'Main' }],
                    });
                    return;
                  } else if (currentAuthMode === 'signup') {
                    if (isMinorNow || !is18) {
                      navigation.navigate('ParentConsent');
                    } else {
                      navigation.navigate('LocationAccess');
                    }
                  } else if (currentAuthMode === 'parentConsent') {
                    setIsConsentModalVisible(true);
                  }
                }}
                onBack={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.replace(
                      currentAuthMode === 'login' ? 'Login' : 'Signup',
                    );
                  }
                }}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen name="ParentConsent">
          {({ navigation }) => (
            <ParentConsentScreen
              onSubmit={data => {
                setMobileNumber(data.parentMobile);
                setAuthMode('parentConsent');
                navigation.navigate('Otp', {
                  mobileNumber: data.parentMobile,
                  authMode: 'parentConsent',
                  isParent: true,
                  fromSignup: true,
                });
              }}
              onBack={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.replace('Signup');
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="LocationAccess">
          {({ navigation }) => (
            <LocationAccessScreen
              onConfirmLocation={(locData: LocationData) => {
                const addr = locData.address || locData.fullAddress;
                setSelectedLocation(addr);
                navigation.navigate('ProfileSetup', { selectedLocation: addr });
              }}
              onBack={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.replace('Signup');
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ProfileSetup">
          {({ navigation, route }) => (
            <ProfileSetupScreen
              initialLocation={
                route.params?.selectedLocation || selectedLocation
              }
              onContinue={() => {
                rootNav.reset({
                  index: 0,
                  routes: [{ name: 'Main' }],
                });
              }}
              onBack={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.replace('LocationAccess');
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="YourConcerns">
          {({ navigation }) => {
            const goToHome = () => {
              rootNav.reset({
                index: 0,
                routes: [{ name: 'Main' }],
              });
            };
            return (
              <YourConcernsScreen
                onContinue={goToHome}
                onExploreLater={goToHome}
                onBack={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.replace('ProfileSetup');
                  }
                }}
              />
            );
          }}
        </Stack.Screen>
        <Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      </Stack.Navigator>

      <ConsentVerifiedModal
        visible={isConsentModalVisible}
        onContinue={() => {
          setIsConsentModalVisible(false);
          rootNav.navigate('Auth', { screen: 'LocationAccess' });
        }}
      />
    </>
  );
};
