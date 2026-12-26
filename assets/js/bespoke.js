document.getElementById('custom-quote-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const message = [
    'Hello KARAT HAUS, I have a bespoke jewelry inquiry.',
    `Name: ${fields.get('name')}`,
    `Email: ${fields.get('email')}`,
    `Piece type: ${fields.get('pieceType')}`,
    `Preferred metal: ${fields.get('metal')}`,
    `Budget: ${fields.get('budget')}`,
    `Design brief: ${fields.get('description')}`,
  ].join('\n');

  window.KaratSite.openWhatsApp(message);
});
