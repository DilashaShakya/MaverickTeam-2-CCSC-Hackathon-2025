import { 
    Course, 
    Student, 
    Section, 
    Enrollment, 
    Offering, 
    Planned,
    plannedCourse,
    conflict,
    ConflictScore,
    CourseAnalysis,
    StudentSeniorityAnalysis
  } from './interfaces';

function getPlannedEnrollmentPerCourse(planned: Planned[], sem: string): plannedCourse[] {
    // Use a Map to efficiently track students per course and avoid duplicates
    const courseStudentMap = new Map<string, Set<string>>();

    planned.forEach(plannedItem => {
        if (plannedItem.sem === sem) {
            if (!courseStudentMap.has(plannedItem.crsId)) {
                courseStudentMap.set(plannedItem.crsId, new Set());
            }
            courseStudentMap.get(plannedItem.crsId)!.add(plannedItem.stdId);
        }
    });

    // Convert Map to plannedCourse array
    return Array.from(courseStudentMap.entries()).map(([crsId, studentSet]) => ({
        crsId,
        stdIds: Array.from(studentSet)
    }));
}

export function findConflicts(planned: Planned[], sem: string) {
    var plannedCourses = getPlannedEnrollmentPerCourse(planned, sem);
    var conflicts: conflict[] = [];

    for (let i = 0; i < plannedCourses.length; i++) { 
        for (let j = i + 1; j < plannedCourses.length; j++) { 
            let course1StudentsSet = new Set(plannedCourses[i].stdIds);
            let course2StudentsSet = new Set(plannedCourses[j].stdIds);

            let conflictingStudents = plannedCourses[i].stdIds.filter(student => course2StudentsSet.has(student));

            if (conflictingStudents.length > 0) {
                conflicts.push({crsId1: plannedCourses[i].crsId, crsId2: plannedCourses[j].crsId, stdIds: conflictingStudents});
        }
        }
    }
    return conflicts;
}

/**
 * Calculate course rarity based on enrollment patterns
 */
function calculateCourseRarity(
    crsId: string, 
    planned: Planned[], 
    courses: Course[], 
    sections: Section[], 
    semester: string
): CourseAnalysis {
    // Count total students planning to take this course this semester
    const semesterPlanned = planned.filter(p => p.sem === semester);
    const courseEnrollments = semesterPlanned.filter(p => p.crsId === crsId);
    const totalStudents = courseEnrollments.length;
    
    // Find course details
    const course = courses.find(c => c.crsId === crsId);
    const courseSections = sections.filter(s => s.sem === semester && s.crsNum === course?.crsNum);
    
    // Determine if course is rare based on multiple factors
    let isRare = false;
    let rarityReason = '';
    
    if (totalStudents <= 5) {
        isRare = true;
        rarityReason = `very low enrollment (${totalStudents} students)`;
    } else if (totalStudents <= 10 && courseSections.length === 1) {
        isRare = true;
        rarityReason = `single-section course with low enrollment (${totalStudents} students)`;
    } else if (course && parseInt(course.crsNum) >= 400) {
        isRare = true;
        rarityReason = `upper-level course (${course.crsNum}) with ${totalStudents} students`;
    } else if (courseSections.length === 1 && totalStudents <= 15) {
        isRare = true;
        rarityReason = `single-section course (${totalStudents} students)`;
    } else {
        rarityReason = `standard course (${totalStudents} students, ${courseSections.length} sections)`;
    }
    
    return {
        crsId,
        totalStudents,
        isRare,
        rarityReason
    };
}

/**
 * Analyze student seniority for conflict impact
 */
function analyzeStudentSeniority(
    conflictingStudentIds: string[],
    students: Student[]
): StudentSeniorityAnalysis {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    
    let graduatingSeniors = 0;
    let nearGraduation = 0;
    
    conflictingStudentIds.forEach(stdId => {
        const student = students.find(s => s.stdId === stdId);
        if (student) {
            // Parse graduation date (format: 'fa2025', 'sp2026', etc.)
            const gradDate = student.expGradDate;
            const gradYear = parseInt(gradDate.slice(-4));
            const gradSeason = gradDate.slice(0, 2);
            
            // Calculate years until graduation (more precise)
            let yearsUntilGrad = gradYear - currentYear;
            if (gradSeason === 'sp' && gradYear === currentYear) {
                // Spring graduation this year
                yearsUntilGrad = 0;
            } else if (gradSeason === 'fa' && gradYear === currentYear) {
                // Fall graduation this year
                yearsUntilGrad = 0;
            } else if (gradSeason === 'sp' && gradYear === currentYear + 1) {
                // Spring graduation next year
                yearsUntilGrad = 0.5;
            } else if (gradSeason === 'fa' && gradYear === currentYear + 1) {
                // Fall graduation next year
                yearsUntilGrad = 1;
            }
            
            if (yearsUntilGrad <= 0) {
                graduatingSeniors++;
            } else if (yearsUntilGrad <= 1) {
                nearGraduation++;
            }
        }
    });
    
    const totalAffected = conflictingStudentIds.length;
    let seniorityReason = '';
    
    if (graduatingSeniors > 0 && nearGraduation > 0) {
        seniorityReason = `${graduatingSeniors} graduating seniors and ${nearGraduation} near-graduation students affected`;
    } else if (graduatingSeniors > 0) {
        seniorityReason = `${graduatingSeniors} graduating seniors affected`;
    } else if (nearGraduation > 0) {
        seniorityReason = `${nearGraduation} near-graduation students affected`;
    } else {
        seniorityReason = `${totalAffected} students affected (no immediate graduation impact)`;
    }
    
    return {
        graduatingSeniors,
        nearGraduation,
        totalAffected,
        seniorityReason
    };
}

/**
 * Calculate comprehensive conflict score with explanations
 */
export function calculateConflictScore(
    conflict: conflict,
    planned: Planned[],
    courses: Course[],
    students: Student[],
    sections: Section[],
    semester: string
): ConflictScore {
    const { crsId1, crsId2, stdIds: conflictingStudentIds } = conflict;
    
    // Calculate overlap score (base score from number of conflicting students)
    const overlapScore = conflictingStudentIds.length;
    const overlapExplanation = `${overlapScore} students plan to take both courses`;
    
    // Calculate course rarity scores
    const course1Analysis = calculateCourseRarity(crsId1, planned, courses, sections, semester);
    const course2Analysis = calculateCourseRarity(crsId2, planned, courses, sections, semester);
    
    // Rarity score: higher for rarer courses
    let rarityScore = 0;
    let rarityExplanation = '';
    
    if (course1Analysis.isRare && course2Analysis.isRare) {
        rarityScore = 3;
        rarityExplanation = `both are rare courses (${course1Analysis.rarityReason}; ${course2Analysis.rarityReason})`;
    } else if (course1Analysis.isRare || course2Analysis.isRare) {
        rarityScore = 2;
        const rareCourse = course1Analysis.isRare ? course1Analysis : course2Analysis;
        rarityExplanation = `one course is rare (${rareCourse.rarityReason})`;
    } else {
        rarityScore = 1;
        rarityExplanation = `both are standard courses`;
    }
    
    // Calculate seniority impact (further reduced scale)
    const seniorityAnalysis = analyzeStudentSeniority(conflictingStudentIds, students);
    let seniorityScore = 0.2;
    
    if (seniorityAnalysis.graduatingSeniors >= 3) {
        seniorityScore = 1.0;
    } else if (seniorityAnalysis.graduatingSeniors >= 1 || seniorityAnalysis.nearGraduation >= 3) {
        seniorityScore = 0.7;
    } else if (seniorityAnalysis.nearGraduation >= 1) {
        seniorityScore = 0.4;
    }
    
    // Calculate total weighted score (further reduced multipliers)
    const totalScore = (overlapScore * 0.5) + (rarityScore * 0.4) + (seniorityScore * 0.5);
    
    // Generate summary explanation
    const summary = `${overlapExplanation}; ${rarityExplanation}; ${seniorityAnalysis.seniorityReason}`;
    
    return {
        crsId1,
        crsId2,
        conflictingStudentIds,
        totalScore: Math.round(totalScore * 10) / 10, // Round to 1 decimal place
        overlapScore,
        rarityScore,
        seniorityScore,
        explanations: {
            overlap: overlapExplanation,
            rarity: rarityExplanation,
            seniority: seniorityAnalysis.seniorityReason,
            summary
        }
    };
}

/**
 * Find conflicts with comprehensive scoring
 * 
 * SCORING SYSTEM EXPLANATION:
 * 
 * The conflict scoring system evaluates course conflicts based on three key factors:
 * 
 * 1. OVERLAP SCORE (Weight: 0.5)
 *    - Base score equals the number of students planning to take both courses
 *    - Higher overlap = higher conflict severity
 * 
 * 2. RARITY SCORE (Weight: 0.4)
 *    - Evaluates how rare/specialized the conflicting courses are
 *    - Factors considered:
 *      * Very low enrollment (≤5 students)
 *      * Single-section courses with low enrollment
 *      * Upper-level courses (400+ level)
 *      * Single-section courses with moderate enrollment
 *    - Score: 1 (standard) to 3 (both rare)
 * 
 * 3. SENIORITY SCORE (Weight: 0.5)
 *    - Measures impact on students near graduation
 *    - Considers graduating seniors and near-graduation students
 *    - Score: 0.2 (no impact) to 1.0 (high senior impact)
 * 
 * TOTAL SCORE = (Overlap × 0.5) + (Rarity × 0.4) + (Seniority × 0.5)
 * 
 * Each conflict includes detailed explanations for transparency and decision-making.
 */
export function findConflictsWithScoring(
    planned: Planned[],
    courses: Course[],
    students: Student[],
    sections: Section[],
    semester: string
): ConflictScore[] {
    const basicConflicts = findConflicts(planned, semester);
    
    return basicConflicts.map(conflict => 
        calculateConflictScore(conflict, planned, courses, students, sections, semester)
    ).sort((a, b) => b.totalScore - a.totalScore); // Sort by highest score first
}