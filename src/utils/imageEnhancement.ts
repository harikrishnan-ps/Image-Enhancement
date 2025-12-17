export interface EnhancementOptions {
  brightness?: number;
  contrast?: number;
  denoise?: boolean;
  sharpen?: boolean;
}

export const enhanceLowLightImage = (
  imageData: ImageData,
  options: EnhancementOptions = {}
): ImageData => {
  const {
    brightness = 1.3,
    contrast = 1.2,
    denoise = true,
    sharpen = true,
  } = options;

  const data = new Uint8ClampedArray(imageData.data);
  const width = imageData.width;
  const height = imageData.height;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    r = Math.min(255, r * brightness);
    g = Math.min(255, g * brightness);
    b = Math.min(255, b * brightness);

    r = ((r - 128) * contrast + 128);
    g = ((g - 128) * contrast + 128);
    b = ((b - 128) * contrast + 128);

    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  if (denoise) {
    applyDenoise(data, width, height);
  }

  if (sharpen) {
    applySharpen(data, width, height);
  }

  const enhancedImageData = new ImageData(data, width, height);
  return enhancedImageData;
};

const applyDenoise = (data: Uint8ClampedArray, width: number, height: number): void => {
  const tempData = new Uint8ClampedArray(data);
  const radius = 1;

  for (let y = radius; y < height - radius; y++) {
    for (let x = radius; x < width - radius; x++) {
      let rSum = 0, gSum = 0, bSum = 0, count = 0;

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const idx = ((y + dy) * width + (x + dx)) * 4;
          rSum += tempData[idx];
          gSum += tempData[idx + 1];
          bSum += tempData[idx + 2];
          count++;
        }
      }

      const idx = (y * width + x) * 4;
      data[idx] = rSum / count;
      data[idx + 1] = gSum / count;
      data[idx + 2] = bSum / count;
    }
  }
};

const applySharpen = (data: Uint8ClampedArray, width: number, height: number): void => {
  const tempData = new Uint8ClampedArray(data);
  const kernel = [
    0, -1, 0,
    -1, 5, -1,
    0, -1, 0
  ];

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let r = 0, g = 0, b = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * width + (x + kx)) * 4;
          const kernelValue = kernel[(ky + 1) * 3 + (kx + 1)];
          r += tempData[idx] * kernelValue;
          g += tempData[idx + 1] * kernelValue;
          b += tempData[idx + 2] * kernelValue;
        }
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, g));
      data[idx + 2] = Math.max(0, Math.min(255, b));
    }
  }
};

export const loadImageFromFile = (file: File): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
};

export const getImageDataFromImage = (img: HTMLImageElement): ImageData => {
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

export const imageDataToDataURL = (imageData: ImageData): string => {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};
