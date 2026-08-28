const form = document.getElementById('form') as HTMLFormElement;
const passwordInput = document.getElementById('password') as HTMLInputElement;
const confirmInput = document.getElementById('confirmPassword') as HTMLInputElement;
const errorEl = document.getElementById('error') as HTMLDivElement;
const submitBtn = document.getElementById('submitBtn') as HTMLButtonElement;
const titleEl = document.getElementById('title') as HTMLHeadingElement;
const subtitleEl = document.getElementById('subtitle') as HTMLParagraphElement;
const hintEl = document.getElementById('hint') as HTMLParagraphElement;

let isCreateMode = false;

function setError(message: string): void {
  errorEl.textContent = message;
}

function setBusy(busy: boolean): void {
  submitBtn.disabled = busy;
  passwordInput.disabled = busy;
  confirmInput.disabled = busy;
}

async function init(): Promise<void> {
  const initialized = await window.lockAPI.isVaultInitialized();
  isCreateMode = !initialized;

  if (isCreateMode) {
    titleEl.textContent = 'Create Master Password';
    subtitleEl.textContent = 'This password encrypts everything stored in the browser';
    confirmInput.style.display = 'block';
    submitBtn.textContent = 'Create & Unlock';
    hintEl.textContent = 'Choose carefully - this cannot be recovered if forgotten.';
  } else {
    titleEl.textContent = 'Unlock Secure Browser';
    subtitleEl.textContent = 'Enter your master password to continue';
    confirmInput.style.display = 'none';
    submitBtn.textContent = 'Unlock';
    hintEl.textContent = '';
  }

  passwordInput.focus();
}

form.addEventListener('submit', async (e: SubmitEvent) => {
  e.preventDefault();
  setError('');

  const password = passwordInput.value;

  if (isCreateMode) {
    const confirmPassword = confirmInput.value;
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    const result = await window.lockAPI.createVault(password);
    setBusy(false);

    if (result.success) {
      window.lockAPI.notifyUnlocked();
    } else {
      setError(result.error || 'Failed to create vault.');
    }
  } else {
    setBusy(true);
    const result = await window.lockAPI.unlockVault(password);
    setBusy(false);

    if (result.success) {
      window.lockAPI.notifyUnlocked();
    } else {
      setError('Incorrect password.');
      passwordInput.value = '';
      passwordInput.focus();
    }
  }
});

init();
