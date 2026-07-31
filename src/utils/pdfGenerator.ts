import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { UserProgress } from '../types';
import { ALL_LEVELS } from '../data/levelData';

export async function generateCertificatePDF(
  progress: UserProgress,
  containerElement: HTMLElement
): Promise<void> {
  const studentName = progress.profile?.studentName || 'Aprendiz SENA';

  try {
    const canvas = await html2canvas(containerElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    if (imgHeight <= pdfHeight) {
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    } else {
      // Multi-page handling if stats table is long
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
    }

    const sanitizedName = studentName.replace(/[^a-zA-Z0-9]/g, '_');
    pdf.save(`Certificate_${sanitizedName}_Kitchen_Numbers_Adventure_SENA.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('No se pudo generar el PDF automáticamente. Por favor intente de nuevo.');
  }
}

export function calculateCustomFeedback(scorePercent: number): string {
  if (scorePercent >= 95) {
    return 'Outstanding performance! You mastered Cardinal and Ordinal Numbers with excellent accuracy and kitchen fluency.';
  } else if (scorePercent >= 80) {
    return 'Very good job! Continue practicing pronunciation and listening to improve even more in your culinary workflow.';
  } else {
    return 'Good effort! We recommend reviewing the levels where you had more difficulties and trying again.';
  }
}

export function formatTimeSpent(seconds: number): string {
  if (!seconds || seconds <= 0) return '0 min';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} sec`;
  return `${mins} min ${secs}s`;
}
