import { parseAllCSVFilesFromPublic } from './csvParser';
import { findConflictsWithScoring } from './conflictReport';

/**
 * Example usage of the conflict scoring system
 * This demonstrates how to use the new scoring functionality
 */
export async function demonstrateConflictScoring() {
    try {
        // Parse all CSV data
        const data = await parseAllCSVFilesFromPublic();
        
        // Example: Find conflicts for Fall 2024 semester
        const semester = 'Fall2024';
        const conflictsWithScores = findConflictsWithScoring(
            data.planned,
            data.courses,
            data.students,
            data.sections,
            semester
        );
        
        console.log(`Found ${conflictsWithScores.length} course conflicts for ${semester}`);
        
        // Display top 5 highest-scoring conflicts
        conflictsWithScores.slice(0, 5).forEach((conflict, index) => {
            console.log(`\n${index + 1}. Conflict Score: ${conflict.totalScore}`);
            console.log(`   Courses: ${conflict.crsId1} vs ${conflict.crsId2}`);
            console.log(`   Students affected: ${conflict.conflictingStudentIds.length}`);
            console.log(`   Breakdown:`);
            console.log(`   - Overlap: ${conflict.overlapScore} (${conflict.explanations.overlap})`);
            console.log(`   - Rarity: ${conflict.rarityScore} (${conflict.explanations.rarity})`);
            console.log(`   - Seniority: ${conflict.seniorityScore} (${conflict.explanations.seniority})`);
            console.log(`   Summary: ${conflict.explanations.summary}`);
        });
        
        return conflictsWithScores;
    } catch (error) {
        console.error('Error demonstrating conflict scoring:', error);
        throw error;
    }
}

/**
 * Get conflict scores for a specific semester
 */
export async function getConflictScoresForSemester(semester: string) {
    const data = await parseAllCSVFilesFromPublic();
    return findConflictsWithScoring(
        data.planned,
        data.courses,
        data.students,
        data.sections,
        semester
    );
}
