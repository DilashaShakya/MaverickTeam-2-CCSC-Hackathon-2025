import { parseAllCSVFilesFromPublic, ParsedData } from './csvParser';
import { Student, Course, Planned, Offering } from './interfaces';

// New interfaces for enrollment and section data
interface Enrollment {
  stdId: string;
  secId: string;
}

interface Section {
  secId: string;
  deptCode: string;
  crsNum: string;
  secNum: string;
  sem: string;
}

// Extended Course interface for UI
export interface UICourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: string;
  year: number;
  status: "completed" | "in-progress" | "planned";
  courseId?: string; // For enrollment count lookup
  semesterCode?: string; // For enrollment count lookup (e.g., "fa2024")
}

// Extended Student interface for UI
export interface UIStudent {
  stdId: string;
  name: string;
  email: string;
  expGradDate: string;
  currentYear: number;
  currentSemester: "Fall" | "Spring";
  totalCredits: number;
  requiredCredits: number;
  degreeProgress: number;
  semestersLeft: number;
}

class StudentDataService {
  private data: ParsedData | null = null;
  private enrollments: Enrollment[] = [];
  private sections: Section[] = [];
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    
    try {
      console.log('Initializing student data service...');
      this.data = await parseAllCSVFilesFromPublic();
      console.log('Data loaded successfully:', this.data);
      
      // Load enrollment data
      await this.loadEnrollmentData();
      
      // Load section data
      await this.loadSectionData();
      
      // Test current date calculation
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth(); // 0..11
      // ✅ Spring = Jan–May (0..4); Fall = Jun–Dec (5..11)
      const expectedSemester = currentMonth <= 4 ? 'Spring' : 'Fall';

      console.log(`=== CURRENT DATE TEST ===`);
      console.log(`Current date: ${now.toDateString()}`);
      console.log(`Current year: ${currentYear}`);
      console.log(`Current month: ${currentMonth} (0=Jan, 11=Dec)`);
      console.log(`Expected semester: ${expectedSemester}`);
      console.log(`Enrollments loaded: ${this.enrollments.length}`);
      console.log(`Sections loaded: ${this.sections.length}`);
      console.log(`=======================`);
      
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize student data service:', error);
      throw error;
    }
  }

  private async loadEnrollmentData(): Promise<void> {
    try {
      const response = await fetch('/Resources/enrollment.csv');
      const csvText = await response.text();
      const lines = csvText.split('\n').filter(line => line.trim());
      
      // Skip header row
      for (let i = 1; i < lines.length; i++) {
        const [stdId, secId] = lines[i].split(',').map(field => field.replace(/'/g, '').trim());
        if (stdId && secId) {
          this.enrollments.push({ stdId, secId });
        }
      }
      
      console.log(`Loaded ${this.enrollments.length} enrollments`);
    } catch (error) {
      console.error('Failed to load enrollment data:', error);
      throw error;
    }
  }

  private async loadSectionData(): Promise<void> {
    try {
      const response = await fetch('/Resources/section.csv');
      const csvText = await response.text();
      const lines = csvText.split('\n').filter(line => line.trim());
      
      // Skip header row
      for (let i = 1; i < lines.length; i++) {
        const [secId, deptCode, crsNum, secNum, sem] = lines[i].split(',').map(field => field.replace(/'/g, '').trim());
        if (secId && deptCode && crsNum && secNum && sem) {
          this.sections.push({ secId, deptCode, crsNum, secNum, sem });
        }
      }
      
      console.log(`Loaded ${this.sections.length} sections`);
    } catch (error) {
      console.error('Failed to load section data:', error);
      throw error;
    }
  }

  private ensureInitialized(): void {
    if (!this.initialized || !this.data) {
      throw new Error('StudentDataService not initialized. Call initialize() first.');
    }
  }

  // Public getter for data access
  getData(): ParsedData | null {
    return this.data;
  }

  // Get student by ID
  getStudentById(stdId: string): UIStudent | null {
    this.ensureInitialized();
    
    console.log('Looking for student with ID:', stdId);
    console.log('Available students:', this.data!.students.map(s => s.stdId));
    
    const student = this.data!.students.find(s => s.stdId === stdId);
    console.log('Found student:', student);
    if (!student) return null;

    // Get student's courses first to determine academic progression
    const studentCourses = this.getStudentCourses(stdId);
    
    // Calculate current academic year based on courses
    const { currentYear, currentSemester } = this.calculateCurrentAcademicStatus(studentCourses, stdId);
    
    console.log(`Student ${stdId}: Current academic status - Year: ${currentYear}, Semester: ${currentSemester}`);
    
    const totalCredits = studentCourses.reduce((sum, course) => sum + course.credits, 0);
    
    // Assume 120 credits required for graduation
    const requiredCredits = 120;
    
    // Calculate degree progress based on academic year (not credits)
    // Year 1 = 25%, Year 2 = 50%, Year 3 = 75%, Year 4 = 99% (graduation year)
    const degreeProgress = currentYear === 4 ? 99 : (currentYear / 4) * 100;

    // Calculate semesters left until graduation
    const { year: gradYear } = this.parseSemester(student.expGradDate);
    const currentDate = new Date();
    const currentYearNum = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    const currentSemesterNum = currentMonth <= 4 ? "Spring" : "Fall";
    
    let semestersLeft = 0;
    if (currentYearNum < gradYear) {
      // Different years - calculate full semesters
      const yearsDiff = gradYear - currentYearNum;
      semestersLeft = yearsDiff * 2;
      
      // Adjust for current semester
      if (currentSemesterNum === "Fall" && student.expGradDate.toLowerCase().startsWith('sp')) {
        // Currently in Fall, graduating in Spring - add 1 more semester
        semestersLeft += 1;
      } else if (currentSemesterNum === "Spring" && student.expGradDate.toLowerCase().startsWith('fa')) {
        // Currently in Spring, graduating in Fall - add 1 more semester
        semestersLeft += 1;
      }
    } else if (currentYearNum === gradYear) {
      // Same year - check if current semester is before graduation semester
      const gradSemester = student.expGradDate.toLowerCase().startsWith('sp') ? "Spring" : "Fall";
      if (currentSemesterNum === "Fall" && gradSemester === "Spring") {
        semestersLeft = 1; // Fall to Spring next year
      } else if (currentSemesterNum === "Spring" && gradSemester === "Fall") {
        semestersLeft = 1; // Spring to Fall same year
      } else {
        semestersLeft = 0; // Same semester or already past
      }
    }

    return {
      stdId: student.stdId,
      name: student.name,
      email: student.email,
      expGradDate: student.expGradDate,
      currentYear,
      currentSemester,
      totalCredits,
      requiredCredits,
      degreeProgress: Math.round(degreeProgress * 10) / 10,
      semestersLeft
    };
  }

  // Get all courses for a student using both enrollment/section data AND planned courses
  // Get available courses for a specific semester based on offerings
  getAvailableCoursesForSemester(semester: string): { crsId: string; code: string; name: string; credits: number; minHours: number; maxHours: number }[] {
    this.ensureInitialized();
    
    const availableCourses: { crsId: string; code: string; name: string; credits: number; minHours: number; maxHours: number }[] = [];
    
    // Parse the semester to get the format (e.g., "sp2025" -> "sp", "fa2025" -> "fo")
    const semesterCode = semester.toLowerCase().substring(0, 2);
    const year = parseInt(semester.substring(2), 10); // Extract year from "sp2025" -> 2025
    
    // Map semester codes to offering codes with even/odd year logic
    const getMatchingOfferingCodes = (semCode: string, year: number): string[] => {
      const isEvenYear = year % 2 === 0;
      
      switch (semCode) {
        case 'sp': // Spring
          const springCodes = ['sp', 'e']; // Spring only, Every semester
          if (isEvenYear) {
            springCodes.push('se'); // Spring Even
          } else {
            springCodes.push('so'); // Spring Odd
          }
          return springCodes;
        case 'fa': // Fall (from "fall")
        case 'fo': // Fall (from "fo" in offering codes)
          const fallCodes = ['fo', 'e', 'ef']; // Fall only, Every semester, Every Fall
          if (isEvenYear) {
            fallCodes.push('fe'); // Fall Even
          } else {
            fallCodes.push('fo'); // Fall Odd (already included)
          }
          return fallCodes;
        default:
          return [semCode]; // Fallback to original logic
      }
    };
    
    const matchingCodes = getMatchingOfferingCodes(semesterCode, year);
    
    // Find all offerings that match any of the relevant codes
    const matchingOfferings = this.data!.offerings.filter(offering => 
      matchingCodes.includes(offering.code.toLowerCase())
    );
    
    console.log(`=== COURSE AVAILABILITY DEBUG ===`);
    console.log(`Input semester: "${semester}"`);
    console.log(`Extracted semester code: "${semesterCode}"`);
    console.log(`Extracted year: ${year} (${year % 2 === 0 ? 'Even' : 'Odd'})`);
    console.log(`Matching codes: [${matchingCodes.join(', ')}]`);
    console.log(`Total offerings in database: ${this.data!.offerings.length}`);
    console.log(`Found matching offerings: ${matchingOfferings.length}`);
    console.log(`Matching offerings:`, matchingOfferings.map(o => `${o.crsId}:${o.code}`));
    console.log(`All offerings:`, this.data!.offerings.map(o => `${o.crsId}:${o.code}`));
    console.log(`================================`);
    
    for (const offering of matchingOfferings) {
      const course = this.data!.courses.find(c => c.crsId === offering.crsId);
      if (course) {
        // Use minHours as the default credits, with fallback to 3
        const credits = course.minHours ?? 3;
        availableCourses.push({
          crsId: course.crsId,
          code: `${course.deptCode} ${course.crsNum}`,
          name: course.title,
          credits: credits,
          minHours: course.minHours,
          maxHours: course.maxHours
        });
      }
    }
    
    return availableCourses.sort((a, b) => a.code.localeCompare(b.code));
  }

  // Add a new planned course to the data
  addPlannedCourse(stdId: string, crsId: string, semester: string): void {
    this.ensureInitialized();
    
    // Check if this course is already planned for this student in this semester
    const existingPlanned = this.data!.planned.find(p => 
      p.stdId === stdId && p.crsId === crsId && p.sem === semester
    );
    
    if (!existingPlanned) {
      // Add new planned course
      this.data!.planned.push({
        crsId: crsId,
        stdId: stdId,
        sem: semester
      });
      
      console.log(`Added planned course: ${crsId} for student ${stdId} in ${semester}`);
    } else {
      console.log(`Course ${crsId} already planned for student ${stdId} in ${semester}`);
    }
  }

  // Get count of other students taking the same course in the same semester
  getCourseEnrollmentCount(crsId: string, semester: string, excludeStudentId?: string): number {
    this.ensureInitialized();

    console.log(`\n=== ENROLLMENT COUNT DEBUG ===`);
    console.log(`CourseId: ${crsId}, Semester: ${semester}, ExcludeStudent: ${excludeStudentId}`);

    // Debug: Show all planned data for this course/semester
    const allPlannedForCourse = this.data!.planned.filter(p => p.crsId === crsId && p.sem === semester);
    console.log(`All planned entries for ${crsId} in ${semester}:`, allPlannedForCourse);

    // 1. Count students from planned courses (planned.csv)
    const plannedCount = this.data!.planned.filter(p => 
      p.crsId === crsId && 
      p.sem === semester && 
      p.stdId !== excludeStudentId
    ).length;

    console.log(`Planned count (excluding ${excludeStudentId}): ${plannedCount}`);

    // 2. Count students from enrollments (enrollment.csv + section.csv)
    const course = this.data!.courses.find(c => c.crsId === crsId);
    if (!course) {
      console.log(`Course ${crsId} not found in courses data`);
      console.log(`Available courses:`, this.data!.courses.map(c => `${c.crsId}: ${c.deptCode} ${c.crsNum}`));
      return plannedCount;
    }

    console.log(`Found course: ${course.deptCode} ${course.crsNum} - ${course.title}`);

    // Find all sections that match this course and semester
    const matchingSections = this.sections.filter(section => 
      section.deptCode === course.deptCode && 
      section.crsNum === course.crsNum && 
      section.sem === semester
    );

    console.log(`Matching sections:`, matchingSections);

    // Count students enrolled in these sections
    const enrollmentCount = this.enrollments.filter(enrollment => {
      const section = this.sections.find(s => s.secId === enrollment.secId);
      if (!section) return false;
      
      return section.deptCode === course.deptCode && 
             section.crsNum === course.crsNum && 
             section.sem === semester && 
             enrollment.stdId !== excludeStudentId;
    }).length;

    console.log(`Enrollment count (excluding ${excludeStudentId}): ${enrollmentCount}`);

    const total = plannedCount + enrollmentCount;
    console.log(`TOTAL: ${total} (${plannedCount} planned + ${enrollmentCount} enrolled)`);
    console.log(`=== END DEBUG ===\n`);

    return total;
  }

  // Test method to verify enrollment counting
  testEnrollmentCount(): void {
    this.ensureInitialized();
    
    console.log("=== TESTING ENROLLMENT COUNT ===");
    console.log("Data initialized:", !!this.getData());
    console.log("Planned data length:", this.getData()?.planned?.length || 0);
    console.log("Sections data length:", this.sections?.length || 0);
    console.log("Enrollments data length:", this.enrollments?.length || 0);
    
    // Test Case 1: Course C012 in fa2025 (should have 4 students: S014, S016, S026, S020)
    const test1 = this.getCourseEnrollmentCount('C012', 'fa2025', 'S014');
    console.log(`Test 1 - C012 in fa2025 (excluding S014): Expected 3, Got ${test1}`);
    
    // Test Case 2: Course C003 in fa2025 (should have 3 students: S024, S028, S019)
    const test2 = this.getCourseEnrollmentCount('C003', 'fa2025', 'S024');
    console.log(`Test 2 - C003 in fa2025 (excluding S024): Expected 2, Got ${test2}`);
    
    // Test Case 3: Course C007 in sp2026 (should have 7 students)
    const test3 = this.getCourseEnrollmentCount('C007', 'sp2026', 'S008');
    console.log(`Test 3 - C007 in sp2026 (excluding S008): Expected 6, Got ${test3}`);
    
    console.log("=== END TESTING ===");
  }

  getStudentCourses(stdId: string): UICourse[] {
    this.ensureInitialized();
    
    const courses: UICourse[] = [];
    
    // Get student's graduation date to determine the 4-year plan
    const student = this.data!.students.find(s => s.stdId === stdId);
    if (!student) return courses;
    
    // Parse graduation date to get the graduation year
    const { year: gradYear } = this.parseSemester(student.expGradDate);
    
    // Get current date to determine course status
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    // ✅ Spring = Jan–May (0..4); Fall = Jun–Dec (5..11)
    const currentSemester: "Fall" | "Spring" = currentMonth <= 4 ? "Spring" : "Fall";
    
    // 1. Get courses from enrollment/section data (actual enrollments)
    const studentEnrollments = this.enrollments.filter(e => e.stdId === stdId);
    console.log(`Student ${stdId} has ${studentEnrollments.length} enrollments`);
    
    for (const enrollment of studentEnrollments) {
      // Find the section for this enrollment
      const section = this.sections.find(s => s.secId === enrollment.secId);
      
      if (section) {
        // Find the course details
        const course = this.data!.courses.find(c => 
          c.deptCode === section.deptCode && c.crsNum === section.crsNum
        );
        
        if (!course) continue; // Skip if course not found
        
        // Parse semester from section data (e.g., "sp2025", "fa2024")
        const { year: actualYear, semester } = this.parseSemester(section.sem);
        
        // Calculate academic year based on graduation date
        const yearsRemaining = gradYear - actualYear;
        const academicYear = 4 - yearsRemaining;
        
        // Simplified status logic: only past semesters = completed, everything else = planned
        let status: "completed" | "in-progress" | "planned" = "planned";
        
        console.log(`Status Debug: Course ${actualYear}-${semester}, Current ${currentYear}-${currentSemester}`);
        
        if (actualYear < currentYear) {
          status = "completed";
          console.log(`  → Completed: ${actualYear} < ${currentYear}`);
        } else if (actualYear > currentYear) {
          status = "planned";
          console.log(`  → Planned: ${actualYear} > ${currentYear}`);
        } else {
          // Same calendar year - only past semesters are completed
          if (currentSemester === "Spring" && semester === "Fall") {
            status = "planned"; // Spring to Fall in same year = future
            console.log(`  → Planned: Spring to Fall in same year`);
          } else if (currentSemester === "Fall" && semester === "Spring") {
            status = "completed"; // Fall to Spring in same year = past (Spring already happened)
            console.log(`  → Completed: Fall to Spring in same year (Spring already happened)`);
          } else {
            status = "planned"; // Current semester and future = planned
            console.log(`  → Planned: current/future semester`);
          }
        }
        
        // Create course code from department and course number
        const courseCode = `${section.deptCode} ${section.crsNum}`;
        const courseName = `${section.deptCode} ${section.crsNum} - Section ${section.secNum}`;
        const credits = 3; // Standard credits
        
        console.log(`Enrollment Course: ${courseCode}, Year: ${actualYear}, Semester: ${semester}, Status: ${status}`);
        
        const uiCourse = {
          id: `enrollment-${enrollment.secId}-${stdId}`,
          code: courseCode,
          name: courseName,
          credits: credits,
          semester: this.formatSemester(section.sem),
          year: academicYear,
          status,
          courseId: course.crsId,
          semesterCode: section.sem
        };
        
        console.log(`Created enrollment course:`, uiCourse);
        courses.push(uiCourse);
      }
    }
    
    // 2. Get planned courses from the original planned.csv data
    const plannedCourses = this.data!.planned.filter(p => p.stdId === stdId);
    console.log(`Student ${stdId} has ${plannedCourses.length} planned courses`);
    
    for (const planned of plannedCourses) {
      const course = this.data!.courses.find(c => c.crsId === planned.crsId);
      
      if (course) {
        const { year: actualYear, semester } = this.parseSemester(planned.sem);
        
        // Calculate academic year based on graduation date
        const yearsRemaining = gradYear - actualYear;
        const academicYear = 4 - yearsRemaining;
        
        // Simplified status logic: only past semesters = completed, everything else = planned
        let status: "completed" | "in-progress" | "planned" = "planned";
        
        console.log(`Status Debug: Course ${actualYear}-${semester}, Current ${currentYear}-${currentSemester}`);
        
        if (actualYear < currentYear) {
          status = "completed";
          console.log(`  → Completed: ${actualYear} < ${currentYear}`);
        } else if (actualYear > currentYear) {
          status = "planned";
          console.log(`  → Planned: ${actualYear} > ${currentYear}`);
        } else {
          // Same calendar year - only past semesters are completed
          if (currentSemester === "Spring" && semester === "Fall") {
            status = "planned"; // Spring to Fall in same year = future
            console.log(`  → Planned: Spring to Fall in same year`);
          } else if (currentSemester === "Fall" && semester === "Spring") {
            status = "completed"; // Fall to Spring in same year = past (Spring already happened)
            console.log(`  → Completed: Fall to Spring in same year (Spring already happened)`);
          } else {
            status = "planned"; // Current semester and future = planned
            console.log(`  → Planned: current/future semester`);
          }
        }
        
        // Create course code from department and course number from course.csv
        const courseCode = `${course.deptCode} ${course.crsNum}`;
        
        console.log(`Planned Course: ${course.title}, Code: ${courseCode}, Year: ${actualYear}, Semester: ${semester}, Status: ${status}`);
        
        const uiCourse = {
          id: `planned-${course.crsId}-${stdId}`,
          code: courseCode,
          name: course.title,
          credits: course.minHours, // Use minHours as credits
          semester: this.formatSemester(planned.sem),
          year: academicYear,
          status,
          courseId: course.crsId,
          semesterCode: planned.sem
        };
        
        console.log(`Created planned course:`, uiCourse);
        courses.push(uiCourse);
      }
    }
    
    // Remove duplicates based on course code and semester
    const uniqueCourses = courses.filter((course, index, self) => 
      index === self.findIndex(c => c.code === course.code && c.semester === course.semester)
    );
    
    return uniqueCourses.sort((a, b) => {
      // Sort by academic year first, then by semester (Spring before Fall within same calendar year)
      if (a.year !== b.year) return a.year - b.year;
      const aIsSpring = a.semester.includes('Spring') ? 0 : 1;
      const bIsSpring = b.semester.includes('Spring') ? 0 : 1;
      if (aIsSpring !== bIsSpring) return aIsSpring - bIsSpring;
      // if needed, tie-break by calendar year in the label (e.g., "Fall 2025")
      const aYearNum = parseInt(a.semester.split(' ')[1] || '0', 10);
      const bYearNum = parseInt(b.semester.split(' ')[1] || '0', 10);
      return aYearNum - bYearNum;
    });
  }

  // Get the actual calendar year for a given academic year
  getCalendarYearForAcademicYear(stdId: string, academicYear: number): number {
    this.ensureInitialized();
    
    // Get student's graduation date to determine the 4-year plan
    const student = this.data!.students.find(s => s.stdId === stdId);
    if (!student) return new Date().getFullYear();
    
    // Parse graduation date to get the graduation year
    const { year: gradYear } = this.parseSemester(student.expGradDate);
    
    console.log(`getCalendarYearForAcademicYear: stdId=${stdId}, academicYear=${academicYear}, gradYear=${gradYear}`);
    
    // Calculate calendar year based on graduation date
    // If graduating in Fall 2026 and we want Year 1, that would be Fall 2023
    // So: calendarYear = gradYear - 4 + academicYear
    const calendarYear = gradYear - 4 + academicYear;
    console.log(`Calculated calendar year: ${calendarYear}`);
    return calendarYear;
  }

  // Get all available students
  getAllStudents(): Student[] {
    this.ensureInitialized();
    return this.data!.students;
  }

  // Calculate current academic status based on actual calendar date
  private calculateCurrentAcademicStatus(courses: UICourse[], stdId: string): { currentYear: number; currentSemester: "Fall" | "Spring" } {
    if (courses.length === 0) {
      return { currentYear: 1, currentSemester: "Fall" };
    }
    
    // Get current date
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-11, where 0=Jan, 11=Dec
    
    console.log(`Current date: ${now.toDateString()}, Year: ${currentYear}, Month: ${currentMonth}`);
    
    // ✅ Spring = Jan–May (0..4), Fall = Jun–Dec (5..11)
    const currentSemester: "Fall" | "Spring" = currentMonth <= 4 ? "Spring" : "Fall";
    console.log(`Current semester determined as: ${currentSemester}`);
    
    // Get the specific student's graduation date to calculate academic year
    const student = this.data!.students.find(s => s.stdId === stdId);
    if (!student) {
      return { currentYear: 1, currentSemester };
    }
    
    const { year: gradYear } = this.parseSemester(student.expGradDate);
    const yearsRemaining = gradYear - currentYear;
    const academicYear = 4 - yearsRemaining;
    
    console.log(`Current date: ${currentYear}-${currentMonth + 1}, Current semester: ${currentSemester}, Academic year: ${academicYear}, Grad year: ${gradYear}`);
    console.log(`Student ${stdId} graduation date: ${student.expGradDate}, parsed as: ${gradYear}`);
    
    const finalAcademicYear = Math.max(1, Math.min(4, academicYear));
    console.log(`Final academic year for ${stdId}: ${finalAcademicYear}`);
    
    // Special debugging for S002
    if (stdId === 'S002') {
      console.log(`=== S002 DEBUG ===`);
      console.log(`Current date: ${currentYear}-${currentMonth + 1}`);
      console.log(`Current semester: ${currentSemester}`);
      console.log(`Graduation: ${student.expGradDate} (${gradYear})`);
      console.log(`Academic year calculation: ${gradYear} - ${currentYear} = ${yearsRemaining} years remaining → Academic Year ${academicYear} (4 - ${yearsRemaining})`);
      console.log(`Final academic year: ${finalAcademicYear}`);
      console.log(`==================`);
    }
    
    return { currentYear: finalAcademicYear, currentSemester };
  }

  // Parse semester string to year and semester
  private parseSemester(sem: string): { year: number; semester: "Fall" | "Spring" } {
    const match = sem.match(/(fa|sp)(\d{4})/i);
    if (!match) {
      return { year: new Date().getFullYear(), semester: "Fall" };
    }
    
    const [, semester, year] = match;
    const semYear = parseInt(year, 10);
    
    return { 
      year: semYear, // Return actual calendar year
      semester: semester.toLowerCase() === 'fa' ? "Fall" : "Spring" 
    };
  }

  // Format semester for display
  private formatSemester(sem: string): string {
    const match = sem.match(/(fa|sp)(\d{4})/i);
    if (!match) {
      return sem;
    }
    
    const [, semester, year] = match;
    const semesterName = semester.toLowerCase() === 'fa' ? 'Fall' : 'Spring';
    return `${semesterName} ${year}`;
  }
}

// Export singleton instance
export const studentDataService = new StudentDataService();
