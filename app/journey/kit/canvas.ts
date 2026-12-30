import { CanvasTexture, NoColorSpace, SRGBColorSpace } from 'three';

/** A texture to draw on. `isData` is for textures that hold numbers and not colours. */
export const canvasTexture = (width: number, height: number, isData = false) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d');
  if (!pen) throw new Error('This browser cannot draw on a canvas');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = isData ? NoColorSpace : SRGBColorSpace;
  texture.anisotropy = 16;
  return { pen, width, height, texture };
};
