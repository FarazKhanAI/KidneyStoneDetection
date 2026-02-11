// ===== SINGLE IMAGE DETECTION – FINAL WITH HOME BUTTON TOGGLE =====
document.addEventListener('DOMContentLoaded', function() {
    // ----- ELEMENTS -----
    const homeButtonContainer = document.getElementById('homeButtonContainer');
    const uploadSection = document.getElementById('uploadSection');
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const uploadError = document.getElementById('uploadError');

    const processingSection = document.getElementById('processingSection');
    const originalImg = document.getElementById('originalImg');
    const resultImg = document.getElementById('resultImg');
    const resultLoader = document.getElementById('resultLoader');
    const downloadBtn = document.getElementById('downloadBtn');
    const detectBtn = document.getElementById('detectBtn');
    const apiError = document.getElementById('apiError');

    const resetBtn = document.getElementById('resetBtn');
    const summarySection = document.getElementById('summarySection');
    const summaryContent = document.getElementById('summaryContent');

    let currentFile = null;

    // ----- UPLOAD: Drag & Drop -----
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'var(--bg-body)';
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.background = 'var(--bg-surface)';
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'var(--bg-surface)';
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    // ----- UPLOAD: Click to browse -----
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });
    fileInput.addEventListener('change', function() {
        if (this.files.length) {
            handleFile(this.files[0]);
        }
        this.value = ''; // allow re-upload of same file
    });

    // ----- HANDLE FILE -----
    function handleFile(file) {
        // Validation
        if (!file.type.startsWith('image/')) {
            showUploadError('❌ Please select an image file (JPEG, PNG, etc.)');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            showUploadError('❌ File size exceeds 10MB limit.');
            return;
        }

        currentFile = file;
        hideUploadError();

        // --- Switch UI ---
        uploadSection.style.display = 'none';
        homeButtonContainer.style.display = 'none'; // Hide Home button
        processingSection.style.display = 'block';
        resetBtn.style.display = 'inline-flex'; // Show "Upload New Image" button

        // --- Display original image ---
        const reader = new FileReader();
        reader.onload = (e) => {
            originalImg.src = e.target.result;
            originalImg.style.display = 'block';
        };
        reader.readAsDataURL(file);

        // --- Reset result area and summary ---
        resultImg.style.display = 'none';
        resultLoader.style.display = 'none';
        downloadBtn.style.display = 'none';
        summarySection.style.display = 'none';
        detectBtn.disabled = false;
        detectBtn.style.display = 'inline-block';
        hideApiError();
    }

    // ----- DETECT BUTTON -----
    detectBtn.addEventListener('click', async function() {
        if (!currentFile) return;

        detectBtn.disabled = true;
        resultLoader.style.display = 'block';
        resultImg.style.display = 'none';
        downloadBtn.style.display = 'none';
        summarySection.style.display = 'none';
        hideApiError();

        const formData = new FormData();
        formData.append('file', currentFile);

        try {
            const res = await fetch('/predict', { method: 'POST', body: formData });
            const data = await res.json();

            if (data.success) {
                // Display result image
                resultImg.src = data.result_url + '?t=' + Date.now();
                resultImg.style.display = 'block';
                downloadBtn.href = data.result_url;
                downloadBtn.download = `kidney_stone_result_${Date.now()}.jpg`;
                downloadBtn.style.display = 'inline-block';
                detectBtn.style.display = 'none';   // Hide detect button

                // Populate and show summary
                const stoneCount = data.stone_count || 0;
                const inferenceTime = data.inference_time || 0;
                let summaryHtml = `<strong>Stones detected:</strong> ${stoneCount}<br>`;
                summaryHtml += `<strong>Inference time:</strong> ${inferenceTime} seconds<br>`;
                
                if (data.detections && data.detections.length > 0) {
                    const avgConfidence = (data.detections.reduce((acc, d) => acc + d.confidence, 0) / data.detections.length * 100).toFixed(1);
                    summaryHtml += `<strong>Average confidence:</strong> ${avgConfidence}%<br>`;
                } else {
                    summaryHtml += `<strong>No stones detected.</strong>`;
                }
                summaryContent.innerHTML = summaryHtml;
                summarySection.style.display = 'block';
            } else {
                showApiError(data.error || 'Detection failed');
                detectBtn.disabled = false;
            }
        } catch (err) {
            showApiError('Network error. Please try again.');
            detectBtn.disabled = false;
        } finally {
            resultLoader.style.display = 'none';
        }
    });

    // ----- RESET / UPLOAD NEW IMAGE -----
    resetBtn.addEventListener('click', function() {
        // Clear file data
        currentFile = null;

        // Switch UI back
        uploadSection.style.display = 'block';
        homeButtonContainer.style.display = 'block'; // Show Home button
        processingSection.style.display = 'none';
        resetBtn.style.display = 'none'; // Hide button

        // Reset images and summary
        originalImg.style.display = 'none';
        resultImg.style.display = 'none';
        resultLoader.style.display = 'none';
        downloadBtn.style.display = 'none';
        summarySection.style.display = 'none';
        detectBtn.disabled = true;
        detectBtn.style.display = 'inline-block';

        // Clear errors
        hideUploadError();
        hideApiError();
    });

    // ----- ERROR HANDLING -----
    function showUploadError(msg) {
        if (uploadError) {
            uploadError.textContent = msg;
            uploadError.style.display = 'block';
        }
    }
    function hideUploadError() {
        if (uploadError) uploadError.style.display = 'none';
    }
    function showApiError(msg) {
        if (apiError) {
            apiError.textContent = msg;
            apiError.style.display = 'block';
        }
    }
    function hideApiError() {
        if (apiError) apiError.style.display = 'none';
    }
});