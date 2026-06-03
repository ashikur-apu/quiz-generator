import { initThemeToggle } from '../theme/themeToggle.js';
import Storage from '../storage/localStorage.js';
import FileParser from '../api/fileParser.js';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();

  // Selected files memory
  let uploadedFiles = [];
  let parsedContents = [];

  // DOM Elements
  const form = document.getElementById('quizConfigForm');
  const btnToggleApiKey = document.getElementById('btnToggleApiKey');
  const apiKeyInputWrapper = document.getElementById('apiKeyInputWrapper');
  const apiKeyInput = document.getElementById('apiKey');
  
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('fileInput');
  const uploadedFilesList = document.getElementById('uploadedFilesList');

  const questionCountInput = document.getElementById('questionCount');
  const countError = document.getElementById('countError');

  // Load saved API key if present
  apiKeyInput.value = Storage.getApiKey();

  // API Key Toggle Panel
  btnToggleApiKey.addEventListener('click', () => {
    apiKeyInputWrapper.classList.toggle('show');
    if (apiKeyInputWrapper.classList.contains('show')) {
      btnToggleApiKey.textContent = 'Hide API Settings';
    } else {
      btnToggleApiKey.textContent = 'Configure Key';
    }
  });

  // Save API key when typed
  apiKeyInput.addEventListener('input', () => {
    Storage.setApiKey(apiKeyInput.value.trim());
  });

  // Selector Cards (Generic toggler utility)
  const setupCardSelector = (containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.addEventListener('click', (e) => {
      const card = e.target.closest('.selector-card');
      if (!card) return;

      container.querySelectorAll('.selector-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  };

  setupCardSelector('difficultyGrid');
  setupCardSelector('questionTypeGrid');
  setupCardSelector('languageGrid');

  // File Upload Logic
  dropzone.addEventListener('click', () => fileInput.click());

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  });

  const handleFiles = (files) => {
    for (let file of files) {
      const extension = file.name.split('.').pop().toLowerCase();
      const allowed = ['pdf', 'docx', 'pptx', 'txt', 'md'];
      
      if (!allowed.includes(extension)) {
        alert(`Unsupported file format: .${extension}`);
        continue;
      }
      
      uploadedFiles.push(file);
      renderFileList();
      
      // Parse file background content right away
      FileParser.parse(file).then(text => {
        parsedContents.push({ name: file.name, text });
      }).catch(err => {
        console.error(`Error parsing ${file.name}:`, err);
      });
    }
  };

  const renderFileList = () => {
    uploadedFilesList.innerHTML = '';
    uploadedFiles.forEach((file, index) => {
      const item = document.createElement('div');
      item.className = 'file-item';
      item.innerHTML = `
        <span>📄 ${file.name} (${(file.size / 1024).toFixed(1)} KB)</span>
        <span class="file-remove" data-index="${index}">&times;</span>
      `;
      uploadedFilesList.appendChild(item);
    });
  };

  uploadedFilesList.addEventListener('click', (e) => {
    if (e.target.classList.contains('file-remove')) {
      const index = parseInt(e.target.dataset.index);
      const file = uploadedFiles[index];
      
      uploadedFiles.splice(index, 1);
      parsedContents = parsedContents.filter(p => p.name !== file.name);
      
      renderFileList();
    }
  });

  // Question Count Validation
  questionCountInput.addEventListener('input', () => {
    const val = parseInt(questionCountInput.value);
    if (val > 100) {
      countError.style.display = 'block';
    } else {
      countError.style.display = 'none';
    }
  });

  // Form Submit Action
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const count = parseInt(questionCountInput.value);
    if (count > 100 || count < 1 || isNaN(count)) {
      countError.style.display = 'block';
      questionCountInput.focus();
      return;
    }

    const topic = document.getElementById('quizTopic').value.trim();
    if (!topic && parsedContents.length === 0) {
      alert("Please enter a topic or upload at least one learning document.");
      return;
    }

    // Retrieve active grid selection data values
    const getSelectedValue = (gridId) => {
      const selected = document.getElementById(gridId).querySelector('.selector-card.selected');
      return selected ? selected.dataset.value : '';
    };

    const config = {
      topic: topic || `Based on uploaded document: ${uploadedFiles.map(f => f.name).join(', ')}`,
      difficulty: getSelectedValue('difficultyGrid'),
      questionType: getSelectedValue('questionTypeGrid'),
      count: count,
      language: getSelectedValue('languageGrid'),
      // Store parsed texts for next page consumption
      preparsedTexts: parsedContents.map(c => c.text)
    };

    // Save configuration parameters
    Storage.setQuizConfig(config);

    // Redirect to loading page
    window.location.href = 'loading.html';
  });
});
