import { Client } from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const runSetup = async () => {
    if (!process.env.DATABASE_URL) {
        console.error('❌ Error: DATABASE_URL is not defined in .env file.');
        console.log('👉 Please create a .env file in the backend directory with your Supabase credentials.');
        process.exit(1);
    }

    console.log('🔌 Connecting to database...');
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        await client.connect();
        console.log('✅ Connected successfully.');

        const schemaPath = path.resolve(__dirname, '../../docs/schema.sql');
        if (!fs.existsSync(schemaPath)) {
            console.error(`❌ Error: Schema file not found at ${schemaPath}`);
            process.exit(1);
        }

        console.log('📖 Reading schema.sql...');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('🚀 Executing schema...');
        await client.query(schemaSql);

        console.log('✅ Database setup completed successfully!');
        console.log('✨ Tables created: profiles, master_pin, providers, chats, messages, folders, profile_memory, profile_settings, files');
    } catch (err) {
        console.error('❌ Error executing setup script:', err);
    } finally {
        await client.end();
    }
};

runSetup();
