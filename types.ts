
export interface NewsShortsData {
  script: string;
  thumbnailUrl: string;
  title: string;
}

export enum AppStep {
  INPUT = 'INPUT',
  LOADING = 'LOADING',
  RESULT = 'RESULT'
}
