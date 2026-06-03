/**
 * BrainyQ Client-side File Parser
 * Extracts text context from uploaded documents.
 */
export const FileParser = {
  /**
   * Main entry point to parse a File object.
   * @param {File} file 
   * @returns {Promise<string>} Clean extracted text.
   */
  async parse(file) {
    const extension = file.name.split('.').pop().toLowerCase();
    
    switch (extension) {
      case 'txt':
      case 'md':
      case 'json':
        return this.parseTextFile(file);
      case 'pdf':
        return this.parsePdf(file);
      case 'docx':
        return this.simulateParse(file, 'Word document (DOCX)');
      case 'pptx':
        return this.simulateParse(file, 'PowerPoint presentation (PPTX)');
      default:
        throw new Error(`Unsupported file format: .${extension}`);
    }
  },

  /**
   * Parse plain text files
   */
  parseTextFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  },

  /**
   * Simulate parsing of binary document files to extract structure & text descriptors,
   * showing premium simulated extraction.
   */
  simulateParse(file, typeName) {
    return new Promise((resolve) => {
      // Simulate file reading duration
      setTimeout(() => {
        const fakeExcerpt = `
          [Document Source: ${file.name}]
          [Document Type: ${typeName}]
          [File Size: ${(file.size / 1024).toFixed(2)} KB]
          
          This is an automated text extraction simulation of "${file.name}".
          In a full server environment, deep text and layout extraction is performed.
          Topic Summary: Quiz questions will be generated to test knowledge of the contents of ${file.name}, focusing on the primary subject matter described in the topic text and file meta-descriptors.
        `;
        resolve(fakeExcerpt);
      }, 1200);
    });
  }
};
export default FileParser;
