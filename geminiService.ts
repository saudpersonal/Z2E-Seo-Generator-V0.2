
import { GoogleGenAI } from "@google/genai";
import { SEOPack } from "./types";
import { db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const OPENROUTER_KEY = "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";

function extractJson(text: string): string {
  try {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return text.substring(start, end + 1);
    }
    return text.trim();
  } catch (e) {
    return text.trim();
  }
}

async function callGemini(objective: string, includeDeepAnalysis: boolean): Promise<SEOPack> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Topic: "${objective}". Output valid JSON SEOPack: 
      titles[EXACTLY 10 viral titles], 
      description[perfect engaging description including 5-10 trending hashtags], 
      keywords[top 15 tags], 
      thumbnails[3 visual layout ideas], 
      colors{bg,text,accent}, 
      hooks[5 viral opening lines], 
      mindset[audience psychology], 
      logic[ranking strategy], 
      score[viral potential 0-100], 
      socials{youtube,reels,tiktok}
      ${includeDeepAnalysis ? ', deepAnalysis{sentiment,heatmapFocalPoints[],growthRoadmap[]}' : ''}`,
      config: {
        responseMimeType: "application/json",
      }
    });
    if (!response.text) throw new Error("GEMINI_EMPTY");
    return JSON.parse(extractJson(response.text));
  } catch (err) {
    console.error("Gemini Error:", err);
    throw err;
  }
}

async function callOpenRouter(objective: string, includeDeepAnalysis: boolean): Promise<SEOPack> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_KEY}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "Z2E Helper",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-pro-exp-02-05:free",
        messages: [
          {
            role: "user",
            content: `Topic: "${objective}". Output valid JSON SEOPack: 
            titles[EXACTLY 10 viral titles], 
            description[perfect engaging description including 5-10 trending hashtags], 
            keywords[top 15 tags], 
            thumbnails[3 visual layout ideas], 
            colors{bg,text,accent}, 
            hooks[5 viral opening lines], 
            mindset[audience psychology], 
            logic[ranking strategy], 
            score[viral potential 0-100], 
            socials{youtube,reels,tiktok}
            ${includeDeepAnalysis ? ', deepAnalysis{sentiment,heatmapFocalPoints[],growthRoadmap[]}' : ''}`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    const data = await response.json();
    if (!data.choices?.[0]?.message?.content) throw new Error("OPENROUTER_EMPTY");
    return JSON.parse(extractJson(data.choices[0].message.content));
  } catch (err) {
    console.error("OpenRouter Error:", err);
    throw err;
  }
}

export async function generateSEOPack(objective: string): Promise<SEOPack> {
  let provider = 'gemini';
  let includeDeepAnalysis = true;

  try {
    const [settingsSnap, configSnap] = await Promise.all([
      getDoc(doc(db, 'settings', 'ai')),
      getDoc(doc(db, 'system', 'config'))
    ]);
    if (settingsSnap.exists()) provider = settingsSnap.data().provider;
    if (configSnap.exists()) includeDeepAnalysis = configSnap.data().advancedProtocolsEnabled;
  } catch (e) {}

  if (provider === 'gemini') {
    try { return await callGemini(objective, includeDeepAnalysis); } 
    catch (e) { return await callOpenRouter(objective, includeDeepAnalysis); }
  } else {
    try { return await callOpenRouter(objective, includeDeepAnalysis); }
    catch (e) { return await callGemini(objective, includeDeepAnalysis); }
  }
}
