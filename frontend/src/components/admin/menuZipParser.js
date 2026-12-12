const MAX_ARCHIVE_BYTES = 250 * 1024 * 1024
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_IMAGE_COUNT = 500
const MAX_TOTAL_IMAGE_BYTES = 350 * 1024 * 1024

const IMAGE_EXTENSIONS = new Set([
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'bmp', 'tif', 'tiff', 'svg', 'heic', 'heif',
])
const utf8Decoder = new TextDecoder('utf-8')

function findEndOfCentralDirectory(view) {
  const minOffset = Math.max(0, view.byteLength - 22 - 0xffff)
  for (let offset = view.byteLength - 22; offset >= minOffset; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) return offset
  }
  throw new Error('This file is not a valid ZIP archive.')
}

function safeArchivePath(path) {
  const normalized = path.replace(/\\/g, '/')
  if (normalized.startsWith('/') || /^[a-z]:/i.test(normalized)) return null
  const segments = normalized.split('/')
  if (segments.some((segment) => segment === '..')) return null
  return segments.filter(Boolean).join('/')
}

function findImageMime(bytes, extension) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes.length >= 8 && bytes[0] === 0x89 && utf8Decoder.decode(bytes.subarray(1, 4)) === 'PNG') return 'image/png'
  if (bytes.length >= 6 && ['GIF87a', 'GIF89a'].includes(utf8Decoder.decode(bytes.subarray(0, 6)))) return 'image/gif'
  if (bytes.length >= 12 && utf8Decoder.decode(bytes.subarray(0, 4)) === 'RIFF' && utf8Decoder.decode(bytes.subarray(8, 12)) === 'WEBP') return 'image/webp'
  if (bytes.length >= 12 && utf8Decoder.decode(bytes.subarray(4, 8)) === 'ftyp') {
    const brand = utf8Decoder.decode(bytes.subarray(8, 12))
    if (brand === 'avif' || brand === 'avis') return 'image/avif'
    if (brand === 'heic' || brand === 'heix' || brand === 'hevc' || brand === 'hevx') return 'image/heic'
  }
  if (extension === 'svg') {
    const head = utf8Decoder.decode(bytes.subarray(0, Math.min(bytes.length, 512))).trimStart()
    if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return 'image/svg+xml'
  }
  if (extension === 'bmp' && bytes[0] === 0x42 && bytes[1] === 0x4d) return 'image/bmp'
  if ((extension === 'tif' || extension === 'tiff')
    && ((bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2a && bytes[3] === 0)
      || (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0 && bytes[3] === 0x2a))) return 'image/tiff'
  return ''
}

const crcTable = (() => {
  const table = new Uint32Array(256)
  for (let index = 0; index < 256; index += 1) {
    let value = index
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    table[index] = value >>> 0
  }
  return table
})()

function crc32(bytes) {
  let value = 0xffffffff
  for (const byte of bytes) value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8)
  return (value ^ 0xffffffff) >>> 0
}

async function extractEntry(bytes, method) {
  if (method === 0) return bytes
  if (method !== 8) throw new Error('ZIP entry uses an unsupported compression method.')
  if (typeof DecompressionStream !== 'function') throw new Error('This browser does not support ZIP deflate extraction.')
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
    return new Uint8Array(await new Response(stream).arrayBuffer())
  } catch {
    throw new Error('Unable to extract a compressed image from this ZIP.')
  }
}

export async function parseMenuZip(file, onProgress = () => {}) {
  if (!file || !/\.zip$/i.test(file.name)) throw new Error('Choose a ZIP file.')
  if (file.size > MAX_ARCHIVE_BYTES) throw new Error('ZIP archives must be smaller than 250 MB.')

  const buffer = await file.arrayBuffer()
  const view = new DataView(buffer)
  const endOffset = findEndOfCentralDirectory(view)
  const diskNumber = view.getUint16(endOffset + 4, true)
  const centralDisk = view.getUint16(endOffset + 6, true)
  const entriesOnDisk = view.getUint16(endOffset + 8, true)
  const entryCount = view.getUint16(endOffset + 10, true)
  const centralSize = view.getUint32(endOffset + 12, true)
  const centralOffset = view.getUint32(endOffset + 16, true)

  if (diskNumber !== 0 || centralDisk !== 0 || entriesOnDisk !== entryCount) {
    throw new Error('Multi-disk ZIP archives are not supported.')
  }
  if (entryCount > 10000 || centralOffset + centralSize > buffer.byteLength) {
    throw new Error('ZIP archive directory is invalid or too large.')
  }

  const descriptors = []
  let cursor = centralOffset
  let totalUncompressedBytes = 0
  for (let index = 0; index < entryCount; index += 1) {
    if (cursor + 46 > buffer.byteLength || view.getUint32(cursor, true) !== 0x02014b50) {
      throw new Error('ZIP archive directory is damaged.')
    }
    const flags = view.getUint16(cursor + 8, true)
    const method = view.getUint16(cursor + 10, true)
    const crc = view.getUint32(cursor + 16, true)
    const compressedSize = view.getUint32(cursor + 20, true)
    const uncompressedSize = view.getUint32(cursor + 24, true)
    const nameLength = view.getUint16(cursor + 28, true)
    const extraLength = view.getUint16(cursor + 30, true)
    const commentLength = view.getUint16(cursor + 32, true)
    const localOffset = view.getUint32(cursor + 42, true)
    const nameStart = cursor + 46
    const entryName = utf8Decoder.decode(new Uint8Array(buffer, nameStart, nameLength))
    cursor = nameStart + nameLength + extraLength + commentLength

    const safePath = safeArchivePath(entryName)
    if (!safePath || safePath.endsWith('/')) continue
    const extension = safePath.split('.').pop()?.toLowerCase()
    if (!IMAGE_EXTENSIONS.has(extension)) continue

    const pathParts = safePath.split('/')
    const folder = pathParts.length > 1 ? pathParts[pathParts.length - 2] : ''
    const folders = pathParts.slice(0, -1)
    const descriptor = {
      id: `${safePath}:${index}`,
      path: safePath,
      fileName: pathParts[pathParts.length - 1],
      folder: folder || 'Uncategorized',
      folders,
      file: null,
      issue: '',
      crc,
      compressedSize,
      uncompressedSize,
      localOffset,
      method,
      flags,
      extension,
    }
    descriptors.push(descriptor)
    if (descriptors.length > MAX_IMAGE_COUNT) throw new Error('ZIP archives may contain at most 500 image files.')
    if (uncompressedSize > MAX_IMAGE_BYTES) descriptor.issue = 'Image exceeds the 5 MB upload limit.'
    totalUncompressedBytes += uncompressedSize
    if (totalUncompressedBytes > MAX_TOTAL_IMAGE_BYTES) throw new Error('Extracted images exceed the 350 MB safety limit.')
  }

  let processed = 0
  for (const descriptor of descriptors) {
    if (!descriptor.issue) {
      try {
        if (descriptor.flags & 0x0001) throw new Error('Encrypted ZIP entries are not supported.')
        const offset = descriptor.localOffset
        if (offset + 30 > buffer.byteLength || view.getUint32(offset, true) !== 0x04034b50) {
          throw new Error('ZIP entry data is invalid.')
        }
        const localNameLength = view.getUint16(offset + 26, true)
        const localExtraLength = view.getUint16(offset + 28, true)
        const dataStart = offset + 30 + localNameLength + localExtraLength
        const dataEnd = dataStart + descriptor.compressedSize
        if (dataEnd > buffer.byteLength) throw new Error('ZIP entry data is incomplete.')

        const compressed = new Uint8Array(buffer, dataStart, descriptor.compressedSize)
        const extracted = await extractEntry(compressed, descriptor.method)
        if (extracted.byteLength !== descriptor.uncompressedSize || crc32(extracted) !== descriptor.crc) {
          throw new Error('Image failed ZIP integrity validation.')
        }

        const mimeType = findImageMime(extracted, descriptor.extension)
        if (!mimeType) throw new Error('File contents do not match a supported image format.')
        descriptor.file = new File([extracted], descriptor.fileName, { type: mimeType })
      } catch (error) {
        descriptor.issue = error.message || 'Image could not be extracted.'
      }
    }
    processed += 1
    onProgress(processed, descriptors.length)
  }

  return descriptors.map((entry) => ({
    id: entry.id,
    path: entry.path,
    fileName: entry.fileName,
    folder: entry.folder,
    folders: entry.folders,
    file: entry.file,
    issue: entry.issue,
  }))
}
