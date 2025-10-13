import { renderHook, act } from '@testing-library/react';
import { useNewItemDrag, setCurrentNewItemDragType, setCurrentNewItemDragData, getCurrentNewItemDragType, getCurrentNewItemDragData } from '../../../app/reactvideoeditor/pro/components/advanced-timeline/hooks/use-new-item-drag';
import { TimelineTrack } from '../../../app/reactvideoeditor/pro/components/advanced-timeline/types';

// Mock the timeline store
const mockSetGhostElement = jest.fn();
const mockSetNewItemDragState = jest.fn();
const mockSetIsValidDrop = jest.fn();

jest.mock('../../../app/reactvideoeditor/pro/components/advanced-timeline/stores/use-timeline-store', () => ({
  __esModule: true,
  default: () => ({
    setGhostElement: mockSetGhostElement,
    setNewItemDragState: mockSetNewItemDragState,
    setIsValidDrop: mockSetIsValidDrop,
    ghostElement: null,
    isValidDrop: true,
  }),
}));

describe('useNewItemDrag', () => {
  // Test data
  const mockTimelineRef = {
    current: {
      getBoundingClientRect: jest.fn(() => ({
        left: 100,
        top: 50,
        width: 800,
        height: 400,
      })),
      contains: jest.fn(() => false),
    } as any,
  };

  const mockTracks: TimelineTrack[] = [
    {
      id: 'track1',
      name: 'Video Track',
      items: [
        { id: 'item1', trackId: 'track1', start: 10, end: 20, label: 'Video Clip' },
        { id: 'item2', trackId: 'track1', start: 30, end: 40, label: 'Another Clip' },
      ],
    },
    {
      id: 'track2',
      name: 'Audio Track',
      items: [
        { id: 'item3', trackId: 'track2', start: 5, end: 15, label: 'Audio Clip' },
      ],
    },
  ];

  const defaultProps = {
    timelineRef: mockTimelineRef,
    totalDuration: 60,
    tracks: mockTracks,
    onNewItemDrop: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset global state
    setCurrentNewItemDragType(null);
    setCurrentNewItemDragData(null);
    // Reset mocks
    mockSetGhostElement.mockClear();
    mockSetNewItemDragState.mockClear();
    mockSetIsValidDrop.mockClear();
  });

  describe('initialization', () => {
    it('should return initial state correctly', () => {
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      expect(result.current.newItemDragState.isDragging).toBe(false);
      expect(result.current.newItemDragState.itemType).toBe(null);
      expect(result.current.newItemDragState.ghostElement).toBe(null);
      expect(result.current.newItemIsValidDrop).toBe(true);
    });

    it('should provide all required handler functions', () => {
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      expect(typeof result.current.handleNewItemDragOver).toBe('function');
      expect(typeof result.current.handleNewItemDragEnd).toBe('function');
      expect(typeof result.current.handleNewItemDragLeave).toBe('function');
      expect(typeof result.current.handleNewItemDrop).toBe('function');
      expect(typeof result.current.clearNewItemDragState).toBe('function');
    });
  });

  describe('global state management', () => {
    it('should set and get current drag type', () => {
      setCurrentNewItemDragType('video');
      expect(getCurrentNewItemDragType()).toBe('video');

      setCurrentNewItemDragType(null);
      expect(getCurrentNewItemDragType()).toBe(null);
    });

    it('should set and get current drag data', () => {
      const testData = { duration: 5, label: 'Test Item' };
      setCurrentNewItemDragData(testData);
      expect(getCurrentNewItemDragData()).toEqual(testData);

      setCurrentNewItemDragData(null);
      expect(getCurrentNewItemDragData()).toBe(null);
    });

    it('should reflect global drag state in hook return values', () => {
      setCurrentNewItemDragType('audio');
      
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      expect(result.current.newItemDragState.isDragging).toBe(true);
      expect(result.current.newItemDragState.itemType).toBe('audio');
    });
  });

  describe('handleNewItemDragOver', () => {
    it('should ignore non-new-item drag events', () => {
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['text/plain'], // Not a new item drag
        },
        clientX: 200,
        clientY: 100,
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockSetGhostElement).not.toHaveBeenCalled();
    });

    it('should handle new item drag with application/json data transfer', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => JSON.stringify({ duration: 10, label: 'Test' })),
        },
        clientX: 300, // 200px from timeline left (100px offset)
        clientY: 100, // 50px from timeline top
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockSetGhostElement).toHaveBeenCalled();
      expect(mockSetNewItemDragState).toHaveBeenCalled();
    });

    it('should calculate correct position percentages', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => '{}'),
        },
        clientX: 500, // 400px from timeline left = 50% of 800px width
        clientY: 138, // 88px from timeline top = 48px after header = track 1 (second track)
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      const ghostCall = mockSetGhostElement.mock.calls[0][0];
      expect(ghostCall[0].left).toBe(50); // 50% position
      expect(ghostCall[0].top).toBe(50); // Track 1 of 2 tracks = 50%
    });

    it('should use custom duration from drag data', () => {
      setCurrentNewItemDragType('video');
      setCurrentNewItemDragData({ duration: 15 });
      
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => '{}'),
        },
        clientX: 300,
        clientY: 100,
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      const ghostCall = mockSetGhostElement.mock.calls[0][0];
      const expectedWidthPercentage = (15 / 60) * 100; // 25%
      expect(ghostCall[0].width).toBe(expectedWidthPercentage);
    });

    it('should throttle updates for similar positions', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent1 = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => '{}'),
        },
        clientX: 300,
        clientY: 100,
      } as any;

      const mockEvent2 = {
        ...mockEvent1,
        clientX: 302, // Only 2px difference - should be throttled
      };

      act(() => {
        result.current.handleNewItemDragOver(mockEvent1);
      });

      mockSetGhostElement.mockClear();

      act(() => {
        result.current.handleNewItemDragOver(mockEvent2);
      });

      expect(mockSetGhostElement).not.toHaveBeenCalled();
    });
  });

  describe('collision detection', () => {
    it('should detect overlap with existing items', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      // Position that would overlap with item1 (10-20 seconds)
      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => JSON.stringify({ duration: 10 })),
        },
        clientX: 200, // 100px from left = 12.5% = 7.5 seconds
        clientY: 90, // First track
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      // Should still call setGhostElement but with collision state
      expect(mockSetGhostElement).toHaveBeenCalled();
      expect(mockSetNewItemDragState).toHaveBeenCalled();
    });

    it('should allow drop in empty space', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      // Position in empty space (25 seconds, no overlap)
      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => JSON.stringify({ duration: 5 })),
        },
        clientX: 433, // ~41.6% = 25 seconds
        clientY: 90, // First track
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      expect(mockSetGhostElement).toHaveBeenCalled();
      expect(result.current.newItemIsValidDrop).toBe(true);
    });
  });

  describe('handleNewItemDrop', () => {
    it('should call onNewItemDrop when no collision', () => {
      const mockOnNewItemDrop = jest.fn();
      const { result } = renderHook(() => 
        useNewItemDrag({ ...defaultProps, onNewItemDrop: mockOnNewItemDrop })
      );

      act(() => {
        result.current.handleNewItemDrop(
          'video',
          0,
          25, // No collision at 25 seconds
          { duration: 5, label: 'Test Item' }
        );
      });

      expect(mockOnNewItemDrop).toHaveBeenCalledWith(
        'video',
        0,
        25,
        { duration: 5, label: 'Test Item' }
      );
    });

    it('should not drop when collision detected', () => {
      const mockOnNewItemDrop = jest.fn();
      const { result } = renderHook(() => 
        useNewItemDrag({ ...defaultProps, onNewItemDrop: mockOnNewItemDrop })
      );

      act(() => {
        result.current.handleNewItemDrop(
          'video',
          0,
          15, // Collision with item1 (10-20 seconds)
          { duration: 10 }
        );
      });

      expect(mockOnNewItemDrop).not.toHaveBeenCalled();
    });

    it('should clear state after drop', () => {
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      act(() => {
        result.current.handleNewItemDrop('video', 0, 25, { duration: 5 });
      });

      expect(mockSetGhostElement).toHaveBeenCalledWith(null);
      expect(mockSetNewItemDragState).toHaveBeenCalledWith({
        isDragging: false,
        itemType: null,
        ghostElement: null,
      });
    });
  });

  describe('handleNewItemDragEnd', () => {
    it('should clear all drag state', () => {
      setCurrentNewItemDragType('video');
      setCurrentNewItemDragData({ duration: 10 });
      
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      act(() => {
        result.current.handleNewItemDragEnd();
      });

      expect(mockSetGhostElement).toHaveBeenCalledWith(null);
      expect(getCurrentNewItemDragType()).toBe(null);
      expect(getCurrentNewItemDragData()).toBe(null);
      expect(mockSetNewItemDragState).toHaveBeenCalledWith({
        isDragging: false,
        itemType: null,
        ghostElement: null,
      });
    });
  });

  describe('handleNewItemDragLeave', () => {
    it('should clear ghost when leaving timeline', () => {
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        relatedTarget: document.createElement('div'), // Outside timeline
      } as any;

      mockTimelineRef.current.contains.mockReturnValue(false);

      act(() => {
        result.current.handleNewItemDragLeave(mockEvent);
      });

      expect(mockSetGhostElement).toHaveBeenCalledWith(null);
    });

    it('should not clear ghost when moving within timeline', () => {
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        relatedTarget: document.createElement('div'),
      } as any;

      mockTimelineRef.current.contains.mockReturnValue(true);

      act(() => {
        result.current.handleNewItemDragLeave(mockEvent);
      });

      expect(mockSetGhostElement).not.toHaveBeenCalled();
    });
  });

  describe('clearNewItemDragState', () => {
    it('should clear all state when called', () => {
      setCurrentNewItemDragType('video');
      setCurrentNewItemDragData({ duration: 10 });
      
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      act(() => {
        result.current.clearNewItemDragState();
      });

      expect(mockSetGhostElement).toHaveBeenCalledWith(null);
      expect(getCurrentNewItemDragType()).toBe(null);
      expect(getCurrentNewItemDragData()).toBe(null);
      expect(mockSetNewItemDragState).toHaveBeenCalledWith({
        isDragging: false,
        itemType: null,
        ghostElement: null,
      });
    });
  });

  describe('edge cases', () => {
    it('should handle missing timelineRef', () => {
      const { result } = renderHook(() => 
        useNewItemDrag({ ...defaultProps, timelineRef: { current: null } })
      );

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => '{}'),
        },
        clientX: 300,
        clientY: 100,
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      expect(mockSetGhostElement).not.toHaveBeenCalled();
    });

    it('should handle invalid JSON in drag data', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => 'invalid json'),
        },
        clientX: 300,
        clientY: 100,
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      // Should still work with default values
      expect(mockSetGhostElement).toHaveBeenCalled();
      const ghostCall = mockSetGhostElement.mock.calls[0][0];
      expect(ghostCall[0].width).toBe(8); // Default 8%
    });

    it('should clamp position to timeline bounds', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => '{}'),
        },
        clientX: 50, // Before timeline start
        clientY: 100,
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      const ghostCall = mockSetGhostElement.mock.calls[0][0];
      expect(ghostCall[0].left).toBe(0); // Clamped to 0%
    });

    it('should handle track index bounds', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => '{}'),
        },
        clientX: 300,
        clientY: 500, // Way below tracks
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      const ghostCall = mockSetGhostElement.mock.calls[0][0];
      expect(ghostCall[0].top).toBe(50); // Clamped to last track (track 1 of 2)
    });
  });

  describe('performance optimizations', () => {
    it('should use default duration when no drag data available', () => {
      setCurrentNewItemDragType('video');
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => '{}'),
        },
        clientX: 300,
        clientY: 100,
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      const ghostCall = mockSetGhostElement.mock.calls[0][0];
      expect(ghostCall[0].width).toBe(8); // Default 8% width
    });

    it('should bound width percentage to reasonable limits', () => {
      setCurrentNewItemDragType('video');
      setCurrentNewItemDragData({ duration: 100 }); // Very long duration
      
      const { result } = renderHook(() => useNewItemDrag(defaultProps));

      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          types: ['application/json'],
          getData: jest.fn(() => '{}'),
        },
        clientX: 300,
        clientY: 100,
      } as any;

      act(() => {
        result.current.handleNewItemDragOver(mockEvent);
      });

      const ghostCall = mockSetGhostElement.mock.calls[0][0];
      expect(ghostCall[0].width).toBe(50); // Clamped to max 50%
    });
  });
}); 