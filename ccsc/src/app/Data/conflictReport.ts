import { 
    Course, 
    Student, 
    Section, 
    Enrollment, 
    Offering, 
    Planned,
    plannedCourse,
    conflict
  } from './interfaces';
import { parseAllCSVFilesFromResources } from './csvParser';

function getPlannedEnrollmentPerCourse(sem: string): plannedCourse[] {
    var data = parseAllCSVFilesFromResources();

    let plannedCourses: plannedCourse[] = [];

    data.planned.forEach(planned => {
        if (planned.sem === sem) {
            const existingCourse = plannedCourses.find(pc => pc.crsId === planned.crsId);
            if (existingCourse) {
                existingCourse.stdIds.push(planned.stdId);
            } else {
                plannedCourses.push({crsId: planned.crsId, stdIds: [planned.stdId]});
            }
        }
        })
    return plannedCourses;
}

export function findConflicts(sem: string) {
    var plannedCourses = getPlannedEnrollmentPerCourse(sem);
    var conflicts: conflict[] = [];

    for (let i = 0; i < plannedCourses.length; i++) { 
        for (let j = i + 1; j < plannedCourses.length; j++) { 
            let course1Students = plannedCourses[i].stdIds;
            let course2Students = plannedCourses[j].stdIds;

            let conflictingStudents = course1Students.filter(student => course2Students.includes(student));

            if (conflictingStudents.length > 0) {
                conflicts.push({crsId1: plannedCourses[i].crsId, crsId2: plannedCourses[j].crsId, stdIds: conflictingStudents});
        }
        }
    }
    return conflicts;
}