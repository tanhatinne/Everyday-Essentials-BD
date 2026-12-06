import { createClient } from
'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL =
'https://wbsoahhwueoidegkpzqq.supabase.co';

const SUPABASE_ANON_KEY =
'sb_publishable_U_AkdTZM6V4P7IV-qh4Ybg__-nbOln3';

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

let products = [ ];

let cart = [];
// LOAD PRODUCTS FROM SUPABASE
async function loadSupabaseProducts() {
    const container = document.getElementById('supabase-products');
    if (!container) return;

    container.innerHTML = 'Loading products...';

    const { data, error } = await supabase
        .from('Products')
        .select('*');

    if (error) {
        console.error(error);
        container.textContent = 'Product loading error: ' + error.message;
        return;
    }

    container.innerHTML = '';

    if (!data || data.length === 0) {
        container.textContent = 'No products available.';
        return;
    }

    const groupedByCategory = {};

    data.forEach(item => {
        const originalPrice = Number(item["Price"]) || 0;
        const discountPercent = Number(item["Discount"]) || 0;
        const stockQty = item["Stock"] !== null && item["Stock"] !== undefined ? Number(item["Stock"]) : 1;

        const finalPrice = discountPercent > 0
            ? Math.round(originalPrice - (originalPrice * discountPercent) / 100)
            : originalPrice;

        const isOutOfStock = stockQty <= 0;
        const categoryName = (item["Category"] || 'Other').trim() || 'Other';

        const product = {
            id: item.id,
            name: item["Name"] || 'Unnamed Product',
            price: finalPrice,
            category: categoryName,
            discountPercent: discountPercent,
            originalPrice: originalPrice,
            isOutOfStock: isOutOfStock,
            image: item["Image-url"] || '',
            description: item["Description"] || '',
          ingredients: item["Ingredients"] || '',
            benefits: item["Benefits"] || '',
        
          
            stock: stockQty
        };

        const existingIndex = products.findIndex(p => p.id === product.id);
        if (existingIndex >= 0) {
            products[existingIndex] = product;
        } else {
            products.push(product);
        }

        if (!groupedByCategory[categoryName]) {
            groupedByCategory[categoryName] = [];
        }
        groupedByCategory[categoryName].push(product);
    });

    Object.keys(groupedByCategory).forEach(categoryName => {
        const safeId = 'category-' + categoryName.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

        const categoryHeading = document.createElement('h3');
        categoryHeading.id = safeId;
        categoryHeading.textContent = categoryName;
        categoryHeading.style.scrollMarginTop = '20px';
        container.appendChild(categoryHeading);

        const categoryGrid = document.createElement('div');
        categoryGrid.className = 'products';

        groupedByCategory[categoryName].forEach(product => {
            const card = document.createElement('div');
            card.className = 'product';

            if (product.image) {
                const img = document.createElement('img');
                img.src = product.image;
                img.alt = product.name;
              img.style.cursor = 'pointer';
                img.addEventListener('click', () => {
                    openProductModal(product.id);
                });
                img.onerror = () => {
                    img.style.display = 'none';
                };
                card.appendChild(img);
            }

            const title = document.createElement('h3');
            title.textContent = product.name;
            card.appendChild(title);

            const desc = document.createElement('p');
            desc.textContent = product.description || product.category || '';
            card.appendChild(desc);

            const price = document.createElement('p');
            if (product.discountPercent > 0) {
                price.innerHTML = `<del>৳${product.originalPrice}</del> <strong>৳${product.price}</strong> (${product.discountPercent}% OFF)`;
            } else {
                price.textContent = '৳' + product.price;
            }
            card.appendChild(price);

            const btn = document.createElement('button');
            if (product.isOutOfStock) {
                btn.textContent = 'Stock Out';
                btn.disabled = true;
                btn.style.opacity = '0.6';
                btn.style.cursor = 'not-allowed';
            } else {
                btn.textContent = 'Add to Cart';
                btn.addEventListener('click', () => {
                    addCart(product.id);
                });
            }

            card.appendChild(btn);
            categoryGrid.appendChild(card);
        });

        container.appendChild(categoryGrid);
    });

    const shortcutContainer = document.getElementById('category-shortcuts');
    if (shortcutContainer) {
        shortcutContainer.innerHTML = '';

        Object.keys(groupedByCategory).forEach(categoryName => {
            const safeId = 'category-' + categoryName.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

            const catBtn = document.createElement('button');
            catBtn.type = 'button';
            catBtn.textContent = categoryName;

            catBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const targetEl = document.getElementById(safeId);
                if (targetEl) {
                    const topPos = targetEl.getBoundingClientRect().top + window.scrollY - 16;
                    window.scrollTo({
                        top: Math.max(0, topPos),
                        behavior: 'smooth'
                    });
                }
            });

            shortcutContainer.appendChild(catBtn);
        });
    }
} 

// ADD TO CART
function addCart(productId) {

    const product = products.find(
        p => p.id === productId || p.name === productId
    );

    if (!product) {
        alert('Product not found!');
        return;
    }

    const existing = cart.find(
        p => p.id === product.id
    );

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();

    alert(product.name + ' added to cart!');
}

// UPDATE CART

function updateCart() {

    const cartItems = document.getElementById('cart-items');
    const totalPrice = document.getElementById('total-price');

    cartItems.innerHTML = '';

    let total = 0;

    if (cart.length === 0) {
        cartItems.textContent = 'Your cart is empty.';
    }

    cart.forEach((item, index) => {

        const subtotal = item.price * item.quantity;
        total += subtotal;

        const div = document.createElement('div');
        div.className = 'cart-item'; 
          const serial = document.createElement('span');
    serial.textContent = (index + 1) + '. ';
    serial.className = 'cart-serial';
    div.appendChild(serial);

        const img = document.createElement('img');
        img.src = item.image || '';
        img.alt = item.name;
        img.className = 'cart-product-image';

        img.onerror = () => {
            img.style.display = 'none';
        };

        div.appendChild(img);

        const details = document.createElement('div');
        details.className = 'cart-details';

        const title = document.createElement('h3');
        title.textContent = item.name;
        details.appendChild(title);

        const price = document.createElement('p');
        price.textContent = 'Price: ৳' + item.price;
        details.appendChild(price);

        const controls = document.createElement('div');
        controls.className = 'cart-controls';

        const minus = document.createElement('button');
        minus.textContent = '-';
        minus.onclick = () => changeQty(index, -1);

        const qty = document.createElement('span');
        qty.textContent = item.quantity;

        const plus = document.createElement('button');
        plus.textContent = '+';
        plus.onclick = () => changeQty(index, 1);

controls.append(minus, qty, plus);

const remove = document.createElement('button');
remove.textContent = 'Remove';
remove.className = 'remove-button';
remove.onclick = () => removeCart(index);

controls.appendChild(remove);
details.appendChild(controls);

        const sub = document.createElement('p');
        sub.textContent = 'Subtotal: ৳' + subtotal;
        details.appendChild(sub);

        div.appendChild(details);
        cartItems.appendChild(div);
    });

    totalPrice.textContent = total;

const cartCount = document.getElementById('cartCount');

if (cartCount) {
    cartCount.textContent = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );
}
} 
function changeQty(index, amount) {

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();
}

function removeCart(index) {
    cart.splice(index, 1);
    updateCart();
}


async function checkout() {

    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const customerName = prompt('Enter customer name:');
    if (!customerName?.trim()) return;

    const phone = prompt('Enter phone number:');
    if (!phone?.trim()) return;

    const address = prompt('Enter delivery address:');
    if (!address?.trim()) return;

    // Calculate total price
    const totalAmount = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    // Create order
    const { data: orderData, error: orderError } =
        await supabase
        .from('Order')
        .insert([{
            "Customer name": customerName.trim(),
            "Phone": phone.trim(),
            "Address": address.trim(),
            "Total_amount": totalAmount,
            "Status": "Pending"
        }])
        .select()
        .single();

    if (orderError) {
        console.error(orderError);
        alert('Order failed: ' + orderError.message);
        return;
    }
const orderItemsPayload = cart.map(item => ({
        "Order_id": Number(orderData.id),
        "Product_id": Number(item.id),
        "Product Name": String(item.name || 'Unnamed Product'),
        "Quantity": Number(item.quantity) || 1,
        "Unit price": Number(item.price) || 0,
        "Subtotal": (Number(item.price) || 0) * (Number(item.quantity) || 1)
    }));

    const { error: itemsError } = await supabase
        .from('Order-items')
        .insert(orderItemsPayload);

    if (itemsError) {
        console.error('Order-items insert error:', itemsError);
        alert('Order saved (ID: ' + orderData.id + '), but items failed: ' + itemsError.message + ' | Details: ' + (itemsError.details || 'none'));
        return;
    } 
    alert(
        'Order created! ID: ' + orderData.id
    );

    cart = [];
    updateCart();
}

window.addCart = addCart;
window.changeQty = changeQty;
window.removeCart = removeCart;
window.checkout = checkout;
function openProductModal(productId) {
    const product = products.find(p => String(p.id) === String(productId));
    if (!product) return;

    const modal = document.getElementById('product-modal');
    if (!modal) return;

    const modalImg = document.getElementById('ee-modal-img');
    if (modalImg) {
        modalImg.src = product.image || '';
        modalImg.alt = product.name || 'Product Image';
        modalImg.style.display = product.image ? 'block' : 'none';
    }

    document.getElementById('ee-modal-title').textContent = product.name;
    document.getElementById('ee-modal-price').textContent = product.discountPercent > 0
        ? `৳${product.price} (${product.discountPercent}% OFF)`
        : `৳${product.price}`;
    document.getElementById('ee-modal-ingredients').textContent = product.ingredients || 'Not specified.';
    document.getElementById('ee-modal-benefits').textContent = product.benefits || 'Not specified.';

    modal.style.display = 'flex';
}

function closeProductModalBox() {
    const modal = document.getElementById('product-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function closeProductModal(event) {
    if (event.target && event.target.id === 'product-modal') {
        closeProductModalBox();
    }
}

window.openProductModal = openProductModal;
window.closeProductModalBox = closeProductModalBox;
window.closeProductModal = closeProductModal;
loadSupabaseProducts();
updateCart();
console.log("SCRIPT WORKING");

