// Batch processing page
const folderArea = document.getElementById('folderArea');
const folderInput = document.getElementById('folderInput');
const folderInfo = document.getElementById('folderInfo');
const folderPath = document.getElementById('folderPath');
const imageCount = document.getElementById('imageCount');
const processBtn = document.getElementById('processBatchBtn');
const batchLoader = document.getElementById('batchLoader');
const progressText = document.getElementById('progressText');
const resultsArea = document.getElementById('resultsArea');
const summaryBox = document.getElementById('summaryBox');
const imageGrid = document.getElementById('imageGrid');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const batchError = document.getElementById('batchError');

let batchFiles = [];
let processedResults = [];

// Click to select folder
folderArea.addEventListener('click', () => folderInput.click());
folderInput.addEventListener('change', handleFolderSelect);

function handleFolderSelect(e) {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) {
        showBatchError('No valid image files found.');
        return;
    }
    if (files.length > 15) {
        showBatchError(`Maximum 15 images allowed. You selected ${files.length}.`);
        resetFolderSelection();
        return;
    }
    hideBatchError();
    batchFiles = files;
    
    // Extract folder name from first file's webkitRelativePath
    let folderName = 'Selected folder';
    if (files[0].webkitRelativePath) {
        folderName = files[0].webkitRelativePath.split('/')[0] + '/';
    }
    folderPath.innerHTML = `📁 ${folderName}`;
    imageCount.innerHTML = `${files.length} image(s) ready for processing.`;
    folderInfo.style.display = 'block';
    processBtn.disabled = false;
    
    // Hide previous results
    resultsArea.style.display = 'none';
    imageGrid.innerHTML = '';
    processedResults = [];
}

function resetFolderSelection() {
    folderInput.value = '';
    batchFiles = [];
    folderInfo.style.display = 'none';
    processBtn.disabled = true;
}

processBtn.addEventListener('click', async () => {
    if (batchFiles.length === 0) return;
    
    processBtn.disabled = true;
    batchLoader.style.display = 'block';
    progressText.textContent = `0 / ${batchFiles.length} images processed`;
    hideBatchError();
    
    processedResults = [];
    
    for (let i = 0; i < batchFiles.length; i++) {
        const file = batchFiles[i];
        progressText.textContent = `${i+1} / ${batchFiles.length} images processed`;
        
        const formData = new FormData();
        formData.append('file', file);
        
        try {
            const res = await fetch('/predict', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.success) {
                processedResults.push({
                    filename: file.name,
                    resultUrl: data.result_url,
                    stoneCount: data.stone_count,
                    confidence: data.detections?.[0]?.confidence || 0
                });
            } else {
                processedResults.push({
                    filename: file.name,
                    error: data.error || 'Processing failed',
                    resultUrl: null
                });
            }
        } catch (err) {
            processedResults.push({
                filename: file.name,
                error: 'Network error',
                resultUrl: null
            });
        }
    }
    
    // Display summary
    const successful = processedResults.filter(r => r.resultUrl).length;
    const totalStones = processedResults.reduce((sum, r) => sum + (r.stoneCount || 0), 0);
    summaryBox.innerHTML = `
        <strong>Total images:</strong> ${batchFiles.length}<br>
        <strong>Successfully processed:</strong> ${successful}<br>
        <strong>Failed:</strong> ${batchFiles.length - successful}<br>
        <strong>Total stones detected:</strong> ${totalStones}
    `;
    
    // Display image grid
    imageGrid.innerHTML = '';
    processedResults.forEach(item => {
        const card = document.createElement('div');
        card.className = 'result-card';
        if (item.resultUrl) {
            card.innerHTML = `
                <img src="${item.resultUrl}?t=${Date.now()}" alt="${item.filename}">
                <div class="card-body">
                    <span class="badge">${item.stoneCount} stone(s)</span>
                    <div style="font-size:0.85rem; color:var(--text-secondary); word-break:break-all;">${item.filename}</div>
                    ${item.stoneCount > 0 ? `<div style="margin-top:8px; color:var(--accent-primary);">Conf: ${(item.confidence*100).toFixed(1)}%</div>` : ''}
                </div>
            `;
        } else {
            card.innerHTML = `
                <div style="height:180px; background:var(--bg-surface); display:flex; align-items:center; justify-content:center; color:var(--text-secondary);">
                    ❌ Failed
                </div>
                <div class="card-body">
                    <div style="color:var(--accent-warning);">${item.error || 'Error'}</div>
                    <div style="font-size:0.85rem;">${item.filename}</div>
                </div>
            `;
        }
        imageGrid.appendChild(card);
    });
    
    resultsArea.style.display = 'block';
    downloadAllBtn.disabled = successful === 0;
    batchLoader.style.display = 'none';
    processBtn.disabled = false;
});

// Download all as ZIP
downloadAllBtn.addEventListener('click', async () => {
    const zip = new JSZip();
    const imgFolder = zip.folder('kidney_stone_results');
    
    const successful = processedResults.filter(r => r.resultUrl);
    for (let i = 0; i < successful.length; i++) {
        const item = successful[i];
        try {
            const response = await fetch(item.resultUrl);
            const blob = await response.blob();
            const ext = item.filename.split('.').pop() || 'jpg';
            imgFolder.file(`result_${i+1}_${item.stoneCount}stones.${ext}`, blob);
        } catch (e) {
            console.warn('Failed to fetch image for ZIP:', item.filename);
        }
    }
    
    const content = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = `kidney_stone_batch_${Date.now()}.zip`;
    link.click();
    URL.revokeObjectURL(link.href);
});

function showBatchError(msg) {
    batchError.textContent = msg;
    batchError.style.display = 'block';
}
function hideBatchError() {
    batchError.style.display = 'none';
}