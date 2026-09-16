import { Component, computed, input } from '@angular/core';

export interface ChartPoint {
  label: string;
  ppm: number;
  accuracy: number;
}

/**
 * Gráfico de evolução (PPM + Precisão) em SVG puro, sem dependências.
 * Estilo alinhado ao gráfico do jogo Electron original.
 */
@Component({
  selector: 'app-evolution-chart',
  imports: [],
  template: `
    <div class="chart-wrap" [innerHTML]="svgHtml()"></div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .chart-wrap svg {
      width: 100%;
      height: auto;
      display: block;
    }

    .chart-wrap .no-data {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 160px;
      opacity: 0.6;
      font-size: 13px;
    }
  `,
})
export class EvolutionChartComponent {
  readonly points = input<ChartPoint[]>([]);

  protected readonly svgHtml = computed(() => this.build(this.points()));

  private build(data: ChartPoint[]): string {
    if (!data.length) {
      return `<div class="no-data">Sem registros para exibir ainda.</div>`;
    }

    const width = 480;
    const height = 170;
    const padX = 48;
    const padY = 26;
    const maxPpm = Math.max(...data.map((d) => d.ppm), 20);

    const x = (index: number): number =>
      data.length === 1
        ? width / 2
        : padX + (index * (width - 2 * padX)) / (data.length - 1);
    const yPpm = (ppm: number): number =>
      height - padY - (ppm / maxPpm) * (height - 2 * padY);
    const yAcc = (accuracy: number): number =>
      height - padY - (accuracy / 100) * (height - 2 * padY);

    const ppmPoints: string[] = [];
    const accPoints: string[] = [];
    let ppmDots = '';
    let accDots = '';
    let xLabels = '';

    data.forEach((point, index) => {
      const cx = x(index);
      const cyPpm = yPpm(point.ppm);
      const cyAcc = yAcc(point.accuracy);

      ppmPoints.push(`${cx},${cyPpm}`);
      accPoints.push(`${cx},${cyAcc}`);

      ppmDots += `
        <circle cx="${cx}" cy="${cyPpm}" r="4.5" fill="#f59e0b" stroke="#0f172a" stroke-width="1.5">
          <title>${point.label} — ${point.ppm} PPM</title>
        </circle>
        <text x="${cx}" y="${cyPpm - 8}" fill="#f59e0b" font-size="8.5" font-weight="bold" text-anchor="middle">${point.ppm}</text>
      `;

      accDots += `
        <circle cx="${cx}" cy="${cyAcc}" r="4.5" fill="#10b981" stroke="#0f172a" stroke-width="1.5">
          <title>${point.label} — ${point.accuracy}%</title>
        </circle>
        <text x="${cx}" y="${cyAcc + 13}" fill="#10b981" font-size="8.5" font-weight="bold" text-anchor="middle">${point.accuracy}%</text>
      `;

      xLabels += `
        <text x="${cx}" y="${height - 6}" fill="currentColor" opacity="0.55" font-size="8" text-anchor="middle">${point.label}</text>
      `;
    });

    const lines =
      data.length > 1
        ? `
          <path d="M ${ppmPoints.join(' L ')}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
          <path d="M ${accPoints.join(' L ')}" fill="none" stroke="#10b981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
        `
        : '';

    return `
      <svg viewBox="0 0 ${width} ${height}" class="select-none">
        <line x1="${padX}" y1="${padY}" x2="${width - padX}" y2="${padY}" stroke="currentColor" opacity="0.15" stroke-dasharray="3" stroke-width="0.8"/>
        <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="currentColor" opacity="0.2" stroke-width="0.8"/>
        <text x="${padX - 10}" y="${padY + 3}" fill="#f59e0b" font-size="8" font-weight="bold" text-anchor="end">${maxPpm} PPM</text>
        <text x="${padX - 10}" y="${height - padY + 3}" fill="currentColor" opacity="0.6" font-size="8" text-anchor="end">0</text>
        <text x="${width - padX + 10}" y="${padY + 3}" fill="#10b981" font-size="8" font-weight="bold" text-anchor="start">100%</text>
        ${lines}
        ${ppmDots}
        ${accDots}
        ${xLabels}
      </svg>
    `;
  }
}