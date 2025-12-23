import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CompetencyChartRenderer } from '../CompetencyChartRenderer';

// Mock Phaser
const mockGraphics = {
  lineStyle: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  strokePath: vi.fn(),
  fillStyle: vi.fn(),
  fillCircle: vi.fn(),
};

const mockText = {
  setOrigin: vi.fn().mockReturnThis(),
};

const mockAdd = {
  graphics: vi.fn().mockReturnValue(mockGraphics),
  text: vi.fn().mockReturnValue(mockText),
};

const mockScene = {
  add: mockAdd,
};

vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
  },
}));

describe('CompetencyChartRenderer', () => {
  let renderer: CompetencyChartRenderer;

  beforeEach(() => {
    vi.clearAllMocks();
    renderer = new CompetencyChartRenderer();
  });

  describe('renderChart', () => {
    it('should render chart with multiple multipliers and puzzles', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
        { puzzle: '2 x 4', rating: 60, userRating: 30 },
        { puzzle: '3 x 2', rating: 40, userRating: 10 },
        { puzzle: '3 x 5', rating: 70, userRating: 80 },
      ];
      const presented = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
        { puzzle: '3 x 2', rating: 40, userRating: 10 },
      ];
      const correctness = [true, false];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      // Check graphics creation
      expect(mockAdd.graphics).toHaveBeenCalledTimes(1);

      // Check line drawing for each puzzle (4 lines) + 2 dashed lines with segments
      expect(mockGraphics.lineStyle).toHaveBeenCalledTimes(6); // 4 for lines + 2 for dashed
      expect(mockGraphics.beginPath).toHaveBeenCalledTimes(38); // 4 lines + 2*17 dashed segments
      expect(mockGraphics.moveTo).toHaveBeenCalledTimes(38);
      expect(mockGraphics.lineTo).toHaveBeenCalledTimes(38);
      expect(mockGraphics.strokePath).toHaveBeenCalledTimes(38);

      // Check circles for presented puzzles (2 circles)
      expect(mockGraphics.fillStyle).toHaveBeenCalledTimes(2);
      expect(mockGraphics.fillCircle).toHaveBeenCalledTimes(2);

      // Check text labels (2 multipliers)
      expect(mockAdd.text).toHaveBeenCalledTimes(2);
      expect(mockText.setOrigin).toHaveBeenCalledTimes(2);
    });

    it('should handle empty table', () => {
      const table: Array<{ puzzle: string; rating: number; userRating: number }> = [];
      const presented: Array<{ puzzle: string; rating: number; userRating: number }> = [];
      const correctness: boolean[] = [];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      expect(mockAdd.graphics).toHaveBeenCalledTimes(1);
      // No lines or circles should be drawn
      expect(mockGraphics.lineStyle).not.toHaveBeenCalled();
      expect(mockGraphics.fillCircle).not.toHaveBeenCalled();
      expect(mockAdd.text).not.toHaveBeenCalled();
    });

    it('should handle single multiplier', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
        { puzzle: '2 x 4', rating: 60, userRating: 30 },
      ];
      const presented = [];
      const correctness: boolean[] = [];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      expect(mockAdd.graphics).toHaveBeenCalledTimes(1);
      expect(mockGraphics.lineStyle).toHaveBeenCalledTimes(3); // 2 lines + 1 dashed
      expect(mockGraphics.fillCircle).not.toHaveBeenCalled();
      expect(mockAdd.text).toHaveBeenCalledTimes(1);
    });

    it('should handle presented puzzles with correctness', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
      ];
      const presented = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
      ];
      const correctness = [true];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      expect(mockGraphics.fillStyle).toHaveBeenCalledWith(0x00ff00);
      expect(mockGraphics.fillCircle).toHaveBeenCalledWith(50, 370, 4);
    });

    it('should handle incorrect presented puzzles', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
      ];
      const presented = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
      ];
      const correctness = [false];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      expect(mockGraphics.fillStyle).toHaveBeenCalledWith(0xff0000);
      expect(mockGraphics.fillCircle).toHaveBeenCalled();
    });

    it('should sort puzzles within multiplier groups', () => {
      const table = [
        { puzzle: '2 x 5', rating: 50, userRating: 20 },
        { puzzle: '2 x 3', rating: 60, userRating: 30 },
        { puzzle: '2 x 4', rating: 40, userRating: 10 },
      ];
      const presented = [];
      const correctness: boolean[] = [];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      // Check that lineTo calls are in order of sorted puzzles (3,4,5)
      const lineToCalls = mockGraphics.lineTo.mock.calls;
      // First line: bottom to height for 2x3 (userRating 30)
      // Second: 2x4 (10)
      // Third: 2x5 (20)
      expect(lineToCalls[0][1]).toBe(350 - 30); // 320
      expect(lineToCalls[1][1]).toBe(350 - 10); // 340
      expect(lineToCalls[2][1]).toBe(350 - 20); // 330
    });

    it('should handle userRating boundaries', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 1 },
        { puzzle: '2 x 4', rating: 60, userRating: 100 },
      ];
      const presented = [];
      const correctness: boolean[] = [];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      // Check color calculations
      const lineStyleCalls = mockGraphics.lineStyle.mock.calls;
      // First call for first line: userRating 1 -> ratio 0 -> green
      expect(lineStyleCalls[0]).toEqual([2, 0x00ff00]);
      // Second: userRating 100 -> ratio 1 -> red
      expect(lineStyleCalls[1]).toEqual([2, 0xff0000]);
    });

    it('should handle multiple puzzles per multiplier with spacing', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
        { puzzle: '2 x 4', rating: 60, userRating: 30 },
        { puzzle: '2 x 5', rating: 40, userRating: 10 },
      ];
      const presented = [];
      const correctness: boolean[] = [];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      // Check moveTo calls for lines - should have spacing
      const moveToCalls = mockGraphics.moveTo.mock.calls;
      // First line at x - spacing, second at x, third at x + spacing
      expect(moveToCalls[0][0]).toBeLessThan(moveToCalls[1][0]);
      expect(moveToCalls[1][0]).toBeLessThan(moveToCalls[2][0]);
    });

    it('should handle single puzzle per multiplier without spacing', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
        { puzzle: '3 x 4', rating: 60, userRating: 30 },
      ];
      const presented = [];
      const correctness: boolean[] = [];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      // Check moveTo calls - should include x positions for multipliers
      const moveToCalls = mockGraphics.moveTo.mock.calls;
      const xPositions = moveToCalls.map(call => call[0]);
      expect(xPositions).toContain(50); // first multiplier x
      expect(xPositions).toContain(750); // second multiplier x
    });

    it('should draw dashed vertical lines for multiplier groups', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
      ];
      const presented = [];
      const correctness: boolean[] = [];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      // Dashed line: lineStyle with alpha 0.5, multiple segments
      expect(mockGraphics.lineStyle).toHaveBeenCalledWith(1, 0xffffff, 0.5);
      // Should have multiple segments for dashed effect (17 segments for 100 height /6)
      expect(mockGraphics.beginPath).toHaveBeenCalledTimes(18); // 1 line + 17 dashed
      expect(mockGraphics.moveTo).toHaveBeenCalledTimes(18);
      expect(mockGraphics.lineTo).toHaveBeenCalledTimes(18);
    });

    it('should add text labels for multipliers', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
        { puzzle: '3 x 4', rating: 60, userRating: 30 },
      ];
      const presented = [];
      const correctness: boolean[] = [];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      expect(mockAdd.text).toHaveBeenCalledTimes(2);
      expect(mockAdd.text).toHaveBeenCalledWith(expect.any(Number), 360, '2x', {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Orbitron'
      });
      expect(mockAdd.text).toHaveBeenCalledWith(expect.any(Number), 360, '3x', {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Orbitron'
      });
      expect(mockText.setOrigin).toHaveBeenCalledWith(0.5);
    });

    it('should handle presented puzzle not in table', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
      ];
      const presented = [
        { puzzle: '3 x 4', rating: 60, userRating: 30 },
      ];
      const correctness = [true];

      renderer.renderChart(mockScene as any, table, presented, correctness);

      // No circle should be drawn since presented puzzle not in table
      expect(mockGraphics.fillCircle).not.toHaveBeenCalled();
    });

    it('should handle mismatched correctness array length', () => {
      const table = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
      ];
      const presented = [
        { puzzle: '2 x 3', rating: 50, userRating: 20 },
      ];
      const correctness = [true, false]; // Extra element

      expect(() => {
        renderer.renderChart(mockScene as any, table, presented, correctness);
      }).not.toThrow();

      // Should still draw circle for the first presented
      expect(mockGraphics.fillCircle).toHaveBeenCalledTimes(1);
    });
  });
});