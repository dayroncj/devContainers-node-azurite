import { BlobServiceClient } from '@azure/storage-blob';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;

if (!connectionString) {
    throw new Error('AZURE_STORAGE_CONNECTION_STRING no está definida en el archivo .env');
}

const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);


export async function createContainer(containerName: string) {
    const containerClient = blobServiceClient.getContainerClient(containerName);
    await containerClient.createIfNotExists();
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
