# Integrating a contact form into index.html

Add a simple contact form to your index.html and a short script to POST to /api/contact. Place this form where you want it to appear on the page.

```html
<form id="contactForm">
  <input name="name" id="name" placeholder="Your name" required />
  <input name="email" id="email" type="email" placeholder="Your email" required />
  <textarea name="message" id="message" placeholder="Your message" required></textarea>
  <button type="submit">Send</button>
  <div id="contactStatus" aria-live="polite"></div>
</form>

<script>
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById('contactStatus');
  statusEl.textContent = 'Sending...';

  const payload = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    message: document.getElementById('message').value.trim()
  };

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const body = await res.json();
    if (res.ok && body.ok) {
      statusEl.textContent = 'Message sent. Thank you!';
      e.target.reset();
    } else {
      statusEl.textContent = body.error || 'Could not send message.';
    }
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Network error.';
  }
});
</script>
```
