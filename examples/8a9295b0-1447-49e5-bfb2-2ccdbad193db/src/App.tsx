import React, { useState, useRef } from 'react';
import { Upload, Download, Image as ImageIcon, AlertCircle, Trash2, ZoomIn, ZoomOut, RotateCw, Crop, Settings } from 'lucide-react';

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [targetFormat, setTargetFormat] = useState<string>('image/jpeg');
  const [error, setError] = useState<string | null>(null);
  const [quality, setQuality] = useState<number>(90);
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('请选择有效的图片文件');
        return;
      }
      setError(null);
      setSelectedFile(file);
      setOriginalSize(file.size);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      const img = new Image();
      img.onload = () => {
        setImageSize({ width: img.width, height: img.height });
      };
      img.src = url;
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setOriginalSize(file.size);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setError(null);

      const img = new Image();
      img.onload = () => {
        setImageSize({ width: img.width, height: img.height });
      };
      img.src = url;
    } else {
      setError('请选择有效的图片文件');
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const resetImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    setZoom(100);
    setRotation(0);
    setImageSize(null);
    setOriginalSize(null);
  };

  const convertImage = () => {
    if (!selectedFile || !canvasRef.current || !imageSize) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // 设置画布大小
      const scale = zoom / 100;
      canvas.width = imageSize.width * scale;
      canvas.height = imageSize.height * scale;

      // 清除画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 移动到画布中心进行旋转
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);

      // 绘制图片
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // 导出图片
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `转换后的图片.${targetFormat.split('/')[1]}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
        },
        targetFormat,
        quality / 100
      );
    };

    img.src = previewUrl!;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center gap-3 mb-8">
            <ImageIcon className="w-8 h-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-800">图片格式转换工具</h1>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <p>{error}</p>
            </div>
          )}

          <div className="space-y-6">
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center gap-3"
              >
                <Upload className="w-8 h-8 text-gray-400" />
                <span className="text-gray-600">
                  点击上传或拖拽图片到此处
                </span>
                <span className="text-sm text-gray-400">
                  支持 PNG、JPEG、WebP 格式
                </span>
              </label>
            </div>

            {previewUrl && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    {imageSize && (
                      <span>分辨率: {imageSize.width} x {imageSize.height} px</span>
                    )}
                    {originalSize && (
                      <span className="ml-4">原始大小: {formatFileSize(originalSize)}</span>
                    )}
                  </div>
                  <button
                    onClick={resetImage}
                    className="text-red-600 hover:text-red-700 flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    清除
                  </button>
                </div>

                <div className="relative">
                  <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={previewUrl}
                      alt="预览"
                      className="w-full h-full object-contain transition-transform"
                      style={{
                        transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                      }}
                    />
                  </div>
                  
                  <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg shadow p-2 flex gap-2">
                    <button
                      onClick={() => setZoom(Math.max(10, zoom - 10))}
                      className="p-1.5 hover:bg-gray-100 rounded"
                      title="缩小"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setZoom(Math.min(200, zoom + 10))}
                      className="p-1.5 hover:bg-gray-100 rounded"
                      title="放大"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setRotation((r) => r + 90)}
                      className="p-1.5 hover:bg-gray-100 rounded"
                      title="旋转"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="text-gray-600 hover:text-gray-800 flex items-center gap-2"
                    >
                      <Settings className="w-4 h-4" />
                      高级设置
                    </button>
                  </div>

                  {showAdvanced && (
                    <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                          图片质量: {quality}%
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="100"
                          value={quality}
                          onChange={(e) => setQuality(Number(e.target.value))}
                          className="w-full"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex gap-4 items-center">
                    <select
                      value={targetFormat}
                      onChange={(e) => setTargetFormat(e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    >
                      <option value="image/jpeg">JPEG 格式</option>
                      <option value="image/png">PNG 格式</option>
                      <option value="image/webp">WebP 格式</option>
                    </select>

                    <button
                      onClick={convertImage}
                      className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      转换并下载
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

export default App;