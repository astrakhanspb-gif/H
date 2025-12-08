import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Upload, 
  Trash2, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Undo, 
  Plus, 
  GalleryVertical, 
  Ban, 
  Image as ImageIcon, 
  LayoutGrid,
  ArrowLeft,
  Grid3x3,
  CreditCard,
  FileDown,
  FileUp,
  CheckCircle,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import { Card, HistoryItem } from './types';

// Polyfill for window.storage if it doesn't exist (for browser compatibility)
const storage = {
  get: async (key: string) => {
    if ((window as any).storage) return (window as any).storage.get(key);
    const val = localStorage.getItem(key);
    return val ? { value: val } : null;
  },
  set: async (key: string, value: string) => {
    if ((window as any).storage) return (window as any).storage.set(key, value);
    localStorage.setItem(key, value);
  }
};

// Helper to convert buffer to base64
const bufferToBase64 = (buffer: any) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
};

// Custom Icon Components
const CustomCardIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <line x1="8" y1="18" x2="16" y2="18" />
  </svg>
);

const CustomCardWithImageIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <div className="relative flex items-center justify-center">
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      {/* Card Frame */}
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      
      {/* Bottom Text Line at y=18 (raised from 20) */}
      <line x1="7" y1="18" x2="17" y2="18" />
    </svg>
    
    {/* Internal Image Icon (Centered and slightly adjusted up with pb-1) */}
    <div className="absolute inset-0 flex items-center justify-center pb-1">
        <ImageIcon size={size * 0.4} strokeWidth={2} />
    </div>
  </div>
);

const CustomAddImagesIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <div className="relative flex items-center justify-center">
      {/* Frame */}
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
      >
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      </svg>
      {/* Content */}
      <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
             <ImageIcon size={size * 0.5} strokeWidth={2} />
             <div className="absolute -bottom-1 -right-1 bg-blue-600 rounded-full border border-blue-600">
                <ImageIcon size={size * 0.3} strokeWidth={2} className="text-white" />
             </div>
          </div>
      </div>
  </div>
);

const CustomDeleteImagesIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
   <div className="relative flex items-center justify-center">
      {/* Frame */}
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
      >
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      </svg>
      {/* Content */}
      <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative top-1">
             <ImageIcon size={size * 0.5} strokeWidth={2} />
             <div className="absolute -bottom-1 -right-1 bg-red-500 rounded-full border border-red-500">
                <Trash2 size={size * 0.3} strokeWidth={2} className="text-white" />
             </div>
          </div>
      </div>
  </div>
);

const CustomDeleteCardIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
    <div className="relative flex items-center justify-center">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
      >
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
        <line x1="8" y1="18" x2="12" y2="18" /> 
      </svg>
      <div className="absolute -bottom-1 -right-1 bg-red-500 rounded-full border border-red-500 p-[1px]">
          <Trash2 size={size * 0.4} strokeWidth={2} className="text-white" />
      </div>
  </div>
);


export default function HebrewFlashcards() {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageScale, setImageScale] = useState(1);
  const [deletedHistory, setDeletedHistory] = useState<HistoryItem[]>([]);
  const [view, setView] = useState<'card' | 'list' | 'compact'>('card');
  const [section, setSection] = useState<'learning' | 'learned'>('learning');
  const [isLoading, setIsLoading] = useState(false);
  
  // 'main' = center area, 'new' = create button, 'append' = add image button
  const [dragTarget, setDragTarget] = useState<'main' | 'new' | 'append' | null>(null);
  
  // Ref for the smart upload (Context aware: Fill empty OR Create new)
  const smartFileInputRef = useRef<HTMLInputElement>(null);
  // Ref for the append upload input (used for adding extra images to current card)
  const appendFileInputRef = useRef<HTMLInputElement>(null);
  // Ref for Excel import
  const excelInputRef = useRef<HTMLInputElement>(null);

  const createEmptyCard = (): Card => ({
    id: Date.now(),
    images: [null],
    currentImageIndex: 0,
    hebrewWord: '',
    translation: '',
    transcription: '',
    transcription2: '',
    sentence: '',
    learned: false
  });

  // Загрузка карточек из хранилища при запуске
  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    try {
      const result = await storage.get('hebrew-cards');
      if (result && result.value) {
        const loadedCards = JSON.parse(result.value);
        setCards(loadedCards.length > 0 ? loadedCards : [createEmptyCard()]);
      } else {
        setCards([createEmptyCard()]);
      }
    } catch (error) {
      console.error('Error loading cards:', error);
      setCards([createEmptyCard()]);
    }
  };

  const saveCards = async (newCards: Card[]) => {
    try {
      await storage.set('hebrew-cards', JSON.stringify(newCards));
    } catch (error) {
      console.error('Ошибка сохранения:', error);
    }
  };

  // Compute which cards to show based on section
  const filteredCards = cards.filter(card => {
    if (section === 'learned') return card.learned;
    return !card.learned; // Default is 'learning' (unlearned)
  });

  // Current Card based on FILTERED list
  const currentCard = filteredCards[currentIndex] || createEmptyCard();
  
  const totalImages = currentCard.images?.length || 0;
  const imageIndex = currentCard.currentImageIndex || 0;
  const currentImage = currentCard.images?.[imageIndex] || null;

  // Ensure currentIndex is valid when filteredCards changes
  useEffect(() => {
    if (filteredCards.length === 0) {
      setCurrentIndex(0);
    } else if (currentIndex >= filteredCards.length) {
      setCurrentIndex(filteredCards.length - 1);
    }
  }, [filteredCards.length, section]);


  const handleExportExcel = async () => {
    const ExcelJS = (window as any).ExcelJS;
    const saveAs = (window as any).saveAs;
    
    if (!ExcelJS || !saveAs) {
        alert("Библиотеки для работы с Excel еще не загружены. Пожалуйста, подождите или перезагрузите страницу.");
        return;
    }

    setIsLoading(true);

    try {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Cards');

        // Define columns
        worksheet.columns = [
            { header: 'ID', key: 'id', width: 15 },
            { header: 'Русский', key: 'translation', width: 20 },
            { header: 'Иврит', key: 'hebrewWord', width: 20 },
            { header: 'Перевод', key: 'transcription', width: 20 },
            { header: 'Транскрипция', key: 'transcription2', width: 20 },
            { header: 'Предложения', key: 'sentence', width: 30 },
            { header: 'Статус', key: 'learned', width: 10 },
            { header: 'Изображение (Visual)', key: 'visual_preview', width: 20 }
            // Note: Data chunks will be added dynamically in columns after this
        ];

        // Process rows
        for (let i = 0; i < cards.length; i++) {
            const card = cards[i];
            const rowIndex = i + 2; // +1 for header, +1 because excel is 1-based
            
            const row = worksheet.getRow(rowIndex);
            
            row.values = {
                id: card.id,
                translation: card.translation,
                hebrewWord: card.hebrewWord,
                transcription: card.transcription,
                transcription2: card.transcription2,
                sentence: card.sentence,
                learned: card.learned ? 'Выучено' : 'Учу'
            };

            // Handle Images
            if (card.images && card.images.length > 0) {
                // 1. Store complete image data as JSON chunks in hidden columns
                // Excel cells have a limit of 32,767 characters. Base64 can be huge.
                const allImagesJson = JSON.stringify(card.images);
                const chunkSize = 32000;
                const numChunks = Math.ceil(allImagesJson.length / chunkSize);
                
                // Store chunk count in column 10 (J)
                row.getCell(10).value = numChunks;
                
                for (let c = 0; c < numChunks; c++) {
                    const chunk = allImagesJson.substr(c * chunkSize, chunkSize);
                    // Store chunks starting from column 11 (K)
                    row.getCell(11 + c).value = chunk;
                }

                // 2. Add the FIRST image visually to the sheet for the user to see
                const firstImage = card.images[0];
                if (firstImage && firstImage.startsWith('data:image')) {
                    try {
                        const imageId = workbook.addImage({
                            base64: firstImage,
                            extension: 'png', // ExcelJS auto-detects mime usually, but ext helps
                        });
                        
                        worksheet.addImage(imageId, {
                            tl: { col: 7, row: rowIndex - 1 }, // Column index 7 (Visual col), Row index 0-based
                            ext: { width: 100, height: 100 },
                            editAs: 'oneCell'
                        });
                        
                        // Set row height to accommodate image
                        row.height = 80;
                    } catch (e) {
                        console.error("Failed to add visual image", e);
                    }
                }
            }
        }

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        saveAs(blob, "hebrew_flashcards_with_images.xlsx");

    } catch (error) {
        console.error("Export failed:", error);
        alert("Ошибка при экспорте. Возможно, файлы изображений слишком большие.");
    } finally {
        setIsLoading(false);
    }
  };

  const processExcelFile = async (file: File) => {
    const ExcelJS = (window as any).ExcelJS;
    if (!ExcelJS) {
        alert("Библиотеки для работы с Excel еще не загружены. Пожалуйста, подождите.");
        return;
    }

    setIsLoading(true);

    try {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(file);
        
        const worksheet = workbook.getWorksheet(1); // First sheet
        if (!worksheet) throw new Error("No worksheet found");

        const newCards: Card[] = [];

        // Pre-process visual images if available
        const visualImagesMap: Record<number, string[]> = {};
        if (worksheet.getImages) {
             try {
                 const images = worksheet.getImages();
                 for (const img of images) {
                      const imgModel = workbook.getImage(img.imageId);
                      if (imgModel && imgModel.buffer) {
                          const base64 = bufferToBase64(imgModel.buffer);
                          const ext = imgModel.extension || 'png';
                          const dataUrl = `data:image/${ext};base64,${base64}`;
                          
                          // range.tl.row is 0-based index of the row.
                          // eachRow gives 1-based rowNumber.
                          const rowIndex = Math.floor(img.range.tl.row) + 1;
                          
                          if (!visualImagesMap[rowIndex]) visualImagesMap[rowIndex] = [];
                          visualImagesMap[rowIndex].push(dataUrl);
                      }
                 }
             } catch (e) {
                 console.error("Error extracting visual images:", e);
             }
        }

        worksheet.eachRow((row: any, rowNumber: number) => {
            if (rowNumber === 1) return; // Skip header

            const idVal = row.getCell(1).value;
            const id = idVal ? Number(idVal) : Date.now() + Math.random();
            
            const translation = row.getCell(2).value?.toString() || '';
            const hebrewWord = row.getCell(3).value?.toString() || '';
            const transcription = row.getCell(4).value?.toString() || '';
            const transcription2 = row.getCell(5).value?.toString() || '';
            const sentence = row.getCell(6).value?.toString() || '';
            const status = row.getCell(7).value?.toString() || '';
            
            // Reconstruct Images
            let images: (string | null)[] = [null];
            
            // Priority 1: Hidden JSON Chunks (from app export)
            const numChunksVal = row.getCell(10).value;
            const numChunks = numChunksVal ? Number(numChunksVal) : 0;
            let imagesFound = false;

            if (numChunks > 0) {
                let fullJson = "";
                for (let c = 0; c < numChunks; c++) {
                    const chunk = row.getCell(11 + c).value?.toString() || "";
                    fullJson += chunk;
                }
                
                try {
                    const parsedImages = JSON.parse(fullJson);
                    if (Array.isArray(parsedImages)) {
                        images = parsedImages;
                        imagesFound = true;
                    }
                } catch (e) {
                    console.error("Failed to parse image data for row", rowNumber, e);
                }
            }
            
            // Priority 2: Visual Images (Manually added or simplified)
            if (!imagesFound && visualImagesMap[rowNumber] && visualImagesMap[rowNumber].length > 0) {
                 images = visualImagesMap[rowNumber];
                 imagesFound = true;
            }

            // Priority 3: Text URL in Visual Column (Column 8)
            if (!imagesFound) {
                 const visualColValue = row.getCell(8).value;
                 if (typeof visualColValue === 'string' && visualColValue.trim().length > 0) {
                      const val = visualColValue.trim();
                      // Simple check if it looks like a URL or Data URI
                      if (val.startsWith('http') || val.startsWith('data:image')) {
                           images = [val];
                      }
                 }
            }

            newCards.push({
                id,
                images,
                currentImageIndex: 0,
                translation,
                hebrewWord,
                transcription,
                transcription2,
                sentence,
                learned: status === 'Выучено'
            });
        });

        if (newCards.length > 0) {
            setCards(newCards);
            saveCards(newCards);
            setCurrentIndex(0);
            setSection('learning');
            alert(`Успешно загружено ${newCards.length} карточек с изображениями.`);
        } else {
            alert("Файл пуст или имеет неверный формат.");
        }

    } catch (error) {
        console.error("Import failed:", error);
        alert("Ошибка при импорте файла. Убедитесь, что это правильный .xlsx файл.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        processExcelFile(file);
    }
    if(e.target) e.target.value = '';
  };

  // Helper to update a specific card in the main list by ID
  const updateCardInList = (updatedCard: Card) => {
    const newCards = cards.map(c => c.id === updatedCard.id ? updatedCard : c);
    setCards(newCards);
    saveCards(newCards);
  };

  // Logic to process a dropped or selected image file for "Create/Smart" button
  const processSmartImageFile = (file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        // If filtered list is empty, we must be creating a new card regardless
        const cardToUpdate = filteredCards[currentIndex];
        
        let shouldCreateNew = false;
        
        if (!cardToUpdate) {
            shouldCreateNew = true;
        } else {
             // Check if current slot is empty
            const idx = cardToUpdate.currentImageIndex || 0;
            const isCurrentImageEmpty = !cardToUpdate.images || 
                                        cardToUpdate.images.length === 0 || 
                                        cardToUpdate.images[idx] === null;
             
             if (!isCurrentImageEmpty) {
                 shouldCreateNew = true;
             }
        }

        if (!shouldCreateNew && cardToUpdate) {
            const updatedCard = { ...cardToUpdate };
            if (!updatedCard.images || updatedCard.images.length === 0) {
                updatedCard.images = [null];
                updatedCard.currentImageIndex = 0;
            }
            updatedCard.images[updatedCard.currentImageIndex] = reader.result as string;
            updateCardInList(updatedCard);
        } else {
            const newCard = createEmptyCard();
            newCard.images = [reader.result as string];
            newCard.learned = section === 'learned';
            
            const updatedCards = [...cards, newCard];
            setCards(updatedCards);
            
            const newFilteredLength = cards.filter(c => section === 'learned' ? c.learned : !c.learned).length + 1;
            setCurrentIndex(newFilteredLength - 1);
            
            saveCards(updatedCards);
        }
        setImageScale(1);
      };
      reader.readAsDataURL(file);
  };

   // Logic to process a dropped or selected image file for "Append" button
  const processAppendImageFile = (file: File) => {
    if (!currentCard) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const updatedCard = { ...currentCard };
      if (!updatedCard.images) updatedCard.images = [null];

      const isPlaceholder = updatedCard.images.length === 1 && updatedCard.images[0] === null;

      if (isPlaceholder) {
          updatedCard.images[0] = reader.result as string;
          updatedCard.currentImageIndex = 0;
      } else {
          updatedCard.images.push(reader.result as string);
          updatedCard.currentImageIndex = updatedCard.images.length - 1;
      }

      updateCardInList(updatedCard);
      setImageScale(1);
    };
    reader.readAsDataURL(file);
  };

  const handleSmartImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSmartImageFile(file);
    }
    if (e.target) e.target.value = '';
  };

  const handleAppendImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processAppendImageFile(file);
    }
    if (e.target) e.target.value = '';
  };

  // --- Drag and Drop Handlers ---

  // Main Central Area
  const handleDragOverMain = (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (dragTarget !== 'main') setDragTarget('main');
  };

  // Generic Leave
  const handleDragLeave = (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setDragTarget(null);
  };

  const handleDropOnCentralArea = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragTarget(null);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        processExcelFile(file);
    } else if (file.type.startsWith('image/')) {
        processSmartImageFile(file);
    }
  };

  // Specific Buttons
  const handleDragOverButton = (e: React.DragEvent<HTMLButtonElement>, target: 'new' | 'append') => {
      e.preventDefault();
      e.stopPropagation();
      setDragTarget(target);
  };

  const handleDropOnCreateButton = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragTarget(null);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        processSmartImageFile(file);
    }
  };

   const handleDropOnAppendButton = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragTarget(null);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        processAppendImageFile(file);
    }
  };


  const addNewCardEmpty = () => {
    const newCard = createEmptyCard();
    newCard.learned = section === 'learned';
    const newCards = [...cards, newCard];
    setCards(newCards);
    
    // Set index to the last item of the current section
    const newFilteredLength = cards.filter(c => section === 'learned' ? c.learned : !c.learned).length + 1;
    setCurrentIndex(newFilteredLength - 1);
    
    saveCards(newCards);
    setImageScale(1);
  };

  const triggerSmartUpload = () => {
    if (smartFileInputRef.current) {
        smartFileInputRef.current.click();
    }
  };

  const triggerAppendImage = () => {
    if (appendFileInputRef.current) {
        appendFileInputRef.current.click();
    }
  };

  const previousImage = () => {
    if (currentCard && currentCard.currentImageIndex > 0) {
      const updatedCard = { ...currentCard, currentImageIndex: currentCard.currentImageIndex - 1 };
      updateCardInList(updatedCard);
      setImageScale(1);
    }
  };

  const nextImage = () => {
    if (!currentCard) return;
    
    const updatedCard = { ...currentCard };
    if (!updatedCard.images) {
      updatedCard.images = [null];
      updatedCard.currentImageIndex = 0;
    }
    
    if (updatedCard.currentImageIndex < updatedCard.images.length - 1) {
      updatedCard.currentImageIndex++;
      updateCardInList(updatedCard);
      setImageScale(1);
    }
  };

  const deleteCurrentImage = () => {
    if (!currentCard || !currentCard.images || currentCard.images.length === 0) return;
    
    const updatedCard = { ...currentCard };
    const imageIndex = updatedCard.currentImageIndex;
    const imageToDelete = updatedCard.images[imageIndex];

    if (imageToDelete) {
        const historyItem: HistoryItem = {
            type: 'image',
            cardId: updatedCard.id,
            imageData: imageToDelete,
            index: imageIndex
        };
        setDeletedHistory(prev => [...prev.slice(-9), historyItem]); 
    }

    if (updatedCard.images.length === 1) {
      updatedCard.images = [null];
      updatedCard.currentImageIndex = 0;
    } else {
      updatedCard.images.splice(imageIndex, 1);
      if (updatedCard.currentImageIndex >= updatedCard.images.length) {
        updatedCard.currentImageIndex = updatedCard.images.length - 1;
      }
    }
    
    updateCardInList(updatedCard);
  };

  const deleteCurrentCard = () => {
    if (!currentCard) return;

    const historyItem: HistoryItem = { 
        type: 'card', 
        data: currentCard, 
        index: currentIndex 
    };
    setDeletedHistory(prev => [...prev.slice(-9), historyItem]); 
    
    // Remove from main list
    const newCards = cards.filter(c => c.id !== currentCard.id);
    
    // If we removed the last card in the main list, ensure we have at least one empty card IF it was the only card. 
    // BUT we have sections now. If we delete the last card in "Learned", it should just be empty.
    // If we delete the last card in "Learning" (and no learned cards), maybe revert to empty default?
    // For now, simple deletion.
    if (newCards.length === 0) {
        const empty = createEmptyCard();
        setCards([empty]);
        setCurrentIndex(0);
        saveCards([empty]);
    } else {
        setCards(newCards);
        // Adjust index if we deleted the last item in the *filtered* view
        if (currentIndex >= filteredCards.length - 1) {
            setCurrentIndex(Math.max(0, filteredCards.length - 2));
        }
        saveCards(newCards);
    }
  };

  const markAsLearned = () => {
    if (!currentCard) return;
    const updatedCard = { ...currentCard, learned: true };
    updateCardInList(updatedCard);
    // Since card leaves the current view (learning -> learned), we might need to adjust index
    if (currentIndex >= filteredCards.length - 1) {
        setCurrentIndex(Math.max(0, filteredCards.length - 2));
    }
  };
  
  const markAsUnlearned = () => {
      if (!currentCard) return;
      const updatedCard = { ...currentCard, learned: false };
      updateCardInList(updatedCard);
      if (currentIndex >= filteredCards.length - 1) {
        setCurrentIndex(Math.max(0, filteredCards.length - 2));
      }
  };

  const restoreLastDeleted = () => {
    if (deletedHistory.length === 0) return;

    const historyItem = deletedHistory[deletedHistory.length - 1];
    const newHistory = deletedHistory.slice(0, -1);
    setDeletedHistory(newHistory);

    if (historyItem.type === 'image' && historyItem.cardId) {
        const cardToRestore = cards.find(c => c.id === historyItem.cardId);
        if (cardToRestore) {
            const updatedCard = { ...cardToRestore };
            if (updatedCard.images.length === 1 && updatedCard.images[0] === null) {
                updatedCard.images = [historyItem.imageData || null];
                updatedCard.currentImageIndex = 0;
            } else {
                const insertIndex = historyItem.index !== undefined ? historyItem.index : updatedCard.images.length;
                updatedCard.images.splice(insertIndex, 0, historyItem.imageData || null);
                updatedCard.currentImageIndex = insertIndex;
            }
            updateCardInList(updatedCard);
        }
    } else if (historyItem.type === 'card' && historyItem.data) {
        // We need to insert it back. Where?
        // We'll just add it to the cards list.
        const restoredCard = historyItem.data;
        const newCards = [...cards, restoredCard];
        setCards(newCards);
        saveCards(newCards);
        // If the restored card belongs to the current section, we might want to jump to it
        if ((section === 'learned' && restoredCard.learned) || (section === 'learning' && !restoredCard.learned)) {
             // Find its index in the filtered list
             // It is at the end of the main list, so likely at the end of filtered list
             const newFiltered = newCards.filter(c => section === 'learned' ? c.learned : !c.learned);
             const restoredIndex = newFiltered.findIndex(c => c.id === restoredCard.id);
             if (restoredIndex !== -1) setCurrentIndex(restoredIndex);
        }
    }
  };

  const handleTextChange = (field: keyof Card, value: string) => {
    if (!currentCard) return;
    const updatedCard = { ...currentCard, [field]: value };
    updateCardInList(updatedCard);
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setImageScale(1);
    }
  };

  const goToNext = () => {
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setImageScale(1);
    }
  };

  const navigateFromListToCard = (index: number) => {
    setCurrentIndex(index);
    setView('card');
  };

  const zoomIn = () => {
    setImageScale(prev => Math.min(prev + 0.2, 3));
  };

  const zoomOut = () => {
    setImageScale(prev => Math.max(prev - 0.2, 0.5));
  };

  const resetZoom = () => {
    setImageScale(1);
  };

  if (view === 'list' || view === 'compact') {
    const isCompact = view === 'compact';
    
    return (
        <div className="h-screen bg-gray-50 flex flex-col font-sans overflow-hidden relative">
            {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200 p-4 flex items-center justify-between z-10 shrink-0">
                <div className="flex items-center gap-4">
                    {/* Navigation Buttons */}
                    <button 
                        onClick={() => setView('card')}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700"
                        title="Карточки"
                    >
                        <CreditCard size={24} />
                    </button>

                    {isCompact ? (
                         <button 
                            onClick={() => setView('list')}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700"
                            title="Галерея"
                        >
                            <LayoutGrid size={24} />
                        </button>
                    ) : (
                         <button 
                            onClick={() => setView('compact')}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700"
                            title="Мини галерея"
                        >
                            <Grid3x3 size={24} />
                        </button>
                    )}
                    
                    <h1 className="text-xl font-semibold text-gray-800 ml-2">
                        {isCompact ? 'Мини галерея' : 'Галерея'}
                    </h1>
                </div>

                 {/* Excel Buttons in Header for List Views */}
                 <div className="flex gap-2">
                    <button 
                        onClick={handleExportExcel}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700 disabled:opacity-50"
                        title="Скачать Excel с изображениями"
                        disabled={isLoading}
                    >
                        <FileDown size={24} />
                    </button>
                    <button 
                        onClick={() => excelInputRef.current?.click()}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700 disabled:opacity-50"
                        title="Загрузить Excel"
                        disabled={isLoading}
                    >
                        <FileUp size={24} />
                    </button>
                </div>
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto p-4 pb-20">
                {/* Hidden Excel Input */}
                <input 
                    ref={excelInputRef}
                    type="file" 
                    accept=".xlsx, .xls" 
                    onChange={handleImportExcel}
                    className="hidden"
                />

                {isLoading && (
                    <div className="absolute inset-0 bg-white/80 z-50 flex items-center justify-center flex-col">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-2"></div>
                        <div className="text-indigo-600 font-medium">Обработка данных...</div>
                    </div>
                )}

                <div className="max-w-7xl mx-auto space-y-4">
                    {filteredCards.map((card, index) => {
                         const thumbImage = card.images && card.images.length > 0 && card.images[0] ? card.images[0] : null;
                         return (
                            <div 
                                key={card.id} 
                                className={`bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col md:flex-row items-start md:items-center hover:shadow-md transition-shadow ${
                                    isCompact ? 'p-1 gap-2' : 'p-4 gap-4'
                                }`}
                            >
                                {/* Image Column */}
                                <div 
                                    className={`shrink-0 bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity border border-gray-200 ${
                                        isCompact ? 'w-10 h-10' : 'w-24 h-24'
                                    }`} 
                                    onClick={() => navigateFromListToCard(index)}
                                >
                                    {thumbImage ? (
                                        <img src={thumbImage} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <ImageIcon size={isCompact ? 16 : 24} />
                                        </div>
                                    )}
                                </div>

                                {/* Text Columns */}
                                <div className={`flex-1 w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 ${isCompact ? 'gap-1' : 'gap-4'}`}>
                                    <div className="flex flex-col justify-center">
                                        {!isCompact && <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Русский</span>}
                                        <div className={`text-gray-800 font-medium truncate ${isCompact ? 'text-xs' : ''}`} title={card.translation || '—'}>
                                            {card.translation || <span className="text-gray-300 italic">Пусто</span>}
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-center">
                                        {!isCompact && <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Иврит</span>}
                                        <div className={`text-gray-800 font-medium truncate text-right md:text-left ${isCompact ? 'text-xs' : ''}`} dir="rtl" title={card.hebrewWord || '—'}>
                                            {card.hebrewWord || <span className="text-gray-300 italic">Пусто</span>}
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-center">
                                        {!isCompact && <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Перевод</span>}
                                        <div className={`text-gray-800 truncate ${isCompact ? 'text-xs' : ''}`} title={card.transcription || '—'}>
                                            {card.transcription || <span className="text-gray-300 italic">Пусто</span>}
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-center">
                                        {!isCompact && <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Транскрипция</span>}
                                        <div className={`text-gray-800 truncate ${isCompact ? 'text-xs' : ''}`} title={card.transcription2 || '—'}>
                                            {card.transcription2 || <span className="text-gray-300 italic">Пусто</span>}
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-center">
                                        {!isCompact && <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Предложения</span>}
                                        <div className={`text-gray-800 truncate ${isCompact ? 'text-xs' : ''}`} title={card.sentence || '—'}>
                                            {card.sentence || <span className="text-gray-300 italic">Пусто</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                         );
                    })}
                    
                    {filteredCards.length === 0 && (
                        <div className="text-center py-20 text-gray-500">
                           {section === 'learning' ? 'Все карточки выучены! Перейдите в раздел "Выучено".' : 'Нет выученных карточек.'}
                        </div>
                    )}
                </div>
            </div>
             {/* Bottom Floating Navigation for Sections */}
             <div className="absolute bottom-4 right-4 z-30">
                <button
                    onClick={() => {
                        const nextSection = section === 'learning' ? 'learned' : 'learning';
                        setSection(nextSection);
                        setCurrentIndex(0);
                        // Auto-switch view based on section
                        if (nextSection === 'learned') {
                            setView('compact');
                        } else {
                            setView('card');
                        }
                    }}
                    className={`p-3 rounded-full transition-all shadow-lg flex items-center justify-center gap-2 font-medium ${
                         section === 'learning' 
                         ? 'bg-indigo-600 bg-opacity-80 text-white hover:bg-opacity-100' 
                         : 'bg-green-600 bg-opacity-80 text-white hover:bg-opacity-100'
                    }`}
                    title={section === 'learning' ? 'Выучено' : 'К обучению'}
                >
                    {section === 'learning' ? (
                        <GraduationCap size={24} />
                    ) : (
                        <ArrowLeft size={24} />
                    )}
                </button>
            </div>
        </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col overflow-hidden font-sans">
      <div className="flex-1 flex flex-col min-h-0">
        {/* Hidden inputs for file operations */}
        <input 
            ref={smartFileInputRef}
            type="file" 
            accept="image/*" 
            onChange={handleSmartImageUpload}
            className="hidden"
        />
        <input 
            ref={appendFileInputRef}
            type="file" 
            accept="image/*" 
            onChange={handleAppendImage}
            className="hidden"
        />
        <input 
            ref={excelInputRef}
            type="file" 
            accept=".xlsx, .xls" 
            onChange={handleImportExcel}
            className="hidden"
        />

        {isLoading && (
            <div className="absolute inset-0 bg-white/80 z-50 flex items-center justify-center flex-col">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-2"></div>
                <div className="text-indigo-600 font-medium">Обработка данных...</div>
            </div>
        )}

        {/* Область изображения на весь экран */}
        <div className="flex-1 relative bg-gray-100 flex items-center justify-center overflow-hidden min-h-0">
          
          {/* Top Left Navigation Buttons */}
          <div className="absolute top-4 left-4 z-20 flex gap-2">
             {/* Button to switch to Compact List View */}
             <button 
                onClick={() => setView('compact')}
                className="bg-white/50 backdrop-blur-md hover:bg-white/80 p-3 rounded-full shadow-lg transition-all text-gray-700"
                title="Мини галерея"
            >
                <Grid3x3 size={24} />
            </button>
            
            {/* Button to switch to Standard List View */}
            <button 
                onClick={() => setView('list')}
                className="bg-white/50 backdrop-blur-md hover:bg-white/80 p-3 rounded-full shadow-lg transition-all text-gray-700"
                title="Галерея"
            >
                <LayoutGrid size={24} />
            </button>
          </div>

          {currentImage ? (
            <div className="w-full h-full flex items-center justify-center overflow-hidden">
              <img 
                src={currentImage} 
                alt="Association" 
                style={{
                  transform: `scale(${imageScale})`,
                  transition: 'transform 0.2s ease-in-out',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain'
                }}
              />
            </div>
          ) : (
            <div 
                className={`text-center z-10 w-full h-full flex flex-col items-center justify-center transition-colors ${dragTarget === 'main' ? 'bg-indigo-50/50' : ''}`}
                onDragOver={handleDragOverMain}
                onDragLeave={handleDragLeave}
                onDrop={handleDropOnCentralArea}
            >
              {filteredCards.length > 0 ? (
                  <label 
                    onClick={triggerSmartUpload}
                    className={`bg-purple-600 bg-opacity-80 text-white p-6 rounded-full cursor-pointer hover:bg-opacity-100 transition-all inline-flex items-center justify-center shadow-xl ${dragTarget === 'main' ? 'scale-110' : ''}`}
                    title="Карточка с изображением (или перетащите Excel файл)"
                  >
                    <CustomCardWithImageIcon size={48} />
                  </label>
              ) : (
                   <div className="text-gray-400 text-lg flex flex-col items-center gap-4">
                       <div>
                           {section === 'learning' 
                                ? (cards.length > 0 ? 'Все карточки выучены!' : 'Создайте первую карточку или перетащите Excel файл') 
                                : 'Нет выученных карточек'}
                       </div>
                       {/* Show button even when empty to allow dragging/clicking if in learning mode and no cards */}
                       {section === 'learning' && cards.length === 0 && (
                            <label 
                                onClick={triggerSmartUpload}
                                className={`bg-purple-600 bg-opacity-80 text-white p-6 rounded-full cursor-pointer hover:bg-opacity-100 transition-all inline-flex items-center justify-center shadow-xl ${dragTarget === 'main' ? 'scale-110' : ''}`}
                                title="Карточка с изображением (или перетащите Excel файл)"
                            >
                                <CustomCardWithImageIcon size={48} />
                            </label>
                       )}
                   </div>
              )}
            </div>
          )}

          {/* Индикатор изображений */}
          {totalImages > 1 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black bg-opacity-50 text-white px-4 py-2 rounded-full text-sm backdrop-blur-sm z-10">
              {imageIndex + 1} / {totalImages}
            </div>
          )}

          {/* Top Right Controls: Excel & Zoom */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-30 items-end">
            
            {/* Excel Buttons */}
            <div className="flex gap-2 mb-1">
                <button
                    onClick={handleExportExcel}
                    className="bg-white/50 backdrop-blur-md hover:bg-white/80 p-3 rounded-full shadow-lg transition-all text-gray-700 disabled:opacity-50"
                    title="Скачать Excel с изображениями"
                    disabled={isLoading}
                >
                    <FileDown size={24} />
                </button>
                <button
                    onClick={() => excelInputRef.current?.click()}
                    className="bg-white/50 backdrop-blur-md hover:bg-white/80 p-3 rounded-full shadow-lg transition-all text-gray-700 disabled:opacity-50"
                    title="Загрузить Excel"
                    disabled={isLoading}
                >
                    <FileUp size={24} />
                </button>
            </div>

            {/* Zoom Buttons (only if image exists) */}
            {currentImage && (
                <>
                    <button
                        onClick={zoomIn}
                        className="bg-white bg-opacity-20 backdrop-blur-md rounded-full p-2 shadow-lg hover:bg-opacity-80 hover:text-indigo-700 transition-all text-white border border-white/30"
                        title="Увеличить"
                    >
                        <ZoomIn size={24} />
                    </button>
                    <button
                        onClick={resetZoom}
                        className="bg-white bg-opacity-20 backdrop-blur-md rounded-full p-2 shadow-lg hover:bg-opacity-80 hover:text-indigo-700 transition-all text-white border border-white/30"
                        title="Сбросить масштаб"
                    >
                        <Maximize2 size={24} />
                    </button>
                    <button
                        onClick={zoomOut}
                        className="bg-white bg-opacity-20 backdrop-blur-md rounded-full p-2 shadow-lg hover:bg-opacity-80 hover:text-indigo-700 transition-all text-white border border-white/30"
                        title="Уменьшить"
                    >
                        <ZoomOut size={24} />
                    </button>
                </>
            )}
          </div>

          {/* LEFT Bottom: Action Buttons (Moved from Right) */}
          <div className="absolute bottom-4 left-4 flex flex-col gap-2 z-10 items-start">
             {/* Row 1: Creation Buttons */}
             <div className="flex gap-2">
                {/* Button: Add Empty Slot (Left) */}
                <button
                    onClick={addNewCardEmpty}
                    className="bg-gray-600 bg-opacity-80 text-white p-3 rounded-full hover:bg-opacity-100 transition-all shadow-lg flex items-center justify-center group"
                    title="Новая карточка"
                >
                   <CustomCardIcon size={24} />
                </button>

                {/* Button: Add Image to Current (Middle) */}
                <button
                    onClick={triggerAppendImage}
                    className={`bg-blue-600 bg-opacity-80 text-white p-3 rounded-full hover:bg-opacity-100 transition-all shadow-lg flex items-center justify-center ${dragTarget === 'append' ? 'ring-4 ring-white scale-110' : ''}`}
                    title="Добавить изображения"
                    onDragOver={(e) => handleDragOverButton(e, 'append')}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDropOnAppendButton}
                >
                    <CustomAddImagesIcon size={24} />
                </button>

                 {/* Button: New Card with Image (Right) */}
                 <button
                    onClick={triggerSmartUpload}
                    className={`bg-purple-600 bg-opacity-80 text-white p-3 rounded-full hover:bg-opacity-100 transition-all shadow-lg flex items-center justify-center ${dragTarget === 'new' ? 'ring-4 ring-white scale-110' : ''}`}
                    title="Карточка с изображением"
                    onDragOver={(e) => handleDragOverButton(e, 'new')}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDropOnCreateButton}
                >
                    <CustomCardWithImageIcon size={24} />
                </button>
            </div>
            
            {/* Row 2: Deletion and Undo */}
            <div className="flex gap-2">
                 {/* Undo Button - Always Visible */}
                <button
                    onClick={restoreLastDeleted}
                    disabled={deletedHistory.length === 0}
                    className={`p-3 rounded-full transition-all shadow-lg relative flex items-center justify-center ${
                        deletedHistory.length > 0 
                        ? 'bg-green-500 bg-opacity-80 text-white hover:bg-opacity-100' 
                        : 'bg-gray-400 bg-opacity-40 text-gray-200 cursor-not-allowed'
                    }`}
                    title="Вернуть удаленное"
                >
                    <Undo size={24} className="inline" />
                    {deletedHistory.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center border-2 border-white">
                        {deletedHistory.length}
                    </span>
                    )}
                </button>

                {/* Button: Delete Card (Basket + Card) */}
                <button
                    onClick={deleteCurrentCard}
                    className="bg-red-500 bg-opacity-80 text-white p-3 rounded-full hover:bg-opacity-100 transition-all shadow-lg flex items-center justify-center"
                    title="Удалить карточку"
                >
                        <CustomDeleteCardIcon size={24} />
                </button>
                
                {/* Button: Delete Image (Basket + Image) */}
                <button
                    onClick={deleteCurrentImage}
                    className="bg-red-500 bg-opacity-80 text-white p-3 rounded-full hover:bg-opacity-100 transition-all shadow-lg flex items-center justify-center"
                    title="Удалить изображения"
                >
                    <CustomDeleteImagesIcon size={24} />
                </button>
            </div>
          </div>

          {/* RIGHT Bottom: Section Navigation & Status (Moved from Left) */}
          <div className="absolute bottom-4 right-4 z-20 flex flex-col items-end gap-2">
              {/* Row 0: Learned Button (Only in Learning mode) */}
            {section === 'learning' && currentCard && (
                 <div className="flex gap-2 mb-1">
                     <button
                        onClick={markAsLearned}
                        className="bg-green-500 bg-opacity-90 text-white p-3 rounded-full hover:bg-opacity-100 transition-all shadow-lg flex items-center justify-center font-bold"
                        title="Пометить как выученное"
                    >
                        <CheckCircle size={24} />
                    </button>
                 </div>
            )}
             {/* Back to learning button for specific card (Only in Learned mode) */}
            {section === 'learned' && currentCard && (
                 <div className="flex gap-2 mb-1">
                     <button
                        onClick={markAsUnlearned}
                        className="bg-yellow-500 bg-opacity-90 text-white p-3 rounded-full hover:bg-opacity-100 transition-all shadow-lg flex items-center justify-center font-bold"
                        title="Вернуть в обучение"
                    >
                        <BookOpen size={24} />
                    </button>
                 </div>
            )}
             <button
                onClick={() => {
                    const nextSection = section === 'learning' ? 'learned' : 'learning';
                    setSection(nextSection);
                    setCurrentIndex(0);
                    // Auto-switch view based on section
                    if (nextSection === 'learned') {
                        setView('compact');
                    } else {
                        setView('card');
                    }
                }}
                className={`p-3 rounded-full transition-all shadow-lg flex items-center justify-center gap-2 font-medium ${
                     section === 'learning' 
                     ? 'bg-indigo-600 bg-opacity-80 text-white hover:bg-opacity-100' 
                     : 'bg-green-600 bg-opacity-80 text-white hover:bg-opacity-100'
                }`}
                title={section === 'learning' ? 'Выучено' : 'К обучению'}
             >
                 {section === 'learning' ? (
                     <GraduationCap size={24} />
                 ) : (
                     <ArrowLeft size={24} />
                 )}
             </button>
          </div>

          {/* Кнопки перелистывания изображений (Bottom Center) - Moved up to bottom-12 */}
          {totalImages > 1 && (
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-4 z-10">
                <button
                    onClick={previousImage}
                    disabled={imageIndex === 0}
                    className="bg-black/50 backdrop-blur-md text-white p-3 rounded-full hover:bg-black/70 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg"
                    title="Предыдущее изображение"
                >
                    <ChevronLeft size={24} />
                </button>

                <button
                    onClick={nextImage}
                    disabled={imageIndex === totalImages - 1}
                    className="bg-black/50 backdrop-blur-md text-white p-3 rounded-full hover:bg-black/70 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg"
                    title="Следующее изображение"
                >
                    <ChevronRight size={24} />
                </button>
            </div>
          )}

          {/* NEW: Card Counter Indicator (Bottom Center, very bottom at bottom-2) */}
           <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-xs backdrop-blur-md z-10 pointer-events-none">
               {filteredCards.length > 0 ? (
                 <>Карточка {currentIndex + 1} из {filteredCards.length}</>
               ) : (
                 <>{section === 'learning' ? 'Нет карточек' : 'Список пуст'}</>
               )}
            </div>

          {/* Навигационные кнопки карточек (Card Navigation) - Left/Right Floating */}
          <button
            onClick={goToPrevious}
            disabled={currentIndex === 0}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/70 backdrop-blur-sm rounded-full p-3 shadow-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all text-indigo-700"
          >
            <ChevronLeft size={32} />
          </button>

          <button
            onClick={goToNext}
            disabled={currentIndex === filteredCards.length - 1}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/70 backdrop-blur-sm rounded-full p-3 shadow-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all text-indigo-700"
          >
            <ChevronRight size={32} />
          </button>
        </div>

        {/* Нижняя панель с элементами управления */}
        <div className="bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
          <div className="w-full px-2 py-2">
            
            {/* Layout: Stacked */}
            <div className="flex flex-col gap-1">
                {/* 1. Предложения (Full Width) */}
                <div>
                  <input
                    type="text"
                    value={currentCard.sentence}
                    onChange={(e) => handleTextChange('sentence', e.target.value)}
                    placeholder="Предложения"
                    className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-2 focus:ring-gray-400 focus:border-gray-400 outline-none text-sm md:text-base transition-shadow bg-gray-600 text-white placeholder-gray-300"
                    disabled={filteredCards.length === 0}
                  />
                </div>

                {/* 2. Транскрипция (transcription2) (Full Width) */}
                <div>
                  <input
                    type="text"
                    value={currentCard.transcription2}
                    onChange={(e) => handleTextChange('transcription2', e.target.value)}
                    placeholder="Транскрипция"
                    className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-2 focus:ring-gray-400 focus:border-gray-400 outline-none text-sm md:text-base transition-shadow bg-gray-600 text-white placeholder-gray-300"
                    disabled={filteredCards.length === 0}
                  />
                </div>

                {/* 3. Grid for Russian, Hebrew, Translation */}
                <div className="grid grid-cols-3 gap-1">
                    {/* Русский (translation) */}
                    <input
                        type="text"
                        value={currentCard.translation}
                        onChange={(e) => handleTextChange('translation', e.target.value)}
                        placeholder="Русский"
                        className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-2 focus:ring-gray-400 focus:border-gray-400 outline-none text-sm md:text-base transition-shadow bg-gray-600 text-white placeholder-gray-300"
                        disabled={filteredCards.length === 0}
                    />

                    {/* Иврит (hebrewWord) - Left aligned, LTR, yellow bg */}
                    <input
                        type="text"
                        value={currentCard.hebrewWord}
                        onChange={(e) => handleTextChange('hebrewWord', e.target.value)}
                        placeholder="Иврит"
                        className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-2 focus:ring-gray-400 focus:border-gray-400 outline-none text-sm md:text-base transition-shadow bg-gray-600 text-white placeholder-gray-300"
                        disabled={filteredCards.length === 0}
                    />

                     {/* Перевод (transcription) */}
                    <input
                      type="text"
                      value={currentCard.transcription}
                      onChange={(e) => handleTextChange('transcription', e.target.value)}
                      placeholder="Перевод"
                      className="w-full px-3 py-2 border border-gray-500 rounded-md focus:ring-2 focus:ring-gray-400 focus:border-gray-400 outline-none text-sm md:text-base transition-shadow bg-gray-600 text-white placeholder-gray-300"
                      disabled={filteredCards.length === 0}
                    />
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}