import { parseAllCSVFilesFromPublic, ParsedData } from './csvParser';
import { Student, Course, Planned, Offering } from './interfaces';

// Extended Course interface for UI
export interface UICourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: string;
  year: number;
  status: "completed" | "in-progress" | "planned";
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
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    
    try {
      console.log('Initializing student data service...');
      this.data = await parseAllCSVFilesFromPublic();
      console.log('Data loaded successfully:', this.data);
      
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
      console.log(`=======================`);
      
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize student data service:', error);
      throw error;
    }
  }

  private ensureInitialized(): void {
    if (!this.initialized || !this.data) {
      throw new Error('StudentDataService not initialized. Call initialize() first.');
    }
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

  // Get all courses for a student
  getStudentCourses(stdId: string): UICourse[] {
    this.ensureInitialized();
    
    const courses: UICourse[] = [];
    
    // Get planned courses
    const plannedCourses = this.data!.planned.filter(p => p.stdId === stdId);
    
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
    
    for (const planned of plannedCourses) {
      const course = this.data!.courses.find(c => c.crsId === planned.crsId);
      const offering = this.data!.offerings.find(o => o.crsId === planned.crsId);
      
      if (course && offering) {
        const { year: actualYear, semester } = this.parseSemester(planned.sem);
        
        // Calculate academic year based on graduation date
        // Academic year = 4 - years remaining until graduation
        // For S002 graduating Spring 2027:
        // - Fall 2025: 2027 - 2025 = 2 years remaining → Academic Year 4 - 2 = 2
        // - Spring 2026: 2027 - 2026 = 1 year remaining → Academic Year 4 - 1 = 3
        const yearsRemaining = gradYear - actualYear;
        const academicYear = 4 - yearsRemaining;
        
        // Debug academic year calculation
        if (stdId === 'S002') {
          console.log(`S002 Course Debug: ${course.title}, Calendar Year: ${actualYear}, Semester: ${semester}, Grad Year: ${gradYear}, Years Remaining: ${yearsRemaining}, Academic Year: ${academicYear}`);
        }
        
        // ✅ Determine course status based on current date & same-year/semester comparison
        let status: "completed" | "in-progress" | "planned" = "planned";
        
        if (actualYear < currentYear) {
          status = "completed";
        } else if (actualYear > currentYear) {
          status = "planned";
        } else {
          // Same calendar year
          if (semester === currentSemester) {
            status = "in-progress"; // same term as now
          } else if (currentSemester === "Spring" && semester === "Fall") {
            status = "planned";     // later in the same year
          } else if (currentSemester === "Fall" && semester === "Spring") {
            status = "completed";   // earlier in the same year
          } else {
            status = "planned";
          }
        }
        
        console.log(`Course: ${course.title}, Year: ${actualYear}, Semester: ${semester}, Current: ${currentYear}-${currentSemester}, Status: ${status}`);
        
        courses.push({
          id: course.crsId,
          code: offering.code,
          name: course.title,
          credits: course.minHours, // Use minHours as credits
          semester: this.formatSemester(planned.sem),
          year: academicYear, // academic year (1..4)
          status
        });
      }
    }
    
    return courses.sort((a, b) => {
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
