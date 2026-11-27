import { PDFParse } from 'pdf-parse';

export function createPdfWithText(textLines) {
  const contentStream = [
    'BT',
    '/F1 10 Tf',
    '50 750 Td',
    ...textLines.map((line, idx) => {
      // Escape parentheses in PDF string
      const escaped = line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      return idx === 0 ? `(${escaped}) Tj` : `0 -14 Td (${escaped}) Tj`;
    }),
    'ET'
  ].join('\n');

  const streamLength = Buffer.byteLength(contentStream, 'ascii');

  const pdf = `%PDF-1.4
1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj
2 0 obj <</Type /Pages /Kids [3 0 R] /Count 1>> endobj
3 0 obj <</Type /Page /Parent 2 0 R /Resources <</Font <</F1 4 0 R>>>> /MediaBox [0 0 612 792] /Contents 5 0 R>> endobj
4 0 obj <</Type /Font /Subtype /Type1 /BaseFont /Helvetica>> endobj
5 0 obj <</Length ${streamLength}>> stream
${contentStream}
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000117 00000 n 
0000000227 00000 n 
0000000295 00000 n 
trailer <</Size 6 /Root 1 0 R>>
startxref
${400 + streamLength}
%%EOF`;

  return Buffer.from(pdf, 'ascii');
}

// Quick self-check
async function verify() {
  const buf = createPdfWithText([
    'RAHUL SHARMA',
    'Email: rahul.sharma@example.com | Phone: +91 9876543210',
    'EDUCATION',
    'B.Tech in Computer Science and Engineering - National Institute of Technology',
    'CGPA: 8.8 / 10.0 (2021 - 2025)',
    'TECHNICAL SKILLS',
    'Languages: Java, C++, Python, JavaScript, TypeScript, SQL',
    'Frameworks: React.js, Node.js, Express.js, Spring Boot, Tailwind CSS',
    'Databases & Tools: PostgreSQL, MongoDB, Redis, Docker, Kubernetes, Git',
    'Core CS: Data Structures & Algorithms, DBMS, Operating Systems, Computer Networks, System Design',
    'PROJECTS',
    'Distributed Key-Value Store [Go, Redis, Docker]',
    '• Built a high-throughput distributed caching service handling 50k req/sec with 40% latency reduction',
    '• Implemented Raft consensus algorithm ensuring zero data loss across 5 cluster nodes',
    'EXPERIENCE',
    'Software Development Engineer Intern | Juspay Technologies',
    '• Developed high-speed payment gateway microservices using Node.js and PostgreSQL'
  ]);

  const parser = new PDFParse({ data: buf });
  const res = await parser.getText();
  console.log('Extracted lines:', res.text.split('\n').filter(Boolean).length);
  console.log('Sample output:\n', res.text);
  if (parser.destroy) await parser.destroy();
}

verify().catch(console.error);
