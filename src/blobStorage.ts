import { BlobServiceClient } from '@azure/storage-blob';
// import { DefaultAzureCredential } from '@azure/identity';
import { StorageSharedKeyCredential } from '@azure/storage-blob';
import dotenv from 'dotenv';

dotenv.config();

export function getServiceClient(): BlobServiceClient {
    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;

    if (connectionString) {
        console.log('🔐 Conectando con Azurite (local)');
        return BlobServiceClient.fromConnectionString(connectionString);
    }

    const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
    const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;

    if (accountName && accountKey) {
        const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
        const accountUrl = `https://${accountName}.blob.core.windows.net`;
        console.log('🔐 Conectando con Azure Identity (producción)');
        return new BlobServiceClient(accountUrl, sharedKeyCredential);
    }

    throw new Error('No hay una configuración de conexión válida para Azure Blob Storage.');
}

const blobServiceClient = getServiceClient();


export async function createContainer(containerName: string) {
    const containerClient = blobServiceClient.getContainerClient(containerName);
    try {
        const createResult = await containerClient.createIfNotExists();
        const exists = await containerClient.exists();

        if (!exists) {
            throw new Error(`No se pudo crear el contenedor ${containerName}`);
        }

        return createResult;
    } catch (error) {
        console.error(`Error al crear contenedor ${containerName}:`, error);
        throw error;
    }
}


export async function listContainers(): Promise<string[]> {
    const containers: string[] = [];
    const containerIterator = blobServiceClient.listContainers();

    for await (const container of containerIterator) {
        containers.push(container.name);
    }

    return containers;
}


export async function uploadBlob(containerName: string, blobName: string, filePath: string): Promise<void> {
    const containerClient = blobServiceClient.getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.uploadFile(filePath);
}


export async function listBlobs(containerName: string): Promise<string[]> {
    const containerClient = blobServiceClient.getContainerClient(containerName);
    const blobs: string[] = [];
    const blobIterator = containerClient.listBlobsFlat();

    for await (const blob of blobIterator) {
        blobs.push(blob.name);
    }

    return blobs;
}


export async function deleteBlob(containerName: string, blobName: string): Promise<void> {
    const containerClient = blobServiceClient.getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.delete();
}
