import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatHandler from './api/chat';
import loginHandler from './api/login';
import profilesListHandler from './api/profiles/list';
import profilesAddHandler from './api/profiles/add';
import profilesDeleteHandler from './api/profiles/delete';
import providersListHandler from './api/providers/list';
import providersAddHandler from './api/providers/add';
import providersDeleteHandler from './api/providers/delete';
import providersUpdateHandler from './api/providers/update';
import chatsListHandler from './api/chats/list';
import chatsHistoryHandler from './api/chats/history';
import chatsDeleteHandler from './api/chats/delete';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Helper to adapt Vercel handler to Express
const adapt = (handler: any) => async (req: any, res: any) => {
    try {
        await handler(req, res);
    } catch (error) {
        console.error(error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

// Routes
app.get('/api/profiles/list', adapt(profilesListHandler));
app.post('/api/profiles/add', adapt(profilesAddHandler));
app.delete('/api/profiles/delete', adapt(profilesDeleteHandler));
app.post('/api/login', adapt(loginHandler));
app.post('/api/chat', adapt(chatHandler));
app.get('/api/chats/list', adapt(chatsListHandler));
app.get('/api/chats/history', adapt(chatsHistoryHandler));
app.delete('/api/chats/delete', adapt(chatsDeleteHandler));
app.get('/api/providers/list', adapt(providersListHandler));
app.post('/api/providers/add', adapt(providersAddHandler));
app.post('/api/providers/update', adapt(providersUpdateHandler));
app.delete('/api/providers/delete', adapt(providersDeleteHandler));

app.listen(PORT, () => {
    console.log(`Local backend server running on http://localhost:${PORT}`);
});
