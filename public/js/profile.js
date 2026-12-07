(() => {
  const details = document.querySelector('[data-profile-form]');
  const passwordForm = document.querySelector('[data-password-form]');
  if (!details || !passwordForm || !window.axios) return;

  const photoInput = details.elements.photo;
  const photoTrigger = details.querySelector('[data-photo-trigger]');
  const photoStatus = details.querySelector('[data-photo-status]');
  const defaultPhotoHelp = photoStatus.textContent;
  let savedPhotoSrc = details.querySelector('[data-profile-photo]').tagName === 'IMG'
    ? details.querySelector('[data-profile-photo]').getAttribute('src') : null;
  let previewUrl;

  function clearPreviewUrl() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  function showPhoto(src) {
    const image = document.createElement('img');
    image.className = 'profile-photo';
    image.dataset.profilePhoto = '';
    image.src = src;
    image.alt = '';
    details.querySelector('[data-profile-photo]').replaceWith(image);
  }

  function showFallback() {
    const fallback = document.createElement('span');
    fallback.className = 'profile-photo profile-photo-fallback';
    fallback.dataset.profilePhoto = '';
    fallback.textContent = details.elements.firstName.value.trim().charAt(0).toUpperCase();
    details.querySelector('[data-profile-photo]').replaceWith(fallback);
  }

  photoTrigger.addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', () => {
    const file = photoInput.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      photoInput.value = '';
      clearPreviewUrl();
      if (savedPhotoSrc) showPhoto(savedPhotoSrc);
      else showFallback();
      photoStatus.textContent = defaultPhotoHelp;
      window.showAlert('error', 'Choose a JPEG, PNG, or WebP image under 2 MB.');
      return;
    }
    clearPreviewUrl();
    previewUrl = URL.createObjectURL(file);
    showPhoto(previewUrl);
    photoStatus.textContent = 'Photo preview. Save details to keep it.';
  });

  details.elements.firstName.addEventListener('input', () => {
    const photo = details.querySelector('[data-profile-photo]');
    if (photo.tagName === 'SPAN') photo.textContent = details.elements.firstName.value.trim().charAt(0).toUpperCase();
  });

  details.addEventListener('submit', async event => {
    event.preventDefault();
    if (!details.reportValidity()) return;
    const button = details.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const response = await axios.patch('/api/v1/users/updateMe', new FormData(details));
      const user = response.data.user;
      window.storeDisplayUser?.(user);
      if (user.photo) {
        savedPhotoSrc = user.photo;
        showPhoto(user.photo);
        const headerPhoto = document.querySelector('.header-profile');
        if (headerPhoto) {
          const avatar = details.querySelector('[data-profile-photo]').cloneNode();
          avatar.removeAttribute('data-profile-photo');
          headerPhoto.replaceChildren(avatar);
        }
      } else showFallback();
      photoInput.value = '';
      clearPreviewUrl();
      photoStatus.textContent = defaultPhotoHelp;
      window.showAlert('success', 'Account details updated.');
    } catch (error) {
      window.showAlert('error', error.response?.data?.error || error.message || 'Unable to update your account.');
    } finally { button.disabled = false; }
  });

  passwordForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = passwordForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await axios.patch('/api/v1/users/updateMyPassword', {
        passwordCurrent: passwordForm.elements.passwordCurrent.value,
        password: passwordForm.elements.password.value,
        passwordConfirm: passwordForm.elements.passwordConfirm.value
      });
      passwordForm.reset();
      window.showAlert('success', 'Password updated.');
    } catch (error) {
      window.showAlert('error', error.response?.data?.error || error.message || 'Unable to update your password.');
    } finally { button.disabled = false; }
  });
})();
