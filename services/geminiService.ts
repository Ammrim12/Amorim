import { GoogleGenAI, Modality, Part } from "@google/genai";
import { UploadedFile, TextInputs, Resolution, fileToBase64Part, base64ToPart } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const createPrompt = (inputs: TextInputs, resolution: Resolution): string => {
  return `
    Combine as imagens enviadas e gere uma thumbnail para a plataforma "${resolution.name}" com o seguinte contexto:
    - Proporção da imagem de saída: ${resolution.ratio} (resolução exata de ${resolution.width}x${resolution.height} pixels).
    - Tema do vídeo: ${inputs.theme}
    - Texto Principal Visível na Thumbnail: "${inputs.thumbnailText}"
    - Estilo Visual: ${inputs.style}
    ${inputs.palette ? `- Paleta de Cores Sugerida: ${inputs.palette}` : ''}

    Instruções Adicionais Essenciais:
    1. A composição deve ser extremamente chamativa e profissional, otimizada para atrair cliques na plataforma alvo.
    2. O texto "${inputs.thumbnailText}" deve ser o elemento de maior destaque, com tipografia grande, legível e impactante. Posicione-o de forma inteligente para a proporção ${resolution.ratio}.
    3. Use as imagens fornecidas como os principais elementos visuais. Combine-as, recorte-as, remova fundos ou reorganize-as para criar a melhor composição artística possível.
    4. O resultado final DEVE SER uma única imagem (a thumbnail), nítida, com cores vibrantes, alto contraste e um ponto focal claro. Não gere múltiplas opções, apenas a melhor arte final.
    5. A imagem gerada precisa ser estritamente na proporção ${resolution.ratio} e nas dimensões ${resolution.width}x${resolution.height}.
  `;
};

export const generateThumbnail = async (images: UploadedFile[], textInputs: TextInputs, resolution: Resolution): Promise<string> => {
  if (images.length === 0) {
    throw new Error("Pelo menos uma imagem é necessária.");
  }

  const imageParts = images.map(fileToBase64Part);
  const textPart: Part = { text: createPrompt(textInputs, resolution) };

  const contents = { parts: [...imageParts, textPart] };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents,
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const base64ImageBytes: string = part.inlineData.data;
      const mimeType = part.inlineData.mimeType;
      return `data:${mimeType};base64,${base64ImageBytes}`;
    }
  }

  throw new Error("Não foi possível gerar a imagem. A resposta da IA não continha uma imagem.");
};

export const editThumbnail = async (base64Image: string, prompt: string, resolution: Resolution): Promise<string> => {
    const imagePart = base64ToPart(base64Image);
    const textPart: Part = { text: `
        Edite a imagem fornecida de acordo com a seguinte instrução: "${prompt}".
        - Mantenha a proporção de ${resolution.ratio} e a resolução de ${resolution.width}x${resolution.height} pixels.
        - Aplique a mudança de forma natural e profissional, mantendo a qualidade geral da thumbnail.
        - O resultado final deve ser apenas a imagem editada.
    ` };

    const contents = { parts: [imagePart, textPart] };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents,
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            const mimeType = part.inlineData.mimeType;
            return `data:${mimeType};base64,${base64ImageBytes}`;
        }
    }

    throw new Error("Não foi possível editar a imagem. A resposta da IA não continha uma imagem.");
};
