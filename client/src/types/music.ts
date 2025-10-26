export interface NowPlaying {
  trackName: string;
  artist: string;
  albumArt?: string;
  bpm?: number;
  analysis?: {
    energy: number;
    valence: number;
    danceability: number;
    acousticness: number;
  };
}
