import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const JOINED_SESSIONS_STORAGE_KEY = '@welzaa_joined_sessions';

export interface ActiveCallSession {
  session: any;
  sessionId: string;
  participantName: string;
  token: string;
  serverUrl: string;
  initialCameraOn: boolean;
  initialMicOn: boolean;
}

interface CallState {
  activeCall: ActiveCallSession | null;
  isCallScreenVisible: boolean;
  startedAt: number | null;
  joinedSessionIds: Record<string, true>;
  startCall: (params: ActiveCallSession) => void;
  markSessionJoined: (sessionId?: string, session?: any) => void;
  clearJoinedSession: (sessionId?: string, session?: any) => void;
  updateCallCredentials: (token: string, serverUrl: string) => void;
  minimizeCall: () => void;
  maximizeCall: () => void;
  endCall: () => void;
}

const collectSessionKeys = (sessionId?: string, session?: any): string[] => {
  const candidates = [
    sessionId,
    session?.id,
    session?._id,
    session?.sessionId,
    session?.bookingId,
  ];
  return Array.from(
    new Set(
      candidates
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .map((v) => v.trim()),
    ),
  );
};

export const hasSessionBeenJoined = (
  session: any,
  joinedSessionIds?: Record<string, true>,
): boolean => {
  if (!session) return false;
  const status = String(session.status || '').toLowerCase().trim();
  if (
    status === 'completed' ||
    status === 'ended' ||
    status === 'finished' ||
    status === 'closed' ||
    status === 'cancelled' ||
    status === 'canceled' ||
    status === 'missed'
  ) {
    return false;
  }

  const keys = collectSessionKeys(undefined, session);
  if (keys.some((key) => Boolean(joinedSessionIds?.[key]))) {
    return true;
  }

  if (
    status === 'ongoing' ||
    status === 'in_progress' ||
    status === 'active' ||
    status === 'live'
  ) {
    return true;
  }

  if (
    Boolean(
      session.customerJoinedAt ||
        session.joinedAt ||
        session.hasJoined ||
        session.customerJoined ||
        session.isRejoin ||
        session.canRejoin,
    )
  ) {
    return true;
  }

  const serverBtn = String(
    session.buttonText || session.actionText || session.ctaText || '',
  ).toLowerCase();
  return serverBtn.includes('rejoin');
};

export const useCallStore = create<CallState>((set, get) => ({
  activeCall: null,
  isCallScreenVisible: false,
  startedAt: null,
  joinedSessionIds: {},

  startCall: (params) => {
    const existing = get().activeCall;
    const isSameSession =
      Boolean(existing?.sessionId) && existing?.sessionId === params.sessionId;
    const nextJoined = { ...get().joinedSessionIds };
    collectSessionKeys(params.sessionId, params.session).forEach((key) => {
      nextJoined[key] = true;
    });
    AsyncStorage.setItem(JOINED_SESSIONS_STORAGE_KEY, JSON.stringify(nextJoined)).catch(
      () => {},
    );

    set({
      activeCall: {
        ...params,
        token: params.token || (isSameSession ? existing?.token || '' : ''),
        serverUrl:
          params.serverUrl || (isSameSession ? existing?.serverUrl || '' : ''),
      },
      isCallScreenVisible: true,
      startedAt: isSameSession && get().startedAt ? get().startedAt : Date.now(),
      joinedSessionIds: nextJoined,
    });
  },

  markSessionJoined: (sessionId, session) => {
    const keys = collectSessionKeys(sessionId, session);
    if (keys.length === 0) return;
    const nextJoined = { ...get().joinedSessionIds };
    keys.forEach((key) => {
      nextJoined[key] = true;
    });
    set({ joinedSessionIds: nextJoined });
    AsyncStorage.setItem(JOINED_SESSIONS_STORAGE_KEY, JSON.stringify(nextJoined)).catch(
      () => {},
    );
  },

  clearJoinedSession: (sessionId, session) => {
    const keys = collectSessionKeys(sessionId, session);
    if (keys.length === 0) return;
    const nextJoined = { ...get().joinedSessionIds };
    keys.forEach((key) => {
      delete nextJoined[key];
    });
    set({ joinedSessionIds: nextJoined });
    AsyncStorage.setItem(JOINED_SESSIONS_STORAGE_KEY, JSON.stringify(nextJoined)).catch(
      () => {},
    );
  },

  updateCallCredentials: (token, serverUrl) => {
    const current = get().activeCall;
    if (!current) return;
    set({
      activeCall: {
        ...current,
        token: token || current.token,
        serverUrl: serverUrl || current.serverUrl,
      },
    });
  },

  minimizeCall: () => {
    if (!get().activeCall) return;
    set({ isCallScreenVisible: false });
  },

  maximizeCall: () => {
    if (!get().activeCall) return;
    set({ isCallScreenVisible: true });
  },

  endCall: () => {
    set({
      activeCall: null,
      isCallScreenVisible: false,
      startedAt: null,
    });
  },
}));

AsyncStorage.getItem(JOINED_SESSIONS_STORAGE_KEY)
  .then((raw) => {
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      useCallStore.setState((state) => ({
        joinedSessionIds: { ...parsed, ...state.joinedSessionIds },
      }));
    }
  })
  .catch(() => {});
