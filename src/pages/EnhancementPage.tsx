import React, { useState, useCallback } from 'react';
import { Upload, Lightbulb, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  enhanceLowLightImage,
  loadImageFromFile,
  getImageDataFromImage,
  imageDataToDataURL,
} from '@/utils/imageEnhancement';

type ProcessingStage = 'idle' | 'processing' | 'adjusting' | 'finalizing' | 'complete';

const EnhancementPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [enhancedImageUrl, setEnhancedImageUrl] = useState<string | null>(null);
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  const validateFile = (file: File): boolean => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file format. Please upload a JPG or PNG image.');
      toast({
        variant: 'destructive',
        title: 'Invalid File Format',
        description: 'Please upload a JPG or PNG image.',
      });
      return false;
    }
    return true;
  };

  const handleFileSelect = useCallback((file: File) => {
    if (!validateFile(file)) {
      return;
    }

    setError(null);
    setSelectedFile(file);
    setEnhancedImageUrl(null);
    setProcessingStage('idle');

    const url = URL.createObjectURL(file);
    setOriginalImageUrl(url);
  }, [toast]);

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const enhanceImage = async () => {
    if (!selectedFile) return;

    try {
      setError(null);
      setProcessingStage('processing');

      await new Promise(resolve => setTimeout(resolve, 500));

      const img = await loadImageFromFile(selectedFile);

      setProcessingStage('adjusting');
      await new Promise(resolve => setTimeout(resolve, 800));

      const imageData = getImageDataFromImage(img);
      const enhancedData = enhanceLowLightImage(imageData);

      setProcessingStage('finalizing');
      await new Promise(resolve => setTimeout(resolve, 500));

      const enhancedUrl = imageDataToDataURL(enhancedData);
      setEnhancedImageUrl(enhancedUrl);
      setProcessingStage('complete');

      toast({
        title: 'Enhancement Complete',
        description: 'Your image has been successfully enhanced.',
      });
    } catch (err) {
      setError('Image is too dark or corrupted to enhance effectively.');
      setProcessingStage('idle');
      toast({
        variant: 'destructive',
        title: 'Enhancement Failed',
        description: 'Image is too dark or corrupted to enhance effectively.',
      });
    }
  };

  const getProcessingMessage = () => {
    switch (processingStage) {
      case 'processing':
        return 'Processing… Enhancing image quality';
      case 'adjusting':
        return 'Adjusting brightness and reducing noise';
      case 'finalizing':
        return 'Finalizing enhanced image';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 xl:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6 xl:mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Lightbulb className="w-8 h-8 xl:w-10 xl:h-10 text-primary" />
            <h1 className="text-3xl xl:text-4xl font-bold text-foreground">
              Low-Light Image Enhancer
            </h1>
          </div>
          <p className="text-muted-foreground text-sm xl:text-base">
            Automatically improve the quality of low-light or dark images
          </p>
        </div>

        {error && (
          <Card className="mb-6 bg-destructive/10 border-destructive">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="mb-6">
          <CardContent className="p-6">
            <div
              className={`border-2 border-dashed rounded-lg p-8 xl:p-12 text-center transition-colors ${
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-card'
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                onChange={handleFileInputChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center gap-3"
              >
                <Upload className="w-12 h-12 xl:w-16 xl:h-16 text-muted-foreground" />
                <span className="text-foreground font-medium text-base xl:text-lg">
                  Drag & drop a low-light image here or click to upload
                </span>
                <span className="text-sm text-muted-foreground">
                  Accepted formats: JPG, PNG
                </span>
              </label>
            </div>

            {selectedFile && (
              <div className="mt-6">
                <p className="text-sm text-muted-foreground mb-4">
                  The system will automatically adjust lighting, contrast, and colors without over-enhancing the image.
                </p>
                <Button
                  onClick={enhanceImage}
                  disabled={processingStage !== 'idle' && processingStage !== 'complete'}
                  className="w-full xl:w-auto"
                >
                  Enhance Image
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {processingStage !== 'idle' && processingStage !== 'complete' && (
          <Card className="mb-6 bg-primary/5 border-primary">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-foreground font-medium">
                  {getProcessingMessage()}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {originalImageUrl && enhancedImageUrl && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4 text-foreground">
                  Original Image
                </h2>
                <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                  <img
                    src={originalImageUrl}
                    alt="Original"
                    className="w-full h-full object-contain"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4 text-foreground">
                  Enhanced Image
                </h2>
                <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                  <img
                    src={enhancedImageUrl}
                    alt="Enhanced"
                    className="w-full h-full object-contain"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancementPage;
