// Basic JS for cart, products, login, admin, complaints using localStorage
const LS_PRODUCTS = 'mh_products_v1';
const LS_CART = 'mh_cart_v1';
const LS_COMPLAINTS = 'mh_complaints_v1';

// Default sample products (will be saved to localStorage on first load)
const defaultProducts = [
  {id: 'p1', title: 'هاتف ذكي - موديل A', price: 299, image: ''},
  {id: 'p2', title: 'سماعات بلوتوث', price: 49, image: ''},
  {id: 'p3', title: 'غطاء حماية', price: 9, image: ''}
];

function loadProducts(){
  const raw = localStorage.getItem(LS_PRODUCTS);
  if(raw) return JSON.parse(raw);
  localStorage.setItem(LS_PRODUCTS, JSON.stringify(defaultProducts));
  return defaultProducts;
}

function saveProducts(arr){ localStorage.setItem(LS_PRODUCTS, JSON.stringify(arr)) }

function getCart(){ return JSON.parse(localStorage.getItem(LS_CART) || '[]') }
function saveCart(cart){ localStorage.setItem(LS_CART, JSON.stringify(cart)); renderCartCount(); }

function getComplaints(){ return JSON.parse(localStorage.getItem(LS_COMPLAINTS) || '[]') }
function saveComplaints(arr){ localStorage.setItem(LS_COMPLAINTS, JSON.stringify(arr)) }

// Rendering helpers
function formatCurrency(n){ return n + ' $'; }

function renderProductsOnPage(){
  const products = loadProducts();
  const lists = document.querySelectorAll('#products-list');
  lists.forEach(container => {
    container.innerHTML = '';
    products.forEach(p => {
      const card = document.createElement('div'); card.className='product-card';
      card.innerHTML = `
        <div style="width:100%"><img src="${p.image || 'https://via.placeholder.com/400x300?text=Product'}" alt="${p.title}"></div>
        <div class="product-title">${p.title}</div>
        <div class="product-price">${formatCurrency(p.price)}</div>
        <div style="width:100%; display:flex; justify-content:space-between; gap:8px; margin-top:8px;">
          <button class="btn add-to-cart" data-id="${p.id}">أضف إلى السلة</button>
          <button class="btn outline view-product" data-id="${p.id}">عرض</button>
        </div>
      `;
      container.appendChild(card);
    });
  });

  // attach listeners
  document.querySelectorAll('.add-to-cart').forEach(btn=> btn.addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id;
    addToCart(id);
  }));
}

function addToCart(id){
  const products = loadProducts();
  const prod = products.find(p=>p.id===id);
  if(!prod) return alert('المنتج غير موجود');
  const cart = getCart();
  const found = cart.find(c=>c.id===id);
  if(found) found.qty += 1; else cart.push({...prod, qty:1});
  saveCart(cart);
  alert('تم إضافة المنتج إلى السلة');
  renderProductsOnPage();
}

function renderCartCount(){
  const cnt = getCart().reduce((s,i)=>s+i.qty,0);
  document.querySelectorAll('#cart-count').forEach(el=> el.textContent = cnt);
}

// Cart page rendering
function renderCartPage(){
  const container = document.getElementById('cart-items');
  if(!container) return;
  const cart = getCart();
  container.innerHTML = '';
  if(cart.length===0){ container.innerHTML = '<p>السلة فارغة حالياً.</p>'; document.getElementById('cart-summary').innerHTML=''; return; }
  cart.forEach(item=>{
    const div = document.createElement('div');
    div.className='product-card';
    div.style.flexDirection='row'; div.style.alignItems='center';
    div.innerHTML = `
      <img src="${item.image||'https://via.placeholder.com/120x90?text=Img'}" style="width:120px; height:90px; object-fit:cover; margin-left:12px; border-radius:8px;">
      <div style="flex:1; text-align:right">
        <div class="product-title">${item.title}</div>
        <div class="product-price">${formatCurrency(item.price)}</div>
        <div>الكمية: <input type="number" min="1" value="${item.qty}" data-id="${item.id}" class="qty-input" style="width:70px; margin-right:8px"></div>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-start;">
        <button class="btn remove-item" data-id="${item.id}">حذف</button>
      </div>
    `;
    container.appendChild(div);
  });
  // summary
  const total = cart.reduce((s,i)=>s + i.price * i.qty, 0);
  document.getElementById('cart-summary').innerHTML = `<strong>المجموع الكلي:</strong> ${formatCurrency(total)}`;

  // listeners
  document.querySelectorAll('.remove-item').forEach(b=> b.addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id;
    let cart = getCart();
    cart = cart.filter(x=>x.id !== id);
    saveCart(cart);
    renderCartPage();
  }));
  document.querySelectorAll('.qty-input').forEach(inp=> inp.addEventListener('change', e=>{
    const id = e.currentTarget.dataset.id;
    const v = parseInt(e.currentTarget.value) || 1;
    const cart = getCart();
    const item = cart.find(x=>x.id===id);
    if(item){ item.qty = v; saveCart(cart); renderCartPage(); }
  }));
  document.getElementById('clear-cart')?.addEventListener('click', ()=>{ if(confirm('تفريغ السلة؟')){ saveCart([]); renderCartPage(); } });
  document.getElementById('checkout')?.addEventListener('click', ()=>{ alert('تم تأكيد الطلب (تجريبي)'); saveCart([]); renderCartPage(); });
}

// Contact form - save complaint
function initContactForm(){
  const form = document.getElementById('contact-form');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('c-name').value.trim();
    const email = document.getElementById('c-email').value.trim();
    const msg = document.getElementById('c-message').value.trim();
    const complaints = getComplaints();
    complaints.unshift({id: 'c'+Date.now(), name, email, msg, date: new Date().toLocaleString()});
    saveComplaints(complaints);
    alert('تم إرسال الشكوى. سيطلع عليها الأدمن.');
    form.reset();
  });
}

// Login (single form for users and admin)
function initLoginForm(){
  const form = document.getElementById('login-form');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    // Admin credentials (default)
    if(username === 'admin' && password === 'admin123'){
      localStorage.setItem('mh_user','admin');
      alert('تم تسجيل الدخول كأدمن');
      window.location = 'admin.html';
      return;
    }
    // normal user - accept any credentials (demo)
    localStorage.setItem('mh_user', username);
    alert('تم تسجيل الدخول بنجاح');
    window.location = 'index.html';
  });
}

// Admin page functions
function renderAdminPage(){
  if(!document.getElementById('add-product-form')) return;
  const products = loadProducts();
  const cont = document.getElementById('admin-products');
  cont.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('div'); card.className='product-card';
    card.innerHTML = `
      <img src="${p.image||'https://via.placeholder.com/400x300?text=Product'}" style="width:100%; height:110px; object-fit:cover;">
      <div class="product-title">${p.title}</div>
      <div class="product-price">${formatCurrency(p.price)}</div>
      <div style="display:flex; gap:8px; width:100%; justify-content:flex-end;">
        <button class="btn delete-product" data-id="${p.id}">حذف</button>
      </div>
    `;
    cont.appendChild(card);
  });

  document.querySelectorAll('.delete-product').forEach(b=> b.addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id;
    let arr = loadProducts();
    arr = arr.filter(x=>x.id !== id);
    saveProducts(arr);
    renderAdminPage();
  }));

  // complaints
  const complaints = getComplaints();
  const compCont = document.getElementById('complaints-list');
  compCont.innerHTML = '';
  if(complaints.length===0) compCont.innerHTML = '<p>لا توجد شكاوى حالياً.</p>';
  complaints.forEach(c=>{
    const d = document.createElement('div'); d.className='product-card';
    d.innerHTML = `<div style="width:100%"><strong>${c.name}</strong> — <small>${c.date}</small><p style="color:var(--muted)">${c.email}</p><p>${c.msg}</p></div>`;
    compCont.appendChild(d);
  });

  // add product form
  document.getElementById('add-product-form').addEventListener('submit', e=>{
    e.preventDefault();
    const title = document.getElementById('p-title').value.trim();
    const price = parseFloat(document.getElementById('p-price').value);
    const image = document.getElementById('p-image').value.trim();
    if(!title || !price) return alert('اكمل بيانات المنتج');
    const arr = loadProducts();
    const id = 'p'+Date.now();
    arr.unshift({id, title, price, image});
    saveProducts(arr);
    document.getElementById('add-product-form').reset();
    renderAdminPage();
  });
}

// init on DOM ready
document.addEventListener('DOMContentLoaded', ()=>{
  renderProductsOnPage();
  renderCartCount();
  renderCartPage();
  initContactForm();
  initLoginForm();
  renderAdminPage();
});