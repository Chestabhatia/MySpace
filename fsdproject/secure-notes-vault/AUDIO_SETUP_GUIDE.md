# Custom Audio URLs Setup Guide

## How to Customize Music/Audio for Each Sound

### Step 1: Access Settings
1. Go to **Dashboard** → **Study Hub** tab
2. Find the **🎵 Ambient Sounds** section
3. Click the **⚙️ Settings** button (gear icon) in the top right

### Step 2: Enter Custom URLs
For each sound (Rain, Forest, Ocean, etc.), you can enter:
- **Direct MP3/audio file URLs** (online)
- **Local file paths** (if you place files in `public/audio/` folder)
- **Streaming URLs** (if supported)

### Step 3: Save
Click **"Save URLs"** to store your custom audio sources.

## Example Audio Sources

### Free Audio Resources:

1. **Rain Sounds:**
   - `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3`
   - Or search for "rain sounds mp3" on free audio sites

2. **Forest/Nature:**
   - `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3`
   - Or use nature sound libraries

3. **Ocean Waves:**
   - `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3`
   - Or search for "ocean waves mp3"

4. **LoFi Hip Hop:**
   - `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3`
   - Or use LoFi music from YouTube (convert to MP3)

5. **Coffee Shop:**
   - Search for "coffee shop ambience mp3"
   - Or use cafe background sounds

6. **Fireplace:**
   - Search for "fireplace crackling mp3"
   - Or use fireplace ambience sounds

## Using Local Files

If you want to use your own audio files:

1. Create a folder: `secure-notes-vault/frontend/public/audio/`
2. Place your MP3 files there (e.g., `rain.mp3`, `forest.mp3`)
3. In the settings, use: `/audio/rain.mp3` or `/audio/forest.mp3`

## Recommended Free Audio Sources

- **Freesound.org** - Free sound effects and ambient sounds
- **Zapsplat.com** - Free sound library
- **YouTube Audio Library** - Free music and sounds
- **Incompetech** - Free music (with attribution)
- **Bensound** - Free music tracks

## Tips

- Use MP3 format for best compatibility
- Keep file sizes reasonable (< 5MB recommended)
- Test URLs before saving to ensure they work
- Custom URLs are saved per user account
- A ⭐ indicator shows which sounds use custom URLs

## Troubleshooting

- **Audio won't play?** Check if the URL is accessible and in MP3 format
- **CORS errors?** The audio source must allow cross-origin requests
- **File too large?** Compress your audio files
- **Local files not working?** Make sure files are in the `public/audio/` folder

