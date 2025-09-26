import { MediaLoadingGrid } from "./media-loading-grid";
import { MediaEmptyState } from "./media-empty-state";

interface MediaItem {
  id: string | number;
  _source: string;
  _sourceDisplayName: string;
  thumbnail?: string;
  src?: any; // For images
}

interface MediaGridProps<T extends MediaItem> {
  items: T[];
  isLoading: boolean;
  isDurationLoading?: boolean;
  loadingItemKey?: string | null;
  hasAdaptors: boolean;
  hasSearched: boolean;
  activeTab: string;
  sourceResults: Array<{
    adaptorName: string;
    adaptorDisplayName: string;
    itemCount: number;
    hasMore: boolean;
    error?: string;
  }>;
  mediaType: string; // e.g., "videos", "images"
  onItemClick: (item: T) => void;
  getThumbnailUrl: (item: T) => string;
  getItemKey: (item: T) => string;
  showSourceBadge?: boolean;
}

/**
 * MediaGrid - Shared media grid component
 * 
 * Provides consistent masonry grid layout and state handling across all media panels.
 * Handles loading states, empty states, and media item display with hover effects.
 */
export const MediaGrid = <T extends MediaItem>({
  items,
  isLoading,
  isDurationLoading = false,
  loadingItemKey = null,
  hasAdaptors,
  hasSearched,
  activeTab,
  sourceResults,
  mediaType,
  onItemClick,
  getThumbnailUrl,
  getItemKey
}: MediaGridProps<T>) => {
  // Get active tab display name for empty state
  const activeTabDisplayName = sourceResults.find(
    s => s.adaptorName === activeTab
  )?.adaptorDisplayName;

  if (isLoading) {
    return <MediaLoadingGrid />;
  }

  if (items.length > 0) {
    return (
      <div className="columns-2 sm:columns-2 gap-3 space-y-3 [&_[data-radix-scroll-area-viewport]]:!scrollbar-none">
        {items.map((item) => {
          const itemKey = getItemKey(item);
          const isItemLoading = isDurationLoading && loadingItemKey === itemKey;
          
          return (
            <button
              key={itemKey}
              className="relative block w-full cursor-pointer border border-transparent rounded-sm overflow-hidden break-inside-avoid mb-3"
              onClick={() => !isItemLoading && onItemClick(item)}
              disabled={isItemLoading}
            >
              <div className="relative">
                <img
                  src={getThumbnailUrl(item)}
                  alt={`${mediaType.slice(0, -1)} from ${item._sourceDisplayName}`}
                  className={`w-full h-auto rounded-sm object-cover transition-opacity duration-200 ${
                    isItemLoading ? 'opacity-50' : 'hover:opacity-60'
                  }`}
                />
                {/* Loading overlay for individual item */}
                {isItemLoading && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
                {!isItemLoading && (
                  <div className="absolute inset-0 bg-background/20 opacity-0 hover:opacity-100 transition-opacity duration-200" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // Determine empty state type
  if (!hasAdaptors)
    return <MediaEmptyState type="no-adaptors" mediaType={mediaType} />;

  if (hasSearched && sourceResults.length > 0) {
    return (
      <MediaEmptyState 
        type="no-results" 
        mediaType={mediaType}
        activeTabName={activeTab !== "all" ? activeTabDisplayName : undefined}
      />
    );
  }

  return <MediaEmptyState type="initial" mediaType={mediaType} />;
}; 