// Initialize Supabase
const SUPABASE_URL = 'https://bltvxbpsxgoykwauknkl.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsdHZ4YnBzeGdveWt3YXVrbmtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1MzY2NjUsImV4cCI6MjA3NzExMjY2NX0.CluiTuq8UPfys5Ky2mxvu5qwuelnrJJE1qNvo3iv2KQ'; // Tetap sama punya kamu
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);

// Elements
const logoutBtn = document.getElementById('logoutBtn');
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const galleryContent = document.getElementById('galleryContent');
const uploadProgress = document.getElementById('uploadProgress');
const userEmail = document.getElementById('userEmail');
const photoCount = document.getElementById('photoCount');

let currentUser = null;

// Check authentication
async function checkAuth() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        window.location.href = 'index.html';
        return;
    }
    currentUser = session.user;
    userEmail.textContent = currentUser.email;
    loadPhotos();
}

// Logout
logoutBtn.addEventListener('click', async () => {
    await supabaseClient.auth.signOut();
    window.location.href = 'index.html';
});

// Upload handlers
uploadArea.addEventListener('click', () => fileInput.click());
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});
uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});
uploadArea.addEventListener('drop', async (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    await uploadFiles(files);
});
fileInput.addEventListener('change', async (e) => {
    await uploadFiles(e.target.files);
});

// Upload files
async function uploadFiles(files) {
    if (files.length === 0) return;

    uploadProgress.classList.add('show');
    
    for (const file of files) {
        if (!file.type.startsWith('image/')) continue;

        const fileName = `${currentUser.id}/${Date.now()}_${file.name}`;

        try {
            // Upload to storage
            const { error: uploadError } = await supabaseClient.storage
                .from('photos')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            // ✅ FIX GET PUBLIC URL
            const { data: urlData, error: urlError } = supabaseClient.storage
                .from('photos')
                .getPublicUrl(fileName);

            if (urlError) throw urlError;

            const publicUrl = urlData.publicUrl;

            // Insert record to database
            const { error: dbError } = await supabaseClient
                .from('photos')
                .insert({
                    user_id: currentUser.id,
                    file_path: fileName,
                    url: publicUrl
                });

            if (dbError) throw dbError;

        } catch (error) {
            console.error('Error uploading:', error);
            alert(`Gagal upload ${file.name}: ${error.message}`);
        }
    }

    fileInput.value = '';
    uploadProgress.classList.remove('show');
    loadPhotos();
}

// Load photos
async function loadPhotos() {
    const { data: photos, error } = await supabaseClient
        .from('photos')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });

    if (error) {
        galleryContent.innerHTML = `
            <div class="empty-state">
                <h3>Gagal memuat foto</h3>
                <p>${error.message}</p>
            </div>
        `;
        return;
    }

    photoCount.textContent = `${photos.length} foto`;

    if (photos.length === 0) {
        galleryContent.innerHTML = `
            <div class="empty-state">
                <h3>Belum ada foto</h3>
                <p>Upload foto pertama Anda</p>
            </div>
        `;
        return;
    }

    galleryContent.innerHTML = `
        <div class="gallery-grid">
            ${photos.map(photo => {
                const date = new Date(photo.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });
                return `
                    <div class="photo-card">
                        <img src="${photo.url}" alt="Photo" loading="lazy">
                        <div class="photo-overlay">
                            <span class="photo-date">${date}</span>
                            <button class="btn-delete" onclick="deletePhoto('${photo.id}', '${photo.file_path}')">
                                🗑️ Hapus
                            </button>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// Delete photo
async function deletePhoto(photoId, filePath) {
    if (!confirm('Apakah Anda yakin ingin menghapus foto ini?')) return;

    try {
        const { error: storageError } = await supabaseClient.storage
            .from('photos')
            .remove([filePath]);

        if (storageError) throw storageError;

        const { error: dbError } = await supabaseClient
            .from('photos')
            .delete()
            .eq('id', photoId);

        if (dbError) throw dbError;

        loadPhotos();
    } catch (error) {
        alert('Gagal menghapus foto: ' + error.message);
    }
}

window.deletePhoto = deletePhoto;
checkAuth();
