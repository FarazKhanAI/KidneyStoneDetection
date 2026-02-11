// Single image detection page
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const selectedInfo = document.getElementById('selectedInfo');
const processBtn = document.getElementById('processBtn');
const originalImg = document.getElementById('originalImg');
const resultImg = document.getElementById('resultImg');
const downloadBtn = document.getElementById('downloadBtn');
const loader = document.getElementById('loader');
const errorBox = document.getElementById('errorBox');

let currentFile = null;

// Drag & drop
uploadArea.addEventListener('dragover', (e) => e.preventDefault());
uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});

// Click to upload
uploadArea.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) handleFile(e.target.files[0]);
});

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        showError('Please select an image file.');
        return;
    }
    if (file.size > 10 * 1024 * 1024) {
        showError('File size exceeds 10MB limit.');
        return;
    }
    currentFile = file;
    selectedInfo.style.display = 'block';
    selectedInfo.innerHTML = `📄 Selected: <strong>${file.name}</strong> (${(file.size/1024).toFixed(1)} KB)`;
    processBtn.disabled = false;
    // Preview
    const reader = new FileReader();
    reader.onload = (e) => {
        originalImg.src = e.target.result;
        originalImg.style.display = 'block';
        resultImg.style.display = 'none';
        downloadBtn.style.display = 'none';
    };
    reader.readAsDataURL(file);
    hideError();
}

processBtn.addEventListener('click', async () => {
    if (!currentFile) return;
    loader.style.display = 'block';
    processBtn.disabled = true;
    hideError();

    const formData = new FormData();
    formData.append('file', currentFile);

    try {
        const res = await fetch('/predict', { method: 'POST', body: formData });
        const data = await res.json();
        if (data.success) {
            resultImg.src = data.result_url + '?t=' + Date.now();
            resultImg.style.display = 'block';
            downloadBtn.href = data.result_url;
            downloadBtn.download = `kidney_stone_result_${Date.now()}.jpg`;
            downloadBtn.style.display = 'inline-block';
        } else {
            showError(data.error || 'Detection failed');
        }
    } catch (err) {
        showError('Network error. Please try again.');
    } finally {
        loader.style.display = 'none';
        processBtn.disabled = false;
    }
});

function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
}
function hideError() {
    errorBox.style.display = 'none';
}