import { useState, useCallback } from "react";
import { CloudUpload, X, Video, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface UploadedFile {
  id: string;
  fileName: string;
  fileSize: string;
  duration?: string;
  resolution?: string;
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
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  }, []);

  const handleFiles = async (files: File[]) => {
    const videoFiles = files.filter(file => file.type.startsWith('video/'));
    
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

        const formData = new FormData();
        formData.append('video', file);

        const response = await apiRequest(
          'POST',
          `/api/campaigns/${campaignId}/videos`,
          formData
        );

        const uploadedFile = await response.json();
        
        onFilesChange([...uploadedFiles, {
          id: uploadedFile.id,
          fileName: uploadedFile.fileName,
          fileSize: formatFileSize(parseInt(uploadedFile.fileSize)),
          duration: uploadedFile.duration ? `${Math.round(parseFloat(uploadedFile.duration))}s` : undefined,
          resolution: uploadedFile.resolution,
        }]);

        toast({
          title: "Upload successful",
          description: `${file.name} uploaded successfully.`,
        });
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload video files.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      await apiRequest('DELETE', `/api/assets/${fileId}`);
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
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Video Creatives *</label>
      <p className="text-sm text-gray-500 mb-4">
        Upload your video creatives. Our AI will transcribe audio and analyze visual elements to generate insights.
      </p>
      
      {/* File Upload Zone */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-gray-300 hover:border-primary/50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="mb-4">
          <CloudUpload className="mx-auto h-12 w-12 text-gray-400" />
        </div>
        <p className="text-lg font-medium text-gray-700 mb-2">
          Drag and drop video files here
        </p>
        <p className="text-sm text-gray-500 mb-4">or click to browse</p>
        <input
          type="file"
          id="video-upload"
          multiple
          accept="video/*"
          className="hidden"
          onChange={handleFileSelect}
          disabled={uploading}
        />
        <Button
          onClick={() => document.getElementById('video-upload')?.click()}
          disabled={uploading}
        >
          <CloudUpload className="w-4 h-4 mr-2" />
          {uploading ? "Uploading..." : "Select Videos"}
        </Button>
        <p className="text-xs text-gray-400 mt-2">
          Supports MP4, MOV, AVI up to 500MB each
        </p>
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6 space-y-3">
          {uploadedFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-md border"
            >
              <div className="flex items-center space-x-3">
                <Video className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{file.fileName}</p>
                  <p className="text-xs text-gray-500">
                    {file.fileSize}
                    {file.duration && ` • ${file.duration}`}
                    {file.resolution && ` • ${file.resolution}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <Check className="w-3 h-3 mr-1" />
                  Uploaded
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteFile(file.id)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
