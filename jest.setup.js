import '@testing-library/jest-native/extend-expect';

// Iconロードによるact警告を避けるため、@expo/vector-iconsを軽量モック
jest.mock('@expo/vector-icons', () => {
  const MockIcon = () => null;
  return {
    Ionicons: MockIcon,
  };
});

// Mock expo-location
jest.mock('expo-location', () => ({
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
  watchHeadingAsync: jest.fn(),
  Accuracy: {
    BestForNavigation: 6,
    Highest: 5,
  },
}));

// Mock expo-sensors
jest.mock('expo-sensors', () => ({
  DeviceMotion: {
    getPermissionsAsync: jest.fn(),
    requestPermissionsAsync: jest.fn(),
  },
  Magnetometer: {
    isAvailableAsync: jest.fn(),
  },
}));

// Mock expo-router
jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    back: jest.fn(),
  })),
  Stack: ({ children }) => children,
}));

// Mock react-native Linking
jest.mock('react-native/Libraries/Linking/Linking', () => ({
  openURL: jest.fn(),
  openSettings: jest.fn(),
  canOpenURL: jest.fn(() => Promise.resolve(true)),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
}));

// Mock AppState (AppState onlyを差し替え、他のReact Nativeモジュールはjest-expo依存に委ねる)
const mockAppStateListeners = [];
let mockAppStateCurrent = 'active';

jest.mock('react-native/Libraries/AppState/AppState', () => {
  let ActualAppState;
  try {
    ActualAppState = jest.requireActual('react-native/Libraries/AppState/AppState');
  } catch (error) {
    ActualAppState = {};
  }
  return {
    __esModule: true,
    default: {
      ...ActualAppState,
      get currentState() {
        return mockAppStateCurrent;
      },
      addEventListener: jest.fn((_event, listener) => {
        mockAppStateListeners.push(listener);
        return {
          remove: jest.fn(() => {
            const index = mockAppStateListeners.indexOf(listener);
            if (index > -1) {
              mockAppStateListeners.splice(index, 1);
            }
          }),
        };
      }),
      removeEventListener: jest.fn(),
      _setState: (state) => {
        mockAppStateCurrent = state;
        mockAppStateListeners.forEach((listener) => listener(state));
      },
    },
  };
});
