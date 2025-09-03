import dotenv from 'dotenv';
import path from 'path';

// Cargar variables de entorno de test
dotenv.config({ path: path.resolve(__dirname, '../.env.test') });