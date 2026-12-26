document.getElementById('contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const lines = [
    'Hello KARAT HAUS, I have an inquiry.',
    `Name: ${fields.get('name')}`,
    `Email: ${fields.get('email')}`,
    fields.get('phone') ? `Phone: ${fields.get('phone')}` : '',
    `Topic: ${fields.get('topic')}`,
    `Message: ${fields.get('message')}`,
  ].filter(Boolean);

  window.KaratSite.openWhatsApp(lines.join('\n'));
});
