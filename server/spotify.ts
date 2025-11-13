// Using Spotify integration blueprint for authentication
import { SpotifyApi } from "@spotify/web-api-ts-sdk";

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=spotify',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);
   const refreshToken =
    connectionSettings?.settings?.oauth?.credentials?.refresh_token;
  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;
const clientId = connectionSettings?.settings?.oauth?.credentials?.client_id;
  const expiresIn = connectionSettings.settings?.oauth?.credentials?.expires_in;
  if (!connectionSettings || (!accessToken || !clientId || !refreshToken)) {
    throw new Error('Spotify not connected');
  }
  return {accessToken, clientId, refreshToken, expiresIn};
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
export async function getUncachableSpotifyClient() {
  const {accessToken, clientId, refreshToken, expiresIn} = await getAccessToken();

  const spotify = SpotifyApi.withAccessToken(clientId, {
    access_token: accessToken,
    token_type: "Bearer",
    expires_in: expiresIn || 3600,
    refresh_token: refreshToken,
  });

  return spotify;
}

let lastSpotifyError: { message: string; timestamp: number } | null = null;
const ERROR_THROTTLE_MS = 60000;

export async function getCurrentlyPlaying() {
  try {
    const spotify = await getUncachableSpotifyClient();
    const playback = await spotify.player.getCurrentlyPlayingTrack();
    
    if (!playback || !playback.item) {
      return null;
    }

    const track = playback.item as any;
    
    let bpm = null;
    let analysis = null;
    
    try {
      const audioFeatures = await spotify.tracks.audioFeatures(track.id);
      bpm = Math.round(audioFeatures.tempo);
      analysis = {
        energy: audioFeatures.energy,
        valence: audioFeatures.valence,
        danceability: audioFeatures.danceability,
        acousticness: audioFeatures.acousticness,
      };
    } catch (error) {
      
    }

    lastSpotifyError = null;
    
    return {
      trackName: track.name,
      artist: track.artists.map((a: any) => a.name).join(', '),
      albumArt: track.album.images[0]?.url,
      bpm,
      analysis,
    };
  } catch (error: any) {
    const now = Date.now();
    const errorMessage = error?.message || 'Unknown error';
    
    if (!lastSpotifyError || lastSpotifyError.message !== errorMessage || (now - lastSpotifyError.timestamp) > ERROR_THROTTLE_MS) {
      console.log('Spotify not connected or unavailable');
      lastSpotifyError = { message: errorMessage, timestamp: now };
    }
    
    return null;
  }
}
