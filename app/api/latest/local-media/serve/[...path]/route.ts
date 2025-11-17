import { NextRequest, NextResponse } from 'next/server';
import { readFile, stat } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

/**
 * Serves uploaded media files with proper content-type headers and HTTP Range support
 * 
 * This API endpoint:
 * 1. Receives a file path
 * 2. Verifies the file exists in the user's directory  
 * 3. Serves the file with appropriate headers
 * 4. **CRITICAL**: Supports HTTP Range requests for video seeking (fixes pause/play bug)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const filePath = params.path.join('/');
    
    // Security check: Ensure the file path is within the users directory
    if (!filePath.startsWith('users/')) {
      return NextResponse.json(
        { error: 'Unauthorized file access' },
        { status: 403 }
      );
    }
    
    // Convert to server path
    const serverPath = path.join(process.cwd(), 'public', filePath);
    
    // Check if file exists
    if (!existsSync(serverPath)) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }
    
    // Get file stats for size information
    const fileStats = await stat(serverPath);
    const fileSize = fileStats.size;
    
    // Determine content type based on file extension
    const ext = path.extname(filePath).toLowerCase();
    let contentType = 'application/octet-stream';
    
    switch (ext) {
      case '.mp4':
        contentType = 'video/mp4';
        break;
      case '.webm':
        contentType = 'video/webm';
        break;
      case '.ogg':
        contentType = 'video/ogg';
        break;
      case '.mov':
        contentType = 'video/quicktime';
        break;
      case '.avi':
        contentType = 'video/x-msvideo';
        break;
      case '.jpg':
      case '.jpeg':
        contentType = 'image/jpeg';
        break;
      case '.png':
        contentType = 'image/png';
        break;
      case '.gif':
        contentType = 'image/gif';
        break;
      case '.webp':
        contentType = 'image/webp';
        break;
      case '.svg':
        contentType = 'image/svg+xml';
        break;
      case '.bmp':
        contentType = 'image/bmp';
        break;
      case '.ico':
        contentType = 'image/x-icon';
        break;
      case '.tiff':
      case '.tif':
        contentType = 'image/tiff';
        break;
      case '.mp3':
        contentType = 'audio/mpeg';
        break;
      case '.wav':
        contentType = 'audio/wav';
        break;
      case '.ogg':
        contentType = 'audio/ogg';
        break;
    }
    
    // Check for Range header (critical for video seeking)
    const rangeHeader = request.headers.get('range');
    
    // Handle Range requests for video/audio seeking
    if (rangeHeader) {
      // Parse the range header (format: "bytes=start-end")
      const parts = rangeHeader.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      
      // Validate range
      if (start >= fileSize || end >= fileSize) {
        return new NextResponse('Requested range not satisfiable', {
          status: 416,
          headers: {
            'Content-Range': `bytes */${fileSize}`,
          },
        });
      }
      
      const chunkSize = end - start + 1;
      
      // Read only the requested chunk
      const fileHandle = await readFile(serverPath);
      const chunk = fileHandle.slice(start, end + 1);
      
      // Return partial content with proper headers
      return new NextResponse(new Uint8Array(chunk), {
        status: 206, // Partial Content
        headers: {
          'Content-Type': contentType,
          'Content-Length': chunkSize.toString(),
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=31536000',
          'Cross-Origin-Resource-Policy': 'cross-origin',
        },
      });
    }
    
    // No range header - return full file
    const fileBuffer = await readFile(serverPath);
    
    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        'Content-Type': contentType,
        'Content-Length': fileSize.toString(),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000',
        'Cross-Origin-Resource-Policy': 'cross-origin',
      },
    });
  } catch (error) {
    console.error('Error serving file:', error);
    return NextResponse.json(
      { error: 'Failed to serve file' },
      { status: 500 }
    );
  }
} 