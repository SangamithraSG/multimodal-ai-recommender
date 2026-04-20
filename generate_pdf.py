import os
from fpdf import FPDF
import re

class ProjectPDF(FPDF):
    def header(self):
        self.set_font('helvetica', 'B', 15)
        self.cell(0, 10, 'AI Recommendation Engine Research Report', border=False, ln=1, align='C')
        self.ln(5)

    def footer(self):
        self.set_y(-15)
        self.set_font('helvetica', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()}', align='C')

def create_pdf():
    pdf = ProjectPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()
    
    # Title Page Info
    pdf.set_font('helvetica', 'B', 24)
    pdf.ln(40)
    pdf.cell(0, 20, 'Adaptive Multi-modal', ln=1, align='C')
    pdf.cell(0, 20, 'E-Commerce Recommendation Engine', ln=1, align='C')
    pdf.ln(10)
    pdf.set_font('helvetica', '', 14)
    pdf.cell(0, 10, 'A Research-Grade AI Implementation Report', ln=1, align='C')
    pdf.ln(30)
    pdf.cell(0, 10, 'Prepared for: Academic Submission', ln=1, align='C')
    pdf.cell(0, 10, 'Date: April 2026', ln=1, align='C')
    pdf.add_page()

    # Read Markdown
    with open('PROJECT_REPORT.md', 'r', encoding='utf-8') as f:
        content = f.read()

    # Simple Markdown Parser for PDF
    lines = content.split('\n')
    for line in lines:
        line = line.strip()
        if not line:
            pdf.set_x(15) # Reset x to left margin
            pdf.ln(5)
            continue
        
        # Reset X for every block to ensure standard margins
        pdf.set_x(15)
        
        # Headers
        if line.startswith('# '):
            pdf.set_font('helvetica', 'B', 18)
            pdf.cell(0, 10, line[2:], ln=1)
            pdf.ln(5)
        elif line.startswith('## '):
            pdf.set_font('helvetica', 'B', 14)
            pdf.cell(0, 10, line[3:], ln=1)
            pdf.ln(3)
        elif line.startswith('### '):
            pdf.set_font('helvetica', 'B', 12)
            pdf.cell(0, 10, line[4:], ln=1)
            pdf.ln(2)
        
        # Image
        elif line.startswith('![System Architecture]'):
            # Path to the generated image - using the specific one created
            img_path = r'C:\Users\HP\.gemini\antigravity\brain\254c4cbc-a7b3-4a38-b488-1df64755e3e0\system_architecture_diagram_1776664486660.png'
            if os.path.exists(img_path):
                pdf.image(img_path, x=15, w=180)
                pdf.ln(5)
            else:
                pdf.set_font('helvetica', 'I', 10)
                pdf.cell(0, 10, '[Diagram Placeholder: System Architecture]', ln=1, align='C')
        
        # Lists
        elif line.startswith('* ') or line.startswith('- '):
            pdf.set_font('helvetica', '', 11)
            pdf.set_x(25) # Indentation
            pdf.multi_cell(0, 7, "- " + line[2:])
            pdf.ln(1)
        
        # Code/Math (Simplified)
        elif line.startswith('$$') or line.startswith('$'):
            pdf.set_font('courier', 'I', 11)
            pdf.set_x(20)
            pdf.multi_cell(0, 7, line)
            pdf.ln(2)
        
        # Normal Text
        else:
            # Clean up bold markers
            clean_line = line.replace('**', '')
            pdf.set_font('helvetica', '', 11)
            pdf.multi_cell(0, 7, clean_line)

    pdf.output('AI_Recommendation_Engine_Report.pdf')
    print("Report generated successfully: AI_Recommendation_Engine_Report.pdf")

if __name__ == '__main__':
    create_pdf()
