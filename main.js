// TODO: add moderation levels, add bulk images support

import * as fs from "fs";
import cors from 'cors'
import express from 'express'
import { fileURLToPath } from 'url';
import { dirname, parse } from 'path';
import path from 'path'
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const currentFilePath = path.join(__dirname, "current.txt");

const app = express();
const PORT = 3125;
app.use(express.json({ limit: '49mb' })) // for big images idk if this is right or not but i hope it is
app.use(cors())

const getCurrent = async () => {
    let current = await fs.promises.readFile(currentFilePath);
    let numCurrent = Number(current);
    return numCurrent;
}

const addCurrent = async () => {
    let current = await fs.promises.readFile(currentFilePath);
    let numCurrent = Number(current);
    numCurrent = numCurrent += 1;
    await fs.promises.writeFile(currentFilePath, JSON.stringify(numCurrent));
}

const saveImage = async (base64ImageFile) => {

    await addCurrent();
    let current = await getCurrent();

    let onlyBase64;

    if (base64ImageFile.includes(",")) {
        onlyBase64 = base64ImageFile.split(",")[1];
    } else {
        onlyBase64 = base64ImageFile;
    }

    const buffer = Buffer.from(onlyBase64, 'base64');
    await fs.promises.writeFile(`${current}.jpeg`, buffer);

    return current;

}

const deleteImage = async (currentImageNumber) => {
    await fs.promises.unlink(`${currentImageNumber}.jpeg`)
}

const moderate = async (currentImageNumber, geminiAPIkey) => {

    const ai = new GoogleGenAI({ apiKey: geminiAPIkey });
    const base64ImageFile = fs.readFileSync(`${currentImageNumber}.jpeg`, {
    encoding: "base64",
    });

    const contents = [
    {
        inlineData: {
        mimeType: "image/jpeg",
        data: base64ImageFile,
        },
    },
    { text: "You are an AI image moderator. Analyze the provided image and respond with ONLY the word 'allowed' or 'disallowed'. Your entire response must be a single word in all lowercase letters. Do not use any other words, capitalization, markdown, or formatting. Your primary role is to filter out inappropriate or 18+ content, but you should not be overly strict. Memes and jokes are generally allowed, unless the humor is derived from overly graphic or offensive material. DISALLOWED CONTENT: Graphic content (gore, extreme violence), sexually explicit content (pornography, explicit nudity), hate speech, harassment, and content depicting self-harm. A meme is disallowed if its humor is based on any of these disallowed categories. All other general images are allowed. Now, provide your one-word response." },
    ];

    const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: contents,
    });
    
    return response.text;

}

app.post("/check", async (req, res) => {
    let imageBASE64 = req.body.IB64;
    let geminiAPIkey = req.body.GAK;
    
    let saveimage = await saveImage(imageBASE64);
    let moderatethingy = await moderate(saveimage, geminiAPIkey);

    if (moderatethingy === "allowed") {
        res.status(200).send("allowed");
        console.log("allowed!")
    } else if (moderatethingy === "disallowed") {
        res.status(400).send("disallowed");
        console.log("disallowed!");
    }
    
    await deleteImage(saveimage);

})

app.listen(PORT, () => {
    console.log(`PORT ${PORT}`)
})