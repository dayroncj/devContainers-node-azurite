import * as path from 'path';
import {
  getServiceClient,
  createContainer,
  listContainers,
  uploadBlob,
  listBlobs,
  deleteBlob
} from '../src/blobStorage';
import { BlobServiceClient } from '@azure/storage-blob';

describe('Azure Blob Storage Operations', () => {
  const testContainerName = `test-container-${Date.now()}`;
  const testBlobName = 'X-Wing (T-65B).png';
  const testFilePath = path.join(__dirname, `../src/img/${testBlobName}`);

  // let blobServiceClient: BlobServiceClient;

  // beforeAll(async () => {
  //   // // Iniciar una instancia de Azure Blob Service Client usando la cadena de conexión del entorno de pruebas
  //   // const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;

  //   // if (!connectionString) {
  //   //   throw new Error('Connection string no configurada');
  //   // }

  //   // blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);

  //   blobServiceClient = getServiceClient();
  // });

  afterAll(async () => {
    // // Limpiar: eliminar contenedor de prueba
    // try {
    //   const containerClient = blobServiceClient.getContainerClient(testContainerName);
    //   await containerClient.delete();
    // } catch (error) {
    //   // Ignorar si no existe
    // }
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

      containers.forEach(container => {
        console.log('🧰 Contenedor encontrado:', container);
      });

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
      await uploadBlob(testContainerName, 'A-Wing (RZ-1).png', path.join(__dirname, '../src/img/A-Wing (RZ-1).png'));
      await uploadBlob(testContainerName, 'ARC-170 Starfighter.png', path.join(__dirname, '../src/img/ARC-170 Starfighter.png'));
      const blobs = await listBlobs(testContainerName);
      expect(blobs).toHaveLength(2);
      expect(blobs).toContain('A-Wing (RZ-1).png');
      expect(blobs).toContain('ARC-170 Starfighter.png');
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