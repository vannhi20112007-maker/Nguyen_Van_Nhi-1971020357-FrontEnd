/*=========================================
        COFFEE HOUSE MANAGER - SCRIPT.JS
=========================================*/

// ⚠️ BƯỚC CẦN LÀM: Hãy thay liên kết dưới đây bằng đường dẫn MockAPI chính chủ của bạn
const API_URL = "https://6a4d3bb8e1cf82a4a17e3d38.mockapi.io/products"; 
let currentId = null;

// Mảng chứa dữ liệu của 10 sản phẩm mẫu chuẩn menu kèm ảnh sắc nét
const SAMPLE_PRODUCTS = [
    { id: "1", name: "Cà Phê Sữa Đá", price: 35000, category: "Cà phê", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400" },
    { id: "2", name: "Bạc Xỉu", price: 39000, category: "Cà phê", image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400" },
    { id: "3", name: "Cappuccino", price: 45000, category: "Cà phê", image: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=400" },
    { id: "4", name: "Trà Đào Cam Sả", price: 49000, category: "Trà", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400" },
    { id: "5", name: "Trà Vải Sen", price: 45000, category: "Trà", image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400" },
    { id: "6", name: "Sinh Tố Bơ Xiêm", price: 55000, category: "Sinh tố", image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400" },
    { id: "7", name: "Sinh Tố Xoài Nhiệt Đới", price: 52000, category: "Sinh tố", image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400" },
    { id: "8", name: "Bánh Tiramisu", price: 42000, category: "Bánh ngọt", image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400" },
    { id: "9", name: "Bánh Sừng Bò (Croissant)", price: 30000, category: "Bánh ngọt", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400" },
    { id: "10", name: "Cheesecake Chanh Dây", price: 45000, category: "Bánh ngọt", image: "https://images.unsplash.com/photo-1524351199679-46cddf530c04?w=400" }
];

window.onload = function () {
    getProducts();
    initEvents();
};

function initEvents() {
    // Sự kiện bấm nút làm mới form
    document.getElementById("resetBtn").onclick = function () {
        resetForm();
    };

    // Sự kiện bấm nút Tìm kiếm
    document.getElementById("searchBtn").onclick = function () {
        searchProducts();
    };

    // Nhấn phím Enter trên ô tìm kiếm để thực hiện tìm nhanh
    document.getElementById("search").onkeyup = function (e) {
        if (e.key === "Enter") searchProducts();
    };

    // Khớp lệnh với nút "Đẩy 10 món mẫu lên Cloud" trong file nhi beo.html của bạn
    document.getElementById("syncBtn").onclick = function() {
        seedSampleDataToCloud();
    };
}

//================ 1. LẤY SẢN PHẨM (READ) ===================
async function getProducts() {
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`Lỗi kết nối: ${response.status}`);
        }
        
        const products = await response.json();
        
        // Cơ chế dự phòng thông minh: Nếu API trống, tự lấy 10 món mẫu hiển thị luôn
        if (products.length === 0) {
            renderProducts(SAMPLE_PRODUCTS);
        } else {
            renderProducts(products);
        }
    }
    catch (error) {
        console.warn("Không kết nối được MockAPI, kích hoạt chế độ dự phòng Offline:", error.message);
        // THAY VÌ HIỆN POPUP LỖI: Giao diện sẽ tự động chuyển sang hiển thị mượt mà 10 món mẫu offline
        renderProducts(SAMPLE_PRODUCTS);
    }
}

//================ 2. HIỂN THỊ LÊN BẢNG (RENDER) =============
function renderProducts(products) {
    const table = document.getElementById("productTable");
    if (!table) return;

    table.innerHTML = "";
    let rowsHtml = "";

    products.forEach(product => {
        rowsHtml += `
        <tr>
            <td><strong>${product.id}</strong></td>
            <td>
                <img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px; border: 1px solid #dee2e6;">
            </td>
            <td class="text-start fw-semibold">${product.name}</td>
            <td class="text-danger fw-bold">${Number(product.price).toLocaleString()} đ</td>
            <td><span class="badge bg-secondary" style="font-size: 0.85rem;">${product.category}</span></td>
            <td>
                <button class="btn btn-warning btn-sm me-1" onclick="editProduct('${product.id}')">
                    <i class="bi bi-pencil-square"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteProduct('${product.id}')">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
        `;
    });

    table.innerHTML = rowsHtml;
}

//================ 3. THÊM MỚI (CREATE) =================
document.getElementById("addBtn").onclick = async function () {
    if (!validateProduct()) return;

    const product = {
        name: document.getElementById("name").value.trim(),
        price: Number(document.getElementById("price").value),
        category: document.getElementById("category").value,
        image: document.getElementById("image").value.trim()
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product)
        });

        if (!response.ok) throw new Error("Lỗi máy chủ");
        alert("Thêm sản phẩm thành công!");
        resetForm();
        getProducts();
    }
    catch (error) {
        alert("Lỗi kết nối MockAPI! Không thể lưu sản phẩm lên hệ thống đám mây.");
    }
}

//================ 4. SỬA SẢN PHẨM (LẤY CHI TIẾT) =============
async function editProduct(id) {
    currentId = id;
    let targetProduct = SAMPLE_PRODUCTS.find(p => p.id == id);

    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (response.ok) {
            targetProduct = await response.json();
        }
    } catch (e) {
        console.log("Xem chi tiết ở trạng thái Offline.");
    }

    if (targetProduct) {
        document.getElementById("name").value = targetProduct.name;
        document.getElementById("price").value = targetProduct.price;
        document.getElementById("category").value = targetProduct.category;
        document.getElementById("image").value = targetProduct.image;
        document.getElementById("manager").scrollIntoView({ behavior: 'smooth' });
    }
}

//================ 5. CẬP NHẬT (UPDATE) =====================
document.getElementById("updateBtn").onclick = async function () {
    if (currentId == null) { alert("Vui lòng click nút Sửa (icon bút) của sản phẩm ở bảng dưới trước!"); return; }
    if (!validateProduct()) return;

    const product = {
        name: document.getElementById("name").value.trim(),
        price: Number(document.getElementById("price").value),
        category: document.getElementById("category").value,
        image: document.getElementById("image").value.trim()
    };

    try {
        const response = await fetch(`${API_URL}/${currentId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product)
        });

        if (!response.ok) throw new Error("Cập nhật thất bại");
        alert("Cập nhật thông tin thành công!");
        resetForm();
        getProducts();
    }
    catch (error) {
        alert("Không thể lưu thông tin cập nhật lên MockAPI Cloud.");
    }
}

//================ 6. XÓA (DELETE) ==========================
async function deleteProduct(id) {
    if (!confirm("Bạn chắc chắn muốn xóa món này ra khỏi danh sách?")) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Xóa thất bại");
        alert("Đã xóa sản phẩm thành công!");
        if (currentId === id) resetForm();
        getProducts();
    }
    catch (error) {
        alert("Lỗi! Không thể thực thi yêu cầu xóa trên MockAPI.");
    }
}

//================ 7. TÌM KIẾM (FILTER) =====================
async function searchProducts() {
    const keyword = document.getElementById("search").value.trim().toLowerCase();
    
    if (keyword === "") {
        getProducts();
        return;
    }

    try {
        const response = await fetch(`${API_URL}?name=${encodeURIComponent(keyword)}`);
        if (response.ok) {
            const data = await response.json();
            renderProducts(data);
            return;
        }
    } catch (e) {}

    // Tìm kiếm cục bộ (Offline) bằng mảng mẫu nếu API lỗi kết nối
    const filtered = SAMPLE_PRODUCTS.filter(p => p.name.toLowerCase().includes(keyword));
    renderProducts(filtered);
}

//================ BỘ TRỢ GIÚP KIỂM TRA FORM ===============
function validateProduct() {
    let name = document.getElementById("name").value.trim();
    let price = document.getElementById("price").value.trim();
    let category = document.getElementById("category").value;
    let image = document.getElementById("image").value.trim();

    if (name === "" || name.length < 3) { alert("Tên sản phẩm phải từ 3 ký tự trở lên!"); return false; }
    if (price === "" || Number(price) <= 0) { alert("Giá bán phải là số lớn hơn 0!"); return false; }
    if (category === "") { alert("Vui lòng chọn danh mục cho sản phẩm!"); return false; }
    if (image === "") { alert("Vui lòng nhập đường dẫn hình ảnh!"); return false; }
    return true;
}

function resetForm() {
    document.getElementById("name").value = "";
    document.getElementById("price").value = "";
    document.getElementById("category").value = "";
    document.getElementById("image").value = "";
    currentId = null;
}

//================ 8. ĐỒNG BỘ TỰ ĐỘNG 10 MÓN LÊN CLOUD ===========
async function seedSampleDataToCloud() {
    alert("Hệ thống sẽ tiến hành gửi tự động 10 món mẫu lên tài khoản MockAPI của bạn. Hãy đợi trong giây lát đến khi có thông báo hoàn tất!");
    
    try {
        for (const item of SAMPLE_PRODUCTS) {
            const cleanData = { name: item.name, price: item.price, category: item.category, image: item.image };
            await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(cleanData)
            });
        }
        alert("Đồng bộ dữ liệu thành công! Giờ đây 10 món mẫu đã được lưu chính thức trên MockAPI Cloud của bạn.");
        getProducts();
    } catch (error) {
        alert("Đồng bộ thất bại! Hãy kiểm tra lại xem biến 'API_URL' ở dòng đầu tiên của file script.js đã được thay bằng link MockAPI thật của bạn chưa.");
    }
}