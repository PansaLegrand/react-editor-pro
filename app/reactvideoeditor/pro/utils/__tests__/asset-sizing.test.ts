import { calculateIntelligentAssetSize, getAssetDimensions, getAssetDimensionsFromSize } from '../asset-sizing';

describe('Asset Sizing Utilities', () => {
  describe('calculateIntelligentAssetSize', () => {
    const canvasSize = { width: 1920, height: 1080 }; // 16:9 canvas

    it('should use original size when asset is smaller than canvas', () => {
      const assetSize = { width: 800, height: 600 };
      const result = calculateIntelligentAssetSize(assetSize, canvasSize);
      
      expect(result).toEqual({ width: 800, height: 600 });
    });

    it('should fill canvas when aspect ratios match closely', () => {
      const assetSize = { width: 3840, height: 2160 }; // 16:9 but larger
      const result = calculateIntelligentAssetSize(assetSize, canvasSize);
      
      expect(result).toEqual({ width: 1920, height: 1080 });
    });

    it('should scale down maintaining aspect ratio when asset is larger', () => {
      const assetSize = { width: 2000, height: 1000 }; // 2:1 aspect ratio
      const result = calculateIntelligentAssetSize(assetSize, canvasSize);
      
      // Should scale to fit height (1080), width becomes 2160 but limited by canvas width
      expect(result).toEqual({ width: 1920, height: 960 });
    });

    it('should handle portrait assets correctly', () => {
      const assetSize = { width: 1080, height: 1920 }; // 9:16 portrait
      const result = calculateIntelligentAssetSize(assetSize, canvasSize);
      
      // Should scale to fit width (1920), height becomes proportional
      expect(result).toEqual({ width: 608, height: 1080 });
    });

    it('should handle square assets correctly', () => {
      const assetSize = { width: 2000, height: 2000 }; // 1:1 square
      const result = calculateIntelligentAssetSize(assetSize, canvasSize);
      
      // Should scale to fit the smaller dimension (height = 1080)
      expect(result).toEqual({ width: 1080, height: 1080 });
    });

    it('should handle very wide assets', () => {
      const assetSize = { width: 4000, height: 500 }; // Very wide
      const result = calculateIntelligentAssetSize(assetSize, canvasSize);
      
      // Should scale to fit width (1920), height becomes proportional
      expect(result).toEqual({ width: 1920, height: 240 });
    });

    it('should handle very tall assets', () => {
      const assetSize = { width: 500, height: 4000 }; // Very tall
      const result = calculateIntelligentAssetSize(assetSize, canvasSize);
      
      // Should scale to fit height (1080), width becomes proportional
      expect(result).toEqual({ width: 135, height: 1080 });
    });
  });

  describe('getAssetDimensions', () => {
    it('should return dimensions when width and height are provided', () => {
      const asset = { width: 1920, height: 1080 };
      const result = getAssetDimensions(asset);
      
      expect(result).toEqual({ width: 1920, height: 1080 });
    });

    it('should return null when width is missing', () => {
      const asset = { height: 1080 };
      const result = getAssetDimensions(asset);
      
      expect(result).toBeNull();
    });

    it('should return null when height is missing', () => {
      const asset = { width: 1920 };
      const result = getAssetDimensions(asset);
      
      expect(result).toBeNull();
    });

    it('should return null when both dimensions are missing', () => {
      const asset = {};
      const result = getAssetDimensions(asset);
      
      expect(result).toBeNull();
    });
  });

  describe('getAssetDimensionsFromSize', () => {
    it('should return dimensions when size object is provided', () => {
      const asset = { size: { width: 1920, height: 1080 } };
      const result = getAssetDimensionsFromSize(asset);
      
      expect(result).toEqual({ width: 1920, height: 1080 });
    });

    it('should return null when size object is missing', () => {
      const asset = {};
      const result = getAssetDimensionsFromSize(asset);
      
      expect(result).toBeNull();
    });
  });
}); 