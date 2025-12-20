
export interface NutritionalInfo {
  calories: number;
  protein: string;
  carbs: string;
  fats: string;
}

export interface FoodAnalysisResult {
  id: string;
  foodName: string;
  confidence: number;
  description: string;
  nutritionalInfo: NutritionalInfo;
  healthScore: number;
  tips: string[];
  imageUrl: string;
  timestamp: number;
}

export enum AppState {
  HOME = 'HOME',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  HISTORY = 'HISTORY'
}
