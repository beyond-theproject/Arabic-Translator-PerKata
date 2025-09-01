import React, { useState, useCallback, ChangeEvent, useRef, useEffect } from 'react';
import ArabicKeyboard from './ArabicKeyboard';
import { KeyboardIcon } from './icons/KeyboardIcon';

type InputMode = 'text' | 'image' | 'camera';

interface TextPayload {
  type: 'text';
  value: string;
}

interface ImagePayload {
  type: 'image';
  value: {
    data: string; // base64
    mimeType: string;
  };
}

interface CameraPayload {
  type: 'camera';
  value: {
    data: string; // base64
    mimeType: string;
  };
}

export type TranslatePayload = TextPayload | ImagePayload | CameraPayload;

interface InputAreaProps {
  onTranslate: (payload: TranslatePayload) => void;
  isLoading: boolean;
}

const CameraIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
    </svg>
);

const RetakeIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm10 15a1 1 0 01-1-1v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 011.885-.666A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 01-1 1z" clipRule="evenodd" />
    </svg>
);

const resolutions = [
    { label: 'HD (9:16)', width: 720, height: 1280 },
    { label: 'Full HD (9:16)', width: 1080, height: 1920 },
];

const CameraArea: React.FC<{
    capturedImage: string | null;
    setCapturedImage: (image: string | null) => void;
    isLoading: boolean;
}> = ({ capturedImage, setCapturedImage, isLoading }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [selectedResolution, setSelectedResolution] = useState(resolutions[0]);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }, []);

    const startCamera = useCallback(async () => {
        stopCamera();
        setCameraError(null);
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error("Kamera tidak didukung di browser ini.");
            }
            const constraints = {
                video: {
                    facingMode: "environment",
                    width: { ideal: selectedResolution.width },
                    height: { ideal: selectedResolution.height },
                }
            };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            if (err instanceof Error) {
                 if(err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    setCameraError("Izin kamera ditolak. Silakan aktifkan di pengaturan browser Anda.");
                } else {
                    setCameraError("Tidak dapat mengakses kamera. Pastikan tidak ada aplikasi lain yang menggunakannya.");
                }
            } else {
                 setCameraError("Terjadi kesalahan saat mengakses kamera.");
            }
        }
    }, [stopCamera, selectedResolution]);


    useEffect(() => {
        if (!capturedImage) {
            startCamera();
        } else {
            stopCamera();
        }
        return () => {
            stopCamera();
        };
    }, [capturedImage, startCamera, stopCamera]);
    
    const handleCapture = useCallback(() => {
        if (!videoRef.current || !canvasRef.current) return;
        
        const video = videoRef.current;
        const canvas = canvasRef.current;
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
            setCapturedImage(dataUrl);
        }
    }, [setCapturedImage]);

    const handleRetake = useCallback(() => {
        setCapturedImage(null);
    }, [setCapturedImage]);

    return (
        <div className="w-full flex flex-col items-center gap-4">
            <div className="w-full h-80 bg-slate-200 dark:bg-slate-900 rounded-lg overflow-hidden relative flex items-center justify-center border border-slate-300 dark:border-slate-700">
                {cameraError ? (
                     <div className="text-center text-red-800 dark:text-red-200 p-4">
                        <p className="font-semibold">Error Kamera</p>
                        <p className="text-sm">{cameraError}</p>
                    </div>
                ) : capturedImage ? (
                    <img src={capturedImage} alt="Captured preview" className="w-full h-full object-contain" />
                ) : (
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" muted />
                )}
                 <canvas ref={canvasRef} className="hidden" />
            </div>

            {!capturedImage && !cameraError && (
                <div className="flex justify-center items-center gap-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Resolusi:</span>
                    {resolutions.map(res => (
                        <button
                            key={res.label}
                            type="button"
                            onClick={() => setSelectedResolution(res)}
                            disabled={isLoading}
                            className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors disabled:opacity-50 ${
                                selectedResolution.label === res.label
                                    ? 'bg-slate-700 text-white shadow'
                                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600'
                            }`}
                        >
                            {res.label}
                        </button>
                    ))}
                </div>
            )}

            <div className="flex gap-4">
                 {capturedImage ? (
                    <button
                        type="button"
                        onClick={handleRetake}
                        disabled={isLoading}
                        className="flex items-center justify-center gap-2 px-6 py-2 text-md font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:opacity-50 transition-colors"
                    >
                       <RetakeIcon />
                       <span>Ambil Ulang</span>
                    </button>
                 ) : (
                     <button
                        type="button"
                        onClick={handleCapture}
                        disabled={isLoading || !!cameraError}
                        className="flex items-center justify-center gap-2 px-6 py-2 text-md font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500/50 disabled:bg-slate-400 transition-colors"
                     >
                        <CameraIcon />
                        <span>Ambil Gambar</span>
                     </button>
                 )}
            </div>
        </div>
    );
};

const InputArea: React.FC<InputAreaProps> = ({ onTranslate, isLoading }) => {
  const [mode, setMode] = useState<InputMode>('text');
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const keyboardAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (keyboardAreaRef.current && !keyboardAreaRef.current.contains(event.target as Node)) {
            setShowKeyboard(false);
        }
    };

    if (showKeyboard) {
        document.addEventListener('mousedown', handleClickOutside);
    } else {
        document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showKeyboard]);

  const handleRemoveImage = useCallback(() => {
      setImageFile(null);
      setImagePreview(null);
      const fileInput = document.getElementById('image-upload') as HTMLInputElement;
      if (fileInput) {
          fileInput.value = '';
      }
  }, []);
  
  useEffect(() => {
    // Cleanup state when mode changes
    handleRemoveImage();
    setCapturedImage(null);
  }, [mode, handleRemoveImage]);


  const processFile = useCallback((file: File | null | undefined) => {
    if (file && ['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
        console.warn("Unsupported file type selected.");
    }
  }, []);

  const handleImageChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
  }, [processFile]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (mode === 'text') {
      if (!text.trim()) return;
      onTranslate({ type: 'text', value: text });
    } else if (mode === 'image' && imageFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        if (base64String) {
          onTranslate({ type: 'image', value: { data: base64String, mimeType: imageFile.type } });
        }
      };
      reader.readAsDataURL(imageFile);
    } else if (mode === 'camera' && capturedImage) {
        const base64String = capturedImage.split(',')[1];
        if (base64String) {
          onTranslate({ type: 'camera', value: { data: base64String, mimeType: 'image/jpeg' } });
        }
    }
  }, [isLoading, mode, text, imageFile, capturedImage, onTranslate]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading) setIsDragging(true);
  }, [isLoading]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isLoading) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  }, [isLoading, processFile]);
  
  const handleKeyboardInput = useCallback((key: string) => {
      setText(prevText => {
          if (key === 'backspace') {
              return prevText.slice(0, -1);
          }
          return prevText + key;
      });
  }, []);

  const isSubmitDisabled = isLoading || (mode === 'text' && !text.trim()) || (mode === 'image' && !imageFile) || (mode === 'camera' && !capturedImage);

  return (
    <>
      <div className="flex bg-slate-100 dark:bg-slate-900/50 rounded-lg mb-4 p-1">
        <TabButton name="Teks" mode="text" activeMode={mode} setMode={setMode} />
        <TabButton name="Gambar" mode="image" activeMode={mode} setMode={setMode} />
        <TabButton name="Kamera" mode="camera" activeMode={mode} setMode={setMode} />
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {mode === 'text' ? (
          <div ref={keyboardAreaRef}>
            <TextArea 
              text={text} 
              setText={setText} 
              isLoading={isLoading} 
              onToggleKeyboard={() => setShowKeyboard(prev => !prev)}
              isKeyboardVisible={showKeyboard}
            />
            {showKeyboard && <ArabicKeyboard onKeyPress={handleKeyboardInput} />}
          </div>
        ) : mode === 'image' ? (
          <ImageUploadArea
            imagePreview={imagePreview}
            handleImageChange={handleImageChange}
            handleRemoveImage={handleRemoveImage}
            isLoading={isLoading}
            isDragging={isDragging}
            handleDragOver={handleDragOver}
            handleDragLeave={handleDragLeave}
            handleDrop={handleDrop}
          />
        ) : (
           <CameraArea 
            capturedImage={capturedImage}
            setCapturedImage={setCapturedImage}
            isLoading={isLoading}
          />
        )}
        <button
          type="submit"
          disabled={isSubmitDisabled}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 text-lg font-semibold bg-blue-600 text-white dark:bg-slate-200 dark:text-slate-900 rounded-lg hover:bg-blue-700 dark:hover:bg-slate-300 focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-slate-500/50 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <LoadingIcon />
          ) : (
            <>
              <TranslateIcon />
              <span>Terjemahkan</span>
            </>
          )}
        </button>
      </form>
    </>
  );
};

const TabButton: React.FC<{ name: string, mode: InputMode, activeMode: InputMode, setMode: (mode: InputMode) => void }> = ({ name, mode, activeMode, setMode }) => (
    <button
        type="button"
        onClick={() => setMode(mode)}
        className={`w-1/3 py-2.5 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-800 focus:ring-slate-500 ${
            activeMode === mode
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
        }`}
    >
        {name}
    </button>
);

const TextArea: React.FC<{ 
  text: string, 
  setText: (text: string) => void, 
  isLoading: boolean,
  onToggleKeyboard: () => void,
  isKeyboardVisible: boolean
}> = ({ text, setText, isLoading, onToggleKeyboard, isKeyboardVisible }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea height based on content
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto'; // Reset height
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, [text]);
    
    return (
        <div className="relative">
            <label htmlFor="arabic-text" className="sr-only">Teks Arab</label>
            <textarea
                ref={textareaRef}
                id="arabic-text"
                dir="rtl"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="...اكتب النص العربي هنا"
                className="w-full p-4 pl-14 min-h-32 text-xl font-amiri bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-700/80 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:focus:ring-slate-400 dark:focus:border-slate-400 transition-colors duration-200 text-right resize-none overflow-y-hidden"
                disabled={isLoading}
            />
            <button
              type="button"
              onClick={onToggleKeyboard}
              className={`absolute left-3 top-3 p-2.5 rounded-lg transition-colors ${
                isKeyboardVisible 
                  ? 'bg-slate-700 text-white dark:bg-slate-600' 
                  : 'text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              aria-label="Toggle Arabic Keyboard"
              title="Toggle Arabic Keyboard"
            >
              <KeyboardIcon />
            </button>
            <div className="absolute bottom-3 left-4 text-xs text-slate-400 dark:text-slate-500 select-none">
              {text.length}
            </div>
        </div>
    );
};

const ImageUploadArea: React.FC<{
  imagePreview: string | null,
  handleImageChange: (e: ChangeEvent<HTMLInputElement>) => void,
  handleRemoveImage: () => void,
  isLoading: boolean,
  isDragging: boolean,
  handleDragOver: (e: React.DragEvent<HTMLDivElement>) => void,
  handleDragLeave: (e: React.DragEvent<HTMLDivElement>) => void,
  handleDrop: (e: React.DragEvent<HTMLDivElement>) => void
}> = ({ imagePreview, handleImageChange, handleRemoveImage, isLoading, isDragging, handleDragOver, handleDragLeave, handleDrop }) => (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-300 ${isDragging ? 'border-slate-400 bg-slate-100/50 dark:bg-slate-800/30' : 'border-slate-300/80 dark:border-slate-600/80 hover:border-slate-400 dark:hover:border-slate-500'}`}
    >
      <input
        type="file"
        id="image-upload"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleImageChange}
        className="sr-only"
        disabled={isLoading}
      />

      {imagePreview ? (
        <div className="relative group">
            <img src={imagePreview} alt="Pratinjau Gambar" className="mx-auto max-h-48 rounded-md shadow-md" />
            <button
                onClick={handleRemoveImage}
                disabled={isLoading}
                className="absolute -top-3 -right-3 h-8 w-8 flex items-center justify-center bg-red-600 text-white rounded-full shadow-lg hover:bg-red-700 transition-all scale-0 group-hover:scale-100 focus:scale-100 disabled:bg-slate-400"
                aria-label="Hapus gambar"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
        </div>
      ) : (
        <label htmlFor="image-upload" className={`cursor-pointer ${isLoading ? 'cursor-not-allowed' : ''}`}>
          <div className="flex flex-col items-center text-slate-500 dark:text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="font-semibold">
              <span className="text-slate-600 dark:text-slate-400">Klik untuk mengunggah</span> atau seret dan lepas
            </p>
            <p className="text-sm mt-1">PNG, JPG, atau WEBP</p>
          </div>
        </label>
      )}
    </div>
);

const TranslateIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.06 7.127a4.402 4.402 0 01-.163 5.863l-2.433-2.433c.124-.42.29-.817.49-1.182A4.502 4.502 0 008.25 12a4.5 4.5 0 00-4.062 2.373M18.5 9.75h-5.25m5.25 0a2.25 2.25 0 01-2.25 2.25m2.25-2.25a2.25 2.25 0 00-2.25-2.25m-15 4.5a2.25 2.25 0 114.5 0m-4.5 0a2.25 2.25 0 00-2.25 2.25m2.25-2.25a2.25 2.25 0 002.25-2.25M9 15l-3 3m0 0l-3-3m3 3V6" />
    </svg>
);

const LoadingIcon: React.FC = () => (
  <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);


export default InputArea;