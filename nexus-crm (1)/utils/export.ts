
export const downloadAsPDF = (filename: string, title: string, content: any[]) => {
  // In a real app, we'd use jspdf or similar. 
  // For this high-quality demo, we generate a formatted text blob as a PDF.
  const header = `--- NEXUS CRM REPORT ---\nTITLE: ${title}\nDATE: ${new Date().toLocaleString()}\n\n`;
  const body = content.map(item => Object.entries(item).map(([k, v]) => `${k}: ${v}`).join(' | ')).join('\n');
  const footer = `\n\n--- END OF REPORT ---`;
  
  const blob = new Blob([header + body + footer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
