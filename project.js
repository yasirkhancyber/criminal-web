        let appData = {
            cases: [],
            criminals: [],
            victims: [],
            officers: [],
            evidence: [],
            charges: [],
            caseTeams: []
        };

        // Page elements
        const pages = {
            dashboard: document.getElementById('dashboard'),
            cases: document.getElementById('cases'),
            criminals: document.getElementById('criminals'),
            victims: document.getElementById('victims'),
            officers: document.getElementById('officers'),
            evidence: document.getElementById('evidence'),
            charges: document.getElementById('charges'),
            caseTeams: document.getElementById('caseTeams')
        };

        
        document.addEventListener('DOMContentLoaded', () => {
            
            document.querySelectorAll('.sidebar li').forEach(item => {
                if (item.dataset.page) {
                    item.addEventListener('click', () => {
                        const pageId = item.dataset.page;
                        showPage(pageId);
                    });
                }
            });

            
            setupModal('addVictim', 'victims');
            setupModal('addCriminal', 'criminals');
            setupModal('addCase', 'cases');
            setupModal('addOfficer', 'officers');
            setupModal('addEvidence', 'evidence');
            setupModal('addCharge', 'charges');
            setupModal('assignOfficer', 'caseTeams');

    
            const exportBtn = document.createElement('button');
            exportBtn.id = 'exportBtn';
            exportBtn.textContent = 'Save Data';
            exportBtn.style.marginTop = '20px';
            exportBtn.style.background = "#D0EFFF";
            exportBtn.style.padding = '10px';
            document.getElementById('dashboard').appendChild(exportBtn);
            exportBtn.addEventListener('click', exportToExcel);

    
            updateDashboardStats();
            for (const page in pages) {
                if (pages[page]) renderTable(page, appData[page]);
            }
            
            
            const dashboardTableBody = document.querySelector('#dashboard .data-table tbody');
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>CASE-001</td>
                <td>Bank Robbery</td>
                <td><span class="status-badge under-investigation">Under Investigation</span></td>
            `;
            dashboardTableBody.appendChild(row);
        });


        function showPage(pageId) {
            Object.values(pages).forEach(page => {
                if (page) page.style.display = 'none';
            });
            if (pages[pageId]) {
                pages[pageId].style.display = 'block';
                updateTable(pageId);
            }
        }

        
        function setupModal(modalType, page) {
            const openBtn = document.querySelector(`.open-${modalType}-modal`);
            const modal = document.getElementById(`${modalType}Modal`);
            const closeBtn = modal?.querySelector('.modal-close');

            if (openBtn && modal && closeBtn) {
                openBtn.addEventListener('click', () => showModal(modalType));
                closeBtn.addEventListener('click', () => closeModal(modalType));
                
                modal.querySelector('form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    handleFormSubmit(modalType, page, e.target);
                    closeModal(modalType);
                });
            }
        }

        
        function showModal(modalType) {
            const modal = document.getElementById(`${modalType}Modal`);
            if (modal) modal.style.display = 'flex';

            if (modalType === 'assignOfficer') {
                const caseSelect = modal.querySelector('select[name="case"]');
                const officerSelect = modal.querySelector('select[name="officer"]');

                caseSelect.innerHTML = '<option value="">Select Case</option>' + 
                    appData.cases.map(c => `<option value="${c.id}">${c.caseNumber}</option>`).join('');
                
                officerSelect.innerHTML = '<option value="">Select Officer</option>' + 
                    appData.officers.map(o => `<option value="${o.name}">${o.name}</option>`).join('');
            }
        }

    
        function closeModal(modalType) {
            const modal = document.getElementById(`${modalType}Modal`);
            if (modal) modal.style.display = 'none';
        }

    
        function handleFormSubmit(formType, page, form) {
            const newEntry = Object.fromEntries(new FormData(form).entries());

            switch (formType) {
                case 'addVictim':
                    newEntry.id = appData.victims.length + 1;
                    appData.victims.push(newEntry);
                    break;
                case 'addCriminal':
                    newEntry.id = appData.criminals.length + 1;
                    newEntry.status = document.getElementById('sss').value || 'In Custody';
                    appData.criminals.push(newEntry);
                    
                
                    const custodyCount = appData.criminals.filter(c => c.status === 'In Custody').length;
                    document.getElementById('criminalsInCustody').textContent = custodyCount;
                    break;
                case 'addCase':
                    newEntry.id = appData.cases.length + 1;
                    newEntry.caseNumber = `CASE-${String(newEntry.id).padStart(3, '0')}`;
                    appData.cases.push(newEntry);
                    
            
                    const dashboardTableBody = document.querySelector('#dashboard .data-table tbody');
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${newEntry.caseNumber}</td>
                        <td>${newEntry.title}</td>
                        <td><span class="status-badge ${newEntry.status.toLowerCase().replace(' ', '-')}">${newEntry.status}</span></td>
                    `;
                    dashboardTableBody.appendChild(row);
                    break;
                case 'addOfficer':
                    newEntry.id = appData.officers.length + 1;
                    appData.officers.push(newEntry);
                    break;
                case 'addEvidence':
                    newEntry.id = appData.evidence.length + 1;
                    appData.evidence.push(newEntry);
                    break;
                case 'addCharge':
                    newEntry.id = appData.charges.length + 1;
                    appData.charges.push(newEntry);
                    break;
                case 'assignOfficer':
                    newEntry.id = appData.caseTeams.length + 1;
                    const selectedCase = appData.cases.find(c => c.id == newEntry.case);
                    newEntry.caseNumber = selectedCase?.caseNumber || 'N/A';
                    appData.caseTeams.push(newEntry);
                    break;
            }

            if (pages[page]) {
                updateTable(page);
                updateDashboardStats();
            }
            
            form.reset();
        }

        
        function renderTable(page, data) {
            if (!pages[page]) return;

            const table = pages[page].querySelector('table');
            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';

            data.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = generateTableRowHTML(page, item);
                tbody.appendChild(row);
            });
        }

    
        function generateTableRowHTML(page, item) {
            switch (page) {
                case 'victims':
                    return `<td>${item.name}</td><td>${item.ppp || 'N/A'}</td><td>${item.contact}</td><td>${item.statement?.substring(0, 30) || ''}...</td><td><button class="delete-btn" data-id="${item.id}">🗑️</button></td>`;
                case 'criminals':
                    return `<td>${item.name}</td><td>${item.zzz || 'N/A'}</td><td>${item.nationality || 'N/A'}</td><td>${item.status || 'N/A'}</td><td>${item.Description || 'N/A'}</td><td>${item.dob || 'N/A'}</td><td><button class="delete-btn" data-id="${item.id}">🗑️</button></td>`;
                case 'cases':
                    return `<td>${item.caseNumber}</td><td>${item.title}</td><td>${item.type}</td><td>${item.status}</td><td><button class="delete-btn" data-id="${item.id}">🗑️</button></td>`;
                case 'officers':
                    return `<td>${item.badge}</td><td>${item.name}</td><td>${item.rank}</td><td>${item.department}</td><td>${item.phone}</td><td><button class="delete-btn" data-id="${item.id}">🗑️</button></td>`;
                case 'evidence':
                    return `<td>${item.description}</td><td>${item.ccc || 'N/A'}</td><td>${item.Instrument}</td><td>${item.storageLocation}</td><td>${item.collectionDate}</td><td><button class="delete-btn" data-id="${item.id}">🗑️</button></td>`;
                case 'charges':
                    return `<td>${item.chargeId}</td><td>${item.cname}</td><td>${item.ddd || 'N/A'}</td><td>${item.description}</td><td>${item.dateCharged}</td><td><button class="delete-btn" data-id="${item.id}">🗑️</button></td>`;
                case 'caseTeams':
                    return `<td>${item.caseNumber}</td><td>${item.officer}</td><td>${item.role}</td><td>${item.assignedDate}</td><td><button class="delete-btn" data-id="${item.id}">🗑️</button></td>`;
            }
            return '';
        }

        
        function updateTable(page) {
            if (appData[page]) renderTable(page, appData[page]);
        }

    
        function updateDashboardStats() {
            document.getElementById('totalCases').textContent = appData.cases.length;
            document.getElementById('activeCases').textContent = appData.cases.filter(c => c.status === 'Open').length;
            document.getElementById('criminalsInCustody').textContent = appData.criminals.filter(c => c.status === 'In Custody').length;
            document.getElementById('totalOfficers').textContent = appData.officers.length;
        }

        
        function getCaseNumber(caseId) {
            const foundCase = appData.cases.find(c => c.id == caseId);
            return foundCase ? foundCase.caseNumber : 'N/A';
        }

        
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-btn')) {
                const id = parseInt(e.target.dataset.id);
                const page = Object.keys(pages).find(p => pages[p]?.contains(e.target));
                if (page && confirm('Are you sure?')) {
                    appData[page] = appData[page].filter(item => item.id !== id);
                    updateTable(page);
                    updateDashboardStats();
                }
            }
        });

        function exportToExcel() {
        
            const wb = XLSX.utils.book_new();
            
            
            [
                {name: 'Cases', data: appData.cases},
                {name: 'Criminals', data: appData.criminals},
                {name: 'Victims', data: appData.victims},
                {name: 'Officers', data: appData.officers},
                {name: 'Evidence', data: appData.evidence},
                {name: 'Charges', data: appData.charges},
                {name: 'CaseTeams', data: appData.caseTeams}
            ].forEach(({name, data}) => {
                if (data.length > 0) {
                    const ws = XLSX.utils.json_to_sheet(data);
                    XLSX.utils.book_append_sheet(wb, ws, name);
                }
            });

            
            XLSX.writeFile(wb, 'crimeee.xlsx');
        }