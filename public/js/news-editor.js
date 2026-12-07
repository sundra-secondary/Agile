(() => {
  const form = document.querySelector('[data-news-form]');
  const preview = document.querySelector('[data-news-preview]');
  if (!form || !preview) return;
  const publishButton = preview.querySelector('[data-publish-news]');

  function newsInput() {
    return {
      title: form.elements.title.value.trim(),
      description: form.elements.description.value.trim(),
      content: form.elements.content.value.trim(),
      imageCover: form.elements.imageCover.value.trim(),
      isPublished: true
    };
  }
  form.addEventListener('input', () => { preview.hidden = true; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const news = newsInput();
    if (news.description.length < 10 || news.description.length > 40 || !news.content) {
      window.showAlert('error', 'Complete the article and use a 10 to 40 character description.');
      return;
    }
    if (!(news.imageCover.startsWith('/') && !news.imageCover.startsWith('//')) && !/^https?:\/\//i.test(news.imageCover)) {
      window.showAlert('error', 'Enter a web image URL or a site image path.');
      return;
    }
    preview.querySelector('[data-preview-title]').textContent = news.title;
    preview.querySelector('[data-preview-description]').textContent = news.description;
    preview.querySelector('[data-preview-content]').textContent = news.content;
    preview.querySelector('[data-preview-image]').src = news.imageCover;
    preview.hidden = false;
    preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  preview.querySelector('[data-edit-news]').addEventListener('click', () => {
    preview.hidden = true;
    form.elements.title.focus();
  });
  publishButton.addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    publishButton.disabled = true;
    try {
      const response = await fetch('/api/v1/newsFeeds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newsInput())
      });
      if (!response.ok) throw new Error((await response.json()).error || 'Unable to publish news.');
      location.assign('/dashboard');
    } catch (error) {
      window.showAlert('error', error.message || 'Unable to publish news.');
      publishButton.disabled = false;
    }
  });
})();
