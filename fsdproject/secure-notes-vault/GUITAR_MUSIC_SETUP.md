# 🎸 Guitar Tuning Music Setup

## How to Add Guitar Tuning Music

The Study Timer is configured to play guitar tuning sounds. Here's how to set it up:

### Option 1: Use Local File (Recommended)

1. **Download a guitar tuning audio file:**
   - Find a calm guitar tuning/ambient guitar loop (MP3 format)
   - Good sources: Freesound.org, Zapsplat, or your own recording

2. **Add to your project:**
   - Place the file in: `secure-notes-vault/frontend/public/`
   - Name it: `guitar-tuning.mp3`

3. **The timer will automatically use it!**

### Option 2: Use Online Source

The timer will automatically fallback to an online source if the local file doesn't exist.

### Option 3: Use Your Own Music

1. Replace the file in `public/guitar-tuning.mp3` with your own guitar music
2. Make sure it's in MP3 format
3. The timer will use it automatically

## Recommended Guitar Tuning Sounds

- Calm acoustic guitar loops
- Guitar tuning ambient sounds
- Soft fingerpicking patterns
- Gentle strumming patterns

## File Location

```
secure-notes-vault/
  └── frontend/
      └── public/
          └── guitar-tuning.mp3  ← Place your file here
```

## Testing

1. Start a study timer
2. Enable music (🎵 Music checkbox)
3. Adjust volume as needed
4. The guitar tuning sound will loop during your study session



