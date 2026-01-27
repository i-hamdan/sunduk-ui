// __tests__/GlobalPotUploadDocument.test.js
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

// Mocks
jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (value) => value,
}));

jest.mock('react-native-size-matters', () => ({
  scale: (value) => value,
  verticalScale: (value) => value,
  moderateScale: (value) => value,
}));

jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: () => null,
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  Add01Icon: 'Add01Icon',
  Tick02Icon: 'Tick02Icon',
  Upload01Icon: 'Upload01Icon',
  Location01Icon: 'Location01Icon',
  Add02Icon: 'Add02Icon',
  ArrowLeftIcon: 'ArrowLeftIcon',
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('react-native-pell-rich-editor', () => ({
  RichEditor: ({ onChange, placeholder }) => {
    const { TextInput } = require('react-native');
    return <TextInput testID="rich-editor" placeholder={placeholder} onChangeText={onChange} />;
  },
  RichToolbar: () => null,
  actions: {},
}));

const mockPick = jest.fn();
const mockIsCancel = jest.fn();

jest.mock('@react-native-documents/picker', () => ({
  pick: (...args) => mockPick(...args),
  types: { images: 'images', pdf: 'pdf', doc: 'doc', docx: 'docx' },
  isCancel: (...args) => mockIsCancel(...args),
}));

jest.mock('../assets/globalchatscreen/Muneeb.jpg', () => 1);
jest.mock('../assets/globalchatscreen/Abdullah.jpg', () => 1);
jest.mock('../assets/globalchatscreen/IslamSir.jpg', () => 1);
jest.mock('../assets/globalchatscreen/Bilal.jpg', () => 1);
jest.mock('../assets/addpotimages/user.png', () => 1);

import UploadDocuments from '../Allcomponents/UploadDocument';
import { AppContext } from '../Allcomponents/ContextApi';

jest.spyOn(Alert, 'alert').mockImplementation(() => {});

const mockUserData = {
  uuid: 'user-123',
  fullName: 'Test User',
};

const mockBackendAdmin = [
  { uuid: 'admin-1', fullName: 'Islam Mansuri', location: 'Indore, India' },
  { uuid: 'admin-2', fullName: 'Bilal Ahmed', location: 'Mumbai, India' },
];

const renderComponent = (props = {}) => {
  const defaultProps = {
    value: {},
    onChange: jest.fn(),
    backendAdmin: mockBackendAdmin,
    ...props,
  };

  return {
    ...render(
      <AppContext.Provider value={{ userData: mockUserData }}>
        <UploadDocuments {...defaultProps} />
      </AppContext.Provider>
    ),
    mockOnChange: defaultProps.onChange,
  };
};

beforeEach(() => {
  jest.clearAllMocks();
  mockPick.mockReset();
  mockIsCancel.mockReturnValue(false);
});

describe('UploadDocuments', () => {
  
  // ========== BASIC RENDERING ==========
  describe('Basic Rendering', () => {
    it('renders page title Document', () => {
      const { getAllByText } = renderComponent();
      // "Document" appears multiple times, use getAllByText
      const documentTexts = getAllByText(/Document/);
      expect(documentTexts.length).toBeGreaterThan(0);
    });

    it('renders Supporting Document section', () => {
      const { getByText } = renderComponent();
      expect(getByText('Supporting Document')).toBeTruthy();
    });

    it('renders Hospital / Institution section', () => {
      const { getByText } = renderComponent();
      expect(getByText('Hospital / Institution')).toBeTruthy();
    });

    it('renders KYC section', () => {
      const { getByText } = renderComponent();
      expect(getByText('KYC')).toBeTruthy();
    });

    it('renders Admin section', () => {
      const { getByText } = renderComponent();
      expect(getByText('Admin')).toBeTruthy();
    });

    it('renders Beneficiary Name section', () => {
      const { getByText } = renderComponent();
      expect(getByText('Beneficiary Name')).toBeTruthy();
    });

    it('renders Beneficiary Relation section', () => {
      const { getByText } = renderComponent();
      expect(getByText('Beneficiary Relation')).toBeTruthy();
    });

    it('renders Created By section', () => {
      const { getByText } = renderComponent();
      expect(getByText('Created By')).toBeTruthy();
    });

    it('renders Description section', () => {
      const { getByText } = renderComponent();
      expect(getByText('Description')).toBeTruthy();
    });

    it('renders Add Custom Documents List button', () => {
      const { getByText } = renderComponent();
      expect(getByText('Add Custom Documents List')).toBeTruthy();
    });

    it('renders Created as admin checkbox', () => {
      const { getByText } = renderComponent();
      expect(getByText('Created as admin')).toBeTruthy();
    });

    it('renders Created for self checkbox', () => {
      const { getByText } = renderComponent();
      expect(getByText('Created for self')).toBeTruthy();
    });

    it('renders You checkbox', () => {
      const { getByText } = renderComponent();
      expect(getByText('You')).toBeTruthy();
    });

    it('renders word count', () => {
      const { getByText } = renderComponent();
      expect(getByText('0 words')).toBeTruthy();
    });

    it('renders Title labels', () => {
      const { getAllByText } = renderComponent();
      expect(getAllByText('Title').length).toBeGreaterThan(0);
    });

    it('renders upload placeholders', () => {
      const { getAllByText } = renderComponent();
      expect(getAllByText('Click here to upload document').length).toBeGreaterThan(0);
    });

    it('renders Add field buttons', () => {
      const { getAllByText } = renderComponent();
      expect(getAllByText('Add field').length).toBeGreaterThan(0);
    });

    it('renders admin input placeholder', () => {
      const { getByPlaceholderText } = renderComponent();
      expect(getByPlaceholderText('Choose an Admin')).toBeTruthy();
    });

    it('renders creator input placeholder', () => {
      const { getByPlaceholderText } = renderComponent();
      expect(getByPlaceholderText('Choose an Creater')).toBeTruthy();
    });

    it('renders relation input placeholder', () => {
      const { getByPlaceholderText } = renderComponent();
      expect(getByPlaceholderText('Please enter a relation')).toBeTruthy();
    });

    it('renders rich editor', () => {
      const { getByTestId } = renderComponent();
      expect(getByTestId('rich-editor')).toBeTruthy();
    });
  });

  // ========== SUPPORTING DOCUMENT SECTION ==========
  describe('Supporting Document Section', () => {
    it('enters title in supporting document', () => {
      const { getAllByPlaceholderText } = renderComponent();
      const inputs = getAllByPlaceholderText('Please enter a title');
      fireEvent.changeText(inputs[0], 'Test Title');
      expect(inputs[0].props.value).toBe('Test Title');
    });

    it('adds new supporting field', async () => {
      const { getAllByText } = renderComponent();
      const initialCount = getAllByText('Click here to upload document').length;
      
      fireEvent.press(getAllByText('Add field')[0]);
      
      await waitFor(() => {
        expect(getAllByText('Click here to upload document').length).toBe(initialCount + 1);
      });
    });

    it('removes supporting field', async () => {
      const { getAllByText } = renderComponent();
      
      fireEvent.press(getAllByText('Add field')[0]);
      
      await waitFor(() => {
        const removeButtons = getAllByText('- Remove field');
        expect(removeButtons.length).toBeGreaterThan(0);
        fireEvent.press(removeButtons[0]);
      });
    });

    it('uploads document in supporting section', async () => {
      mockPick.mockResolvedValueOnce([{
        uri: 'file://support.pdf',
        name: 'support.pdf',
        type: 'application/pdf',
        size: 1024,
      }]);

      const { getAllByText, getByText } = renderComponent();
      fireEvent.press(getAllByText('Click here to upload document')[0]);
      
      await waitFor(() => {
        expect(getByText('support.pdf')).toBeTruthy();
      });
    });
  });

  // ========== HOSPITAL SECTION ==========
  describe('Hospital Section', () => {
    it('enters title in hospital document', () => {
      const { getAllByPlaceholderText } = renderComponent();
      const inputs = getAllByPlaceholderText('Please enter a title');
      fireEvent.changeText(inputs[1], 'Hospital Title');
      expect(inputs[1].props.value).toBe('Hospital Title');
    });

    it('adds new hospital field', async () => {
      const { getAllByText } = renderComponent();
      const initialCount = getAllByText('Click here to upload document').length;
      
      fireEvent.press(getAllByText('Add field')[1]);
      
      await waitFor(() => {
        expect(getAllByText('Click here to upload document').length).toBe(initialCount + 1);
      });
    });

    it('uploads document in hospital section', async () => {
      mockPick.mockResolvedValueOnce([{
        uri: 'file://hospital.pdf',
        name: 'hospital.pdf',
        type: 'application/pdf',
        size: 2048,
      }]);

      const { getAllByText, getByText } = renderComponent();
      fireEvent.press(getAllByText('Click here to upload document')[1]);
      
      await waitFor(() => {
        expect(getByText('hospital.pdf')).toBeTruthy();
      });
    });
  });

  // ========== KYC SECTION ==========
  describe('KYC Section', () => {
    it('enters title in KYC document', () => {
      const { getAllByPlaceholderText } = renderComponent();
      const inputs = getAllByPlaceholderText('Please enter a title');
      fireEvent.changeText(inputs[2], 'KYC Title');
      expect(inputs[2].props.value).toBe('KYC Title');
    });

    it('adds new KYC field', async () => {
      const { getAllByText } = renderComponent();
      const initialCount = getAllByText('Click here to upload document').length;
      
      fireEvent.press(getAllByText('Add field')[2]);
      
      await waitFor(() => {
        expect(getAllByText('Click here to upload document').length).toBe(initialCount + 1);
      });
    });

    it('uploads document in KYC section', async () => {
      mockPick.mockResolvedValueOnce([{
        uri: 'file://kyc.pdf',
        name: 'kyc.pdf',
        type: 'application/pdf',
        size: 3072,
      }]);

      const { getAllByText, getByText } = renderComponent();
      fireEvent.press(getAllByText('Click here to upload document')[2]);
      
      await waitFor(() => {
        expect(getByText('kyc.pdf')).toBeTruthy();
      });
    });
  });

  // ========== DOCUMENT PICKER ==========
  describe('Document Picker', () => {
    it('uploads document successfully', async () => {
      mockPick.mockResolvedValueOnce([{
        uri: 'file://test.pdf',
        name: 'test.pdf',
        type: 'application/pdf',
        size: 1024,
      }]);

      const { getAllByText, getByText } = renderComponent();
      fireEvent.press(getAllByText('Click here to upload document')[0]);
      
      await waitFor(() => {
        expect(getByText('test.pdf')).toBeTruthy();
      });
    });

    it('rejects file over 10MB', async () => {
      mockPick.mockResolvedValueOnce([{
        uri: 'file://large.pdf',
        name: 'large.pdf',
        type: 'application/pdf',
        size: 15 * 1024 * 1024,
      }]);

      const { getAllByText, queryByText } = renderComponent();
      fireEvent.press(getAllByText('Click here to upload document')[0]);
      
      await waitFor(() => {
        expect(queryByText('large.pdf')).toBeNull();
      });
    });

    it('handles cancelled picker', async () => {
      mockPick.mockRejectedValueOnce(new Error('cancelled'));
      mockIsCancel.mockReturnValueOnce(true);

      const { getAllByText } = renderComponent();
      fireEvent.press(getAllByText('Click here to upload document')[0]);
      
      await waitFor(() => {
        expect(mockIsCancel).toHaveBeenCalled();
      });
    });

    it('handles picker error', async () => {
      mockPick.mockRejectedValueOnce(new Error('Picker failed'));
      mockIsCancel.mockReturnValueOnce(false);

      const { getAllByText } = renderComponent();
      fireEvent.press(getAllByText('Click here to upload document')[0]);
      
      await waitFor(() => {
        expect(mockPick).toHaveBeenCalled();
      });
    });
  });

  // ========== ADMIN SECTION ==========
  describe('Admin Section', () => {
    it('adds self as admin when checkbox checked', async () => {
      const { getByText } = renderComponent();
      
      fireEvent.press(getByText('Created as admin'));
      
      await waitFor(() => {
        expect(getByText('Test User')).toBeTruthy();
      });
    });

    it('searches admin by name', async () => {
      const { getByPlaceholderText, getByText } = renderComponent();
      
      fireEvent.changeText(getByPlaceholderText('Choose an Admin'), 'Islam');
      
      await waitFor(() => {
        expect(getByText(/Islam Mansuri/)).toBeTruthy();
      });
    });

    it('selects admin from suggestions', async () => {
      const { getByPlaceholderText, getByText } = renderComponent();
      
      fireEvent.changeText(getByPlaceholderText('Choose an Admin'), 'Islam');
      
      await waitFor(() => {
        fireEvent.press(getByText(/Islam Mansuri/));
      });
    });

    it('removes selected admin', async () => {
      const { getByText, getAllByText } = renderComponent();
      
      fireEvent.press(getByText('Created as admin'));
      
      await waitFor(() => {
        const removeButtons = getAllByText('-');
        fireEvent.press(removeButtons[0]);
      });
    });
  });

  // ========== BENEFICIARY SECTION ==========
  describe('Beneficiary Section', () => {
    it('fills beneficiary name when Created for self checked', async () => {
      const mockOnChange = jest.fn();
      const { getByText } = renderComponent({ onChange: mockOnChange });
      
      fireEvent.press(getByText('Created for self'));
      
      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalled();
      });
    });

    it('enters beneficiary relation', () => {
      const { getByPlaceholderText } = renderComponent();
      const input = getByPlaceholderText('Please enter a relation');
      
      fireEvent.changeText(input, 'Brother');
      expect(input.props.value).toBe('Brother');
    });
  });

  // ========== CREATED BY SECTION ==========
  describe('Created By Section', () => {
    it('selects self when You checkbox pressed', async () => {
      const { getByText } = renderComponent();
      
      fireEvent.press(getByText('You'));
      
      await waitFor(() => {
        expect(getByText('Test User')).toBeTruthy();
      });
    });

    it('shows Add New User button when creator selected', async () => {
      const { getByText } = renderComponent();
      
      fireEvent.press(getByText('You'));
      
      await waitFor(() => {
        expect(getByText(/Add New User/)).toBeTruthy();
      });
    });

    it('opens new user form', async () => {
      const { getByText } = renderComponent();
      
      fireEvent.press(getByText('You'));
      await waitFor(() => fireEvent.press(getByText(/Add New User/)));
      
      await waitFor(() => {
        expect(getByText('Name')).toBeTruthy();
        expect(getByText('Designation')).toBeTruthy();
      });
    });

    it('shows alert when adding user without name', async () => {
      const { getByText } = renderComponent();
      
      fireEvent.press(getByText('You'));
      await waitFor(() => fireEvent.press(getByText(/Add New User/)));
      await waitFor(() => fireEvent.press(getByText('Add')));
      
      expect(Alert.alert).toHaveBeenCalledWith('Please enter name and designation before Add');
    });

    it('adds new user successfully', async () => {
      const { getByText, getByPlaceholderText } = renderComponent();
      
      fireEvent.press(getByText('You'));
      await waitFor(() => fireEvent.press(getByText(/Add New User/)));
      
      await waitFor(() => {
        fireEvent.changeText(getByPlaceholderText('Please enter a Name'), 'New Person');
        fireEvent.changeText(getByPlaceholderText('Please enter a designation'), 'Director');
        fireEvent.press(getByText('Add'));
      });
      
      await waitFor(() => {
        expect(getByText('New Person')).toBeTruthy();
      });
    });

    it('goes back from new user form', async () => {
      const { getByText, queryByText } = renderComponent();
      
      fireEvent.press(getByText('You'));
      await waitFor(() => fireEvent.press(getByText(/Add New User/)));
      await waitFor(() => fireEvent.press(getByText('Back')));
      
      await waitFor(() => {
        expect(queryByText('Name')).toBeNull();
      });
    });
  });

  // ========== CUSTOM DOCUMENTS SECTION ==========
  describe('Custom Documents Section', () => {
    it('shows custom documents section', async () => {
      const { getByText } = renderComponent();
      
      fireEvent.press(getByText('Add Custom Documents List'));
      
      await waitFor(() => {
        expect(getByText('Others')).toBeTruthy();
      });
    });

    it('adds new custom document field', async () => {
      const { getByText, getAllByPlaceholderText } = renderComponent();
      
      fireEvent.press(getByText('Add Custom Documents List'));
      
      await waitFor(() => {
        const initialCount = getAllByPlaceholderText('Please enter a Heading').length;
        fireEvent.press(getByText('Add Custom'));
        
        waitFor(() => {
          expect(getAllByPlaceholderText('Please enter a Heading').length).toBe(initialCount + 1);
        });
      });
    });

    it('removes custom document field', async () => {
      const { getByText, getAllByText, queryByText } = renderComponent();
      
      fireEvent.press(getByText('Add Custom Documents List'));
      
      await waitFor(() => {
        const removeButtons = getAllByText('- Remove Field');
        fireEvent.press(removeButtons[0]);
      });
      
      await waitFor(() => {
        expect(queryByText('Others')).toBeNull();
      });
    });
  });

  // ========== ONCHANGE CALLBACKS ==========
  describe('onChange Callbacks', () => {
    it('calls onChange when supporting field changes', async () => {
      const mockOnChange = jest.fn();
      const { getAllByPlaceholderText } = renderComponent({ onChange: mockOnChange });
      
      fireEvent.changeText(getAllByPlaceholderText('Please enter a title')[0], 'Test');
      
      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalled();
      });
    });

    it('calls onChange when admin is selected', async () => {
      const mockOnChange = jest.fn();
      const { getByText } = renderComponent({ onChange: mockOnChange });
      
      fireEvent.press(getByText('Created as admin'));
      
      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalled();
      });
    });

    it('calls onChange when description changes', async () => {
      const mockOnChange = jest.fn();
      const { getByTestId } = renderComponent({ onChange: mockOnChange });
      
      fireEvent.changeText(getByTestId('rich-editor'), 'Description text');
      
      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalled();
      });
    });
  });

  // ========== EDGE CASES ==========
  describe('Edge Cases', () => {
    it('handles empty backendAdmin array', () => {
      const { getByPlaceholderText } = renderComponent({ backendAdmin: [] });
      const input = getByPlaceholderText('Choose an Admin');
      
      fireEvent.changeText(input, 'Test');
      expect(input.props.value).toBe('Test');
    });

    it('handles undefined backendAdmin', () => {
      const { getByPlaceholderText } = renderComponent({ backendAdmin: undefined });
      expect(getByPlaceholderText('Choose an Admin')).toBeTruthy();
    });
  });
});