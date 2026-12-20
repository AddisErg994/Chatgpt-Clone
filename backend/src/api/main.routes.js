import express from 'express';
const mainRouter = express.Router();
import chatRouter from './chat/chat.routes.js';

mainRouter.use('/chat', chatRouter);
// mainRouter.use("/admin", chatRouter)

export default mainRouter;