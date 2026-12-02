// v5.0.0 - Crisp scaling and dynamic Gold arrow tracking
let currentSector = null; 

document.getElementById('vastu-svg').addEventListener('load', function() {
    const svgDoc = this.contentDocument;
    const sectors = svgDoc.querySelectorAll('.interactive-sector');
    const tooltip = document.getElementById('hover-tooltip');
    
    sectors.forEach(sector => {
        sector.addEventListener('mouseenter', function(e) {
            const name = this.getAttribute('data-name');
            if(name && tooltip) {
                tooltip.textContent = name.replace(/\|/g, ' '); 
                tooltip.style.display = 'block';
            }
        });

        sector.addEventListener('mousemove', function(e) {
            if(tooltip) {
                const svgRect = document.getElementById('vastu-svg').getBoundingClientRect();
                tooltip.style.left = (e.clientX + svgRect.left + 15) + 'px';
                tooltip.style.top = (e.clientY + svgRect.top + 15) + 'px';
            }
        });

        sector.addEventListener('mouseleave', function() {
            if(tooltip) tooltip.style.display = 'none';
        });

        sector.addEventListener('click', function(e) {
            e.stopPropagation(); 
            currentSector = this; 
            const elementId = this.getAttribute('id');
            fetchElementData(elementId);
        });
    });

    svgDoc.addEventListener('click', function(e) {
        if (!e.target.closest('.interactive-sector')) closeMessageBox();
    });
});

document.getElementById('layout-wrapper').addEventListener('click', function(e) {
    if (!e.target.closest('#message-box') && !e.target.closest('nav')) {
        closeMessageBox();
    }
});

function closeMessageBox() {
    const layoutWrapper = document.getElementById('layout-wrapper');
    if (layoutWrapper) {
        layoutWrapper.classList.remove('panel-open');
        document.getElementById('dynamic-arrow').style.opacity = '0';
        currentSector = null;
    }
}

async function fetchElementData(elementId) {
    try {
        const response = await fetch(`/api/elements/${elementId}`);
        const data = await response.json();
        
        if (document.getElementById('display-name')) {
            document.getElementById('display-name').textContent = data.name;
            document.getElementById('display-desc').textContent = data.description;
            
            const layoutWrapper = document.getElementById('layout-wrapper');
            const isAlreadyOpen = layoutWrapper.classList.contains('panel-open');
            
            if (!isAlreadyOpen) {
                layoutWrapper.classList.add('panel-open');
                // Wait for CSS slide animation to finish before showing arrow
                setTimeout(drawDynamicArrow, 400); 
            } else {
                // If already open, redraw arrow immediately to the new target
                drawDynamicArrow();
            }
            
        } else if (document.getElementById('edit-id')) {
            document.getElementById('edit-id').value = data.id;
            document.getElementById('edit-name').value = data.name;
            document.getElementById('edit-desc').value = data.description;
            document.getElementById('save-status').style.display = 'none';
        }
    } catch (error) {
        console.error('Error fetching data:', error);
    }
}

function drawDynamicArrow() {
    if (!currentSector) return;
    
    const svgObj = document.getElementById('vastu-svg');
    const box = document.getElementById('message-box');
    const arrowOverlay = document.getElementById('dynamic-arrow');
    const arrowPath = document.getElementById('arrow-path');

    const objRect = svgObj.getBoundingClientRect();
    const sectorRect = currentSector.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();

    // Mathematically find the center of the clicked pie slice
    const targetX = objRect.left + sectorRect.left + (sectorRect.width / 2);
    const targetY = objRect.top + sectorRect.top + (sectorRect.height / 2);

    // Start arrow at the middle-left of the message box
    const startX = boxRect.left;
    const startY = boxRect.top + (boxRect.height / 2);

    // Draw the bent line
    const midX = startX - 40; 
    const pathData = `M ${startX},${startY} L ${midX},${startY} L ${targetX},${targetY}`;
    
    arrowPath.setAttribute('d', pathData);
    arrowOverlay.style.opacity = '1';
}

window.addEventListener('resize', () => {
    if (currentSector && document.getElementById('layout-wrapper').classList.contains('panel-open')) {
        // Hide during resize, redraw immediately after
        document.getElementById('dynamic-arrow').style.opacity = '0';
        setTimeout(drawDynamicArrow, 100);
    }
});

// Admin Save
async function saveDescription() {
    const id = document.getElementById('edit-id').value;
    const name = document.getElementById('edit-name').value;
    const description = document.getElementById('edit-desc').value;
    if (!id) return alert('Please select an element first.');

    try {
        const response = await fetch(`/api/elements/${id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description })
        });
        if (response.ok) {
            const statusNode = document.getElementById('save-status');
            statusNode.style.display = 'block';
            setTimeout(() => { statusNode.style.display = 'none'; }, 3000);
        }
    } catch (error) {
        alert('Failed to save data.');
    }
}