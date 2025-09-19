// Course interface - represents course information
export interface Course {
  crsId: string;
  deptCode: string;
  crsNum: string;
  title: string;
  minHours: number;
  maxHours: number;
}

// Student interface - represents student information
export interface Student {
  stdId: string;
  name: string;
  email: string;
  expGradDate: string;
}

// Section interface - represents course sections
export interface Section {
  secId: string;
  deptCode: string;
  crsNum: string;
  secNum: string;
  sem: string;
}

// Enrollment interface - represents student enrollments in sections
export interface Enrollment {
  stdId: string;
  secId: string;
}

// Offering interface - represents course offerings with codes
export interface Offering {
  crsId: string;
  code: string;
}

// Planned interface - represents planned course enrollments
export interface Planned {
  crsId: string;
  stdId: string;
  sem: string;
}

export interface plannedCourse {
    crsId: string,
    stdIds: string[],
}

export interface conflict {
    crsId1: string,
    crsId2: string,
    stdIds: string[],
}

// Enhanced conflict interface with scoring and explanations
export interface ConflictScore {
    crsId1: string;
    crsId2: string;
    conflictingStudentIds: string[];
    totalScore: number;
    overlapScore: number;
    rarityScore: number;
    seniorityScore: number;
    explanations: {
        overlap: string;
        rarity: string;
        seniority: string;
        summary: string;
    };
}

// Helper interface for course analysis
export interface CourseAnalysis {
    crsId: string;
    totalStudents: number;
    isRare: boolean;
    rarityReason: string;
}

// Helper interface for student seniority analysis
export interface StudentSeniorityAnalysis {
    graduatingSeniors: number;
    nearGraduation: number;
    totalAffected: number;
    seniorityReason: string;
}

// Type guards for runtime type checking
export function isCourse(data: any): data is Course {
  return data && typeof data.crsId === 'string' && typeof data.deptCode === 'string' && 
         typeof data.crsNum === 'string' && typeof data.title === 'string' && 
         typeof data.minHours === 'number' && typeof data.maxHours === 'number';
}

export function isStudent(data: any): data is Student {
  return data && typeof data.stdId === 'string' && typeof data.name === 'string' && 
         typeof data.email === 'string' && typeof data.expGradDate === 'string';
}

export function isSection(data: any): data is Section {
  return data && typeof data.secId === 'string' && typeof data.deptCode === 'string' && 
         typeof data.crsNum === 'string' && typeof data.secNum === 'string' && 
         typeof data.sem === 'string';
}

export function isEnrollment(data: any): data is Enrollment {
  return data && typeof data.stdId === 'string' && typeof data.secId === 'string';
}

export function isOffering(data: any): data is Offering {
  return data && typeof data.crsId === 'string' && typeof data.code === 'string';
}

export function isPlanned(data: any): data is Planned {
  return data && typeof data.crsId === 'string' && typeof data.stdId === 'string' && 
         typeof data.sem === 'string';
}
