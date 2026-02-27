
class FileStorage {
    constructor() {
        this.storageKey = 'fileGallery'; // Ключ для хранения в localStorage
    }

    /**
     * Сохраняет файл в localStorage
     * @param {Object} fileData - Объект с данными о файле
     */
    saveFile(fileData) {
        const files = this.getAllFiles();
        files.push(fileData);
        localStorage.setItem(this.storageKey, JSON.stringify(files));
    }

    /**
     * Получает все файлы из localStorage
     * @returns {Array} - Массив файлов
     */
    getAllFiles() {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : [];
    }

    /**
     * Удаляет файл по ID
     * @param {string} fileId - ID файла
     */
    deleteFile(fileId) {
        const files = this.getAllFiles();
        const filteredFiles = files.filter(file => file.id !== fileId);
        localStorage.setItem(this.storageKey, JSON.stringify(filteredFiles));
    }

    /**
     * Очищает все файлы из хранилища
     */
    clearAll() {
        localStorage.removeItem(this.storageKey);
    }

    /**
     * Получает файл по ID
     * @param {string} fileId - ID файла
     * @returns {Object|null} - Объект файла или null
     */
    getFileById(fileId) {
        const files = this.getAllFiles();
        return files.find(file => file.id === fileId) || null;
    }
}