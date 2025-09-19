import { 
  Course, 
  Student, 
  Section, 
  Enrollment, 
  Offering, 
  Planned,
  isCourse,
  isStudent,
  isSection,
  isEnrollment,
  isOffering,
  isPlanned
} from './interfaces';

/**
 * Generic CSV parser that handles the specific format used in the Resources folder
 */
function parseCSV<T>(csvContent: string, parser: (row: string[]) => T): T[] {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/'/g, ''));
  
  return lines.slice(1).map((line, index) => {
    try {
      const values = line.split(',').map(v => v.trim().replace(/'/g, ''));
      
      if (values.length !== headers.length) {
        throw new Error(`Row ${index + 2}: Expected ${headers.length} columns, got ${values.length}`);
      }
      
      return parser(values);
    } catch (error) {
      throw new Error(`Error parsing row ${index + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  });
}

/**
 * Parse course CSV data
 */
function parseCourses(csvContent: string): Course[] {
  return parseCSV(csvContent, (values) => {
    const course: Course = {
      crsId: values[0],
      deptCode: values[1],
      crsNum: values[2],
      title: values[3],
      minHours: parseInt(values[4], 10),
      maxHours: parseInt(values[5], 10)
    };
    
    if (!isCourse(course)) {
      throw new Error(`Invalid course data: ${JSON.stringify(course)}`);
    }
    
    return course;
  });
}

/**
 * Parse student CSV data
 */
function parseStudents(csvContent: string): Student[] {
  console.log('Parsing students CSV:', csvContent.substring(0, 200));
  const result = parseCSV(csvContent, (values) => {
    console.log('Parsing student row:', values);
    const student: Student = {
      stdId: values[0],
      name: values[1],
      email: values[2],
      expGradDate: values[3]
    };
    
    if (!isStudent(student)) {
      throw new Error(`Invalid student data: ${JSON.stringify(student)}`);
    }
    
    return student;
  });
  console.log('Parsed students:', result);
  return result;
}

/**
 * Parse section CSV data
 */
function parseSections(csvContent: string): Section[] {
  return parseCSV(csvContent, (values) => {
    const section: Section = {
      secId: values[0],
      deptCode: values[1],
      crsNum: values[2],
      secNum: values[3],
      sem: values[4]
    };
    
    if (!isSection(section)) {
      throw new Error(`Invalid section data: ${JSON.stringify(section)}`);
    }
    
    return section;
  });
}

/**
 * Parse enrollment CSV data
 */
function parseEnrollments(csvContent: string): Enrollment[] {
  return parseCSV(csvContent, (values) => {
    const enrollment: Enrollment = {
      stdId: values[0],
      secId: values[1]
    };
    
    if (!isEnrollment(enrollment)) {
      throw new Error(`Invalid enrollment data: ${JSON.stringify(enrollment)}`);
    }
    
    return enrollment;
  });
}

/**
 * Parse offering CSV data
 */
function parseOfferings(csvContent: string): Offering[] {
  return parseCSV(csvContent, (values) => {
    const offering: Offering = {
      crsId: values[0],
      code: values[1]
    };
    
    if (!isOffering(offering)) {
      throw new Error(`Invalid offering data: ${JSON.stringify(offering)}`);
    }
    
    return offering;
  });
}

/**
 * Parse planned CSV data
 */
function parsePlanned(csvContent: string): Planned[] {
  return parseCSV(csvContent, (values) => {
    const planned: Planned = {
      crsId: values[0],
      stdId: values[1],
      sem: values[2]
    };
    
    if (!isPlanned(planned)) {
      throw new Error(`Invalid planned data: ${JSON.stringify(planned)}`);
    }
    
    return planned;
  });
}

/**
 * Interface for parsed data
 */
export interface ParsedData {
  courses: Course[];
  students: Student[];
  sections: Section[];
  enrollments: Enrollment[];
  offerings: Offering[];
  planned: Planned[];
}

/**
 * Parse all CSV files from the public folder
 * This is the client-side version that fetches CSV files from the public directory
 */
export async function parseAllCSVFilesFromPublic(): Promise<ParsedData> {
  try {
    const [coursesRes, studentsRes, sectionsRes, enrollmentsRes, offeringsRes, plannedRes] = await Promise.all([
      fetch('/Resources/course.csv'),
      fetch('/Resources/student.csv'),
      fetch('/Resources/section.csv'),
      fetch('/Resources/enrollment.csv'),
      fetch('/Resources/offering.csv'),
      fetch('/Resources/planned.csv')
    ]);

    if (!coursesRes.ok || !studentsRes.ok || !sectionsRes.ok || !enrollmentsRes.ok || !offeringsRes.ok || !plannedRes.ok) {
      throw new Error('Failed to fetch one or more CSV files');
    }

    const [coursesText, studentsText, sectionsText, enrollmentsText, offeringsText, plannedText] = await Promise.all([
      coursesRes.text(),
      studentsRes.text(),
      sectionsRes.text(),
      enrollmentsRes.text(),
      offeringsRes.text(),
      plannedRes.text()
    ]);

    return {
      courses: parseCourses(coursesText),
      students: parseStudents(studentsText),
      sections: parseSections(sectionsText),
      enrollments: parseEnrollments(enrollmentsText),
      offerings: parseOfferings(offeringsText),
      planned: parsePlanned(plannedText)
    };
  } catch (error) {
    throw new Error(`Failed to parse CSV files from public folder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
