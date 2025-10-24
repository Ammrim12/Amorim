import React, { useState, useCallback } from 'react';
import { UploadedFile, TextInputs, Resolution } from './types';
import { generateThumbnail, editThumbnail } from './services/geminiService';
import { UploadIcon, DownloadIcon, RedoIcon, LoadingSpinner, XCircleIcon, SparklesIcon, MagicWandIcon, AspectRatioIcon } from './components/icons';
import { RESOLUTIONS } from './constants';

const App: React.FC = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [textInputs, setTextInputs] = useState<TextInputs>({
    theme: '',
    thumbnailText: '',
    style: '',
    palette: '',
  });
  const [selectedResolutionKey, setSelectedResolutionKey] = useState<string>('youtube_thumbnail');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files).slice(0, 5 - uploadedFiles.length);
      const newUploadedFiles: UploadedFile[] = [...uploadedFiles];
      
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            newUploadedFiles.push({
              id: `${file.name}-${Date.now()}`,
              file: file,
              base64: e.target.result as string,
            });
            setUploadedFiles([...newUploadedFiles]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles(uploadedFiles.filter(file => file.id !== id));
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTextInputs(prev => ({ ...prev, [name]: value }));
  };

  const handleResolutionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedResolutionKey(e.target.value);
  };
  
  const handleGenerateClick = useCallback(async () => {
    if (uploadedFiles.length === 0 || !textInputs.theme || !textInputs.thumbnailText || !textInputs.style) {
      setError("Por favor, envie pelo menos uma imagem e preencha os campos de tema, texto e estilo.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedImage(null);
    setEditPrompt('');

    const selectedResolution = RESOLUTIONS[selectedResolutionKey];

    try {
      const imageUrl = await generateThumbnail(uploadedFiles, textInputs, selectedResolution);
      setGeneratedImage(imageUrl);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(`Erro ao gerar thumbnail: ${err.message}`);
      } else {
        setError("Ocorreu um erro desconhecido.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [uploadedFiles, textInputs, selectedResolutionKey]);

  const handleEditClick = useCallback(async () => {
    if (!editPrompt || !generatedImage) {
        setError("Por favor, insira um comando de edição.");
        return;
    }
    setError(null);
    setIsLoading(true);

    const selectedResolution = RESOLUTIONS[selectedResolutionKey];

    try {
        const imageUrl = await editThumbnail(generatedImage, editPrompt, selectedResolution);
        setGeneratedImage(imageUrl);
        setEditPrompt('');
    } catch (err: unknown) {
        if (err instanceof Error) {
            setError(`Erro ao editar thumbnail: ${err.message}`);
        } else {
            setError("Ocorreu um erro desconhecido ao editar.");
        }
    } finally {
        setIsLoading(false);
    }
  }, [generatedImage, editPrompt, selectedResolutionKey]);
  
  const isGenerateDisabled = uploadedFiles.length === 0 || !textInputs.theme || !textInputs.thumbnailText || !textInputs.style || isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-center">
          <SparklesIcon className="w-8 h-8 text-purple-400 mr-3" />
          <h1 className="text-2xl font-bold tracking-tight">Gerador de Thumbnail</h1>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Painel de Controle */}
          <div className="bg-gray-800 rounded-lg p-6 shadow-lg flex flex-col gap-6">
            <div>
              <label className="block text-lg font-semibold mb-2" htmlFor="file-upload">1. Envie suas Imagens (1 a 5)</label>
              <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-500 px-6 py-10">
                <div className="text-center">
                  <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4 flex text-sm leading-6 text-gray-400">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer rounded-md font-semibold text-purple-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-purple-500 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 hover:text-purple-300"
                    >
                      <span>Clique para enviar</span>
                      <input id="file-upload" name="file-upload" type="file" multiple accept="image/*" className="sr-only" onChange={handleFileChange} disabled={uploadedFiles.length >= 5} />
                    </label>
                    <p className="pl-1">ou arraste e solte</p>
                  </div>
                  <p className="text-xs leading-5 text-gray-500">PNG, JPG, GIF até 10MB</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {uploadedFiles.map(file => (
                  <div key={file.id} className="relative group">
                    <img src={file.base64} alt={file.file.name} className="w-full h-24 object-cover rounded-md" />
                    <button onClick={() => removeFile(file.id)} className="absolute top-1 right-1 bg-black/50 rounded-full text-white p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <XCircleIcon className="w-5 h-5"/>
                    </button>
                  </div>
                ))}
              </div>
            </div>

             <div>
              <label htmlFor="resolution-select" className="flex items-center text-lg font-semibold mb-3">
                <AspectRatioIcon className="w-6 h-6 mr-2 text-gray-400"/>
                2. Escolha a Resolução
              </label>
              <select 
                id="resolution-select" 
                value={selectedResolutionKey}
                onChange={handleResolutionChange}
                className="w-full bg-gray-700 border-gray-600 rounded-md p-3 focus:ring-purple-500 focus:border-purple-500 transition"
              >
                {Object.entries(RESOLUTIONS).map(([key, res]) => (
                  <option key={key} value={key}>{res.name} ({res.width}x{res.height})</option>
                ))}
              </select>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-3">3. Descreva sua Thumbnail</h2>
              <div className="space-y-4">
                <input type="text" name="theme" placeholder="Tema do vídeo (ex: Gameplay de GTA RP)" value={textInputs.theme} onChange={handleTextChange} className="w-full bg-gray-700 border-gray-600 rounded-md p-3 focus:ring-purple-500 focus:border-purple-500 transition" />
                <input type="text" name="thumbnailText" placeholder="Texto da thumbnail (ex: PERSEGUIÇÃO INSANA!)" value={textInputs.thumbnailText} onChange={handleTextChange} className="w-full bg-gray-700 border-gray-600 rounded-md p-3 focus:ring-purple-500 focus:border-purple-500 transition" />
                <input type="text" name="style" placeholder="Estilo visual (ex: Gamer policial, Vlog divertido)" value={textInputs.style} onChange={handleTextChange} className="w-full bg-gray-700 border-gray-600 rounded-md p-3 focus:ring-purple-500 focus:border-purple-500 transition" />
                <input type="text" name="palette" placeholder="Paleta de cores (opcional, ex: azul e amarelo)" value={textInputs.palette} onChange={handleTextChange} className="w-full bg-gray-700 border-gray-600 rounded-md p-3 focus:ring-purple-500 focus:border-purple-500 transition" />
              </div>
            </div>

            <div className="mt-4">
              <button
                onClick={handleGenerateClick}
                disabled={isGenerateDisabled}
                className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                {isLoading && !generatedImage ? <LoadingSpinner className="w-5 h-5"/> : <SparklesIcon className="w-5 h-5"/>}
                {isLoading && !generatedImage ? 'Gerando...' : 'Gerar Arte Final'}
              </button>
            </div>
             {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          </div>

          {/* Painel de Resultado */}
          <div className="bg-gray-800 rounded-lg p-6 shadow-lg flex flex-col items-center justify-center aspect-[16/9]">
              {isLoading && !generatedImage && (
                  <div className="text-center">
                      <LoadingSpinner className="w-12 h-12 text-purple-400 mx-auto" />
                      <p className="mt-4 text-gray-300">A IA está criando sua obra de arte...</p>
                      <p className="text-sm text-gray-500">Isso pode levar alguns instantes.</p>
                  </div>
              )}
              {!isLoading && !generatedImage && (
                  <div className="text-center text-gray-500">
                      <SparklesIcon className="w-16 h-16 mx-auto" />
                      <p className="mt-4 text-lg">O resultado aparecerá aqui</p>
                  </div>
              )}
              {generatedImage && (
                  <div className="w-full">
                      <div className="relative">
                        <img src={generatedImage} alt="Thumbnail Gerada" className={`w-full h-auto object-contain rounded-md shadow-2xl transition-all ${isLoading ? 'opacity-50' : 'opacity-100'}`} />
                        {isLoading && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <LoadingSpinner className="w-12 h-12 text-white"/>
                            </div>
                        )}
                      </div>
                      <div className="mt-6 flex flex-col sm:flex-row gap-4">
                           <a href={generatedImage} download="thumbnail.png" className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                              <DownloadIcon className="w-5 h-5"/>
                              Baixar
                          </a>
                          <button onClick={handleGenerateClick} disabled={isLoading} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors">
                              <RedoIcon className="w-5 h-5"/>
                              Gerar Novamente
                          </button>
                      </div>
                      <div className="mt-6 border-t border-gray-700 pt-6">
                        <h3 className="text-lg font-semibold mb-3">Edição Inteligente com IA</h3>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input 
                            type="text" 
                            name="editPrompt" 
                            placeholder="Ex: 'Mude o fundo para uma galáxia' ou 'Deixe o texto amarelo'" 
                            value={editPrompt}
                            onChange={(e) => setEditPrompt(e.target.value)}
                            disabled={isLoading}
                            className="flex-grow bg-gray-700 border-gray-600 rounded-md p-3 focus:ring-purple-500 focus:border-purple-500 transition disabled:opacity-50" />
                          <button 
                            onClick={handleEditClick} 
                            disabled={isLoading || !editPrompt}
                            className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors">
                            <MagicWandIcon className="w-5 h-5"/>
                            Aplicar Alterações
                          </button>
                        </div>
                      </div>
                  </div>
              )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;