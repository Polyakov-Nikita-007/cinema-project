/**
 * Загружает файл на сервер в указанную папку.
 * @param {File} file - Объект файла из input[type="file"].
 * @param {string} type - Тип папки ('films', 'news', 'avas', 'trailers').
 * @returns {Promise<{url: string}>} Объект с URL загруженного файла.
 * @throws {Error} Ошибка загрузки или сети.
 */
export async function uploadFile(file, type) {
    const fd = new FormData();
    fd.append('file', file);
    
    try {
        const res = await fetch(`/api/upload/${type}`,
        { method: 'POST', body: fd });
        
        if (!res.ok) {
            const text = await res.text();
            let errorMsg = `Ошибка ${res.status}`;
            
            try {
                const err = JSON.parse(text);
                errorMsg = err.message || errorMsg;
            } catch (e) {
                if (res.status === 413) errorMsg =
                        'Файл слишком большой! Максимум 10МБ.';
                else if (res.status === 500) errorMsg =
                        'Ошибка на сервере при сохранении файла.';
            }
            throw new Error(errorMsg);
        }
        
        return await res.json();
    } catch (err) {
        if (err.message === 'Failed to fetch') {
            throw new Error('Сервер недоступен. Проверьте, запущен ли бэкенд.');
        }
        throw err;
    }
}