import { useState, useEffect, useCallback, useMemo } from 'react';

export interface ThumbnailData {
  timestamp: number;
  index: number;
  isLoading?: boolean;
  dataUrl?: string;
}

export interface ThumbnailService {
  getThumbnails(params: {
    videoSrc: string;
    videoStartTime: number;
    durationInFrames: number;
    totalDuration: number;
    thumbnailCount: number;
  }): Promise<ThumbnailData[]>;
  
  getThumbnail(params: {
    videoSrc: string;
    timestamp: number;
    videoStartTime: number;
  }): Promise<string | null>;
}

export interface UseVideoThumbnailsParams {
  videoSrc: string;
  videoStartTime: number;
  durationInFrames: number;
  totalDuration: number;
  maxThumbnails?: number;
  thumbnailService: ThumbnailService;
  zoomScale: number;
}

export interface UseVideoThumbnailsReturn {
  thumbnails: ThumbnailData[];
  isInitializing: boolean;
  error: string | null;
  loadThumbnail: (thumbnailIndex: number, timestamp: number) => Promise<void>;
}

export function useVideoThumbnails({
  videoSrc,
  videoStartTime,
  durationInFrames,
  totalDuration,
  maxThumbnails = 300,
  thumbnailService,
  zoomScale,
}: UseVideoThumbnailsParams): UseVideoThumbnailsReturn {
  const [thumbnails, setThumbnails] = useState<ThumbnailData[]>([]);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate how many thumbnails we need based on zoom scale
  const thumbnailCount = useMemo(() => {
    // Base calculation: estimate pixel width and determine thumbnails
    const estimatedWidth = (durationInFrames / totalDuration) * 1000;
    
    // Apply zoom scale - more zoom means more thumbnails for precision
    // At 1x zoom: ~40px per thumbnail
    // At 2x zoom: ~20px per thumbnail (more detail)
    // At 0.5x zoom: ~80px per thumbnail (less detail)
    const pixelsPerThumbnail = Math.max(20, 40 / zoomScale);
    const thumbnailsBasedOnWidth = Math.floor((estimatedWidth * zoomScale) / pixelsPerThumbnail);
    
    // Ensure minimum for usability and respect maximum
    const minThumbnails = Math.max(3, Math.floor(5 * zoomScale));
    const calculatedCount = Math.max(minThumbnails, Math.min(maxThumbnails, thumbnailsBasedOnWidth));
    
    return calculatedCount;
  }, [durationInFrames, totalDuration, maxThumbnails, zoomScale]);

  // Initialize thumbnails
  const initializeThumbnails = useCallback(async () => {
    setIsInitializing(true);
    setError(null);

    try {
      const thumbnailData = await thumbnailService.getThumbnails({
        videoSrc,
        videoStartTime,
        durationInFrames,
        totalDuration,
        thumbnailCount,
      });
      
      setThumbnails(thumbnailData);
    } catch (err) {
      console.error('Failed to initialize thumbnails:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsInitializing(false);
    }
  }, [videoSrc, videoStartTime, durationInFrames, totalDuration, thumbnailCount, thumbnailService]);

  // Load individual thumbnail
  const loadThumbnail = useCallback(async (thumbnailIndex: number, timestamp: number) => {
    // Mark as loading
    setThumbnails(prev => prev.map((thumb, idx) => 
      idx === thumbnailIndex 
        ? { ...thumb, isLoading: true }
        : thumb
    ));

    try {
      const dataUrl = await thumbnailService.getThumbnail({
        videoSrc,
        timestamp,
        videoStartTime,
      });
      
      setThumbnails(prev => prev.map((thumb, idx) => 
        idx === thumbnailIndex 
          ? { ...thumb, dataUrl: dataUrl || undefined, isLoading: false }
          : thumb
      ));
    } catch (err) {
      console.error(`Failed to load thumbnail ${thumbnailIndex}:`, err);
      setThumbnails(prev => prev.map((thumb, idx) => 
        idx === thumbnailIndex 
          ? { ...thumb, isLoading: false }
          : thumb
      ));
    }
  }, [videoSrc, videoStartTime, thumbnailService]);

  // Initialize when dependencies change
  useEffect(() => {
    initializeThumbnails();
  }, [initializeThumbnails]);

  return {
    thumbnails,
    isInitializing,
    error,
    loadThumbnail,
  };
} 