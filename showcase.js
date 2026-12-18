function setupPreview(form, describe) {
  if (!form) return;
  const output = form.querySelector('output');
  form.addEventListener('submit', event => {
    event.preventDefault();
    output.textContent = describe(form.elements);
  });
  form.addEventListener('change', () => {
    if (output.textContent) output.textContent = describe(form.elements);
  });
}

setupPreview(document.querySelector('#session'), ({ slot }) =>
  'Sample reservation: one seat for ' + slot.value + '. No booking was made.'
);
setupPreview(document.querySelector('#garden-brief'), ({ service, goal }) =>
  'Your sample brief: ' + service.value + '. Priority: ' + goal.value + '. No enquiry was sent.'
);
const catalog = [['Arc Study',32],['Leaf Lines',36],['Evening Signal',40]];
const key = 'folio-demo-cart-v1';
function readCart() {
  try { const data = JSON.parse(sessionStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data.filter(x => x && Number.isInteger(x.id) && catalog[x.id] && ['A3','A4'].includes(x.size) && Number.isInteger(x.qty) && x.qty > 0 && x.qty <= 99) : [];
  } catch { return []; }
}
function saveCart(cart, feedback) {
  try {
    if (cart.length) sessionStorage.setItem(key, JSON.stringify(cart));
    else sessionStorage.removeItem(key);
    return true;
  } catch {
    feedback.textContent = 'Your browser could not save this cart change. Allow site storage or try another browser.';
    return false;
  }
}
const product = document.querySelector('#product');
if (product) product.onsubmit = e => {
  e.preventDefault();
  const cart = readCart(), id = Number(product.dataset.item), size = product.elements.size.value;
  const line = cart.find(x => x.id === id && x.size === size);
  const feedback = product.querySelector('output');
  if (line?.qty === 99) {
    feedback.textContent = 'The cart already contains the maximum of 99 for this print and size.';
    return;
  }
  if (line) line.qty += 1;
  else cart.push({id, size, qty: 1});
  if (!saveCart(cart, feedback)) return;
  feedback.textContent = catalog[id][0] + ' (' + size + ') in cart. Quantity: ' + (line?.qty || 1);
};
const basket = document.querySelector('#basket');
function drawCart() {
  const cart = readCart();
  document.querySelector('#receipt').textContent = '';
  basket.replaceChildren();
  let total = 0;
  for (const line of cart) {
    const [name, base] = catalog[line.id], amount = (base + (line.size === 'A3' ? 16 : 0)) * line.qty;
    total += amount;
    const row = document.createElement('p');
    row.textContent = name + ' · ' + line.size + ' × ' + line.qty + ' · $' + amount + ' ';
    const remove = document.createElement('button');
    remove.textContent = 'Remove'; remove.setAttribute('aria-label','Remove ' + name + ' ' + line.size);
    remove.onclick = () => {
      const remaining = readCart().filter(item => item.id !== line.id || item.size !== line.size);
      if (!saveCart(remaining, document.querySelector('#receipt'))) return;
      const index = cart.indexOf(line);
      drawCart();
      const buttons = basket.querySelectorAll('button');
      const next = buttons[Math.min(index, buttons.length - 1)] || basket.querySelector('a');
      next.focus();
    };
    row.append(remove); basket.append(row);
  }
  const summary = document.createElement('h3');
  summary.textContent = cart.length ? 'Total: $' + total + ' USD' : 'Your cart is empty';
  const browse=document.createElement('a');browse.href='folio.html#prints';browse.className='inline';browse.textContent='Browse prints';
  basket.append(summary,browse); document.querySelector('#checkout').hidden = !cart.length;
}
if (basket) {
  drawCart(); window.addEventListener('pageshow',drawCart);
  document.querySelector('#order').onclick = () => {
    if (!readCart().length) return drawCart();
    const receipt = document.querySelector('#receipt');
    if (!saveCart([], receipt)) return;
    drawCart();
    receipt.textContent = 'Demo order complete. No charge or shipment was created.';
    basket.querySelector('a').focus();
  };
}