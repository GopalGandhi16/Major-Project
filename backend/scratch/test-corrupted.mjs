import { PDFParse, InvalidPDFException, PasswordException } from 'pdf-parse';

async function testCorrupted() {
  try {
    const parser = new PDFParse({ data: Buffer.from('%PDF-corrupted-data-not-a-real-pdf-structure') });
    await parser.getText();
    console.log('Should not have succeeded');
  } catch (err) {
    console.log('Caught expected error on corrupt PDF:', err.name, err.message);
  }
}

testCorrupted().catch(console.error);
