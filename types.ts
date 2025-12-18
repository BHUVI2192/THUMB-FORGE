export enum GenerationMode {
  TEXT_ONLY = 'TEXT_ONLY',
  IMAGE_CONCEPT = 'IMAGE_CONCEPT'
}

export interface ThumbnailFormData {
  title: string;
  description: string;
  vibe: string; // e.g., "Minimal", "Gaming", "Clickbait"
  colors?: string;
  targetAudience?: string; // For text flow
  emotion?: string; // For text flow
  uploadedImage?: File | null;
}

export interface GeneratedThumbnail {
  id: string;
  imageUrl: string;
  promptUsed: string;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
  results: GeneratedThumbnail[];
}
