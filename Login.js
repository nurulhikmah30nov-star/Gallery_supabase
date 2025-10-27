
// Initialize Supabase
const SUPABASE_URL = 'https://bltvxbpsxgoykwauknkl.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsdHZ4YnBzeGdveWt3YXVrbmtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1MzY2NjUsImV4cCI6MjA3NzExMjY2NX0.CluiTuq8UPfys5Ky2mxvu5qwuelnrJJE1qNvo3iv2KQ';

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);

// Elements
const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const showRegisterBtn = document.getElementById('showRegister');
const showLoginBtn = document.getElementById('showLogin');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');

// Check if user is already logged in
async function checkAuth() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
        window.location.href = 'gallery.html';
    }
}

// Toggle between login and register
showRegisterBtn.addEventListener('click', () => {
    loginSection.classList.add('hidden');
    registerSection.classList.remove('hidden');
});

showLoginBtn.addEventListener('click', () => {
    registerSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
});

// Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    loginBtn.disabled = true;
    loginBtn.textContent = 'Memproses...';

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;
        
        // Redirect to gallery
        window.location.href = 'gallery.html';
    } catch (error) {
        errorDiv.innerHTML = `<div class="error">${error.message}</div>`;
        loginBtn.disabled = false;
        loginBtn.textContent = 'Masuk';
    }
});

// Register
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const errorDiv = document.getElementById('registerError');

    registerBtn.disabled = true;
    registerBtn.textContent = 'Memproses...';

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: window.location.origin + '/gallery.html'
            }
        });

        if (error) throw error;
        
        errorDiv.innerHTML = `<div class="success">Registrasi berhasil! Anda bisa langsung login sekarang.</div>`;
        registerBtn.textContent = 'Daftar';
        
        setTimeout(() => {
            registerSection.classList.add('hidden');
            loginSection.classList.remove('hidden');
            errorDiv.innerHTML = '';
        }, 2000);
    } catch (error) {
        errorDiv.innerHTML = `<div class="error">${error.message}</div>`;
        registerBtn.disabled = false;
        registerBtn.textContent = 'Daftar';
    }
});

// Initialize
checkAuth();