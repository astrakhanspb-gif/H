export interface Card {
  id: number;
  images: (string | null)[];
  currentImageIndex: number;
  hebrewWord: string;
  translation: string;
  transcription: string;
  transcription2: string;
  sentence: string;
  learned?: boolean;
}

export interface HistoryItem {
  type: 'image' | 'card';
  cardId?: number;
  imageData?: string;
  data?: Card;
  index?: number;
}