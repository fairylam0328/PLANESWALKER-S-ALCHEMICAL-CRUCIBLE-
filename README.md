<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

## Project Highlights

​🧠 AI-Driven Lore: Seamlessly blends Magic: The Gathering color philosophy with D&D 5e mechanics.

​🎨 Aesthetic Interface: Custom parchment UI designed to evoke an alchemical laboratory vibe.
​
💰 Smart Cost Control: Implements a "Free-to-BYOK" (Bring Your Own Key) transition to prevent billing spikes.

​🛠️ 0% Human Coding: A showcase of advanced Prompt Engineering, where all logic and styling were co-created with Gemini.

​## How It Works

​The app processes user input through a complex system prompt that structures data into:

​Stats: Str, Dex, Con, Int, Wis, Cha, and CR.
​
Sanity System: Dynamic SAN values for cosmic horror settings.

​Roleplay Guide: Personality traits and interaction seeds for Game Masters.

​Visual DNA: Automated image generation prompts based on character traits.

There might be plenty of bugs lurking around. Currently, I've run out of budget (and soul) to buy more tokens for further debugging. I'll get back to it when the alchemy stars align (or when I have money again).

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/bdbeafb8-81a3-47dc-a88e-13f48295f815

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
