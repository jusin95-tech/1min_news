
import { GoogleGenAI, Type, Modality } from "@google/genai";

const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export async function generateNewsContent(youtubeUrl: string) {
  const ai = getAiClient();
  
  // 1. 스크립트 및 이미지 프롬프트 생성 (gemini-3-pro-preview)
  const contentResponse = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `다음 유튜브 링크의 내용을 분석해주세요: ${youtubeUrl}. 
    1. 이 영상을 바탕으로 한 흥미진진한 1분 뉴스 쇼츠용 스크립트를 한국어로 작성하세요. 
       - 중요: 한국어 맞춤법, 띄어쓰기, 문법이 완벽해야 하며 나레이션 시 자연스럽게 읽히도록 작성하세요.
    2. 뉴스 헤드라인(headline)을 시청자의 호기심을 자극하는 세련된 한국어로 작성하세요. 
    3. 이 뉴스의 핵심을 전달하는 전문적인 9:16 세로형 뉴스 썸네일 이미지 생성 프롬프트를 영어로 작성하세요.
    
    모든 텍스트 결과물은 반드시 한국어여야 하며 문법적으로 완벽해야 합니다.
    JSON 형식으로 응답하세요 (키: "script", "imagePrompt", "headline").`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          script: { type: Type.STRING },
          imagePrompt: { type: Type.STRING },
          headline: { type: Type.STRING }
        },
        required: ["script", "imagePrompt", "headline"]
      }
    }
  });

  const contentData = JSON.parse(contentResponse.text);

  // 2. 전문 뉴스 스타일 썸네일 이미지 생성 (gemini-2.5-flash-image)
  const imageResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `Professional high-end news broadcast vertical thumbnail (9:16). Clear Korean headline text: "${contentData.headline}". ${contentData.imagePrompt}`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "9:16"
      }
    },
  });

  let thumbnailUrl = '';
  for (const part of imageResponse.candidates[0].content.parts) {
    if (part.inlineData) {
      thumbnailUrl = `data:image/png;base64,${part.inlineData.data}`;
      break;
    }
  }

  // 3. TTS 나레이션 생성 (gemini-2.5-flash-preview-tts) - 여자 아나운서 스타일 (Kore)
  const speechResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `차분하고 신뢰감 있는 여자 아나운서 목소리로 다음 뉴스를 읽어주세요: ${contentData.script}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, // 'Kore'는 일반적으로 여성 목소리
        },
      },
    },
  });

  const audioData = speechResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  return {
    script: contentData.script,
    title: contentData.headline,
    thumbnailUrl,
    audioData
  };
}
