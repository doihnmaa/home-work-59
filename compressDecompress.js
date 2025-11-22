import fs from 'fs';
import { pipeline } from 'node:stream/promises'; 
import zlib from 'zlib';
import path from 'path';

// Функція для унікального імені файлу
async function getUniqueFileName(filePath) {
  let counter = 1;
  let dir = path.dirname(filePath);
  let ext = path.extname(filePath);
  let base = path.basename(filePath, ext);
  let uniquePath = filePath;

  while (fs.existsSync(uniquePath)) {
    uniquePath = path.join(dir, `${base}_${counter}${ext}`);
    counter++;
  }
  return uniquePath;
}

// Стиснення файлу
async function compressFile(filePath) {
  try {
    const compressedPath = await getUniqueFileName(filePath + '.gz');
    await pipeline(
      fs.createReadStream(filePath),
      zlib.createGzip(),
      fs.createWriteStream(compressedPath)
    );
    return compressedPath;
  } catch (error) {
    throw new Error(`Compression failed: ${error.message}`);
  }
}

// Розпакування файлу
async function decompressFile(compressedFilePath, destinationFilePath) {
  try {
    const uniqueDestination = await getUniqueFileName(destinationFilePath);
    await pipeline(
      fs.createReadStream(compressedFilePath),
      zlib.createGunzip(),
      fs.createWriteStream(uniqueDestination)
    );
    return uniqueDestination;
  } catch (error) {
    throw new Error(`Decompression failed: ${error.message}`);
  }
}

// Тестування
async function performCompressionAndDecompression() {
  try {
    const compressedResult = await compressFile('./files/source.txt');
    console.log('Compressed file:', compressedResult);

    const decompressedResult = await decompressFile(compressedResult, './files/source_decompressed.txt');
    console.log('Decompressed file:', decompressedResult);
  } catch (error) {
    console.error('Error during compression or decompression:', error);
  }
}

performCompressionAndDecompression();

export { compressFile, decompressFile };
