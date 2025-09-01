import { useState, useEffect, useRef } from 'react';
import { Input, ALL_FORMATS, BlobSource, CanvasSink } from 'mediabunny';

interface ThumbnailData {
  thumbnails: string[]; // Data URLs of the thumbnail images
  timestamps: number[]; // Corresponding timestamps for each thumbnail
  duration: number; // Total video duration
  width: number; // Thumbnail width
  height: number; // Thumbnail height
}

interface ThumbnailResult {
  data: ThumbnailData | null;
  isLoading: boolean;
  error: string | null;
}

interface ThumbnailOptions {
  thumbnailCount?: number; // Number of thumbnails to generate
  thumbnailSize?: number; // Max dimension size for thumbnails
  fps?: number; // Frames per second (for timeline calculations)
}

// Cache interface for storing processed video thumbnails
interface CachedThumbnailData {
  thumbnails: string[]; // Full set of thumbnails for the entire video
  timestamps: number[]; // Corresponding timestamps
  duration: number;
  width: number;
  height: number;
  fullVideoThumbnailCount: number; // Number of thumbnails generated for full video
}

// Global cache to store thumbnails across component instances
const thumbnailCache = new Map<string, CachedThumbnailData>();
const pendingOperations = new Map<string, Promise<CachedThumbnailData>>();

// Helper function to create a cache key
function createCacheKey(src: string | File, thumbnailSize: number): string {
  if (src instanceof File) {
    // For File objects, use name, size, and lastModified as key components
    return `file:${src.name}:${src.size}:${src.lastModified}:${thumbnailSize}`;
  } else {
    // For URL strings, use the URL and thumbnail size
    return `url:${src}:${thumbnailSize}`;
  }
}

// Helper function to extract thumbnails for a specific time range
function extractThumbnailsForRange(
  cachedData: CachedThumbnailData,
  start: number,
  end: number,
  requestedCount: number
): ThumbnailData {
  const { thumbnails, timestamps, duration, width, height } = cachedData;
  
  // If we want the full video, return as-is but potentially resample
  // Only use full video when both start and end are exactly 0 (indicating full video request)
  if (start === 0 && end === 0) {
    if (thumbnails.length <= requestedCount) {
      return { thumbnails, timestamps, duration, width, height };
    }
    // Downsample if we have more thumbnails than requested
    const step = Math.floor(thumbnails.length / requestedCount);
    const downsampledThumbnails: string[] = [];
    const downsampledTimestamps: number[] = [];
    
    for (let i = 0; i < requestedCount; i++) {
      const index = Math.min(i * step, thumbnails.length - 1);
      downsampledThumbnails.push(thumbnails[index]);
      downsampledTimestamps.push(timestamps[index]);
    }
    
    return {
      thumbnails: downsampledThumbnails,
      timestamps: downsampledTimestamps,
      duration,
      width,
      height
    };
  }
  
  // Filter thumbnails within the specified range
  const filteredIndices: number[] = [];
  const actualStart = Math.max(start, 0);
  const actualEnd = end > 0 ? Math.min(end, duration) : duration;
  
  timestamps.forEach((timestamp, index) => {
    if (timestamp >= actualStart && timestamp <= actualEnd) {
      filteredIndices.push(index);
    }
  });
  
  // If we don't have enough thumbnails in range, find the closest ones
  if (filteredIndices.length < requestedCount) {
    if (filteredIndices.length > 0) {
      // Add thumbnails from just outside the range if available
      const rangeStart = Math.max(0, Math.min(...filteredIndices) - 1);
      const rangeEnd = Math.min(timestamps.length - 1, Math.max(...filteredIndices) + 1);
      
      for (let i = rangeStart; i <= rangeEnd; i++) {
        if (!filteredIndices.includes(i)) {
          filteredIndices.push(i);
        }
      }
    } else {
      // If no thumbnails found in range, find the closest ones to the range
      const targetTime = (actualStart + actualEnd) / 2; // Middle of the requested range
      const closestIndices = timestamps
        .map((timestamp, index) => ({ index, distance: Math.abs(timestamp - targetTime) }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, requestedCount)
        .map(item => item.index);
      
      filteredIndices.push(...closestIndices);
    }
    
    filteredIndices.sort((a, b) => a - b);
  }
  
  // Take up to requestedCount thumbnails, evenly distributed
  const step = Math.max(1, Math.floor(filteredIndices.length / requestedCount));
  const selectedIndices = [];
  
  for (let i = 0; i < Math.min(requestedCount, filteredIndices.length); i++) {
    const index = filteredIndices[Math.min(i * step, filteredIndices.length - 1)];
    selectedIndices.push(index);
  }
  
  return {
    thumbnails: selectedIndices.map(i => thumbnails[i]),
    timestamps: selectedIndices.map(i => timestamps[i]),
    duration,
    width,
    height
  };
}

/**
 * A React hook that processes video files to generate thumbnails using MediaBunny.
 * Implements intelligent caching to avoid regenerating thumbnails during timeline operations.
 * 
 * @param src - URL or File of the video to process
 * @param start - Start time in seconds for thumbnail generation
 * @param end - End time in seconds for thumbnail generation
 * @param options - Configuration options for thumbnail generation
 * @returns {ThumbnailResult} Object containing thumbnail data, loading state, and error state
 */
export function useVideoThumbnailProcessor(
  src: string | File | undefined,
  start: number = 0,
  end: number = 0,
  options: ThumbnailOptions = {}
): ThumbnailResult {
  const [thumbnailData, setThumbnailData] = useState<ThumbnailData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeOperationRef = useRef<string | null>(null);

  const { 
    thumbnailCount = 8, 
    thumbnailSize = 120,
  } = options;

  useEffect(() => {
    if (!src) {
      setThumbnailData(null);
      setIsLoading(false);
      setError(null);
      activeOperationRef.current = null;
      return;
    }

    const cacheKey = createCacheKey(src, thumbnailSize);
    const operationId = `${cacheKey}:${Date.now()}`;
    activeOperationRef.current = operationId;

    // Check if we already have cached data
    const cachedData = thumbnailCache.get(cacheKey);
    if (cachedData) {
      // Extract thumbnails for the requested range from cache
      const extractedData = extractThumbnailsForRange(cachedData, start, end, thumbnailCount);
      setThumbnailData(extractedData);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Check if there's already a pending operation for this cache key
    const pendingOperation = pendingOperations.get(cacheKey);
    if (pendingOperation) {
      setIsLoading(true);
      setError(null);
      
      pendingOperation.then((cachedData) => {
        if (activeOperationRef.current !== operationId) return;
        
        const extractedData = extractThumbnailsForRange(cachedData, start, end, thumbnailCount);
        setThumbnailData(extractedData);
        setIsLoading(false);
      }).catch((err) => {
        if (activeOperationRef.current !== operationId) return;
        
        const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
        setError(errorMessage);
        setIsLoading(false);
      });
      
      return;
    }

    // Start new thumbnail generation
    setIsLoading(true);
    setError(null);
    setThumbnailData(null);

    const generateThumbnails = async (): Promise<CachedThumbnailData> => {
      try {
        let input: Input;

        // Handle both File objects and URL strings
        if (src instanceof File) {
          input = new Input({
            source: new BlobSource(src),
            formats: ALL_FORMATS,
          });
        } else {
          // For URL strings, we need to fetch the file first
          const response = await fetch(src);
          const blob = await response.blob();
          input = new Input({
            source: new BlobSource(blob),
            formats: ALL_FORMATS,
          });
        }

        if (activeOperationRef.current !== operationId) {
          throw new Error('Operation cancelled');
        }

        const videoTrack = await input.getPrimaryVideoTrack();
        if (!videoTrack) {
          throw new Error('File has no video track.');
        }

        if (videoTrack.codec === null) {
          throw new Error('Unsupported video codec.');
        }

        if (!(await videoTrack.canDecode())) {
          throw new Error('Unable to decode the video track.');
        }

        if (activeOperationRef.current !== operationId) {
          throw new Error('Operation cancelled');
        }

        // Calculate thumbnail dimensions
        const width = videoTrack.displayWidth > videoTrack.displayHeight
          ? thumbnailSize
          : Math.floor(thumbnailSize * videoTrack.displayWidth / videoTrack.displayHeight);
        const height = videoTrack.displayHeight > videoTrack.displayWidth
          ? thumbnailSize
          : Math.floor(thumbnailSize * videoTrack.displayHeight / videoTrack.displayWidth);

        // Get video timing information
        const firstTimestamp = await videoTrack.getFirstTimestamp();
        const videoDuration = await videoTrack.computeDuration();

        if (activeOperationRef.current !== operationId) {
          throw new Error('Operation cancelled');
        }

        // Generate thumbnails for the ENTIRE video (not just the requested range)
        // This ensures we can reuse thumbnails for different time ranges
        const fullVideoThumbnailCount = Math.max(30, thumbnailCount * 5); // Generate even more thumbnails for better cache coverage and accuracy
        const timestamps = Array.from(
          { length: fullVideoThumbnailCount },
          (_, i) => firstTimestamp + (i * videoDuration) / Math.max(fullVideoThumbnailCount - 1, 1)
        );

        if (activeOperationRef.current !== operationId) {
          throw new Error('Operation cancelled');
        }

        // Create a CanvasSink for extracting resized frames
        const sink = new CanvasSink(videoTrack, {
          width: Math.floor(width * window.devicePixelRatio),
          height: Math.floor(height * window.devicePixelRatio),
          fit: 'fill',
        });

        const thumbnailUrls: string[] = [];
        const actualTimestamps: number[] = [];

        // Generate thumbnails
        for await (const wrappedCanvas of sink.canvasesAtTimestamps(timestamps)) {
          if (activeOperationRef.current !== operationId) {
            throw new Error('Operation cancelled');
          }

          if (wrappedCanvas) {
            const canvas = wrappedCanvas.canvas as HTMLCanvasElement;
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            thumbnailUrls.push(dataUrl);
            actualTimestamps.push(wrappedCanvas.timestamp);
          }
        }

        if (activeOperationRef.current !== operationId) {
          throw new Error('Operation cancelled');
        }

        const cachedData: CachedThumbnailData = {
          thumbnails: thumbnailUrls,
          timestamps: actualTimestamps,
          duration: videoDuration,
          width,
          height,
          fullVideoThumbnailCount
        };

        // Store in cache
        thumbnailCache.set(cacheKey, cachedData);
        
        return cachedData;

      } catch (err) {
        if (activeOperationRef.current !== operationId) {
          throw new Error('Operation cancelled');
        }
        throw err;
      }
    };

    // Store the promise and start generation
    const operation = generateThumbnails();
    pendingOperations.set(cacheKey, operation);

    operation.then((cachedData) => {
      // Remove from pending operations
      pendingOperations.delete(cacheKey);
      
      if (activeOperationRef.current !== operationId) return;

      // Extract thumbnails for the requested range
      const extractedData = extractThumbnailsForRange(cachedData, start, end, thumbnailCount);
      setThumbnailData(extractedData);
      setIsLoading(false);

    }).catch((err) => {
      // Remove from pending operations
      pendingOperations.delete(cacheKey);
      
      if (activeOperationRef.current !== operationId) return;
      
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Video thumbnail generation error:', err);
      setError(errorMessage);
      setIsLoading(false);
    });

    return () => {
      activeOperationRef.current = null;
    };
  }, [src, thumbnailSize, start, end]); // Note: Removed start, end, thumbnailCount from deps

  // Update thumbnailData when start, end, or thumbnailCount changes (without regenerating)
  useEffect(() => {
    if (!src) return;
    
    const cacheKey = createCacheKey(src, thumbnailSize);
    const cachedData = thumbnailCache.get(cacheKey);
    
    if (cachedData && !isLoading) {
      const extractedData = extractThumbnailsForRange(cachedData, start, end, thumbnailCount);
      setThumbnailData(extractedData);
    }
  }, [src, start, end, thumbnailCount, thumbnailSize, isLoading]);

  return {
    data: thumbnailData,
    isLoading,
    error,
  };
}

// Utility function to clear cache (useful for memory management)
export function clearThumbnailCache(srcPattern?: string | RegExp): void {
  if (!srcPattern) {
    thumbnailCache.clear();
    pendingOperations.clear();
    return;
  }

  const keysToDelete: string[] = [];
  
  thumbnailCache.forEach((_, key) => {
    const matches = typeof srcPattern === 'string' 
      ? key.includes(srcPattern)
      : srcPattern.test(key);
      
    if (matches) {
      keysToDelete.push(key);
    }
  });
  
  keysToDelete.forEach(key => {
    thumbnailCache.delete(key);
    pendingOperations.delete(key);
  });
}

// Utility function to get cache statistics (useful for debugging)
export function getThumbnailCacheStats(): { cacheSize: number; pendingOperations: number; cacheKeys: string[] } {
  return {
    cacheSize: thumbnailCache.size,
    pendingOperations: pendingOperations.size,
    cacheKeys: Array.from(thumbnailCache.keys())
  };
} 