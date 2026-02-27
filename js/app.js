

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    // Создаем экземпляры классов
    const storage = new FileStorage();
    const fileManager = new FileManager(storage);

    // Получаем элементы DOM
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const typeFilter = document.getElementById('typeFilter');
    const sizeFilter = document.getElementById('sizeFilter');

    // === Обработчики для Drag and Drop ===
    
    // Предотвращаем стандартное поведение
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Визуальные эффекты при перетаскивании
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.add('drag-over');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.remove('drag-over');
        }, false);
    });

    // Обработка сброса файлов
    dropZone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        handleFiles(files);
    }, false);

    // === Обработчик для клика по зоне ===
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    // === Обработчик для input ===
    fileInput.addEventListener('change', (e) => {
        const files = e.target.files;
        handleFiles(files);
        // Очищаем input для повторного выбора того же файла
        fileInput.value = '';
    });

    // === Обработчики фильтров ===
    
    // Фильтр по типу
    typeFilter.addEventListener('change', (e) => {
        fileManager.setFilter('type', e.target.value);
    });

    // Фильтр по размеру
    sizeFilter.addEventListener('input', (e) => {
        const value = e.target.value ? parseInt(e.target.value) : null;
        fileManager.setFilter('size', value);
    });

    // === Функция обработки файлов ===
    async function handleFiles(files) {
        if (files.length === 0) return;

        // Проверяем размер файлов (localStorage имеет ограничение ~5-10MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        const validFiles = Array.from(files).filter(file => {
            if (file.size > maxSize) {
                alert(`Файл "${file.name}" слишком большой (максимум 5MB)`);
                return false;
            }
            return true;
        });

        if (validFiles.length > 0) {
            // Показываем индикатор загрузки
            showLoadingIndicator();
            
            try {
                await fileManager.processFiles(validFiles);
                console.log(`Успешно загружено ${validFiles.length} файл(ов)`);
            } catch (error) {
                console.error('Ошибка при загрузке файлов:', error);
                alert('Ошибка при загрузке файлов. Проверьте консоль.');
            } finally {
                hideLoadingIndicator();
            }
        }
    }

    // === Индикатор загрузки ===
    function showLoadingIndicator() {
        dropZone.style.opacity = '0.5';
        dropZone.style.pointerEvents = 'none';
    }

    function hideLoadingIndicator() {
        dropZone.style.opacity = '1';
        dropZone.style.pointerEvents = 'auto';
    }

    // === Начальная отрисовка файлов ===
    fileManager.renderFiles();

    // === Информация о хранилище ===
    console.log('%c📦 Файловое хранилище запущено!', 'color: #667eea; font-size: 16px; font-weight: bold;');
    console.log(`Загружено файлов: ${storage.getAllFiles().length}`);
});