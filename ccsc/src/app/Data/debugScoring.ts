import { parseAllCSVFilesFromPublic } from './csvParser';
import { findConflictsWithScoring } from './conflictReport';

/**
 * Debug function to analyze scoring patterns
 */
export async function debugScoringSystem() {
    try {
        const data = await parseAllCSVFilesFromPublic();
        
        // Test with sp2026 semester
        const conflictsWithScores = findConflictsWithScoring(
            data.planned,
            data.courses,
            data.students,
            data.sections,
            'sp2026'
        );
        
        console.log('=== SCORING DEBUG ANALYSIS ===');
        console.log(`Total conflicts found: ${conflictsWithScores.length}`);
        
        if (conflictsWithScores.length === 0) {
            console.log('No conflicts found for sp2026');
            return;
        }
        
        // Analyze score distribution
        const scoreRanges = {
            low: conflictsWithScores.filter(c => c.totalScore < 2).length,
            medium: conflictsWithScores.filter(c => c.totalScore >= 2 && c.totalScore < 4).length,
            high: conflictsWithScores.filter(c => c.totalScore >= 4).length
        };
        
        console.log('\nScore Distribution:');
        console.log(`Low severity (< 2): ${scoreRanges.low}`);
        console.log(`Medium severity (2-4): ${scoreRanges.medium}`);
        console.log(`High severity (4+): ${scoreRanges.high}`);
        
        // Show detailed breakdown of first few conflicts
        console.log('\n=== DETAILED BREAKDOWN (First 5 conflicts) ===');
        conflictsWithScores.slice(0, 5).forEach((conflict, index) => {
            console.log(`\n${index + 1}. Conflict: ${conflict.crsId1} vs ${conflict.crsId2}`);
            console.log(`   Total Score: ${conflict.totalScore}`);
            console.log(`   Overlap: ${conflict.overlapScore} (${conflict.explanations.overlap})`);
            console.log(`   Rarity: ${conflict.rarityScore} (${conflict.explanations.rarity})`);
            console.log(`   Seniority: ${conflict.seniorityScore} (${conflict.explanations.seniority})`);
            console.log(`   Students affected: ${conflict.conflictingStudentIds.length}`);
        });
        
        // Check for potential issues
        console.log('\n=== POTENTIAL ISSUES ANALYSIS ===');
        
        // Check if all students are graduating soon
        const currentYear = new Date().getFullYear();
        const graduatingSoon = data.students.filter(s => {
            const gradYear = parseInt(s.expGradDate.slice(-4));
            return gradYear <= currentYear + 1;
        }).length;
        
        console.log(`Students graduating soon (${currentYear + 1} or earlier): ${graduatingSoon}/${data.students.length}`);
        
        // Check course enrollment patterns
        const sp2026Planned = data.planned.filter(p => p.sem === 'sp2026');
        const courseEnrollments = new Map<string, number>();
        sp2026Planned.forEach(p => {
            courseEnrollments.set(p.crsId, (courseEnrollments.get(p.crsId) || 0) + 1);
        });
        
        console.log('\nCourse enrollment counts for sp2026:');
        Array.from(courseEnrollments.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .forEach(([crsId, count]) => {
                const course = data.courses.find(c => c.crsId === crsId);
                console.log(`  ${crsId} (${course?.deptCode} ${course?.crsNum}): ${count} students`);
            });
        
        return conflictsWithScores;
        
    } catch (error) {
        console.error('Error in debug analysis:', error);
        throw error;
    }
}
