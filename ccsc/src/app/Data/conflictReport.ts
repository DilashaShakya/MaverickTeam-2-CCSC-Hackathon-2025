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

function getPlannedEnrollmentPerCourse(planned: Planned[], sem: string): plannedCourse[] {
    let plannedCourses: plannedCourse[] = [];

    planned.forEach(plannedItem => {
        if (plannedItem.sem === sem) {
            const existingCourse = plannedCourses.find(pc => pc.crsId === plannedItem.crsId);
            if (existingCourse) {
                existingCourse.stdIds.push(plannedItem.stdId);
            } else {
                plannedCourses.push({crsId: plannedItem.crsId, stdIds: [plannedItem.stdId]});
            }
        }
    });
    return plannedCourses;
}

export function findConflicts(planned: Planned[], sem: string) {
    var plannedCourses = getPlannedEnrollmentPerCourse(planned, sem);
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