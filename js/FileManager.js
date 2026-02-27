
class FileManager {
    constructor(storage) {
        this.storage = storage; // Экземпляр FileStorage
        this.currentFilter = { type: '', size: null }; // Текущие фильтры
    }

    /**
     * Обрабатывает файлы и сохраняет их в localStorage
     * @param {FileList} files - Список файлов
     */
    async processFiles(files) {
        for (const file of files) {
            const fileData = await this.createFileData(file);
            this.storage.saveFile(fileData);
        }
        this.renderFiles();
    }

    /**
     * Создает объект с данными о файле
     * @param {File} file - Файл
     * @returns {Object} - Объект с данными о файле
     */
    async createFileData(file) {
        // Конвертируем файл в base64 для хранения
        const base64 = await this.fileToBase64(file);
        
        return {
            id: this.generateId(),
            name: file.name,
            type: this.getFileType(file.type),
            mimeType: file.type,
            size: file.size,
            data: base64,
            uploadDate: new Date().toISOString()
        };
    }

    /**
     * Конвертирует файл в base64
     * @param {File} file - Файл
     * @returns {Promise<string>} - Base64 строка
     */
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    /**
     * Определяет тип файла
     * @param {string} mimeType - MIME тип
     * @returns {string} - Категория файла
     */
    getFileType(mimeType) {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.startsWith('audio/')) return 'audio';
        if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return 'document';
        return 'other';
    }

    /**
     * Генерирует уникальный ID
     * @returns {string} - Уникальный ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Форматирует размер файла
     * @param {number} bytes - Размер в байтах
     * @returns {string} - Форматированная строка
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Байт';
        const k = 1024;
        const sizes = ['Байт', 'КБ', 'МБ', 'ГБ'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    /**
     * Устанавливает фильтр
     * @param {string} filterType - Тип фильтра ('type' или 'size')
     * @param {*} value - Значение фильтра
     */
    setFilter(filterType, value) {
        this.currentFilter[filterType] = value;
        this.renderFiles();
    }

    /**
     * Фильтрует файлы
     * @param {Array} files - Массив файлов
     * @returns {Array} - Отфильтрованный массив
     */
    filterFiles(files) {
        return files.filter(file => {
            // Фильтр по типу
            if (this.currentFilter.type && file.type !== this.currentFilter.type) {
                return false;
            }
            // Фильтр по размеру (максимальный размер)
            if (this.currentFilter.size && file.size > this.currentFilter.size) {
                return false;
            }
            return true;
        });
    }

    /**
     * Отображает файлы на странице
     */
    renderFiles() {
        const filesList = document.getElementById('filesList');
        const allFiles = this.storage.getAllFiles();
        const filteredFiles = this.filterFiles(allFiles);

        if (filteredFiles.length === 0) {
            filesList.innerHTML = '<div class="empty-state">Файлы не найдены. Добавьте файлы для начала работы.</div>';
            return;
        }

        filesList.innerHTML = filteredFiles.map(file => this.createFileCard(file)).join('');
        this.attachEventListeners();
    }

    /**
     * Создает HTML карточку файла
     * @param {Object} file - Объект файла
     * @returns {string} - HTML строка
     */
    createFileCard(file) {
        const typeIcon = this.getTypeIcon(file.type);
        
        return `
            <div class="file-card" data-id="${file.id}">
                <div class="file-card-header">
                    <div class="file-icon ${file.type}">${typeIcon}</div>
                    <div class="file-info">
                        <div class="file-name">${file.name}</div>
                    </div>
                </div>
                <div class="file-meta">
                    <span class="file-type">${file.type}</span>
                    <span class="file-size">${this.formatFileSize(file.size)}</span>
                </div>
                <div class="file-actions">
                    <button class="btn btn-view" data-action="view" data-id="${file.id}">Просмотр</button>
                    <button class="btn btn-delete" data-action="delete" data-id="${file.id}">Удалить</button>
                </div>
            </div>
        `;
    }

    /**
     * Возвращает иконку для типа файла
     * @param {string} type - Тип файла
     * @returns {string} - Текст иконки
     */
    getTypeIcon(type) {
        const icons = {
            image: 'IMG',
            video: 'VID',
            audio: 'AUD',
            document: 'DOC',
            other: 'FILE'
        };
        return icons[type] || 'FILE';
    }

    /**
     * Прикрепляет обработчики событий к кнопкам
     */
    attachEventListeners() {
        // Кнопки просмотра
        document.querySelectorAll('[data-action="view"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const fileId = e.target.dataset.id;
                this.viewFile(fileId);
            });
        });

        // Кнопки удаления
        document.querySelectorAll('[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const fileId = e.target.dataset.id;
                this.deleteFile(fileId);
            });
        });
    }

    /**
     * Просматривает файл
     * @param {string} fileId - ID файла
     */
    viewFile(fileId) {
        const file = this.storage.getFileById(fileId);
        if (!file) return;

        // Открываем файл в новой вкладке
        const newWindow = window.open();
        newWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${file.name}</title>
                <style>
                    body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #000; }
                    img, video, audio { max-width: 100%; max-height: 100vh; }
                </style>
            </head>
            <body>
                ${file.type === 'image' ? `<img src="${file.data}" alt="${file.name}">` : ''}
                ${file.type === 'video' ? `<video src="${file.data}" controls></video>` : ''}
                ${file.type === 'audio' ? `<audio src="${file.data}" controls></audio>` : ''}
                ${file.type === 'document' || file.type === 'other' ? `<iframe src="${file.data}" style="width:100%;height:100vh;"></iframe>` : ''}
            </body>
            </html>
        `);
    }

    /**
     * Удаляет файл
     * @param {string} fileId - ID файла
     */
    deleteFile(fileId) {
        if (confirm('Вы уверены, что хотите удалить этот файл?')) {
            this.storage.deleteFile(fileId);
            this.renderFiles();
        }
    }
}