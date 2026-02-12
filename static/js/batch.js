// ===== BATCH PROCESSING – SEQUENTIAL /predict, LIVE PROGRESS =====
document.addEventListener('DOMContentLoaded', function() {
    // ----- ELEMENTS (same as above) -----
    const uploadSection = document.getElementById('uploadSection');
    const folderArea = document.getElementById('folderArea');
    const folderInput = document.getElementById('folderInput');
    const uploadError = document.getElementById('uploadError');

    const previewSection = document.getElementById('previewSection');
    const previewGrid = document.getElementById('previewGrid');
    const processBtn = document.getElementById('processBtn');

    const resultsSection = document.getElementById('resultsSection');
    const progressArea = document.getElementById('progressArea');
    const progressText = document.getElementById('progressText');
    const resultsGrid = document.getElementById('resultsGrid');
    const downloadAllBtn = document.getElementById('downloadAllBtn');
    const apiError = document.getElementById('apiError');

    const resetBtn = document.getElementById('resetBtn');

    let selectedFiles = [];
    let processedResults = [];
    let previewUrls = [];

    // ----- FOLDER SELECTION (drag/drop + click) – same as above -----
    folderArea.addEventListener('click', () => folderInput.click());
    folderArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        folderArea.style.background = 'var(--bg-body)';
    });
    folderArea.addEventListener('dragleave', () => {
        folderArea.style.background = 'var(--bg-surface)';
    });
    folderArea.addEventListener('drop', (e) => {
        e.preventDefault();
        folderArea.style.background = 'var(--bg-surface)';
        if (e.dataTransfer.items) {
            const items = Array.from(e.dataTransfer.items);
            const files = [];
            let pending = items.length;
            if (pending === 0) return;
            items.forEach(item => {
                const entry = item.webkitGetAsEntry();
                if (entry && entry.isDirectory) {
                    readDirectory(entry, files, () => {
                        pending--;
                        if (pending === 0) handleFiles(files);
                    });
                } else if (item.kind === 'file') {
                    const file = item.getAsFile();
                    if (file) files.push(file);
                    pending--;
                    if (pending === 0) handleFiles(files);
                }
            });
        }
    });

    function readDirectory(entry, files, callback) {
        const reader = entry.createReader();
        reader.readEntries(entries => {
            let pending = entries.length;
            if (pending === 0) callback();
            entries.forEach(subEntry => {
                if (subEntry.isDirectory) {
                    readDirectory(subEntry, files, () => {
                        pending--;
                        if (pending === 0) callback();
                    });
                } else {
                    subEntry.file(file => {
                        files.push(file);
                        pending--;
                        if (pending === 0) callback();
                    });
                }
            });
        });
    }

    folderInput.addEventListener('change', function() {
        if (this.files.length) {
            handleFiles(Array.from(this.files));
        }
        this.value = '';
    });

    function handleFiles(files) {
        let imageFiles = files.filter(f => f.type.startsWith('image/'));
        if (imageFiles.length === 0) {
            showUploadError('❌ No valid image files found.');
            return;
        }
        if (imageFiles.length > 15) {
            showUploadError(`❌ Maximum 15 images allowed. You selected ${imageFiles.length}.`);
            return;
        }
        hideUploadError();

        selectedFiles = imageFiles;
        previewUrls.forEach(url => URL.revokeObjectURL(url));
        previewUrls = [];

        uploadSection.style.display = 'none';
        previewSection.style.display = 'block';
        resetBtn.style.display = 'inline-flex';

        previewGrid.innerHTML = '';
        selectedFiles.forEach((file, index) => {
            const url = URL.createObjectURL(file);
            previewUrls.push(url);
            const card = document.createElement('div');
            card.className = 'result-card';
            card.innerHTML = `
                <img src="${url}" alt="${file.name}">
                <div class="card-body">
                    <div style="font-size:0.85rem; color:var(--text-secondary); word-break:break-all;">
                        ${file.name}
                    </div>
                </div>
            `;
            previewGrid.appendChild(card);
        });
    }

    // ----- PROCESS BUTTON – SEQUENTIAL /predict -----
    processBtn.addEventListener('click', async function() {
        if (selectedFiles.length === 0) return;

        previewSection.style.display = 'none';
        resultsSection.style.display = 'block';
        progressArea.style.display = 'block';
        downloadAllBtn.style.display = 'none';
        downloadAllBtn.disabled = true;
        resultsGrid.innerHTML = '';
        hideApiError();

        const total = selectedFiles.length;
        progressText.textContent = `Processing 0 / ${total} images...`;
        processedResults = [];

        for (let i = 0; i < total; i++) {
            const file = selectedFiles[i];
            progressText.textContent = `Processing ${i+1} / ${total} images...`;

            const formData = new FormData();
            formData.append('file', file);   // use /predict endpoint

            try {
                const res = await fetch('/predict', {
                    method: 'POST',
                    body: formData
                });
                const data = await res.json();
                if (data.success) {
                    processedResults.push({
                        success: true,
                        original_filename: file.name,
                        result_url: data.result_url,
                        stone_count: data.stone_count,
                        detections: data.detections,
                        inference_time: data.inference_time
                    });
                } else {
                    processedResults.push({
                        success: false,
                        original_filename: file.name,
                        error: data.error || 'Detection failed'
                    });
                }
            } catch (err) {
                processedResults.push({
                    success: false,
                    original_filename: file.name,
                    error: 'Network error'
                });
            }
        }

        progressArea.style.display = 'none';
        displayResults();
    });

    // ----- DISPLAY RESULTS – each card includes summary below image -----
    function displayResults() {
        resultsGrid.innerHTML = '';
        let successCount = 0;

        processedResults.forEach((item) => {
            const card = document.createElement('div');
            card.className = 'result-card';
            if (item.success && item.result_url) {
                successCount++;
                card.innerHTML = `
                    <img src="${item.result_url}?t=${Date.now()}" alt="${item.original_filename}">
                    <div class="card-body">
                        <span class="badge">${item.stone_count || 0} stone(s)</span>
                        <div style="font-size:0.8rem; color:var(--text-secondary); margin: 8px 0;">
                            ${item.original_filename}
                        </div>
                        <div style="font-size:0.9rem; background: var(--bg-surface); padding: 10px; border-radius: 8px; margin-top: 8px;">
                            <div><strong>Confidence:</strong> ${item.detections && item.detections[0] ? (item.detections[0].confidence * 100).toFixed(1) + '%' : 'N/A'}</div>
                            <div><strong>Time:</strong> ${item.inference_time || 0}s</div>
                        </div>
                    </div>
                `;
            } else {
                card.innerHTML = `
                    <div style="height:180px; background:var(--bg-surface); display:flex; align-items:center; justify-content:center; color:var(--text-secondary);">
                        ❌ Failed
                    </div>
                    <div class="card-body">
                        <div style="color:var(--accent-warning);">${item.error || 'Error'}</div>
                        <div style="font-size:0.85rem;">${item.original_filename || 'Unknown'}</div>
                    </div>
                `;
            }
            resultsGrid.appendChild(card);
        });

        if (successCount > 0) {
            downloadAllBtn.style.display = 'inline-flex';
            downloadAllBtn.disabled = false;
        }
    }

    // ----- DOWNLOAD ALL AS ZIP (fetch from result_url) -----
    downloadAllBtn.addEventListener('click', async function() {
        const zip = new JSZip();
        const folder = zip.folder('kidney_stone_results');

        const successful = processedResults.filter(r => r.success && r.result_url);
        for (let i = 0; i < successful.length; i++) {
            const item = successful[i];
            try {
                const response = await fetch(item.result_url);
                const blob = await response.blob();
                const ext = item.original_filename.split('.').pop() || 'jpg';
                folder.file(`result_${i+1}_${item.stone_count}stones.${ext}`, blob);
            } catch (e) {
                console.warn('Failed to fetch image:', item.original_filename);
            }
        }

        const content = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = `kidney_stone_batch_${Date.now()}.zip`;
        link.click();
        URL.revokeObjectURL(link.href);
    });

    // ----- RESET / UPLOAD NEW FOLDER -----
    resetBtn.addEventListener('click', function() {
        previewUrls.forEach(url => URL.revokeObjectURL(url));
        previewUrls = [];
        selectedFiles = [];
        processedResults = [];

        uploadSection.style.display = 'block';
        previewSection.style.display = 'none';
        resultsSection.style.display = 'none';
        resetBtn.style.display = 'none';

        folderInput.value = '';
        previewGrid.innerHTML = '';
        resultsGrid.innerHTML = '';
        downloadAllBtn.style.display = 'none';
        hideUploadError();
        hideApiError();
    });

    // ----- ERROR HANDLING -----
    function showUploadError(msg) {
        uploadError.textContent = msg;
        uploadError.style.display = 'block';
    }
    function hideUploadError() {
        uploadError.style.display = 'none';
    }
    function showApiError(msg) {
        apiError.textContent = msg;
        apiError.style.display = 'block';
    }
    function hideApiError() {
        apiError.style.display = 'none';
    }
});