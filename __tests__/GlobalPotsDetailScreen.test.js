import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';

let mockNav;

// ---------------- RootNavigation mock ----------------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

// ---------------- navigation ----------------
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNav,
  useIsFocused: () => true,
  useFocusEffect: jest.fn(),
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
    dispatch: jest.fn(),
    getRootState: jest.fn(),
  })),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('@react-native-community/blur', () => {
  const React = require('react');
  const { View } = require('react-native');
  return { BlurView: ({ children }) => <View testID="blur-view">{children}</View> };
});

jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  MessageQuestionIcon: 'MessageQuestionIcon',
  Location01Icon: 'Location01Icon',
  UserIcon: 'UserIcon',
  MoreVerticalCircle01Icon: 'MoreVerticalCircle01Icon',
  ArrowDown01Icon: 'ArrowDown01Icon',
  ArrowUp01Icon: 'ArrowUp01Icon',
}));

jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return { HugeiconsIcon: ({ icon }) => <Text>{String(icon)}</Text> };
});

// CommonHeader mock
jest.mock(require.resolve('../Allcomponents/Reuseble componenets/CommonHeader'), () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  return ({ title, rightComponent }) => (
    <View>
      <Text>{title}</Text>
      {rightComponent}
    </View>
  );
});

//   Mock heavy child components (require inside factory)
jest.mock(require.resolve('../Allcomponents/Testimonials/Testimonial'), () => {
  const React = require('react');
  const { Text } = require('react-native');
  return () => <Text>TestimonialMock</Text>;
});
jest.mock(require.resolve('../Allcomponents/FAQs/FAQs'), () => {
  const React = require('react');
  const { Text } = require('react-native');
  return () => <Text>FAQsMock</Text>;
});

// Images
jest.mock(require.resolve('../assets/GlobalScreenimages/verifiedimg.png'), () => 'img');
jest.mock(require.resolve('../assets/GlobalScreenimages/badgeglobalimg.png'), () => 'img');

// ---------------- import component ----------------
import GlobalPotsDetailScreen from '../Allcomponents/GlobalPots/GlobalPotDetailScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// ===================== SETUP =====================
beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = jest.fn();
});

afterAll(() => {
  console.log.mockRestore();
  console.warn.mockRestore();
  console.error.mockRestore();
});

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch.mockReset();

  mockNav = {
    navigate: jest.fn(),
    goBack: jest.fn(),
  };

  // FormData polyfill
  global.FormData = class {
    constructor() {
      this._data = {};
    }
    append(k, v) {
      this._data[k] = v;
    }
  };
});

// ===================== HELPERS =====================
const fetchOkJson = (data) =>
  Promise.resolve({
    ok: true,
    json: async () => data,
  });

const fetchNotOk = (status = 500) =>
  Promise.resolve({
    ok: false,
    status,
    json: async () => ({}),
  });

const mockFetchDetailSuccess = (detailJson) => {
  global.fetch.mockImplementation(async (url, opts = {}) => {
    // image HEAD checks => quickly false
    if (opts.method === 'HEAD' && String(url).includes('/media/pots/')) {
      return { ok: false };
    }
    // pot details fetch
    if (String(url).includes('/api/sunduk-service/global-pot')) {
      return fetchOkJson(detailJson);
    }
    return fetchOkJson({});
  });
};

const renderScreen = ({
  routeDataOverrides = {},
  activeTab = 'Overview',
  setActiveTab = jest.fn(),
} = {}) => {
  const route = {
    params: {
      data: {
        id: 'pot-1',
        globalPotId: 'pot-1',
        caseTitle: 'Route Title',
        title: 'Route Title',
        city: 'Dubai',
        country: 'UAE',
        images: ['img'],
        goal: 100,
        raised: 50,
        progress: 50,
        caseCategory: 'MEDICAL',
        caseRequirementType: 'URGENT',
        isVerified: true,
        contributorCount: 12,
        description: 'route description',
        ...routeDataOverrides,
      },
    },
  };

  const ctx = { activeTab, setActiveTab };

  const screen = render(
    <AppContext.Provider value={ctx}>
      <GlobalPotsDetailScreen route={route} />
    </AppContext.Provider>
  );

  return { screen, ctx };
};

// helper: screen ready when any Contribute exists
const waitReady = async (screen) => {
  const btns = await screen.findAllByText('Contribute');
  expect(btns.length).toBeGreaterThan(0);
};

// ===================== TESTS (TOTAL 15) =====================
describe('GlobalPotsDetailScreen', () => {
  // 1
  test('shows loading UI initially', () => {
    global.fetch.mockImplementationOnce(() => new Promise(() => {}));
    const { screen } = renderScreen();
    expect(screen.getByText('Loading...')).toBeTruthy();
    expect(screen.getByText('Loading pot details...')).toBeTruthy();
  });

  // 2
  test('renders details after successful fetch', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Help Ahmad Surgery',
      caseCategory: 'MEDICAL',
      caseRequirementType: 'URGENT',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 50,
      goalAmount: 100,
      isVerified: true,
      contributorCount: 12,
      description: '<p>Hello <b>World</b></p>',
      goalDate: '2026-12-31',
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen();

    const titles = await screen.findAllByText('Help Ahmad Surgery');
    expect(titles.length).toBeGreaterThanOrEqual(1);

    expect(await screen.findByText('Dubai, UAE')).toBeTruthy();
    expect(await screen.findByText(/50\s*% Complete/i)).toBeTruthy();

    expect(await screen.findByText('TestimonialMock')).toBeTruthy();
    expect(await screen.findByText('FAQsMock')).toBeTruthy();
  });

  // 3
  test('press Contribute navigates to GlobalPotChatTransactionScreen', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Help Ahmad Surgery',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 50,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen();
    await waitReady(screen);

    const contributes = screen.getAllByText('Contribute');
    fireEvent.press(contributes[0]);

    expect(mockNav.navigate).toHaveBeenCalledWith('GlobalPotChatTransactionScreen');
  });

  // 4
  test('press Transactions tab navigates to GlobalTransaction + setActiveTab called', async () => {
    const setActiveTab = jest.fn();

    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Help Ahmad Surgery',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 50,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen({ setActiveTab });
    await waitReady(screen);

    fireEvent.press(screen.getByText('Transactions'));

    expect(setActiveTab).toHaveBeenCalledWith('Transactions');
    expect(mockNav.navigate).toHaveBeenCalledWith('GlobalTransaction', expect.any(Object));
  });

  // 5
  test('accordion opens and shows checklist footnote', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Help Ahmad Surgery',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 50,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen();
    await waitReady(screen);

    fireEvent.press(screen.getByText(/Sunduk Team has done by the following checks/i));
    expect(await screen.findByText(/Checklist must feel formal/i)).toBeTruthy();
  });

  // 6
  test('fetch fails -> falls back to route title (Route Title visible)', async () => {
    global.fetch.mockImplementation(async (url, opts = {}) => {
      if (opts.method === 'HEAD' && String(url).includes('/media/pots/')) return { ok: false };
      if (String(url).includes('/api/sunduk-service/global-pot')) return fetchNotOk(500);
      return fetchOkJson({});
    });

    const { screen } = renderScreen({ routeDataOverrides: { caseTitle: 'Route Title' } });

    const titles = await screen.findAllByText('Route Title');
    expect(titles.length).toBeGreaterThanOrEqual(2);
  });

  // 7
  test('Description: View More toggles (force onTextLayout)', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Help Ahmad Surgery',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 50,
      goalAmount: 100,
      description: 'line1 line2 line3 line4 line5 line6 line7 line8',
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen({
      routeDataOverrides: { description: 'line1 line2 line3 line4 line5 line6 line7 line8' },
    });

    expect(await screen.findByText('Description')).toBeTruthy();

    const descNode = screen.getByText(/line1/i);

    act(() => {
      descNode.props.onTextLayout?.({
        nativeEvent: { lines: Array.from({ length: 7 }).map(() => ({ text: 'x' })) },
      });
    });

    const viewMore = await screen.findByText('View More');
    fireEvent.press(viewMore);

    expect(await screen.findByText('View Less')).toBeTruthy();
  });

  // ---------------- NEW TESTS (8 more) ----------------

  // 8
  test('press Members tab navigates to GlobalMember + setActiveTab called', async () => {
    const setActiveTab = jest.fn();

    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Help Ahmad Surgery',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 50,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen({ setActiveTab });
    await waitReady(screen);

    fireEvent.press(screen.getByText('Members'));
    expect(setActiveTab).toHaveBeenCalledWith('Members');
    expect(mockNav.navigate).toHaveBeenCalledWith('GlobalMember', expect.any(Object));
  });

  // 9
  test('press Document tab navigates to Documents + setActiveTab called', async () => {
    const setActiveTab = jest.fn();

    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Help Ahmad Surgery',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 50,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen({ setActiveTab });
    await waitReady(screen);

    fireEvent.press(screen.getByText('Document'));
    expect(setActiveTab).toHaveBeenCalledWith('Document');
    expect(mockNav.navigate).toHaveBeenCalledWith('Documents', expect.any(Object));
  });

  // 10
  test('activeTab effect: Transactions -> auto navigates to GlobalTransaction', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Help Ahmad Surgery',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 50,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    renderScreen({ activeTab: 'Transactions' });

    await waitFor(() => {
      expect(mockNav.navigate).toHaveBeenCalledWith('GlobalTransaction', expect.any(Object));
    });
  });

  // 11
  test('Urgent badge shown when requirement type is URGENT', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Urgent Case',
      caseRequirementType: 'URGENT',
      caseCategory: 'MEDICAL',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 10,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen();
    await waitReady(screen);

    // Urgent appears as badge text
    expect(screen.getAllByText('Urgent').length).toBeGreaterThan(0);
  });

  // 12
  test('Urgent badge NOT shown when requirement type is not URGENT', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Not Urgent',
      caseRequirementType: 'NORMAL',
      caseCategory: 'MEDICAL',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 10,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen();
    await waitReady(screen);

    expect(screen.queryByText('Urgent')).toBeNull();
  });

  // 13
  test('Category label mapping: FOOD_AND_HUNGER shows "Food & Hunger"', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Hunger Case',
      caseCategory: 'FOOD_AND_HUNGER',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 10,
      goalAmount: 100,
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen();
    await waitReady(screen);

    expect(await screen.findByText('Food & Hunger')).toBeTruthy();
  });

  // 14
  test('Beneficiary row shown when beneficiaryName provided', async () => {
    mockFetchDetailSuccess({
      globalPotId: 'pot-1',
      caseTitle: 'Beneficiary Case',
      city: 'Dubai',
      country: 'UAE',
      currentBalance: 10,
      goalAmount: 100,
      beneficiaryName: 'Ali',
      relationToBeneficiary: 'Brother',
      globalPotDocumentResponses: [],
    });

    const { screen } = renderScreen();
    await waitReady(screen);

    expect(await screen.findByText(/Beneficiary:/i)).toBeTruthy();
    expect(await screen.findByText(/Ali \(Brother\)/i)).toBeTruthy();
  });

  // 15
// 15
test('Checks accordion shows document titles and View links when documents exist', async () => {
  mockFetchDetailSuccess({
    globalPotId: 'pot-1',
    caseTitle: 'Docs Case',
    city: 'Dubai',
    country: 'UAE',
    currentBalance: 10,
    goalAmount: 100,
    globalPotDocumentResponses: [
      {
        documentHeading: 'Supporting Document',
        documentTitle: 'Verified Bills',
        document: 'bills.pdf',
      },
      {
        documentHeading: 'KYC Documents',
        documentTitle: "Verified ID's",
        document: 'id.pdf',
      },
    ],
  });

  const { screen } = renderScreen();
  await waitReady(screen);

  fireEvent.press(screen.getByText(/Sunduk Team has done by the following checks/i));

  expect(await screen.findByText('Supporting Document')).toBeTruthy();
  expect(await screen.findByText('KYC Documents')).toBeTruthy();

  //  robust match (whitespace/newlines safe)
  expect(await screen.findByText(/Verified Bills/i)).toBeTruthy();
  expect(await screen.findByText(/Verified ID's/i)).toBeTruthy();

  const views = screen.getAllByText('View');
  expect(views.length).toBeGreaterThan(0);
});
});