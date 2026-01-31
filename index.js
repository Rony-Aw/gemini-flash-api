import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const port = 3000;

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

app.post('/generate-text', async (req, res) => {
    const { prompt } = req.body;
    console.log('Generating text...', prompt);
    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });
        res.status(200).json({ response: response.text });
    } catch (error) {
        console.error('Error generating text:', error);
        res.status(500).json({ error: 'Failed to generate text' });
    }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No image file provided' });
    }
    if (!req.body || !req.body.prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
    }
    
    const {prompt} = req.body;
    const base64Image = req.file.buffer.toString('base64');

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {text: prompt, type: 'text'},
                {inlineData: {data: base64Image, mimeType: req.file.mimetype}}
            ]
        })
        res.status(200).json({ response: response.text });
    } catch (error) {
        console.error('Error generating from image:', error);
        res.status(500).json({ error: 'Failed to generate from image' });
    }
})

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No document file provided' });
    }

    const {prompt} = req.body;
    const base64Document = req.file.buffer.toString('base64');
    const defaultPromt = 'tolong buatkan ringkasan dari dokumen ini '

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {text: prompt ?? defaultPromt , type: 'text'},
                {inlineData: {data: base64Document, mimeType: req.file.mimetype}}
            ]
        })
        res.status(200).json({ response: response.text });
    }catch (error) {
        console.error('Error generating from document:', error);
        res.status(500).json({ error: 'Failed to generate from document' });
    }
})


app.post('/generate-from-audio', upload.single('audio'), async(req, res) => {
    const {prompt} = req.body;
    const base64Audio = req.file.buffer.toString('base64');

    const defaultPromt = 'tolong buatkan transkrip dari rekaman berikut'

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {text: prompt ?? defaultPromt, type: 'text'},
                {inlineData: {data: base64Audio, mimeType: req.file.mimetype}}
            ]
        }); 

        res.status(200).json({result: response.text})
    } catch (error) {
        console.log(error),
        res.status(500).json({ error: 'Failed to generate from audio' });
    }
})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

export default app;