import { create } from 'zustand';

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
  startCall: (params: ActiveCallSession) => void;
  updateCallCredentials: (token: string, serverUrl: string) => void;
  minimizeCall: () => void;
  maximizeCall: () => void;
  endCall: () => void;
}

export const useCallStore = create<CallState>((set, get) => ({
  activeCall: null,
  isCallScreenVisible: false,
  startedAt: null,

  startCall: (params) => {
    const existing = get().activeCall;
    const isSameSession =
      Boolean(existing?.sessionId) && existing?.sessionId === params.sessionId;

    set({
      activeCall: {
        ...params,
        token: params.token || (isSameSession ? existing?.token || '' : ''),
        serverUrl:
          params.serverUrl || (isSameSession ? existing?.serverUrl || '' : ''),
      },
      isCallScreenVisible: true,
      startedAt: isSameSession && get().startedAt ? get().startedAt : Date.now(),
    });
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
