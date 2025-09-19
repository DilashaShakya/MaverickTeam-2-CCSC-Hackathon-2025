import { NextRequest, NextResponse } from 'next/server';
import { findConflicts } from '../../Data/conflictReport';
import { parseAllCSVFilesFromResources } from '../../Data/csvParser';
import { conflict, Course, Student } from '../../Data/interfaces';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const semester = searchParams.get('semester') || 'sp2026';

    // Load CSV data from server-side
    const data = parseAllCSVFilesFromResources();
    
    // Find conflicts for the specified semester
    const conflicts = findConflicts(semester);
    
    // Calculate statistics
    const totalConflicts = conflicts.length;
    
    // Get unique students affected (avoid double counting)
    const allAffectedStudentIds = new Set<string>();
    conflicts.forEach(conflict => {
      conflict.stdIds.forEach(stdId => allAffectedStudentIds.add(stdId));
    });
    const totalStudentsAffected = allAffectedStudentIds.size;
    
    const avgStudentsPerConflict = totalConflicts > 0 ? Math.round(conflicts.reduce((sum, conflict) => sum + conflict.stdIds.length, 0) / totalConflicts) : 0;

    return NextResponse.json({
      success: true,
      semester,
      conflicts,
      courses: data.courses,
      students: data.students,
      totalConflicts,
      totalStudentsAffected,
      avgStudentsPerConflict
    });

  } catch (error) {
    console.error('Error in conflicts API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to load conflicts' 
      },
      { status: 500 }
    );
  }
}
