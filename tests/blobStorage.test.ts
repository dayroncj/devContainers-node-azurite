import * as fs from 'fs';
import * as path from 'path';
import {
  createContainer,
  listContainers,
  uploadBlob,
  listBlobs,
  deleteBlob
} from '../src/blobStorage';
import { BlobServiceClient } from '@azure/storage-blob';

describe('Azure Blob Storage Operations', () => {
  const testContainerName = `test-container-${Date.now()}`;
  const testBlobName = 'test-file.txt';
  const testFilePath = path.join(__dirname, 'test-file.txt');
  
  let blobServiceClient: BlobServiceClient;

  beforeAll(async () => {
    // Crear archivo de prueba
    fs.writeFileSync(testFilePath, 'Este es un archivo de prueba');
    
    // Inicializar cliente
    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    if (!connectionString) {
      throw new Error('Connection string no configurada');
    }
    blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
  });

  afterAll(async () => {
    // Limpiar: eliminar contenedor de prueba
    try {
      const containerClient = blobServiceClient.getContainerClient(testContainerName);
      await containerClient.delete();
    } catch (error) {
      // Ignorar si no existe
    }
    
    // Eliminar archivo de prueba
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });

  describe('createContainer', () => {
    it('debe crear un contenedor exitosamente', async () => {
      await createContainer(testContainerName);
      
      const containers = await listContainers();
      expect(containers).toContain(testContainerName);
    });

    it('no debe fallar si el contenedor ya existe', async () => {
      // Primera creación
      await createContainer(testContainerName);
      
      // Segunda creación - no debe lanzar error
      await expect(createContainer(testContainerName)).resolves.not.toThrow();
    });
  });

  describe('listContainers', () => {
    it('debe listar todos los contenedores', async () => {
      await createContainer(testContainerName);
      
      const containers = await listContainers();
      expect(Array.isArray(containers)).toBe(true);
      expect(containers.length).toBeGreaterThan(0);
      expect(containers).toContain(testContainerName);
    });
  });

  describe('uploadBlob', () => {
    beforeEach(async () => {
      await createContainer(testContainerName);
    });

    it('debe subir un blob exitosamente', async () => {
      await uploadBlob(testContainerName, testBlobName, testFilePath);
      
      const blobs = await listBlobs(testContainerName);
      expect(blobs).toContain(testBlobName);
    });

    it('debe sobrescribir un blob existente', async () => {
      // Primera subida
      await uploadBlob(testContainerName, testBlobName, testFilePath);
      
      // Modificar archivo
      fs.writeFileSync(testFilePath, 'Contenido modificado');
      
      // Segunda subida
      await expect(uploadBlob(testContainerName, testBlobName, testFilePath))
        .resolves.not.toThrow();
    });
  });

  describe('listBlobs', () => {
    beforeEach(async () => {
      await createContainer(testContainerName);
    });

    it('debe listar blobs en un contenedor', async () => {
      // Subir múltiples blobs
      await uploadBlob(testContainerName, 'file1.txt', testFilePath);
      await uploadBlob(testContainerName, 'file2.txt', testFilePath);
      
      const blobs = await listBlobs(testContainerName);
      expect(blobs).toHaveLength(2);
      expect(blobs).toContain('file1.txt');
      expect(blobs).toContain('file2.txt');
    });

    it('debe retornar array vacío para contenedor vacío', async () => {
      const blobs = await listBlobs(testContainerName);
      expect(blobs).toEqual([]);
    });
  });

  describe('deleteBlob', () => {
    beforeEach(async () => {
      await createContainer(testContainerName);
      await uploadBlob(testContainerName, testBlobName, testFilePath);
    });

    it('debe eliminar un blob exitosamente', async () => {
      await deleteBlob(testContainerName, testBlobName);
      
      const blobs = await listBlobs(testContainerName);
      expect(blobs).not.toContain(testBlobName);
    });

    it('debe lanzar error al eliminar blob inexistente', async () => {
      await deleteBlob(testContainerName, testBlobName);
      
      // Intentar eliminar nuevamente
      await expect(deleteBlob(testContainerName, testBlobName))
        .rejects.toThrow();
    });
  });

  describe('Operaciones con errores', () => {
    it('debe lanzar error al subir a contenedor inexistente', async () => {
      const nonExistentContainer = 'contenedor-inexistente';
      
      await expect(uploadBlob(nonExistentContainer, testBlobName, testFilePath))
        .rejects.toThrow();
    });

    it('debe lanzar error al listar blobs de contenedor inexistente', async () => {
      const nonExistentContainer = 'contenedor-inexistente';
      
      await expect(listBlobs(nonExistentContainer))
        .rejects.toThrow();
    });
  });
});