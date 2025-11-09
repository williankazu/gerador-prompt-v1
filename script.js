
        // Sistema de armazenamento
        let prompts = [];
        let currentEditingId = null;
        let lastGeneratedPrompt = null;

        // Carregar prompts salvos ao iniciar
        window.addEventListener('DOMContentLoaded', () => {
            loadPrompts();
            displayPrompts();
        });

        // Sistema de seleção de tags
        document.querySelectorAll('.tags').forEach(container => {
            container.addEventListener('click', (e) => {
                if (e.target.classList.contains('tag')) {
                    e.target.classList.toggle('selected');
                }
            });
        });

        function getSelectedTags(containerId) {
            const container = document.getElementById(containerId);
            const selected = container.querySelectorAll('.tag.selected');
            return Array.from(selected).map(tag => tag.dataset.value);
        }

        function generatePrompt() {
            const appName = document.getElementById('appName').value || '[Nome do App]';
            const description = document.getElementById('description').value || '[Descrição]';
            const appType = document.getElementById('appType').value;
            const frontendTech = getSelectedTags('frontendTech');
            const styling = getSelectedTags('styling');
            const frontendFeatures = document.getElementById('frontendFeatures').value;
            const backendTech = getSelectedTags('backendTech');
            const database = getSelectedTags('database');
            const backendFeatures = document.getElementById('backendFeatures').value;
            const auth = getSelectedTags('auth');
            const hosting = getSelectedTags('hosting');
            const specialRequirements = document.getElementById('specialRequirements').value;

            let prompt = `# Desenvolvimento de Aplicativo: ${appName}\n\n`;
            prompt += `## 📋 Descrição do Projeto\n${description}\n\n`;
            prompt += `**Tipo:** ${appType}\n\n`;
            
            prompt += `## 🎨 Frontend\n`;
            if (frontendTech.length > 0) {
                prompt += `**Tecnologias:** ${frontendTech.join(', ')}\n`;
            }
            if (styling.length > 0) {
                prompt += `**Estilização:** ${styling.join(', ')}\n`;
            }
            if (frontendFeatures) {
                prompt += `**Funcionalidades:**\n${frontendFeatures}\n`;
            }
            prompt += `\n`;

            prompt += `## ⚙️ Backend\n`;
            if (backendTech.length > 0) {
                prompt += `**Tecnologias:** ${backendTech.join(', ')}\n`;
            }
            if (database.length > 0) {
                prompt += `**Banco de Dados:** ${database.join(', ')}\n`;
            }
            if (backendFeatures) {
                prompt += `**Funcionalidades:**\n${backendFeatures}\n`;
            }
            prompt += `\n`;

            prompt += `## 🔐 Recursos Adicionais\n`;
            if (auth.length > 0) {
                prompt += `**Autenticação:** ${auth.join(', ')}\n`;
            }
            if (hosting.length > 0) {
                prompt += `**Deploy/Hospedagem:** ${hosting.join(', ')}\n`;
            }
            if (specialRequirements) {
                prompt += `**Requisitos Especiais:**\n${specialRequirements}\n`;
            }
            prompt += `\n`;

            prompt += `## 📝 Instruções de Desenvolvimento\n`;
            prompt += `Por favor, desenvolva este aplicativo seguindo as melhores práticas de código limpo, segurança e performance. `;
            prompt += `Inclua:\n`;
            prompt += `- Código bem estruturado e comentado\n`;
            prompt += `- Tratamento de erros apropriado\n`;
            prompt += `- Design responsivo para mobile, tablet e desktop\n`;
            prompt += `- Validação de dados no frontend e backend\n`;
            prompt += `- Documentação básica de uso\n`;
            prompt += `- Configurações de ambiente (.env) quando necessário\n\n`;
            
            prompt += `## 🎯 Entregáveis\n`;
            prompt += `1. Código-fonte completo e funcional\n`;
            prompt += `2. Instruções de instalação e execução\n`;
            prompt += `3. Estrutura de pastas organizada\n`;
            prompt += `4. README com documentação básica\n`;

            lastGeneratedPrompt = {
                appName,
                description,
                appType,
                frontendTech,
                styling,
                frontendFeatures,
                backendTech,
                database,
                backendFeatures,
                auth,
                hosting,
                specialRequirements,
                promptText: prompt,
                createdAt: new Date().toISOString()
            };

            document.getElementById('output').innerHTML = `<pre style="white-space: pre-wrap; font-family: 'Courier New', monospace; background: transparent; border: none; padding: 0;">${prompt}</pre>`;
            
            // Scroll suave até o output
            document.getElementById('output').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        function clearForm() {
            // Limpar inputs
            document.getElementById('appName').value = '';
            document.getElementById('description').value = '';
            document.getElementById('appType').selectedIndex = 0;
            document.getElementById('frontendFeatures').value = '';
            document.getElementById('backendFeatures').value = '';
            document.getElementById('specialRequirements').value = '';
            
            // Desselecionar todas as tags
            document.querySelectorAll('.tag.selected').forEach(tag => {
                tag.classList.remove('selected');
            });
            
            // Limpar output
            document.getElementById('output').innerHTML = `<p class="has-text-grey-light has-text-centered pulse">
                <i class="fas fa-arrow-up"></i> Preencha os campos acima e clique em "Gerar Prompt"
            </p>`;
            
            lastGeneratedPrompt = null;
            
            // Feedback visual
            showNotification('Formulário limpo com sucesso!', 'is-info');
        }

        function savePrompt() {
            if (!lastGeneratedPrompt) {
                showNotification('Gere um prompt primeiro antes de salvar!', 'is-warning');
                return;
            }

            const id = Date.now();
            const promptToSave = {
                id,
                ...lastGeneratedPrompt
            };

            prompts.unshift(promptToSave);
            saveToLocalStorage();
            displayPrompts();
            
            showNotification('Prompt salvo com sucesso!', 'is-success');
        }

        function loadPrompts() {
            const saved = localStorage.getItem('savedPrompts');
            if (saved) {
                prompts = JSON.parse(saved);
            }
        }

        function saveToLocalStorage() {
            localStorage.setItem('savedPrompts', JSON.stringify(prompts));
        }

        function displayPrompts() {
            const container = document.getElementById('promptsList');
            const countElement = document.getElementById('promptCount');
            
            countElement.textContent = prompts.length;

            if (prompts.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p>Nenhum prompt salvo ainda</p>
                        <p class="is-size-7 has-text-grey">Crie e salve seu primeiro prompt acima!</p>
                    </div>
                `;
                return;
            }

            let html = '';
            prompts.forEach((prompt, index) => {
                const date = new Date(prompt.createdAt).toLocaleString('pt-BR');
                html += `
                    <div class="prompt-item" id="prompt-${prompt.id}">
                        <div class="level is-mobile">
                            <div class="level-left">
                                <div>
                                    <h3 class="title is-5" style="margin-bottom: 0.5rem;">
                                        <i class="fas fa-rocket" style="color: #FF69B4;"></i> 
                                        ${prompt.appName}
                                    </h3>
                                    <p class="subtitle is-6 has-text-grey">${prompt.description.substring(0, 100)}${prompt.description.length > 100 ? '...' : ''}</p>
                                    <p class="is-size-7 has-text-grey-light">
                                        <i class="fas fa-clock"></i> ${date}
                                    </p>
                                </div>
                            </div>
                            <div class="level-right">
                                <div class="buttons">
                                    <button class="button is-small is-info" onclick="loadPrompt(${prompt.id})" title="Carregar">
                                        <span class="icon"><i class="fas fa-upload"></i></span>
                                    </button>
                                    <button class="button is-small is-warning" onclick="editPrompt(${prompt.id})" title="Editar">
                                        <span class="icon"><i class="fas fa-edit"></i></span>
                                    </button>
                                    <button class="button is-small is-danger" onclick="deletePrompt(${prompt.id})" title="Excluir">
                                        <span class="icon"><i class="fas fa-trash"></i></span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div class="tags" style="margin-top: 0.5rem;">
                            ${prompt.frontendTech.map(t => `<span class="tag is-blue is-light">${t}</span>`).join('')}
                            ${prompt.backendTech.map(t => `<span class="tag is-green is-light">${t}</span>`).join('')}
                            ${prompt.database.map(t => `<span class="tag is-yellow is-light">${t}</span>`).join('')}
                        </div>
                    </div>
                `;
            });

            container.innerHTML = html;
        }

        function loadPrompt(id) {
            const prompt = prompts.find(p => p.id === id);
            if (!prompt) return;

            // Preencher campos
            document.getElementById('appName').value = prompt.appName;
            document.getElementById('description').value = prompt.description;
            document.getElementById('appType').value = prompt.appType;
            document.getElementById('frontendFeatures').value = prompt.frontendFeatures || '';
            document.getElementById('backendFeatures').value = prompt.backendFeatures || '';
            document.getElementById('specialRequirements').value = prompt.specialRequirements || '';

            // Limpar seleções anteriores
            document.querySelectorAll('.tag.selected').forEach(tag => {
                tag.classList.remove('selected');
            });

            // Selecionar tags
            selectTagsFromArray('frontendTech', prompt.frontendTech);
            selectTagsFromArray('styling', prompt.styling);
            selectTagsFromArray('backendTech', prompt.backendTech);
            selectTagsFromArray('database', prompt.database);
            selectTagsFromArray('auth', prompt.auth);
            selectTagsFromArray('hosting', prompt.hosting);

            // Gerar o prompt
            generatePrompt();

            // Scroll para o topo
            window.scrollTo({ top: 0, behavior: 'smooth' });

            showNotification('Prompt carregado com sucesso!', 'is-info');
        }

        function selectTagsFromArray(containerId, values) {
            const container = document.getElementById(containerId);
            values.forEach(value => {
                const tag = container.querySelector(`[data-value="${value}"]`);
                if (tag) tag.classList.add('selected');
            });
        }

        function editPrompt(id) {
            const prompt = prompts.find(p => p.id === id);
            if (!prompt) return;

            currentEditingId = id;
            
            document.getElementById('editAppName').value = prompt.appName;
            document.getElementById('editDescription').value = prompt.description;
            document.getElementById('editPromptText').value = prompt.promptText;

            document.getElementById('editModal').classList.add('is-active');
        }

        function closeEditModal() {
            document.getElementById('editModal').classList.remove('is-active');
            currentEditingId = null;
        }

        function updatePrompt() {
            if (!currentEditingId) return;

            const prompt = prompts.find(p => p.id === currentEditingId);
            if (!prompt) return;

            prompt.appName = document.getElementById('editAppName').value;
            prompt.description = document.getElementById('editDescription').value;
            prompt.promptText = document.getElementById('editPromptText').value;
            prompt.updatedAt = new Date().toISOString();

            saveToLocalStorage();
            displayPrompts();
            closeEditModal();

            showNotification('Prompt atualizado com sucesso!', 'is-success');
        }

        function deletePrompt(id) {
            if (!confirm('Tem certeza que deseja excluir este prompt?')) return;

            prompts = prompts.filter(p => p.id !== id);
            saveToLocalStorage();
            displayPrompts();

            showNotification('Prompt excluído com sucesso!', 'is-danger');
        }

        function copyPrompt() {
            const output = document.getElementById('output');
            const text = output.innerText;
            
            navigator.clipboard.writeText(text).then(() => {
                const button = event.target.closest('button');
                const originalHTML = button.innerHTML;
                button.innerHTML = '<span class="icon"><i class="fas fa-check"></i></span><span>Copiado!</span>';
                button.classList.add('is-success');
                
                setTimeout(() => {
                    button.innerHTML = originalHTML;
                    button.classList.remove('is-success');
                }, 2000);
            });
        }

        // Importar/Exportar
        function toggleExportMenu() {
            document.getElementById('exportDropdown').classList.toggle('is-active');
        }

        // Fechar dropdown ao clicar fora
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#exportDropdown')) {
                document.getElementById('exportDropdown').classList.remove('is-active');
            }
        });

        function importFile(event) {
            const file = event.target.files[0];
            if (!file) return;

            const extension = file.name.split('.').pop().toLowerCase();

            if (extension === 'csv') {
                importCSV(file);
            } else if (extension === 'xlsx') {
                importExcel(file);
            } else if (extension === 'json') {
                importJSON(file);
            } else {
                showNotification('Formato de arquivo não suportado!', 'is-danger');
            }

            event.target.value = '';
        }

        function importCSV(file) {
            Papa.parse(file, {
                header: true,
                complete: (results) => {
                    const imported = results.data.filter(row => row.appName && row.promptText).map(row => ({
                        id: Date.now() + Math.random(),
                        appName: row.appName || 'Sem nome',
                        description: row.description || '',
                        promptText: row.promptText || '',
                        appType: row.appType || 'Web App (SPA)',
                        frontendTech: row.frontendTech ? row.frontendTech.split(',') : [],
                        styling: row.styling ? row.styling.split(',') : [],
                        frontendFeatures: row.frontendFeatures || '',
                        backendTech: row.backendTech ? row.backendTech.split(',') : [],
                        database: row.database ? row.database.split(',') : [],
                        backendFeatures: row.backendFeatures || '',
                        auth: row.auth ? row.auth.split(',') : [],
                        hosting: row.hosting ? row.hosting.split(',') : [],
                        specialRequirements: row.specialRequirements || '',
                        createdAt: row.createdAt || new Date().toISOString()
                    }));

                    prompts = [...imported, ...prompts];
                    saveToLocalStorage();
                    displayPrompts();
                    showNotification(`${imported.length} prompt(s) importado(s) com sucesso!`, 'is-success');
                },
                error: () => {
                    showNotification('Erro ao importar CSV!', 'is-danger');
                }
            });
        }

        function importExcel(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(firstSheet);

                    const imported = jsonData.filter(row => row.appName && row.promptText).map(row => ({
                        id: Date.now() + Math.random(),
                        appName: row.appName || 'Sem nome',
                        description: row.description || '',
                        promptText: row.promptText || '',
                        appType: row.appType || 'Web App (SPA)',
                        frontendTech: row.frontendTech ? row.frontendTech.split(',') : [],
                        styling: row.styling ? row.styling.split(',') : [],
                        frontendFeatures: row.frontendFeatures || '',
                        backendTech: row.backendTech ? row.backendTech.split(',') : [],
                        database: row.database ? row.database.split(',') : [],
                        backendFeatures: row.backendFeatures || '',
                        auth: row.auth ? row.auth.split(',') : [],
                        hosting: row.hosting ? row.hosting.split(',') : [],
                        specialRequirements: row.specialRequirements || '',
                        createdAt: row.createdAt || new Date().toISOString()
                    }));

                    prompts = [...imported, ...prompts];
                    saveToLocalStorage();
                    displayPrompts();
                    showNotification(`${imported.length} prompt(s) importado(s) com sucesso!`, 'is-success');
                } catch (error) {
                    showNotification('Erro ao importar Excel!', 'is-danger');
                }
            };
            reader.readAsArrayBuffer(file);
        }

        function importJSON(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const imported = JSON.parse(e.target.result);
                    if (Array.isArray(imported)) {
                        prompts = [...imported, ...prompts];
                        saveToLocalStorage();
                        displayPrompts();
                        showNotification(`${imported.length} prompt(s) importado(s) com sucesso!`, 'is-success');
                    }
                } catch (error) {
                    showNotification('Erro ao importar JSON!', 'is-danger');
                }
            };
            reader.readAsText(file);
        }

        function exportToExcel() {
            if (prompts.length === 0) {
                showNotification('Não há prompts para exportar!', 'is-warning');
                return;
            }

            const data = prompts.map(p => ({
                'Nome do App': p.appName,
                'Descrição': p.description,
                'Tipo': p.appType,
                'Frontend': p.frontendTech.join(', '),
                'Estilização': p.styling.join(', '),
                'Funcionalidades Frontend': p.frontendFeatures,
                'Backend': p.backendTech.join(', '),
                'Banco de Dados': p.database.join(', '),
                'Funcionalidades Backend': p.backendFeatures,
                'Autenticação': p.auth.join(', '),
                'Hospedagem': p.hosting.join(', '),
                'Requisitos Especiais': p.specialRequirements,
                'Prompt Completo': p.promptText,
                'Data de Criação': new Date(p.createdAt).toLocaleString('pt-BR')
            }));

            const ws = XLSX.utils.json_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Prompts');

            // Ajustar largura das colunas
            const colWidths = [
                { wch: 20 }, { wch: 40 }, { wch: 20 }, { wch: 20 },
                { wch: 20 }, { wch: 30 }, { wch: 20 }, { wch: 20 },
                { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 30 },
                { wch: 60 }, { wch: 20 }
            ];
            ws['!cols'] = colWidths;

            XLSX.writeFile(wb, `prompts_${Date.now()}.xlsx`);
            showNotification('Exportado para Excel com sucesso!', 'is-success');
        }

        function exportToCSV() {
            if (prompts.length === 0) {
                showNotification('Não há prompts para exportar!', 'is-warning');
                return;
            }

            const data = prompts.map(p => ({
                appName: p.appName,
                description: p.description,
                appType: p.appType,
                frontendTech: p.frontendTech.join(','),
                styling: p.styling.join(','),
                frontendFeatures: p.frontendFeatures,
                backendTech: p.backendTech.join(','),
                database: p.database.join(','),
                backendFeatures: p.backendFeatures,
                auth: p.auth.join(','),
                hosting: p.hosting.join(','),
                specialRequirements: p.specialRequirements,
                promptText: p.promptText,
                createdAt: p.createdAt
            }));

            const csv = Papa.unparse(data);
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `prompts_${Date.now()}.csv`;
            link.click();

            showNotification('Exportado para CSV com sucesso!', 'is-success');
        }

        function exportToPDF() {
            if (prompts.length === 0) {
                showNotification('Não há prompts para exportar!', 'is-warning');
                return;
            }

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            let yPos = 20;
            const pageHeight = doc.internal.pageSize.height;
            const margin = 20;

            doc.setFontSize(18);
            doc.setTextColor(255, 20, 147);
            doc.text('Gerador de Prompts - Prompts Salvos', margin, yPos);
            yPos += 15;

            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, margin, yPos);
            yPos += 10;

            prompts.forEach((prompt, index) => {
                if (yPos > pageHeight - 40) {
                    doc.addPage();
                    yPos = 20;
                }

                doc.setFontSize(14);
                doc.setTextColor(0, 0, 0);
                doc.text(`${index + 1}. ${prompt.appName}`, margin, yPos);
                yPos += 8;

                doc.setFontSize(10);
                doc.setTextColor(80, 80, 80);
                
                const descLines = doc.splitTextToSize(prompt.description, 170);
                doc.text(descLines, margin + 5, yPos);
                yPos += descLines.length * 5 + 5;

                doc.setTextColor(100, 100, 100);
                doc.text(`Data: ${new Date(prompt.createdAt).toLocaleString('pt-BR')}`, margin + 5, yPos);
                yPos += 10;

                if (yPos > pageHeight - 40) {
                    doc.addPage();
                    yPos = 20;
                }
            });

            doc.save(`prompts_${Date.now()}.pdf`);
            showNotification('Exportado para PDF com sucesso!', 'is-success');
        }

        function showNotification(message, type = 'is-info') {
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999; min-width: 300px; animation: slideIn 0.3s ease;';
            notification.innerHTML = `
                <button class="delete" onclick="this.parentElement.remove()"></button>
                ${message}
            `;

            document.body.appendChild(notification);

            setTimeout(() => {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }, 3000);
        }

        // Animações CSS
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(400px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(400px); opacity: 0; }
            }
        `;
        document.head.appendChild(style);

        // Adicionar efeito de hover nas tags
        document.querySelectorAll('.tag').forEach(tag => {
            tag.addEventListener('mouseenter', function() {
                this.style.transform = 'scale(1.05) rotate(1deg)';
            });
            tag.addEventListener('mouseleave', function() {
                this.style.transform = 'scale(1) rotate(0deg)';
            });
        });
    