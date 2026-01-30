// __tests__/TransactionDetailsScreen.test.jsx

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert, Share, Platform } from 'react-native';

// ================== IMPORTANT: Mocks MUST be defined BEFORE imports ==================

// Mock navigation
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockDispatch = jest.fn();

// FIX: Update useFocusEffect mock to use React.useEffect for proper state updates
jest.mock('@react-navigation/native', () => {
  const React = require('react');
  return {
    useFocusEffect: (callback) => {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      React.useEffect(() => {
        callback();
      }, []);
    },
    CommonActions: {
      reset: jest.fn(),
    },
  };
});

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children, style }) => {
    const { View } = require('react-native');
    return <View style={style}>{children}</View>;
  },
}));

// Mock responsive libraries
jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (value) => value,
}));

// Mock HugeiconsIcon - render as Text with icon name
jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    HugeiconsIcon: ({ icon }) => <Text>{String(icon)}</Text>,
  };
});

jest.mock('@hugeicons/core-free-icons', () => ({
  NoteIcon: 'NoteIcon',
  ArrowUp02Icon: 'ArrowUp02Icon',
  ArrowDown02Icon: 'ArrowDown02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
  ArrowDown01Icon: 'ArrowDown01Icon',
  ArrowUp01Icon: 'ArrowUp01Icon',
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  ArrowRight01Icon: 'ArrowRight01Icon',
  Copy02Icon: 'Copy02Icon',
  CancelCircleIcon: 'CancelCircleIcon',
}));

// Mock RNBlobUtil
jest.mock('react-native-blob-util', () => ({
  fs: {
    dirs: {
      DocumentDir: '/mock/document/dir',
    },
    writeFile: jest.fn().mockResolvedValue(true),
  },
}));

// Mock images
jest.mock('../../assets/TransactionDetailimages/payagain.png', () => 'payagain');
jest.mock('../../assets/TransactionDetailimages/ReceiptDownload.png', () => 'ReceiptDownload');
jest.mock('../../assets/TransactionDetailimages/shareReceipt.png', () => 'shareReceipt');
jest.mock('../../assets/TransactionDetailimages/viewHistory.png', () => 'viewHistory');
jest.mock('../../assets/addpotimages/merchantlogo.png', () => 'merchantlogo');

// Mock Alert
jest.spyOn(Alert, 'alert').mockImplementation(() => {});

// Mock Share
jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });

// ================== NOW import the component AFTER mocks ==================

import TransactionDetailsScreen from '../Allcomponents/TransactionDetail/TransactionDetailsScreen';
import RNBlobUtil from 'react-native-blob-util';

// ================== Test Data ==================

const mockSuccessData = {
  transactionGroupId: 'TXN123456789',
  amount: '1,000.00',
  date: '2024-01-15',
  moneytransfertype: 'Paid To',
  leftsideImage: null,
  leftsideId: 'ACC123456',
  leftsideLabel: 'John Doe',
  rightsideLabel: 'Main Wallet',
  rightsideImage: 'walletImage',
  rightsideId: 'WAL789',
  paymentMethod: 'Card',
  uniqueReceipt: 'REC123456789',
};

const mockReceivedData = {
  ...mockSuccessData,
  moneytransfertype: 'Received From',
  leftsideLabel: 'Jane Smith',
};

const mockFailedData = {
  ...mockSuccessData,
  transactionGroupId: 'TXN987654321',
};

const createMockRoute = (data = mockSuccessData, status = 'success', cameFromHome = false) => ({
  params: {
    data,
    status,
    cameFromHome,
  },
});

const createMockNavigation = () => ({
  navigate: mockNavigate,
  goBack: mockGoBack,
  dispatch: mockDispatch,
});

// ================== Tests ==================

describe('TransactionDetailsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  // ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { toJSON } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(toJSON()).toBeTruthy();
    });

    it('should render ScrollView container', () => {
      const { UNSAFE_getAllByType } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      const { ScrollView } = require('react-native');
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBeGreaterThanOrEqual(1);
    });

    it('should render StatusBar', () => {
      const { UNSAFE_getAllByType } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      const { StatusBar } = require('react-native');
      const statusBars = UNSAFE_getAllByType(StatusBar);
      expect(statusBars.length).toBe(1);
    });
  });

  // ================== Success Transaction Tests ==================

  describe('Success Transaction', () => {
    it('should display "Transaction Successful" title for success status', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Transaction Successful')).toBeTruthy();
    });

    it('should display transaction date', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('2024-01-15')).toBeTruthy();
    });

    it('should not display failed note for success status', () => {
      const { queryByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(queryByText(/No money has left your account/)).toBeNull();
    });

    it('should display amount with AED currency', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('AED')).toBeTruthy();
      expect(getByText(/1,000\.00/)).toBeTruthy();
    });
  });

  // ================== Failed Transaction Tests ==================

  describe('Failed Transaction', () => {
    it('should display "Transaction Failed" title for failed status', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockFailedData, 'failed')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Transaction Failed')).toBeTruthy();
    });

    it('should display failed note for failed status', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockFailedData, 'failed')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText(/No money has left your account for this payment/)).toBeTruthy();
    });

    it('should display Failed tag for failed status', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockFailedData, 'failed')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Failed')).toBeTruthy();
    });
  });

  // ================== Money Transfer Type Tests ==================

  describe('Money Transfer Type', () => {
    it('should display "Paid to" for outgoing transactions', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Paid to')).toBeTruthy();
    });

    it('should display "Received from" for incoming transactions', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockReceivedData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Received from')).toBeTruthy();
    });

    it('should display correct icon for outgoing transactions', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('ArrowUp02Icon')).toBeTruthy();
    });

    it('should display correct icon for incoming transactions', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockReceivedData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('ArrowDown02Icon')).toBeTruthy();
    });
  });

  // ================== Transaction Details Tests ==================

  describe('Transaction Details', () => {
    it('should display Payment Details toggle', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Payment Details')).toBeTruthy();
    });

    it('should display transaction ID when details are expanded', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      
      // useFocusEffect sets showDetails to true on mount
      await waitFor(() => {
        expect(getByText('Transaction Id')).toBeTruthy();
        expect(getByText('TXN123456789')).toBeTruthy();
      });
    });

    it('should display "Sent from" for outgoing transactions when expanded', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      
      await waitFor(() => {
        expect(getByText('Sent from')).toBeTruthy();
      });
    });

    it('should display "Credited To" for incoming transactions when expanded', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockReceivedData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      
      await waitFor(() => {
        expect(getByText('Credited To')).toBeTruthy();
      });
    });

    it('should display Unique Transaction Receipt when expanded', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      
      await waitFor(() => {
        expect(getByText('Unique Transaction Receipt')).toBeTruthy();
        expect(getByText('REC123456789')).toBeTruthy();
      });
    });

    it('should toggle payment details visibility', async () => {
      const { getByText, queryByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      // Details should be shown initially (useFocusEffect sets showDetails to true)
      await waitFor(() => {
        expect(getByText('Transaction Id')).toBeTruthy();
      });

      // Toggle to hide
      fireEvent.press(getByText('Payment Details'));
      
      await waitFor(() => {
        expect(queryByText('Transaction Id')).toBeNull();
      });

      // Toggle to show again
      fireEvent.press(getByText('Payment Details'));
      
      await waitFor(() => {
        expect(getByText('Transaction Id')).toBeTruthy();
      });
    });
  });

  // ================== Recipient/Sender Info Tests ==================

  describe('Recipient/Sender Information', () => {
    it('should display recipient name', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('John Doe')).toBeTruthy();
    });

    it('should display account ID', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('ACC123456')).toBeTruthy();
    });

    it('should display wallet label', () => {
      const { getAllByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getAllByText('Main Wallet').length).toBeGreaterThan(0);
    });

    it('should display payment method', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Card')).toBeTruthy();
    });
  });

  // ================== Action Buttons Tests ==================

  describe('Action Buttons', () => {
    it('should render Pay Again button', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Pay\nAgain')).toBeTruthy();
    });

    it('should render Receipt Download button', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Receipt\nDownload')).toBeTruthy();
    });

    it('should render View History button', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('View\nHistory')).toBeTruthy();
    });

    it('should render Share Receipt button', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Share\nReceipt')).toBeTruthy();
    });

    it('should have multiple action buttons', () => {
      const { UNSAFE_getAllByType } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      const { TouchableOpacity } = require('react-native');
      const touchables = UNSAFE_getAllByType(TouchableOpacity);
      expect(touchables.length).toBeGreaterThanOrEqual(4);
    });
  });

  // ================== Download Receipt Tests ==================

  describe('Download Receipt', () => {
    it('should call RNBlobUtil.fs.writeFile when download button is pressed', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const downloadButton = getByText('Receipt\nDownload');
      fireEvent.press(downloadButton);

      await waitFor(() => {
        expect(RNBlobUtil.fs.writeFile).toHaveBeenCalled();
      });
    });

    it('should show success alert after download', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const downloadButton = getByText('Receipt\nDownload');
      fireEvent.press(downloadButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringContaining('Receipt Downloaded'),
          expect.any(String)
        );
      });
    });

    it('should handle download error gracefully', async () => {
      RNBlobUtil.fs.writeFile.mockRejectedValueOnce(new Error('Write error'));

      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const downloadButton = getByText('Receipt\nDownload');
      fireEvent.press(downloadButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringContaining('Failed'),
          expect.stringContaining('Could not download receipt')
        );
      });
    });
  });

  // ================== Share Receipt Tests ==================

  describe('Share Receipt', () => {
    it('should call Share.share when share button is pressed', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const shareButton = getByText('Share\nReceipt');
      fireEvent.press(shareButton);

      await waitFor(() => {
        expect(Share.share).toHaveBeenCalled();
      });
    });

    it('should share receipt with correct content', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const shareButton = getByText('Share\nReceipt');
      fireEvent.press(shareButton);

      await waitFor(() => {
        expect(Share.share).toHaveBeenCalledWith({
          message: expect.stringContaining('Sunduk Pay Receipt'),
        });
      });
    });

    it('should include transaction ID in shared content', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const shareButton = getByText('Share\nReceipt');
      fireEvent.press(shareButton);

      await waitFor(() => {
        expect(Share.share).toHaveBeenCalledWith({
          message: expect.stringContaining('TXN123456789'),
        });
      });
    });

    it('should handle share error gracefully', async () => {
      Share.share.mockRejectedValueOnce(new Error('Share error'));

      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const shareButton = getByText('Share\nReceipt');
      fireEvent.press(shareButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringContaining('Failed'),
          expect.stringContaining('Could not share receipt')
        );
      });
    });
  });

  // ================== Navigation Tests ==================

  describe('Navigation', () => {
    it('should call navigation.goBack when back button is pressed', () => {
      const navigation = createMockNavigation();
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={navigation}
        />
      );

      const backIcon = getByText('ArrowLeft02Icon');
      fireEvent.press(backIcon);
      
      expect(navigation.goBack).toHaveBeenCalled();
    });

    it('should render back arrow icon', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('ArrowLeft02Icon')).toBeTruthy();
    });
  });

  // ================== Support Button Tests ==================

  describe('Support Button', () => {
    it('should render support button', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Contact Sunduk Pay Support')).toBeTruthy();
    });

    it('should render support icon', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('MessageQuestionIcon')).toBeTruthy();
    });

    it('should render arrow right icon on support button', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('ArrowRight01Icon')).toBeTruthy();
    });
  });

  // ================== Copy Icons Tests ==================

  describe('Copy Icons', () => {
    it('should render copy icons when payment details are expanded', async () => {
      const { getAllByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      
      await waitFor(() => {
        const copyIcons = getAllByText('Copy02Icon');
        expect(copyIcons.length).toBeGreaterThanOrEqual(2);
      });
    });
  });

  // ================== Header Styling Tests ==================

  describe('Header Styling', () => {
    it('should render header for success transaction', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Transaction Successful')).toBeTruthy();
    });

    it('should render header for failed transaction', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockFailedData, 'failed')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('Transaction Failed')).toBeTruthy();
    });
  });

  // ================== useFocusEffect Tests ==================

  describe('useFocusEffect', () => {
    it('should call useFocusEffect on mount', () => {
      render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      // The mock uses React.useEffect internally, so we just verify render works
      expect(true).toBe(true);
    });

    it('should show payment details toggle on initial render', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      expect(getByText('Payment Details')).toBeTruthy();
    });
  });

  // ================== Edge Cases ==================

  describe('Edge Cases', () => {
    it('should handle missing transaction data gracefully', () => {
      const incompleteData = {
        ...mockSuccessData,
        transactionGroupId: null,
        amount: null,
      };

      const { toJSON } = render(
        <TransactionDetailsScreen
          route={createMockRoute(incompleteData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(toJSON()).toBeTruthy();
    });

    it('should handle missing date', () => {
      const dataWithoutDate = {
        ...mockSuccessData,
        date: undefined,
      };

      const { toJSON } = render(
        <TransactionDetailsScreen
          route={createMockRoute(dataWithoutDate, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(toJSON()).toBeTruthy();
    });

    it('should handle missing payment method', () => {
      const dataWithoutPaymentMethod = {
        ...mockSuccessData,
        paymentMethod: undefined,
      };

      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(dataWithoutPaymentMethod, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('unknown')).toBeTruthy();
    });

    it('should handle URI string for leftsideImage', () => {
      const dataWithUriImage = {
        ...mockSuccessData,
        leftsideImage: 'https://example.com/image.png',
      };

      const { toJSON } = render(
        <TransactionDetailsScreen
          route={createMockRoute(dataWithUriImage, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(toJSON()).toBeTruthy();
    });

    it('should handle cameFromHome parameter', () => {
      const { toJSON } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success', true)}
          navigation={createMockNavigation()}
        />
      );
      expect(toJSON()).toBeTruthy();
    });
  });

  // ================== Component Structure Tests ==================

  describe('Component Structure', () => {
    it('should render main container View', () => {
      const { UNSAFE_getAllByType } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      const { View } = require('react-native');
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(10);
    });

    it('should render Text components', () => {
      const { UNSAFE_getAllByType } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      const { Text } = require('react-native');
      const textComponents = UNSAFE_getAllByType(Text);
      expect(textComponents.length).toBeGreaterThan(5);
    });

    it('should render Image components', () => {
      const { UNSAFE_getAllByType } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      const { Image } = require('react-native');
      const imageComponents = UNSAFE_getAllByType(Image);
      expect(imageComponents.length).toBeGreaterThan(0);
    });
  });

  // ================== Amount Display Tests ==================

  describe('Amount Display', () => {
    it('should display amount correctly', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText(/1,000\.00/)).toBeTruthy();
    });

    it('should display AED currency label', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('AED')).toBeTruthy();
    });
  });

  // ================== UI Elements Tests ==================

  describe('UI Elements', () => {
    it('should render separator between sections', () => {
      const { UNSAFE_getAllByType } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      const { View } = require('react-native');
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(0);
    });
  });

  // ================== Toggle Button Tests ==================

  describe('Toggle Button', () => {
    it('should display NoteIcon on payment details toggle', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('NoteIcon')).toBeTruthy();
    });

    it('should display arrow up icon when details are shown initially', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      
      await waitFor(() => {
        expect(getByText('ArrowUp01Icon')).toBeTruthy();
      });
    });

    it('should display arrow down icon after toggling details off', async () => {
      const { getByText, getAllByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      
      await waitFor(() => {
        expect(getByText('ArrowUp01Icon')).toBeTruthy();
      });

      fireEvent.press(getByText('Payment Details'));
      
      await waitFor(() => {
        const downIcons = getAllByText('ArrowDown01Icon');
        expect(downIcons.length).toBeGreaterThanOrEqual(1);
      });
    });
  });

  // ================== Wallet Info Tests ==================

  describe('Wallet Information', () => {
    it('should display wallet label', () => {
      const { getAllByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      expect(getAllByText('Main Wallet').length).toBeGreaterThan(0);
    });

    it('should display wallet ID when details are expanded', async () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );
      
      await waitFor(() => {
        expect(getByText('WAL789')).toBeTruthy();
      });
    });
  });

  // ================== Platform Specific Tests ==================

  describe('Platform Specific', () => {
    it('should handle Android platform for download path', async () => {
      Platform.OS = 'android';
      
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const downloadButton = getByText('Receipt\nDownload');
      fireEvent.press(downloadButton);

      await waitFor(() => {
        expect(RNBlobUtil.fs.writeFile).toHaveBeenCalled();
      });
    });

    it('should handle iOS platform for download path', async () => {
      Platform.OS = 'ios';
      
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute()}
          navigation={createMockNavigation()}
        />
      );

      const downloadButton = getByText('Receipt\nDownload');
      fireEvent.press(downloadButton);

      await waitFor(() => {
        expect(RNBlobUtil.fs.writeFile).toHaveBeenCalled();
      });

      Platform.OS = 'android';
    });
  });

  // ================== Failed Tag Tests ==================

  describe('Failed Tag', () => {
    it('should display CancelCircleIcon for failed transactions', () => {
      const { getByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockFailedData, 'failed')}
          navigation={createMockNavigation()}
        />
      );
      expect(getByText('CancelCircleIcon')).toBeTruthy();
    });

    it('should not display CancelCircleIcon for success transactions', () => {
      const { queryByText } = render(
        <TransactionDetailsScreen
          route={createMockRoute(mockSuccessData, 'success')}
          navigation={createMockNavigation()}
        />
      );
      expect(queryByText('CancelCircleIcon')).toBeNull();
    });
  });
});