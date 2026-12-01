import { describe, expect, it } from 'vitest';
import { STAGE_COUNT, stagePosition } from '@/features/wrapped/components/jobStageProgress';
import { JobStage } from '@/shared/enums/jobStage';

describe('stagePosition', () => {
	it('T-RW-WEB-109 grows with each stage in order and reaches the full count at the last one', () => {
		const positions = Object.values(JobStage).map(stagePosition);
		expect(positions).toEqual([...positions].sort((a, b) => a - b));
		expect(new Set(positions).size).toBe(positions.length);
		expect(positions.at(-1)).toBe(STAGE_COUNT);
		expect(stagePosition(undefined)).toBe(0);
	});
});
