import { createConversationService, getRecentConversationsRows, getConversationService } from '../service/chat.service.js';

export async function createConversationController(req, res) {
 try {
  const {question} = req.body;
  const result = await createConversationService(question);
  res.status(201).json({
    "success": true,
    "message": "Conversation created successfully",
    "data": result
  });
 } catch (error) {
  throw error;
 }
}

export async function getConversationController(req, res) {
  try {
    const result = await getRecentConversationsRows(100);
    res.status(200).json({
      success: true,
      message: "Recent conversations retrieved successfully",
      data: result,
    });
  } catch (error) {
    throw error;
  }
}