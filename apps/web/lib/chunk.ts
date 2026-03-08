export const CHUNK_SIZE = 16 * 1024;

export async function* fileChunks(file: File): AsyncGenerator<ArrayBuffer> {
  let offset = 0;
  while (offset < file.size) {
    const slice = file.slice(offset, offset + CHUNK_SIZE);
    const chunk = await slice.arrayBuffer();
    yield chunk;
    offset += CHUNK_SIZE;
  }
}

export function totalChunks(fileSize: number): number {
  return Math.ceil(fileSize / CHUNK_SIZE);
}
