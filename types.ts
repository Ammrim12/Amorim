import { Part } from "@google/genai";

export interface UploadedFile {
  id: string;
  file: File;
  base64: string;
}

export interface TextInputs {
  theme: string;
  thumbnailText: string;
  style: string;
  palette: string;
}

export interface Resolution {
  name: string;
  width: number;
  height: number;
  ratio: string;
}

export const fileToBase64Part = (file: UploadedFile): Part => {
  return {
    inlineData: {
      mimeType: file.file.type,
      data: file.base64.split(',')[1],
    },
  };
};

export const base64ToPart = (base64String: string): Part => {
    const match = base64String.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (!match || match.length !== 3) {
        // Fallback for raw base64 strings
        const mimeType = "image/png"; // Assume png if not specified
        return {
            inlineData: {
                mimeType,
                data: base64String,
            }
        };
    }
    return {
        inlineData: {
            mimeType: match[1],
            data: match[2],
        }
    };
};
