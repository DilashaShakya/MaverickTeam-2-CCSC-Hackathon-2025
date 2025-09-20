import { NextRequest, NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

export const dynamic = "force-dynamic"; // no caching during dev

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> | { path: string[] } }
) {
  try {
    // Ensure we have the path parameter and await it if necessary
    const params = 'then' in context.params ? await context.params : context.params;
    const pathSegments = params.path;
    
    if (!pathSegments || !Array.isArray(pathSegments)) {
      return NextResponse.json(
        { error: 'Invalid path parameter' },
        { status: 400 }
      );
    }
    
    const filePath = pathSegments.join('/');
    
    // Validate that the file path is one of the expected CSV files
    const allowedFiles = [
      'course.csv',
      'enrollment.csv', 
      'offering.csv',
      'planned.csv',
      'section.csv',
      'student.csv'
    ];
    
    if (!allowedFiles.includes(filePath)) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }
    
    // Read the CSV file from the Resources directory
    const fullPath = join(process.cwd(), 'Resources', filePath);
    
    try {
      const fileContent = readFileSync(fullPath, 'utf-8');
      
      return new NextResponse(fileContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
    } catch (fileError) {
      console.error(`Error reading file ${filePath}:`, fileError);
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }
    
  } catch (error) {
    console.error('CSV API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> | { path: string[] } }
) {
  try {
    // Ensure we have the path parameter and await it if necessary
    const params = 'then' in context.params ? await context.params : context.params;
    const pathSegments = params.path;
    
    if (!pathSegments || !Array.isArray(pathSegments)) {
      return NextResponse.json(
        { error: 'Invalid path parameter' },
        { status: 400 }
      );
    }
    
    const filePath = pathSegments.join('/');
    
    // Only allow saving to planned.csv
    if (filePath !== 'planned.csv') {
      return NextResponse.json(
        { error: 'Can only save to planned.csv' },
        { status: 403 }
      );
    }
    
    // Get the CSV content from the request body
    const csvContent = await request.text();
    
    // Write the CSV file to the Resources directory
    const fullPath = join(process.cwd(), 'Resources', filePath);
    
    try {
      writeFileSync(fullPath, csvContent, 'utf-8');
      
      return NextResponse.json(
        { message: 'Successfully saved changes' },
        { status: 200 }
      );
    } catch (fileError) {
      console.error(`Error writing file ${filePath}:`, fileError);
      return NextResponse.json(
        { error: 'Failed to save file' },
        { status: 500 }
      );
    }
    
  } catch (error) {
    console.error('CSV API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}