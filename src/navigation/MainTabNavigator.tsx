import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Keyboard, Platform } from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MainTabParamList } from './types';
import { NetworkStatusBanner } from '../components/common';
import useAuthStore from '../store/useAuthStore';
import { isOrganizationUser } from '../utils/orgHelper';
import {
  HomeScreen,
  ExpertScreen,
  AIScreen,
  SessionScreen,
  ProfileScreen,
} from '../screens/main';
import { theme } from '../config/theme';

import HomeSvg from '../assets/icons/home.svg';
import CounselorSvg from '../assets/icons/Counselor.svg';
import AISvg from '../assets/icons/AI.svg';
import SessionSvg from '../assets/icons/session.svg';
import ProfileSvg from '../assets/icons/userIcon.svg';

export type NavTabId = 'home' | 'expert' | 'ai' | 'session' | 'profile';

export interface NavTabItem {
  id: NavTabId;
  label: string;
}

const NAV_TABS: NavTabItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'expert', label: 'Expert' },
  { id: 'ai', label: 'Ask Aira' },
  { id: 'session', label: 'Session' },
  { id: 'profile', label: 'Profile' },
];

const RenderTabIcon = ({ id, isActive }: { id: NavTabId; isActive: boolean }) => {
  const activeColor = theme.colors.purple;
  const inactiveColor = theme.colors.dark;
  const color = isActive ? activeColor : inactiveColor;

  if (id === 'home') {
    return <HomeSvg width={24} height={24} color={color} fill={color} />;
  }

  if (id === 'expert') {
    return <CounselorSvg width={24} height={24} color={color} stroke={color} fill={isActive ? activeColor : 'none'} />;
  }

  if (id === 'ai') {
    return <AISvg width={26} height={26} />;
  }

  if (id === 'session') {
    return (
      <SessionSvg
        width={25}
        height={25}
        color={color}
        stroke={color}
      />
    );
  }

  if (id === 'profile') {
    return <ProfileSvg width={24} height={24} color={color} stroke={color} fill={isActive ? activeColor : 'none'} />;
  }

  return null;
};

const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const currentRouteName = state.routes[state.index].name.toLowerCase() as NavTabId;

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setIsKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setIsKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (isKeyboardVisible) {
    return null;
  }

  const handleTabPress = (tabId: NavTabId) => {
    if (tabId === 'expert') {
      const currentUser = useAuthStore.getState().user;
      const isOrgUser = isOrganizationUser(currentUser);
      navigation.navigate('Expert', {
        viewMode: isOrgUser ? 'welzaa' : 'marketplace',
        initialCategory: undefined,
      });
      return;
    }

    const routeName =
      tabId === 'home'
        ? 'Home'
        : tabId === 'ai'
          ? 'AI'
          : tabId === 'session'
            ? 'Session'
            : 'Profile';

    navigation.navigate(routeName as any);
  };

  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <View style={styles.tabBarWrapper}>
      <NetworkStatusBanner placement="bottom" />
      <View style={[styles.container, { paddingBottom: bottomPadding }]}>
        {NAV_TABS.map((tab) => {
          const isActive = currentRouteName === tab.id;
          const activeColor = theme.colors.purple;
          const inactiveColor = theme.colors.dark;

          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              activeOpacity={0.7}
              onPress={() => handleTabPress(tab.id)}
            >
              {isActive && <View style={styles.activeIndicator} />}

              <View style={styles.iconWrapper}>
                <RenderTabIcon id={tab.id} isActive={isActive} />
              </View>

              <Text
                style={[
                  styles.tabLabel,
                  { color: isActive ? activeColor : inactiveColor },
                  isActive && styles.activeTabLabel,
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderCustomTabBar = (props: BottomTabBarProps) => (
  <CustomTabBar {...props} />
);

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
      tabBar={renderCustomTabBar}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Expert" component={ExpertScreen} />
      <Tab.Screen name="AI" component={AIScreen} />
      <Tab.Screen name="Session" component={SessionScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'relative',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: theme.colors.white,
    paddingTop: 0,
    paddingHorizontal: 6,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    elevation: 8,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    paddingBottom: 4,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    width: 54,
    height: 6,
    backgroundColor: theme.colors.purple,
    borderBottomRightRadius: 8,
    borderBottomLeftRadius: 8,
  },
  iconWrapper: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  tabLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    textAlign: 'center',
  },
  activeTabLabel: {
    fontFamily: theme.fonts.bold,
  },
});
