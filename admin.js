
// =====================================
// DATA PRODUK DAN PESANAN
// =====================================

const defaultProducts = [
    { code: "AT01", name: "Pulpen", price: 3000, stock: 50 },
    { code: "AT02", name: "Buku", price: 6000, stock: 30 },
    { code: "AT03", name: "Map", price: 2000, stock: 40 }
];

let products = JSON.parse(localStorage.getItem("koperasiProducts")) || defaultProducts;
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let editCode = null;

function saveProducts() {
    localStorage.setItem("koperasiProducts", JSON.stringify(products));
}

function saveOrders() {
    localStorage.setItem("orders", JSON.stringify(orders));
}

function rupiah(value) {
    return "Rp" + Number(value).toLocaleString("id-ID");
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function itemCount(order) {
    return (order.items || []).reduce(
        (sum, item) => sum + Number(item.qty || 0), 0
    );
}

// =====================================
// NAVIGASI HALAMAN
// =====================================

function showPage(pageId, button) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const target = document.getElementById(pageId);

    if (target) target.classList.add("active");

    document.querySelectorAll(".menu-item").forEach(item => {
        item.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    } else {
        document.querySelectorAll(".menu-item").forEach(item => {
            if (item.getAttribute("onclick")?.includes(pageId)) {
                item.classList.add("active");
            }
        });
    }

    if (window.innerWidth <= 650) {
        document.getElementById("sidebar").classList.remove("mobile-open");
    }
}

// =====================================
// SIDEBAR
// =====================================

function toggleSidebar() {
    const sidebar = document.getElementById("sidebar");

    if (window.innerWidth <= 650) {
        sidebar.classList.toggle("mobile-open");
    } else {
        sidebar.classList.toggle("closed");
        document.querySelector(".main").classList.toggle("expanded");
    }
}

// =====================================
// DASHBOARD
// =====================================

function renderDashboard() {
    const customers = [...new Set(orders.map(order => order.name))];

    const revenue = orders.reduce(
        (sum, order) => sum + Number(order.total || 0), 0
    );

    document.getElementById("statProducts").innerText = products.length;
    document.getElementById("statOrders").innerText = orders.length;
    document.getElementById("statCustomers").innerText = customers.length;
    document.getElementById("statRevenue").innerText = rupiah(revenue);

    document.getElementById("today").innerText =
        new Date().toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    const recent = [...orders].reverse().slice(0, 5);
    const table = document.getElementById("recentOrders");

    if (recent.length === 0) {
        table.innerHTML = `<tr><td colspan="4" class="empty">
            Belum ada pesanan.
        </td></tr>`;
        return;
    }

    table.innerHTML = recent.map(order => `
        <tr>
            <td>#${safe(String(order.id).slice(-6))}</td>
            <td>${safe(order.name)}</td>
            <td>${itemCount(order)} barang</td>
            <td>${rupiah(order.total)}</td>
        </tr>
    `).join("");
}

// =====================================
// PRODUK DAN INVENTORI
// =====================================

function renderProducts() {
    const keyword = (
        document.getElementById("productSearch")?.value || ""
    ).toLowerCase();

    const filtered = products.filter(product =>
        product.name.toLowerCase().includes(keyword) ||
        product.code.toLowerCase().includes(keyword)
    );

    const table = document.getElementById("productTable");

    if (filtered.length === 0) {
        table.innerHTML = `<tr><td colspan="5" class="empty">
            Produk tidak ditemukan.
        </td></tr>`;
        return;
    }

    table.innerHTML = filtered.map(product => `
        <tr>
            <td>${safe(product.code)}</td>
            <td>${safe(product.name)}</td>
            <td>${rupiah(product.price)}</td>
            <td>${product.stock}</td>
            <td>
                <button class="edit-btn"
                    onclick="editProduct('${safe(product.code)}')">
                    Edit
                </button>
                <button class="delete-btn"
                    onclick="deleteProduct('${safe(product.code)}')">
                    Hapus
                </button>
            </td>
        </tr>
    `).join("");
}

// MEMBUKA FORM PRODUK

function openProductForm() {
    editCode = null;

    document.getElementById("productForm").reset();
    document.getElementById("inputCode").disabled = false;
    document.getElementById("modalTitle").innerText = "Tambah Produk";
    document.getElementById("productModal").classList.add("show");
}

// MENUTUP FORM

function closeProductForm() {
    document.getElementById("productModal").classList.remove("show");
}

// MENYIMPAN PRODUK

document.getElementById("productForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const code = document.getElementById("inputCode")
        .value.trim().toUpperCase();

    const name = document.getElementById("inputName")
        .value.trim();

    const price = Number(document.getElementById("inputPrice").value);
    const stock = Number(document.getElementById("inputStock").value);

    if (!code || !name || !Number.isInteger(price) ||
        price < 1 || !Number.isInteger(stock) || stock < 0) {
        alert("Periksa kembali data produk!");
        return;
    }

    if (editCode === null) {
        if (products.some(product => product.code === code)) {
            alert("Kode produk sudah digunakan!");
            return;
        }

        products.push({ code, name, price, stock });
        alert("Produk berhasil ditambahkan!");
    } else {
        const product = products.find(item => item.code === editCode);

        if (!product) return;

        product.name = name;
        product.price = price;
        product.stock = stock;

        alert("Produk berhasil diperbarui!");
    }

    saveProducts();
    renderProducts();
    renderDashboard();
    closeProductForm();
});

// EDIT PRODUK

function editProduct(code) {
    const product = products.find(item => item.code === code);

    if (!product) return;

    editCode = code;

    document.getElementById("modalTitle").innerText = "Edit Produk";
    document.getElementById("inputCode").value = product.code;
    document.getElementById("inputCode").disabled = true;
    document.getElementById("inputName").value = product.name;
    document.getElementById("inputPrice").value = product.price;
    document.getElementById("inputStock").value = product.stock;

    document.getElementById("productModal").classList.add("show");
}

// HAPUS PRODUK

function deleteProduct(code) {
    if (!confirm("Yakin ingin menghapus produk ini?")) return;

    products = products.filter(product => product.code !== code);

    saveProducts();
    renderProducts();
    renderDashboard();
}

// =====================================
// TRANSAKSI DAN PESANAN
// =====================================

function renderOrders(keyword = "") {
    const table = document.getElementById("orderTable");

    const filtered = [...orders].filter(order =>
        String(order.name).toLowerCase().includes(keyword.toLowerCase()) ||
        String(order.id).includes(keyword)
    );

    if (filtered.length === 0) {
        table.innerHTML = `<tr><td colspan="6" class="empty">
            Belum ada pesanan.
        </td></tr>`;
        return;
    }

    table.innerHTML = filtered.map(order => `
        <tr>
            <td>#${safe(String(order.id).slice(-6))}</td>
            <td>${safe(order.name)}</td>
            <td>${(order.items || []).map(item =>
                safe(item.name) + " (" + item.qty + ")"
            ).join(", ")}</td>
            <td>${itemCount(order)}</td>
            <td>${rupiah(order.total)}</td>
            <td>
                <button class="edit-btn"
                    onclick="editOrder(${Number(order.id)})">
                    Edit
                </button>
                <button class="delete-btn"
                    onclick="deleteOrder(${Number(order.id)})">
                    Batal
                </button>
            </td>
        </tr>
    `).join("");
}

// EDIT PESANAN

function editOrder(id) {
    const order = orders.find(item => item.id === id);

    if (!order) return;

    if (!order.items || order.items.length !== 1) {
        alert("Demo edit saat ini hanya mendukung pesanan satu jenis barang.");
        return;
    }

    const item = order.items[0];

    const answer = prompt(
        "Masukkan jumlah baru untuk " + item.name,
        item.qty
    );

    if (answer === null) return;

    const qty = Number(answer);

    if (!Number.isInteger(qty) || qty < 1) {
        alert("Jumlah harus minimal 1!");
        return;
    }

    item.qty = qty;
    order.total = item.price * qty;

    saveOrders();
    refreshAll();

    alert("Pesanan berhasil diperbarui!");
}

// MEMBATALKAN PESANAN

function deleteOrder(id) {
    if (!confirm("Yakin ingin membatalkan pesanan ini?")) return;

    orders = orders.filter(order => order.id !== id);

    saveOrders();
    refreshAll();

    alert("Pesanan berhasil dibatalkan!");
}

// =====================================
// DATA PELANGGAN
// =====================================

function renderCustomers() {
    const customers = {};

    orders.forEach(order => {
        if (!customers[order.name]) {
            customers[order.name] = {
                count: 0,
                total: 0
            };
        }

        customers[order.name].count++;
        customers[order.name].total += Number(order.total || 0);
    });

    const table = document.getElementById("customerTable");
    const names = Object.keys(customers);

    if (names.length === 0) {
        table.innerHTML = `<tr><td colspan="4" class="empty">
            Belum ada pelanggan.
        </td></tr>`;
        return;
    }

    table.innerHTML = names.map((name, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${safe(name)}</td>
            <td>${customers[name].count}</td>
            <td>${rupiah(customers[name].total)}</td>
        </tr>
    `).join("");
}

// =====================================
// LAPORAN DAN PEMBUKUAN
// =====================================

function renderReports() {
    const totalItems = orders.reduce(
        (sum, order) => sum + itemCount(order), 0
    );

    const revenue = orders.reduce(
        (sum, order) => sum + Number(order.total || 0), 0
    );

    document.getElementById("reportOrders").innerText = orders.length;
    document.getElementById("reportItems").innerText = totalItems;
    document.getElementById("reportRevenue").innerText = rupiah(revenue);

    const summary = {};

    orders.forEach(order => {
        (order.items || []).forEach(item => {
            if (!summary[item.name]) {
                summary[item.name] = {
                    qty: 0,
                    total: 0
                };
            }

            summary[item.name].qty += Number(item.qty);
            summary[item.name].total +=
                Number(item.qty) * Number(item.price);
        });
    });

    const table = document.getElementById("reportTable");

    if (Object.keys(summary).length === 0) {
        table.innerHTML = `<tr><td colspan="3" class="empty">
            Belum ada data penjualan.
        </td></tr>`;
        return;
    }

    table.innerHTML = Object.entries(summary).map(([name, data]) => `
        <tr>
            <td>${safe(name)}</td>
            <td>${data.qty}</td>
            <td>${rupiah(data.total)}</td>
        </tr>
    `).join("");
}

// =====================================
// PENCARIAN GLOBAL
// =====================================

function globalSearch(value) {
    const activePage = document.querySelector(".page.active");

    if (!activePage) return;

    if (activePage.id === "produk") {
        document.getElementById("productSearch").value = value;
        renderProducts();
    } else if (activePage.id === "pesanan") {
        renderOrders(value);
    }
}

// =====================================
// MEMPERBARUI SEMUA DATA
// =====================================

function refreshAll() {
    renderDashboard();
    renderProducts();
    renderOrders();
    renderCustomers();
    renderReports();
}

// JALANKAN APLIKASI

saveProducts();
refreshAll();
