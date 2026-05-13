import { useEffect, useState } from "react"
import axios from "axios"

const API_URL = "https://web-store-qjw3.onrender.com"
const WHATSAPP_NUMBER = "573022241453"

async function uploadImageToCloudinary(file) {
  const formData = new FormData()
  formData.append("image", file)

  const response = await axios.post(`${API_URL}/api/upload`, formData)

  return response.data.imageUrl
}

function getNumericPrice(priceText) {
  return Number(priceText.replace(/\D/g, ""))
}

function finalPrice(product) {
  const discount = Number(product.discount || 0)
  return Math.round(product.value - product.value * (discount / 100))
}

function normalizeProduct(product) {
  return {
    ...product,
    images: product.images || [product.image],
    image: product.image || product.images?.[0],
    sizeStock: product.sizeStock || { Única: 5 },
    discount: product.discount || 0,
  }
}

function parseSizes(text) {
  const result = {}

  text.split(",").forEach((item) => {
    const [size, qty] = item.split(":")

    if (size && qty) {
      result[size.trim()] = Number(qty.trim())
    }
  })

  return result
}

function sizesToText(sizeStock) {
  return Object.entries(sizeStock || {})
    .map(([size, qty]) => `${size}:${qty}`)
    .join(", ")
}

const defaultProducts = [
  {
    id: 1,
    name: "Vestido Aurora",
    price: "$149.000 COP",
    value: 149000,
    discount: 10,
    type: "ropa",
    category: "Vestidos",
    sizeStock: { XS: 2, S: 4, M: 3, L: 1 },
    images: [
      "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=1200",
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=1200",
    ],
  },
  {
    id: 2,
    name: "Top Satinado Beige",
    price: "$89.000 COP",
    value: 89000,
    discount: 0,
    type: "ropa",
    category: "Tops",
    sizeStock: { S: 5, M: 4, L: 2 },
    images: [
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1200",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1200",
    ],
  },
  {
    id: 3,
    name: "Jeans Vintage Blue",
    price: "$159.000 COP",
    value: 159000,
    discount: 15,
    type: "ropa",
    category: "Jeans",
    sizeStock: { 6: 2, 8: 3, 10: 2, 12: 1 },
    images: [
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1200",
      "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=1200",
    ],
  },
  {
    id: 4,
    name: "Conjunto Ivory",
    price: "$189.000 COP",
    value: 189000,
    discount: 0,
    type: "ropa",
    category: "Conjuntos",
    sizeStock: { S: 3, M: 4, L: 2 },
    images: [
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=1200",
    ],
  },
  {
    id: 5,
    name: "Bolso Vintage Cream",
    price: "$119.000 COP",
    value: 119000,
    discount: 5,
    type: "accesorios",
    category: "Bolsos",
    sizeStock: { Única: 6 },
    images: [
      "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?q=80&w=1200",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1200",
    ],
  },
  {
    id: 6,
    name: "Collar Golden Muse",
    price: "$69.000 COP",
    value: 69000,
    discount: 0,
    type: "accesorios",
    category: "Collares",
    sizeStock: { Única: 10 },
    images: [
      "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1200",
    ],
  },
  {
    id: 7,
    name: "Aretes Moonlight",
    price: "$55.000 COP",
    value: 55000,
    discount: 20,
    type: "accesorios",
    category: "Aretes",
    sizeStock: { Única: 12 },
    images: [
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?q=80&w=1200",
    ],
  },
  {
    id: 8,
    name: "Gafas Retro Brown",
    price: "$95.000 COP",
    value: 95000,
    discount: 0,
    type: "accesorios",
    category: "Gafas",
    sizeStock: { Única: 7 },
    images: [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=1200",
    ],
  },
].map(normalizeProduct)

function App() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("say_products")
    return saved ? JSON.parse(saved).map(normalizeProduct) : defaultProducts
  })

  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [activeType, setActiveType] = useState("todos")
  const [cartToast, setCartToast] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    localStorage.setItem("say_products", JSON.stringify(products))
  }, [products])

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 1200)

    return () => clearTimeout(timer)
  }, [])

  const filteredProducts = products.filter((product) => {
    return activeType === "todos" || product.type === activeType
  })

  function addToCart(product, size, quantity) {
    const stock = product.sizeStock[size]

    if (!size) {
      alert("Selecciona una talla")
      return
    }

    if (stock <= 0) {
      alert("Esta talla está agotada")
      return
    }

    if (quantity > stock) {
      alert("No hay suficientes unidades disponibles")
      return
    }

    const item = {
      ...product,
      cartId: Date.now(),
      productId: product.id,
      selectedSize: size,
      quantity,
      finalValue: finalPrice(product),
    }

    setCart([...cart, item])

    setProducts(
      products.map((p) => {
        if (p.id === product.id) {
          return {
            ...p,
            sizeStock: {
              ...p.sizeStock,
              [size]: p.sizeStock[size] - quantity,
            },
          }
        }

        return p
      })
    )

    setCartToast({
      name: product.name,
      image: product.images[0],
    })

    setTimeout(() => {
      setCartToast(null)
    }, 2200)
  }

  function removeFromCart(index) {
    const item = cart[index]
    const updatedCart = [...cart]

    updatedCart.splice(index, 1)
    setCart(updatedCart)

    setProducts(
      products.map((p) => {
        if (p.id === item.productId) {
          return {
            ...p,
            sizeStock: {
              ...p.sizeStock,
              [item.selectedSize]:
                (p.sizeStock[item.selectedSize] || 0) + item.quantity,
            },
          }
        }

        return p
      })
    )
  }

  function removeProduct(id) {
    setProducts(products.filter((product) => product.id !== id))
  }

  function editProduct(id, updatedProduct) {
    setProducts(
      products.map((product) =>
        product.id === id
          ? normalizeProduct({ ...product, ...updatedProduct })
          : product
      )
    )
  }

  function createProduct(product) {
    setProducts([normalizeProduct(product), ...products])
  }

  function resetProducts() {
    localStorage.removeItem("say_products")
    setProducts(defaultProducts)
    setCart([])
  }

  function finalizePurchase() {
    if (cart.length === 0) {
      alert("Tu carrito está vacío")
      return
    }

    let message = "Hola SAY 💌%0AQuiero pedir:%0A%0A"

    cart.forEach((item) => {
      message += `• ${item.name}%0A`
      message += `Talla: ${item.selectedSize}%0A`
      message += `Cantidad: ${item.quantity}%0A`
      message += `Precio: $${(
        item.finalValue * item.quantity
      ).toLocaleString()} COP%0A%0A`
    })

    const total = cart.reduce(
      (acc, item) => acc + item.finalValue * item.quantity,
      0
    )

    message += `Total: $${total.toLocaleString()} COP ✨`

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank")
  }

  if (loading) {
    return <Loader />
  }

  return (
    <div style={pageStyle}>
      <TopBanner />

      <Navbar
        cartCount={cart.length}
        openCart={() => setCartOpen(true)}
        isAdmin={isAdmin}
        openLogin={() => setLoginOpen(true)}
        logout={() => setIsAdmin(false)}
      />

      {cartOpen && (
        <Cart
          cart={cart}
          closeCart={() => setCartOpen(false)}
          removeFromCart={removeFromCart}
          finalizePurchase={finalizePurchase}
        />
      )}

      {loginOpen && (
        <LoginModal
          closeLogin={() => setLoginOpen(false)}
          login={() => setIsAdmin(true)}
        />
      )}

      {createOpen && (
        <CreateProductModal
          closeModal={() => setCreateOpen(false)}
          createProduct={createProduct}
        />
      )}

      <section style={heroStyle}>
        <h1 style={logoStyle}>SAY</h1>

        <p style={subtitleStyle}>La Tienda Favorita de las Girls🛍️</p>

        <div style={heroButtonsStyle}>
          <button
            onClick={() => setActiveType("todos")}
            style={activeType === "todos" ? heroButtonActive : heroButton}
          >
            Todo
          </button>

          <button
            onClick={() => setActiveType("ropa")}
            style={activeType === "ropa" ? heroButtonActive : heroButton}
          >
            Ropa
          </button>

          <button
            onClick={() => setActiveType("accesorios")}
            style={activeType === "accesorios" ? heroButtonActive : heroButton}
          >
            Accesorios
          </button>
        </div>

        {isAdmin && (
          <div style={adminActionsStyle}>
            <button onClick={() => setCreateOpen(true)} style={adminButton}>
              + Agregar producto
            </button>

            <button onClick={resetProducts} style={deleteButton}>
              Reiniciar catálogo
            </button>
          </div>
        )}
      </section>

      <section style={gridStyle}>
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            addToCart={addToCart}
            isAdmin={isAdmin}
            removeProduct={() => removeProduct(product.id)}
            editProduct={editProduct}
          />
        ))}
      </section>

      {cartToast && <CartToast product={cartToast} />}

      <WhatsApp />
    </div>
  )
}

function Loader() {
  return (
    <div style={loaderStyle}>
      <h1 style={loaderLogoStyle}>SAY</h1>
      <p style={loaderTextStyle}>preparando el drop...</p>
    </div>
  )
}

function TopBanner() {
  return (
    <div style={topBannerStyle}>
      <span>Envíos Nacionales ✨</span>
      <span>Nuevos Drops Cada Semana 🤎</span>
      <span>Piezas Seleccionadas Para Girls con Estilo</span>
    </div>
  )
}

function Navbar({ cartCount, openCart, isAdmin, openLogin, logout }) {
  return (
    <nav style={navbarStyle}>
      <button
        onClick={isAdmin ? logout : openLogin}
        style={navLogoButtonStyle}
      >
        SAY
      </button>

      <button onClick={openCart} style={cartButton}>
        🛒 {cartCount}
      </button>
    </nav>
  )
}

function ProductCard({ product, addToCart, isAdmin, removeProduct, editProduct }) {
  const [editing, setEditing] = useState(false)
  const [mainImage, setMainImage] = useState(product.images[0])
  const [selectedSize, setSelectedSize] = useState(
    Object.keys(product.sizeStock)[0]
  )
  const [quantity, setQuantity] = useState(1)

  const [newName, setNewName] = useState(product.name)
  const [newPrice, setNewPrice] = useState(product.price)
  const [newType, setNewType] = useState(product.type)
  const [newCategory, setNewCategory] = useState(product.category)
  const [newDiscount, setNewDiscount] = useState(product.discount)
  const [newImages, setNewImages] = useState(product.images)
  const [newSizeStock, setNewSizeStock] = useState(
    sizesToText(product.sizeStock)
  )
  const [uploading, setUploading] = useState(false)

  const currentStock = product.sizeStock[selectedSize] || 0
  const hasDiscount = Number(product.discount) > 0
  const soldOut = currentStock <= 0
  const lowStock = currentStock > 0 && currentStock <= 2

  async function handleGalleryUpload(e) {
    const files = Array.from(e.target.files)

    if (!files.length) return

    try {
      setUploading(true)

      const uploaded = []

      for (const file of files) {
        const url = await uploadImageToCloudinary(file)
        uploaded.push(url)
      }

      setNewImages([...newImages, ...uploaded])
      setMainImage(uploaded[0])
    } catch (error) {
      console.log(error)
      alert("Error subiendo imágenes")
    } finally {
      setUploading(false)
    }
  }

  function saveChanges() {
    editProduct(product.id, {
      name: newName,
      price: newPrice,
      value: getNumericPrice(newPrice),
      type: newType,
      category: newCategory,
      discount: Number(newDiscount),
      images: newImages,
      image: newImages[0],
      sizeStock: parseSizes(newSizeStock),
    })

    setEditing(false)
  }

  function handleMouseEnter() {
    if (!editing && product.images.length > 1) {
      setMainImage(product.images[1])
    }
  }

  function handleMouseLeave() {
    if (!editing) {
      setMainImage(product.images[0])
    }
  }

  return (
    <div
      style={cardStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div style={imageWrapStyle}>
        <img src={mainImage} alt={product.name} style={productImageStyle} />

        {lowStock && !editing && (
          <span style={lowStockBadgeStyle}>Últimas unidades</span>
        )}

        {hasDiscount && !editing && (
          <span style={floatingDiscountStyle}>-{product.discount}%</span>
        )}
      </div>

      <div style={galleryStyle}>
        {product.images.map((img, index) => (
          <button
            key={index}
            onClick={() => setMainImage(img)}
            style={thumbButtonStyle}
          >
            <img src={img} alt="mini" style={thumbStyle} />
          </button>
        ))}
      </div>

      <div style={{ padding: "20px" }}>
        {!editing ? (
          <>
            <h2 style={productTitleStyle}>{product.name}</h2>

            {hasDiscount ? (
              <div>
                <p style={oldPriceStyle}>{product.price}</p>

                <p style={priceStyle}>
                  ${finalPrice(product).toLocaleString()} COP
                </p>
              </div>
            ) : (
              <p style={priceStyle}>{product.price}</p>
            )}

            <p style={categoryTextStyle}>
              {product.type} · {product.category}
            </p>

            <select
              value={selectedSize}
              onChange={(e) => {
                setSelectedSize(e.target.value)
                setQuantity(1)
              }}
              style={selectStyle}
            >
              {Object.entries(product.sizeStock).map(([size, stock]) => (
                <option key={size} value={size}>
                  {size} · {stock} disponibles
                </option>
              ))}
            </select>

            <div style={quantityBoxStyle}>
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={qtyButtonStyle}
                disabled={soldOut}
              >
                -
              </button>

              <span>{soldOut ? "Agotado" : quantity}</span>

              <button
                onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                style={qtyButtonStyle}
                disabled={soldOut}
              >
                +
              </button>
            </div>
          </>
        ) : (
          <>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nombre"
              style={inputStyle}
            />

            <input
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Precio visible"
              style={inputStyle}
            />

            <input
              type="number"
              value={newDiscount}
              onChange={(e) => setNewDiscount(e.target.value)}
              placeholder="Descuento %"
              style={inputStyle}
            />

            <input
              value={newSizeStock}
              onChange={(e) => setNewSizeStock(e.target.value)}
              placeholder="Tallas/stock. Ej: S:3, M:2, L:1"
              style={inputStyle}
            />

            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              style={inputStyle}
            >
              <option value="ropa">Ropa mujer</option>
              <option value="accesorios">Accesorios mujer</option>
            </select>

            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Categoría"
              style={inputStyle}
            />

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryUpload}
              style={inputStyle}
            />

            {uploading && <p style={uploadingText}>Subiendo imágenes...</p>}
          </>
        )}

        {!isAdmin ? (
          <button
            onClick={() => addToCart(product, selectedSize, quantity)}
            style={soldOut ? disabledButton : mainButton}
            disabled={soldOut}
          >
            {soldOut ? "Agotado" : "Agregar al carrito"}
          </button>
        ) : (
          <>
            {!editing ? (
              <button onClick={() => setEditing(true)} style={mainButton}>
                Editar producto
              </button>
            ) : (
              <button onClick={saveChanges} style={saveButton}>
                Guardar cambios
              </button>
            )}

            <button onClick={removeProduct} style={deleteButtonFull}>
              Eliminar producto
            </button>
          </>
        )}
      </div>
    </div>
  )
}
function CreateProductModal({ closeModal, createProduct }) {
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [type, setType] = useState("ropa")
  const [category, setCategory] = useState("Vestidos")
  const [discount, setDiscount] = useState(0)
  const [sizeStock, setSizeStock] = useState("S:3, M:3, L:2")
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)

  async function handleUpload(e) {
    const files = Array.from(e.target.files)

    if (!files.length) return

    try {
      setUploading(true)

      const uploaded = []

      for (const file of files) {
        const url = await uploadImageToCloudinary(file)
        uploaded.push(url)
      }

      setImages([...images, ...uploaded])
    } catch (error) {
      console.log(error)
      alert("Error subiendo imágenes")
    } finally {
      setUploading(false)
    }
  }

  function handleCreate() {
    if (!name || !price || images.length === 0) {
      alert("Completa nombre, precio e imágenes")
      return
    }

    createProduct({
      id: Date.now(),
      name,
      price,
      value: getNumericPrice(price),
      type,
      category,
      discount: Number(discount),
      sizeStock: parseSizes(sizeStock),
      images,
      image: images[0],
    })

    closeModal()
  }

  return (
    <div style={modalStyle}>
      <div style={createBoxStyle}>
        <h2>Agregar producto</h2>

        <input
          placeholder="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder="Precio visible. Ej: $120.000 COP"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          style={inputStyle}
        />

        <input
          type="number"
          placeholder="Descuento %. Ej: 10"
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
          style={inputStyle}
        />

        <select
          value={type}
          onChange={(e) => {
            const value = e.target.value
            setType(value)

            if (value === "ropa") {
              setCategory("Vestidos")
              setSizeStock("S:3, M:3, L:2")
            } else {
              setCategory("Bolsos")
              setSizeStock("Única:5")
            }
          }}
          style={inputStyle}
        >
          <option value="ropa">Ropa mujer</option>
          <option value="accesorios">Accesorios mujer</option>
        </select>

        <input
          placeholder="Categoría"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder="Tallas/stock. Ej: S:3, M:2, L:1"
          value={sizeStock}
          onChange={(e) => setSizeStock(e.target.value)}
          style={inputStyle}
        />

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleUpload}
          style={inputStyle}
        />

        {uploading && <p style={uploadingText}>Subiendo imágenes...</p>}

        <div style={galleryStyle}>
          {images.map((img, index) => (
            <img key={index} src={img} alt="preview" style={thumbStyle} />
          ))}
        </div>

        <button onClick={handleCreate} style={mainButton}>
          Guardar producto
        </button>

        <button onClick={closeModal} style={secondaryButton}>
          Cancelar
        </button>
      </div>
    </div>
  )
}

function Cart({ cart, closeCart, removeFromCart, finalizePurchase }) {
  const total = cart.reduce(
    (acc, item) => acc + item.finalValue * item.quantity,
    0
  )

  return (
    <>
      <div style={cartOverlayStyle} onClick={closeCart}></div>

      <div style={cartPanelStyle}>
        <div style={betweenStyle}>
          <h2>Carrito</h2>

          <button onClick={closeCart} style={closeButton}>
            ✕
          </button>
        </div>

        {cart.length === 0 ? (
          <p style={{ opacity: 0.7 }}>Tu carrito está vacío</p>
        ) : (
          cart.map((item, index) => (
            <div key={item.cartId} style={cartItemStyle}>
              <img
                src={item.images[0]}
                alt={item.name}
                style={cartImageStyle}
              />

              <div style={{ flex: 1 }}>
                <h4>{item.name}</h4>
                <p>Talla: {item.selectedSize}</p>
                <p>Cantidad: {item.quantity}</p>

                <p style={priceStyle}>
                  ${(item.finalValue * item.quantity).toLocaleString()} COP
                </p>

                <button
                  onClick={() => removeFromCart(index)}
                  style={smallDelete}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))
        )}

        <div style={totalBoxStyle}>
          <h2>Total: ${total.toLocaleString()} COP</h2>

          <button style={checkoutButton} onClick={finalizePurchase}>
            Finalizar por WhatsApp ✨
          </button>
        </div>
      </div>
    </>
  )
}

function CartToast({ product }) {
  return (
    <div style={cartToastStyle}>
      <img
        src={product.image}
        alt={product.name}
        style={cartToastImageStyle}
      />

      <div>
        <strong>Agregado al carrito</strong>
        <p style={{ margin: 0, opacity: 0.75 }}>{product.name}</p>
      </div>
    </div>
  )
}

function LoginModal({ closeLogin, login }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  function handleLogin() {
    if (username === "say_admin" && password === "say2026") {
      login()
      closeLogin()
    } else {
      alert("Datos incorrectos")
    }
  }

  return (
    <div style={modalStyle}>
      <div style={loginBoxStyle}>
        <h2>Admin Login</h2>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        <button onClick={handleLogin} style={mainButton}>
          Ingresar
        </button>

        <button onClick={closeLogin} style={secondaryButton}>
          Cancelar
        </button>
      </div>
    </div>
  )
}

function WhatsApp() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noreferrer"
      style={whatsappStyle}
    >
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
        alt="WhatsApp"
        style={{ width: "35px" }}
      />
    </a>
  )
}

const pageStyle = {
  minHeight: "100vh",
  color: "#2f251d",
  fontFamily: "Arial, Helvetica, sans-serif",
  background:
    "radial-gradient(circle at top left, rgba(214,198,182,0.35), transparent 35%), radial-gradient(circle at bottom right, rgba(190,170,150,0.25), transparent 35%), linear-gradient(135deg, #F2EDE8 0%, #E9DED2 50%, #DCCABB 100%)",
  backgroundAttachment: "fixed",
}

const loaderStyle = {
  minHeight: "100vh",
  background: "#F2EDE8",
  color: "#3b2b1d",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "column",
}

const loaderLogoStyle = {
  fontSize: "80px",
  letterSpacing: "16px",
  margin: 0,
  animation: "pulseLogo 1.2s ease infinite",
}

const loaderTextStyle = {
  opacity: 0.7,
  marginTop: "15px",
}

const topBannerStyle = {
  position: "fixed",
  top: 0,
  width: "100%",
  height: "32px",
  background: "#3b2b1d",
  color: "#f3e6d2",
  zIndex: 1200,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "30px",
  fontSize: "13px",
  overflow: "hidden",
}

const navbarStyle = {
  background: "rgba(255,255,255,0.25)",
  backdropFilter: "blur(14px)",
  padding: "18px 25px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  position: "fixed",
  width: "100%",
  top: "32px",
  zIndex: 1000,
  boxSizing: "border-box",
}

const navLogoButtonStyle = {
  background: "transparent",
  border: "none",
  fontSize: "32px",
  fontWeight: "bold",
  letterSpacing: "10px",
  color: "#3b2b1d",
  cursor: "pointer",
}

const cartButton = {
  background: "#3b2b1d",
  color: "#f3e6d2",
  border: "none",
  padding: "13px 20px",
  borderRadius: "999px",
  fontWeight: "bold",
  cursor: "pointer",
}

const heroStyle = {
  minHeight: "78vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "column",
  textAlign: "center",
  padding: "150px 20px 40px",
}

const logoStyle = {
  fontSize: "clamp(70px, 16vw, 140px)",
  margin: 0,
  letterSpacing: "20px",
  color: "#3b2b1d",
  animation: "fadeUp 0.8s ease",
}

const subtitleStyle = {
  fontSize: "clamp(18px, 3vw, 24px)",
  opacity: 0.8,
  marginTop: "10px",
  animation: "fadeUp 1s ease",
}

const heroButtonsStyle = {
  display: "flex",
  gap: "15px",
  marginTop: "35px",
  flexWrap: "wrap",
  justifyContent: "center",
  animation: "fadeUp 1.2s ease",
}

const heroButton = {
  padding: "15px 28px",
  borderRadius: "999px",
  border: "none",
  background: "rgba(255,255,255,0.65)",
  color: "#3b2b1d",
  cursor: "pointer",
  fontWeight: "bold",
  transition: "0.25s",
}

const heroButtonActive = {
  ...heroButton,
  background: "#3b2b1d",
  color: "#f3e6d2",
  transform: "translateY(-3px)",
}

const adminActionsStyle = {
  display: "flex",
  gap: "15px",
  marginTop: "35px",
  flexWrap: "wrap",
  justifyContent: "center",
}

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "22px",
  padding: "20px",
}

const cardStyle = {
  background: "rgba(255,255,255,0.7)",
  borderRadius: "28px",
  overflow: "hidden",
  boxShadow: "0 15px 40px rgba(80,60,40,0.08)",
  transition: "0.3s",
  animation: "fadeUp 0.7s ease",
}

const imageWrapStyle = {
  overflow: "hidden",
  position: "relative",
}

const productImageStyle = {
  width: "100%",
  height: "430px",
  objectFit: "cover",
  display: "block",
  transition: "0.4s",
}

const lowStockBadgeStyle = {
  position: "absolute",
  left: "14px",
  top: "14px",
  background: "#7a2d2d",
  color: "white",
  padding: "8px 12px",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: "bold",
}

const floatingDiscountStyle = {
  position: "absolute",
  right: "14px",
  top: "14px",
  background: "#3b2b1d",
  color: "#f3e6d2",
  padding: "8px 12px",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: "bold",
}

const galleryStyle = {
  display: "flex",
  gap: "8px",
  padding: "10px",
  flexWrap: "wrap",
}

const thumbButtonStyle = {
  border: "none",
  background: "transparent",
  padding: 0,
  cursor: "pointer",
}

const thumbStyle = {
  width: "55px",
  height: "55px",
  objectFit: "cover",
  borderRadius: "12px",
}

const productTitleStyle = {
  color: "#3b2b1d",
}

const priceStyle = {
  color: "#7a5a42",
  fontWeight: "bold",
}

const oldPriceStyle = {
  textDecoration: "line-through",
  opacity: 0.55,
  margin: 0,
}

const categoryTextStyle = {
  opacity: 0.7,
  fontSize: "14px",
}

const selectStyle = {
  width: "100%",
  padding: "12px",
  marginTop: "12px",
  borderRadius: "14px",
  border: "none",
}

const quantityBoxStyle = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "15px",
  marginTop: "15px",
}

const qtyButtonStyle = {
  width: "35px",
  height: "35px",
  borderRadius: "50%",
  border: "none",
  background: "#3b2b1d",
  color: "#f3e6d2",
  cursor: "pointer",
  fontWeight: "bold",
}

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginTop: "15px",
  borderRadius: "12px",
  border: "none",
  background: "#1f1f1f",
  color: "white",
  boxSizing: "border-box",
}

const mainButton = {
  width: "100%",
  marginTop: "15px",
  padding: "14px",
  borderRadius: "15px",
  border: "none",
  background: "#3b2b1d",
  color: "#f3e6d2",
  cursor: "pointer",
  fontWeight: "bold",
  transition: "0.25s",
}

const disabledButton = {
  ...mainButton,
  background: "#999",
  cursor: "not-allowed",
}

const saveButton = {
  ...mainButton,
  background: "green",
}

const secondaryButton = {
  ...mainButton,
  background: "#444",
}

const deleteButton = {
  background: "red",
  color: "white",
  border: "none",
  padding: "12px 18px",
  borderRadius: "15px",
  cursor: "pointer",
}

const deleteButtonFull = {
  ...mainButton,
  background: "red",
}

const adminButton = {
  background: "#3b2b1d",
  color: "#f3e6d2",
  border: "none",
  padding: "14px 22px",
  borderRadius: "15px",
  cursor: "pointer",
  fontWeight: "bold",
}

const cartOverlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.35)",
  backdropFilter: "blur(4px)",
  zIndex: 1500,
}

const cartPanelStyle = {
  position: "fixed",
  top: 0,
  right: 0,
  width: "min(420px, 100vw)",
  height: "100vh",
  background: "#111",
  color: "white",
  padding: "30px",
  zIndex: 2000,
  overflowY: "auto",
  boxSizing: "border-box",
  animation: "slideCart 0.35s ease",
}

const betweenStyle = {
  display: "flex",
  justifyContent: "space-between",
}

const closeButton = {
  background: "transparent",
  border: "none",
  color: "white",
  fontSize: "24px",
  cursor: "pointer",
}

const cartItemStyle = {
  display: "flex",
  gap: "15px",
  marginTop: "20px",
  background: "#1b1b1b",
  padding: "10px",
  borderRadius: "20px",
}

const cartImageStyle = {
  width: "90px",
  height: "90px",
  objectFit: "cover",
  borderRadius: "15px",
}

const smallDelete = {
  background: "red",
  border: "none",
  color: "white",
  padding: "8px 12px",
  borderRadius: "10px",
  cursor: "pointer",
}

const totalBoxStyle = {
  marginTop: "40px",
  borderTop: "1px solid #333",
  paddingTop: "20px",
}

const checkoutButton = {
  width: "100%",
  marginTop: "20px",
  padding: "16px",
  borderRadius: "16px",
  border: "none",
  background: "#25D366",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer",
  fontSize: "15px",
}

const modalStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.7)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 3000,
}

const loginBoxStyle = {
  background: "#111",
  padding: "40px",
  borderRadius: "30px",
  width: "350px",
  color: "white",
}

const createBoxStyle = {
  background: "#111",
  padding: "40px",
  borderRadius: "30px",
  width: "430px",
  maxHeight: "90vh",
  overflowY: "auto",
  color: "white",
}

const whatsappStyle = {
  position: "fixed",
  bottom: "20px",
  right: "20px",
  background: "#25D366",
  width: "70px",
  height: "70px",
  borderRadius: "100%",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 500,
}

const uploadingText = {
  color: "#D9C7A3",
}

const cartToastStyle = {
  position: "fixed",
  bottom: "110px",
  right: "25px",
  background: "rgba(59,43,29,0.95)",
  color: "#f3e6d2",
  padding: "14px 18px",
  borderRadius: "22px",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  zIndex: 5000,
  boxShadow: "0 20px 45px rgba(60,40,25,0.35)",
  animation: "slideToast 0.35s ease",
}

const cartToastImageStyle = {
  width: "55px",
  height: "55px",
  borderRadius: "15px",
  objectFit: "cover",
}

export default App