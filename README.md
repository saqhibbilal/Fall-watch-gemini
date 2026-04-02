

## Running Instructions

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Ceate a .env file in root and set the `GEMINI_API_KEY`  to your Gemini API key (refer .env.example)
3. Run the app:
   `npm run dev`


## Workflow 


Here is the step-by-step journey of a video through the system:

1. **Selection & Validation**: When you upload a video, the browser immediately checks the file type and uses a hidden video element to verify that the duration is 30 seconds or less.
2. **Data Preparation**: The video file is converted into a Base64-encoded string. This allows the browser to send the raw video data directly to the AI as part of a single request.
3. **The AI Request**: The application sends this Base64 data to the Gemini 3 Flash model along with a "System Prompt." This prompt instructs the AI to act as a vision expert and look specifically for accidental falls.
4. **Multimodal Analysis**: Gemini doesn't just "watch" the video; it analyzes the visual frames and the temporal sequence (how things change over time) to distinguish between someone sitting down intentionally versus an accidental fall.
5. **Structured Response**: We force Gemini to respond in a JSON format. This ensures the application always receives a predictable piece of data containing:
fallDetected: A simple true/false.
confidence: A percentage score.
explanation: A text description of what the AI saw.
Real-time UI Update: The React state is updated with this JSON data, which triggers the "Intelligence Report" to slide into view on the right side of your screen.

## Gemini Integration 

We integrated Gemini using the @google/genai SDK. We initialized the client with an API key and called generateContent via the gemini-3-flash-preview model. The video is passed as a Base64 string in inlineData. By enforcing a responseSchema, we received structured JSON (status, confidence, explanation), which allows the frontend to render the analysis report immediately without complex string parsing.

## Screenshots

![Home Screen](./Home.jpg)

![No Fall Detection](./No-fall.jpg)

![Fall Detected](./fall-detect.jpg)