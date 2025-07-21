import { useState, useCallback } from "react";
import { CloudUpload, X, Video, Trash2, Check, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface UploadedFile {
  id: string;
  fileName: string;
  fileSize: string;
  duration?: string;
  resolution?: string;
  url?: string;
  uploading?: boolean;
}

interface FileUploadProps {
  campaignId: string;
  uploadedFiles: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
}

export default function FileUpload({ campaignId, uploadedFiles, onFilesChange }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  }, [handleFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
    // Reset the input value to allow selecting the same file again
    e.target.value = '';
  }, [handleFiles]);

  const handleFiles = useCallback(async (files: File[]) => {
    const videoFiles = files.filter(file => file.type.startsWith('video/'));
    
    // Check if adding these files would exceed the 5-video limit
    if (uploadedFiles.length + videoFiles.length > 5) {
      toast({
        title: "Upload Limit Reached",
        description: "You have reached your allotted preview limit. Contact Qortex Customer Success to learn about our subscription and data licensing options.",
        variant: "destructive",
        action: (
          <a href="mailto:support@qortex.ai" className="text-primary underline text-sm">
            Contact Support
          </a>
        ),
      });
      return;
    }
    
    if (videoFiles.length === 0) {
      toast({
        title: "Invalid files",
        description: "Please select video files only.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      for (const file of videoFiles) {
        if (file.size > 500 * 1024 * 1024) { // 500MB limit
          toast({
            title: "File too large",
            description: `${file.name} is too large. Maximum size is 500MB.`,
            variant: "destructive",
          });
          continue;
        }

        // Create preview URL immediately for local preview
        const previewUrl = URL.createObjectURL(file);
        
        // Try to extract duration client-side
        let clientDuration: number | undefined;
        try {
          const video = document.createElement('video');
          video.preload = 'metadata';
          video.src = previewUrl;
          
          await new Promise((resolve) => {
            video.onloadedmetadata = () => {
              clientDuration = video.duration;
              resolve(null);
            };
            // Timeout after 2 seconds
            setTimeout(resolve, 2000);
          });
        } catch (e) {
          console.warn('Client-side duration extraction failed:', e);
        }
        
        // Add file to UI immediately with preview
        const tempFile = {
          id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          fileName: file.name,
          fileSize: formatFileSize(file.size),
          duration: clientDuration ? `${Math.round(clientDuration)}s` : undefined,
          resolution: undefined,
          url: previewUrl,
          uploading: true,
        };
        
        onFilesChange([...uploadedFiles, tempFile]);

        const formData = new FormData();
        formData.append('video', file);

        const response = await apiRequest(
          'POST',
          `/api/campaigns/${campaignId}/videos`,
          formData
        );

        const uploadedFile = await response.json();
        
        // Update the temp file with real data
        onFilesChange(prev => prev.map(f => 
          f.id === tempFile.id 
            ? {
                id: uploadedFile.id,
                fileName: uploadedFile.fileName,
                fileSize: formatFileSize(parseInt(uploadedFile.fileSize)),
                duration: uploadedFile.duration ? `${Math.round(parseFloat(uploadedFile.duration))}s` : undefined,
                resolution: uploadedFile.resolution,
                url: uploadedFile.url, // Use the server URL, not the blob URL
                uploading: false,
              }
            : f
        ));

        toast({
          title: "Upload successful",
          description: `${file.name} uploaded successfully.`,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload video files.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  }, [campaignId, uploadedFiles, onFilesChange, toast]);

  const handleDeleteFile = async (fileId: string) => {
    try {
      await apiRequest('DELETE', `/api/assets/${fileId}`);
      
      // Clean up blob URL if it exists
      const fileToDelete = uploadedFiles.find(f => f.id === fileId);
      if (fileToDelete?.url && fileToDelete.url.startsWith('blob:')) {
        URL.revokeObjectURL(fileToDelete.url);
      }
      
      onFilesChange(uploadedFiles.filter(file => file.id !== fileId));
      toast({
        title: "File deleted",
        description: "Video file has been removed.",
      });
    } catch (error) {
      toast({
        title: "Delete failed",
        description: "Failed to delete video file.",
        variant: "destructive",
      });
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Uploaded Files Section - Above upload zone */}
      {uploadedFiles.length > 0 && (
        <div>
          <h4 className="text-lg font-medium text-foreground mb-4">Uploaded Videos ({uploadedFiles.length})</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {uploadedFiles.map((file) => (
              <Card key={file.id} className="card-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-4">
                    {/* Video Preview */}
                    <div className="flex-shrink-0 w-24 h-16 bg-muted rounded-lg overflow-hidden relative">
                      {file.url ? (
                        <>
                          <video
                            key={file.url} // Force re-render when URL changes
                            src={file.url}
                            className="w-full h-full object-cover"
                            muted
                            preload="metadata"
                            playsInline
                            onLoadedMetadata={(e) => {
                              // Set current time to get first frame as thumbnail
                              e.currentTarget.currentTime = 0.5;
                            }}
                            onError={() => {
                              console.log('Video load error for:', file.fileName);
                            }}
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/40 transition-colors">
                            <Play className="w-4 h-4 text-white drop-shadow-sm" />
                          </div>
                          {file.uploading && (
                            <div className="absolute top-1 right-1">
                              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                            </div>
                          )}
                        </>
                      ) : file.id.startsWith('demo_') ? (
                        // Demo video preview with gradient background
                        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center relative">
                          <div className="absolute inset-0 bg-black/20"></div>
                          <div className="relative z-10 flex flex-col items-center justify-center text-white">
                            <Video className="w-5 h-5 mb-1" />
                            <div className="text-[10px] font-bold tracking-wide">DEMO</div>
                          </div>
                          <div className="absolute inset-0 flex items-center justify-center hover:bg-black/20 transition-colors">
                            <div className="bg-white/20 backdrop-blur-sm rounded-full p-1">
                              <Play className="w-3 h-3 text-white fill-white" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full bg-muted flex items-center justify-center">
                          <Video className="w-6 h-6 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    
                    {/* File Details */}
                    <div className="flex-1 min-w-0">
                      <h5 className="text-sm font-medium text-foreground truncate">{file.fileName}</h5>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-xs text-muted-foreground">{file.fileSize}</span>
                        {file.duration && <span className="text-xs text-muted-foreground">{file.duration}</span>}
                        {file.resolution && <span className="text-xs text-muted-foreground">{file.resolution}</span>}
                      </div>
                    </div>
                    
                    {/* Remove Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* File Upload Zone - Smaller and below uploaded files */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Upload Video Creatives</label>
            <p className="text-xs text-muted-foreground">
              Upload your video creatives. Our AI will transcribe audio and analyze visual elements.
            </p>
          </div>
          <div className="text-xs text-muted-foreground">
            {uploadedFiles.length}/5 videos uploaded
          </div>
        </div>
        
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : uploadedFiles.length > 0
              ? "border-green-500 bg-green-500/5"
              : "border-border bg-muted/50 hover:border-primary/50"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="mb-3">
            <CloudUpload className="mx-auto h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">
            Drag and drop video files here
          </p>
          <p className="text-xs text-muted-foreground mb-3">or click to browse</p>
          <input
            type="file"
            id="video-upload"
            multiple
            accept="video/*"
            className="hidden"
            onChange={handleFileSelect}
            disabled={uploading || uploadedFiles.length >= 5}
          />
          <Button
            size="sm"
            onClick={() => document.getElementById('video-upload')?.click()}
            disabled={uploading || uploadedFiles.length >= 5}
          >
            <CloudUpload className="w-4 h-4 mr-2" />
            {uploading ? "Uploading..." : uploadedFiles.length >= 5 ? "Limit Reached" : "Select Videos"}
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            Supports MP4, MOV, AVI up to 500MB each • {5 - uploadedFiles.length} uploads remaining
          </p>
        </div>
      </div>
    </div>
  );
}
