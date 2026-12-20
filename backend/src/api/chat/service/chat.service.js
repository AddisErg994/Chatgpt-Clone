import db from '../../../../db/db.config.js';
import { GoogleGenAI } from '@google/genai';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const geminiClient = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

export const getRecentConversationsRows = async (limit = 5) => {
  const normalizedLimit = Number.parseInt(limit, 10); 
  const safeLimit = Number.isNaN(normalizedLimit) || normalizedLimit <= 0 ? 20 : normalizedLimit;
  const [rows] = await db.execute(`SELECT id, role, content, created_at FROM conversations ORDER BY id DESC LIMIT ${safeLimit}`);
  return rows.reverse();
};

const generateAssistantAnswer = async ({question, historyRows}) => {
  // format the history for the Gemini API
  const formatedHistory = historyRows.map(row => ({
    role: row.role === 'assistant' ? 'model' : 'user',
    parts: [{text: row.content}],
  }));

  const chat = geminiClient.chats.create({
    model: GEMINI_MODEL,
    config: {
      temperature: 0.7,
      maxOutputTokens: 500,
      systemInstructions: `
        You are a helpful assistant. Provide concise and accurate answers.
        You should answer the user's question based on the context of the previous conversations.
        You should not make up answers if you don't know the answer. If you don't know the answer, say "I don't know" or "I'm not sure".
        You should not provide any personal opinions or advice. You should not provide any information that is not relevant to the user's question.
        `,
    },
    history: formatedHistory,
  });

  const response = await chat.sendMessage({message: question});
  console.log(response.usageMetadata.totalTokenCount);
  return {
    text: response.text, 
    totalTokenCount: response.usageMetadata.totalTokenCount
  };
}

const getMessageById = async messageId => {
  const [rows] = await db.execute('SELECT * FROM conversations WHERE id = ? LIMIT 1', [messageId]);
  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    role: rows[0].role,
    content: rows[0].content,
    tockenCount: Number(rows[0].tocken_count || 0),
    createdAt: rows[0].created_at,
  };
}

export async function createConversationService(question) {
  try {
    // Handle the conversation logic here
    if (!question.trim()) {
      const error = new Error('Question is required');
      error.statusCode = 400;
      throw error;
    }
    // Save the conversation to the database
    // await db.execute('INSERT INTO conversations (content) VALUES (?)', [question]);

    // Retrieve the last 5 conversations from the database
    const historyRows = await getRecentConversationsRows(5);

    // Insert the new conversation 
    const [result] = await db.execute('INSERT INTO conversations (content, role) VALUES (?, ?)', [question, 'user']);

    const {text, totalTokenCount} = await generateAssistantAnswer({question, historyRows});

    // Save the assistant's answer to the database
    const createAssistantMessageResult = await db.execute(
      "INSERT INTO conversations (content, role, tocken_count) VALUES (?, ?, ?)",
      [text, "assistant", totalTokenCount],
    );

    const userConversation = await getMessageById(result.insertId);
    const assistantConversation = await getMessageById(createAssistantMessageResult[0].insertId);

    return {
      userConversation,
      assistantConversation,
    }; 
  } catch (error) {
    throw error;
  }
}

export async function getConversationService(req, res) {
  try {
    // Handle the conversation logic here
    return 'conversation data retrieved'; ;
  } catch (error) {
    throw error;
  }
}