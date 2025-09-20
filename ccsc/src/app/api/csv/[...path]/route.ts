import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

export const dynamic = "force-dynamic"; // no caching during dev

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const filePath = params.path.join('/');
    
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