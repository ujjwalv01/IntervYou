# Transcript Normalization Feature

## Problem
When speaking to the AI interviewer, the visible transcript sometimes contains garbage words or wrong words from speech-to-text. The user wanted the AI to predict what they're trying to say even if they don't speak clearly.

## Solution
Added a `normalizeTranscript()` function that uses Groq to interpret and clean up messy transcripts.

## Changes

### `server/services/transcript.js` (lines 24-46)
New `normalizeTranscript()` function that:
- Sends the raw transcript to Groq with a prompt to interpret/normalize it
- Groq corrects errors and predicts what the user likely meant
- Returns normalized message array with `role` and `content`
- Falls back to original transcript if Groq fails

### `server/routes/sessions.js` (line 121)
Added normalization step before feedback generation:
```javascript
transcript = await normalizeTranscript(transcript);
```

## How It Works
1. When interview ends, raw transcript passes through `normalizeTranscript()`
2. Groq interprets messy speech, correcting errors based on context
3. Normalized transcript is stored in DB
4. Feedback is generated from the cleaned transcript
5. User gets accurate feedback even with unclear speech

## Example
- **Raw transcript:** "I worked on a project using react and node"
- **Normalized:** "I worked on a project using React and Node.js" (fixes casing/format)
- **Noisy:** "I dunno the thingamajig" → **Normalized:** "I'm not sure about the specific tool" (AI infers intent)