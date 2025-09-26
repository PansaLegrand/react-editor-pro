import { renderHook } from '@testing-library/react';
import { useTimelineComposition } from '../../../app/reactvideoeditor/pro/components/advanced-timeline/hooks/use-timeline-composition';
import { TimelineTrack } from '../../../app/reactvideoeditor/pro/components/advanced-timeline/types';

// Mock the utility functions
jest.mock('../../../app/reactvideoeditor/pro/components/advanced-timeline/utils', () => ({
  calculateViewportDuration: jest.fn((contentDuration: number, zoomScale: number) => {
    if (zoomScale >= 1) return contentDuration;
    return contentDuration * (1 / Math.max(zoomScale, 0.0001));
  }),
  frameToTime: jest.fn((frame: number, fps: number) => frame / fps),
}));

describe('useTimelineComposition', () => {
  const mockTracks: TimelineTrack[] = [
    {
      id: 'track1',
      name: 'Video Track',
      items: [
        { id: 'item1', trackId: 'track1', start: 0, end: 10, label: 'Video Clip 1', type: 'video' },
        { id: 'item2', trackId: 'track1', start: 15, end: 25, label: 'Video Clip 2', type: 'video' },
      ],
    },
    {
      id: 'track2',
      name: 'Audio Track',
      items: [
        { id: 'item3', trackId: 'track2', start: 5, end: 30, label: 'Audio Clip', type: 'audio' },
      ],
    },
  ];

  const defaultProps = {
    tracks: mockTracks,
    totalDuration: 20,
    currentFrame: 150,
    fps: 30,
    zoomScale: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should calculate composition duration as max of totalDuration and max item end', () => {
    const { result } = renderHook(() => useTimelineComposition(defaultProps));

    // Max item end is 30 (from audio clip), which is greater than totalDuration (20)
    expect(result.current.compositionDuration).toBe(30);
  });

  it('should use totalDuration when it is greater than max item end', () => {
    const propsWithLongerTotal = {
      ...defaultProps,
      totalDuration: 50,
    };

    const { result } = renderHook(() => useTimelineComposition(propsWithLongerTotal));

    expect(result.current.compositionDuration).toBe(50);
  });

  it('should handle empty tracks', () => {
    const propsWithEmptyTracks = {
      ...defaultProps,
      tracks: [],
    };

    const { result } = renderHook(() => useTimelineComposition(propsWithEmptyTracks));

    expect(result.current.compositionDuration).toBe(20); // Should use totalDuration
  });

  it('should handle tracks with no items', () => {
    const propsWithEmptyItems = {
      ...defaultProps,
      tracks: [
        { id: 'track1', name: 'Empty Track', items: [] },
        { id: 'track2', name: 'Another Empty Track', items: [] },
      ],
    };

    const { result } = renderHook(() => useTimelineComposition(propsWithEmptyItems));

    expect(result.current.compositionDuration).toBe(20); // Should use totalDuration
  });

  it('should calculate viewport duration using zoom scale', () => {
    const { result } = renderHook(() => useTimelineComposition(defaultProps));

    expect(result.current.viewportDuration).toBe(30); // Same as composition duration when zoomScale = 1
  });

  it('should calculate viewport duration with zoom out', () => {
    const propsWithZoomOut = {
      ...defaultProps,
      zoomScale: 0.5,
    };

    const { result } = renderHook(() => useTimelineComposition(propsWithZoomOut));

    // When zoomed out, viewport should expand
    expect(result.current.viewportDuration).toBe(60); // 30 * (1 / 0.5)
  });

  it('should convert current frame to time correctly', () => {
    const { result } = renderHook(() => useTimelineComposition(defaultProps));

    // 150 frames at 30 fps = 5 seconds
    expect(result.current.currentTime).toBe(5);
  });

  it('should handle different fps values', () => {
    const propsWithDifferentFps = {
      ...defaultProps,
      fps: 60,
      currentFrame: 300,
    };

    const { result } = renderHook(() => useTimelineComposition(propsWithDifferentFps));

    // 300 frames at 60 fps = 5 seconds
    expect(result.current.currentTime).toBe(5);
  });

  it('should recalculate when tracks change', () => {
    const { result, rerender } = renderHook(
      (props) => useTimelineComposition(props),
      { initialProps: defaultProps }
    );

    expect(result.current.compositionDuration).toBe(30);

    // Add a track with longer items
    const newTracks: TimelineTrack[] = [
      ...mockTracks,
      {
        id: 'track3',
        name: 'Long Track',
        items: [
          { id: 'item4', trackId: 'track3', start: 0, end: 45, label: 'Long Clip', type: 'video' },
        ],
      },
    ];

    rerender({ ...defaultProps, tracks: newTracks });

    expect(result.current.compositionDuration).toBe(45);
  });

  it('should recalculate when totalDuration changes', () => {
    const { result, rerender } = renderHook(
      (props) => useTimelineComposition(props),
      { initialProps: defaultProps }
    );

    expect(result.current.compositionDuration).toBe(30);

    rerender({ ...defaultProps, totalDuration: 60 });

    expect(result.current.compositionDuration).toBe(60);
  });

  it('should recalculate when zoom scale changes', () => {
    const { result, rerender } = renderHook(
      (props) => useTimelineComposition(props),
      { initialProps: defaultProps }
    );

    expect(result.current.viewportDuration).toBe(30);

    rerender({ ...defaultProps, zoomScale: 2 });

    expect(result.current.viewportDuration).toBe(30); // Should stay same when zooming in
  });

  it('should recalculate when current frame changes', () => {
    const { result, rerender } = renderHook(
      (props) => useTimelineComposition(props),
      { initialProps: defaultProps }
    );

    expect(result.current.currentTime).toBe(5);

    rerender({ ...defaultProps, currentFrame: 300 });

    expect(result.current.currentTime).toBe(10); // 300 / 30 = 10
  });

  it('should handle zero fps gracefully', () => {
    const propsWithZeroFps = {
      ...defaultProps,
      fps: 0,
    };

    const { result } = renderHook(() => useTimelineComposition(propsWithZeroFps));

    // Should not crash, frameToTime should handle this
    expect(result.current.currentTime).toBe(Infinity);
  });

  it('should handle negative current frame', () => {
    const propsWithNegativeFrame = {
      ...defaultProps,
      currentFrame: -30,
    };

    const { result } = renderHook(() => useTimelineComposition(propsWithNegativeFrame));

    expect(result.current.currentTime).toBe(-1); // -30 / 30 = -1
  });

  it('should handle very small zoom scale', () => {
    const propsWithTinyZoom = {
      ...defaultProps,
      zoomScale: 0.0001,
    };

    const { result } = renderHook(() => useTimelineComposition(propsWithTinyZoom));

    // Should handle very small zoom without division by zero
    expect(result.current.viewportDuration).toBe(300000); // 30 * (1 / 0.0001)
  });
}); 