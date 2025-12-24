import Phaser from 'phaser';

/** CompetencyChartRenderer handles rendering competency charts in Phaser scenes. It visualizes player progress across multiplication puzzles, showing user ratings as colored lines and session performance as dots. */

export class CompetencyChartRenderer {
  renderChart(
    scene: Phaser.Scene,
    table: Array<{ puzzle: string; rating: number; userRating: number }>,
    presented: Array<{ puzzle: string; rating: number; userRating: number }>,
    correctness: boolean[],
  ) {
    // Group all puzzles by multiplier
    const groups: { [key: number]: typeof table } = {};
    for (const p of table) {
      const b = parseInt(p.puzzle.split(' x ')[0]);
      if (!groups[b]) groups[b] = [];
      groups[b].push(p);
    }
    // Sort each group's elements from lowest to highest (by the second number)
    for (const mult in groups) {
      groups[mult].sort((a, b) => {
        const aNum = parseInt(a.puzzle.split(' x ')[1]);
        const bNum = parseInt(b.puzzle.split(' x ')[1]);
        return aNum - bNum;
      });
    }
    const multipliers = Object.keys(groups)
      .map(Number)
      .sort((a, b) => a - b);

    // Chart dimensions
    const chartY = 250;
    const chartHeight = 100;
    const chartBottom = chartY + chartHeight;
    const chartLeft = 50;
    const chartWidth = 700;
    const minMult = multipliers[0];
    const maxMult = multipliers[multipliers.length - 1];
    const multRange = maxMult - minMult || 1;

    // Draw chart
    const graphics = scene.add.graphics();
    multipliers.forEach((multiplier) => {
      const x = chartLeft + ((multiplier - minMult) / multRange) * chartWidth;
      const puzzles = groups[multiplier];
      const num = puzzles.length;
      const spacing = num > 1 ? 8 : 0; // pixels between lines if multiple
      const startX = x - ((num - 1) * spacing) / 2;
      puzzles.forEach((p, i) => {
        const lineX = startX + i * spacing;
        const height = (p.userRating / 100) * chartHeight;
        // Color: closer to 1 (low userRating) greener, high redder
        const ratio = (p.userRating - 1) / 99; // 0 to 1
        const r = Math.round(255 * ratio);
        const g = Math.round(255 * (1 - ratio));
        const color = (r << 16) | (g << 8) | 0;
        graphics.lineStyle(2, color);
        graphics.beginPath();
        graphics.moveTo(lineX, chartBottom);
        graphics.lineTo(lineX, chartBottom - height);
        graphics.strokePath();
        // If tested in session, add a dot below
        const presentedIndex = presented.findIndex(
          (pr) => pr.puzzle === p.puzzle,
        );
        if (presentedIndex !== -1) {
          const isCorrect = correctness[presentedIndex];
          const circleColor = isCorrect ? 0x00ff00 : 0xff0000;
          graphics.fillStyle(circleColor);
          graphics.fillCircle(lineX, chartBottom + 20, 4);
        }
      });
      // Vertical dashed line at beginning of multiplier group
      graphics.lineStyle(1, 0xffffff, 0.5);
      for (let yy = chartY; yy < chartBottom; yy += 6) {
        graphics.beginPath();
        graphics.moveTo(startX, yy);
        graphics.lineTo(startX, Math.min(yy + 3, chartBottom));
        graphics.strokePath();
      }
      // Label multiplier
      scene.add
        .text(x, 360, multiplier + 'x', {
          fontSize: '16px',
          color: '#ffffff',
          fontFamily: 'Orbitron',
        })
        .setOrigin(0.5);
    });
  }
}
