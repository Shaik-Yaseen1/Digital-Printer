document.addEventListener('DOMContentLoaded', () => {
    const itemsBody = document.getElementById('itemsBody');
    const addItemBtn = document.getElementById('addItemBtn');
    const printBtn = document.getElementById('printBtn');
    const whatsappBtn = document.getElementById('whatsappBtn');
    const grandTotalEl = document.getElementById('grandTotal');

    // Utility: Format numbers as currency
    function formatCurrency(amount) {
        // Using ₹ (Rupee) assuming Indian locality or adjust as needed. 
        // fallback generic formatting
        return '₹' + parseFloat(amount || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // Update totals when inputs change
    function updateTotal() {
        let grandTotal = 0;
        const rows = itemsBody.querySelectorAll('tr');
        
        rows.forEach(row => {
            const priceInput = row.querySelector('.item-price');
            const qtyInput = row.querySelector('.item-qty');
            const totalCell = row.querySelector('.total-cell');
            
            const price = parseFloat(priceInput.value) || 0;
            const qty = parseFloat(qtyInput.value) || 0; 
            const total = price * qty;
            
            totalCell.textContent = formatCurrency(total);
            grandTotal += total;
        });
        
        grandTotalEl.textContent = formatCurrency(grandTotal);
    }

    // Construct a new row dynamically
    function createRow() {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <input type="text" class="item-desc" placeholder="Enter item">
            </td>
            <td>
                <input type="number" class="item-price" min="0" step="0.01" placeholder="0.00">
            </td>
            <td>
                <input type="number" class="item-qty" min="1" step="0.5" value="1">
            </td>
            <td class="total-cell">
                ${formatCurrency(0)}
            </td>
            <td class="col-action no-print">
                <button class="icon-btn remove-btn" title="Remove Item">&times;</button>
            </td>
        `;

        const priceInput = tr.querySelector('.item-price');
        const qtyInput = tr.querySelector('.item-qty');
        const removeBtn = tr.querySelector('.remove-btn');

        // Listen for calculate triggers
        priceInput.addEventListener('input', updateTotal);
        qtyInput.addEventListener('input', updateTotal);

        // Delete row
        removeBtn.addEventListener('click', () => {
            tr.remove();
            updateTotal();
            // Always keep at least one row
            if (itemsBody.children.length === 0) {
                createRow(); 
            }
        });

        itemsBody.appendChild(tr);
        updateTotal();
    }

    // Add Item btn listener
    addItemBtn.addEventListener('click', createRow);

    // Print btn listener
    printBtn.addEventListener('click', () => {
        window.print();
    });

    // WhatsApp btn listener
    whatsappBtn.addEventListener('click', () => {
        let phone = document.getElementById('customerPhone').value.trim();
        if (!phone) {
            alert('Please enter a customer WhatsApp number.');
            return;
        }

        // Clean phone number (remove spaces, dashes)
        phone = phone.replace(/[\s-]/g, '');

        const shopName = document.getElementById('shopName').value.trim() || 'Shop';
        const date = document.getElementById('invoiceDate').value;
        const total = grandTotalEl.textContent;

        let message = `*Invoice from ${shopName}*\nDate: ${date}\n\n*Items:*\n`;
        
        let hasItems = false;
        const rows = itemsBody.querySelectorAll('tr');
        rows.forEach(row => {
            const desc = row.querySelector('.item-desc').value.trim();
            const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
            const price = parseFloat(row.querySelector('.item-price').value) || 0;
            const rowTotal = row.querySelector('.total-cell').textContent.trim();
            
            if (desc) {
                hasItems = true;
                message += `- ${desc} (Qty: ${qty} x ${price.toFixed(2)}) = *${rowTotal}*\n`;
            }
        });

        if (!hasItems) {
            message += `- No items added\n`;
        }

        message += `\n*Grand Total: ${total}*\n\nThank you for visiting!`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${phone}?text=${encodedMessage}`;
        window.open(whatsappUrl, '_blank');
    });

    // Set today's date cleanly by default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('invoiceDate').value = today;

    // Expand textareas automatically based on content
    document.querySelectorAll('textarea').forEach(textarea => {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });
    });

    // Initialize with one empty row
    createRow();
});
