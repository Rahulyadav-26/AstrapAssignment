import express from "express";
import cors from "cors";
import morgan from "morgan";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// In-memory storage for demo; replace with DB in production
const users = new Map(); // email -> { id, name, email, passwordHash }
const items = new Map(); // id -> { id, name, price, category, color, img, des, badge }
const carts = new Map(); // userId -> [{ itemId, quantity, name, price, image }]

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// Auth
app.post("/api/auth/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: "Missing fields" });
  if (users.has(email))
    return res.status(409).json({ message: "User already exists" });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), name, email, passwordHash };
  users.set(email, user);
  carts.set(user.id, []);
  const token = signToken(user);
  return res.json({ token, user: { id: user.id, name, email } });
});

app.post("/api/auth/signin", async (req, res) => {
  const { email, password } = req.body;
  const user = users.get(email);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });
  const token = signToken(user);
  return res.json({ token, user: { id: user.id, name: user.name, email } });
});

// Items CRUD with filters
app.get("/api/items", (req, res) => {
  const { minPrice, maxPrice, category, q } = req.query;
  let list = Array.from(items.values());
  if (q)
    list = list.filter((i) =>
      i.name.toLowerCase().includes(String(q).toLowerCase())
    );
  if (category) list = list.filter((i) => i.category === category);
  if (minPrice) list = list.filter((i) => Number(i.price) >= Number(minPrice));
  if (maxPrice) list = list.filter((i) => Number(i.price) <= Number(maxPrice));
  res.json({ items: list });
});

app.post("/api/items", auth, (req, res) => {
  const { name, price, category, color, img, des, badge } = req.body;
  if (!name || price == null)
    return res.status(400).json({ message: "Missing fields" });
  const id = uuidv4();
  const item = { id, name, price, category, color, img, des, badge };
  items.set(id, item);
  res.status(201).json({ item });
});

app.get("/api/items/:id", (req, res) => {
  const item = items.get(req.params.id);
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json({ item });
});

app.put("/api/items/:id", auth, (req, res) => {
  const item = items.get(req.params.id);
  if (!item) return res.status(404).json({ message: "Not found" });
  const updated = { ...item, ...req.body, id: item.id };
  items.set(item.id, updated);
  res.json({ item: updated });
});

app.delete("/api/items/:id", auth, (req, res) => {
  const ok = items.delete(req.params.id);
  if (!ok) return res.status(404).json({ message: "Not found" });
  res.status(204).end();
});

// Cart APIs
app.get("/api/cart", auth, (req, res) => {
  const cart = carts.get(req.user.sub) || [];
  res.json({ cart });
});

app.post("/api/cart", auth, (req, res) => {
  const { itemId, quantity = 1, name, price, image } = req.body;
  if (!itemId) return res.status(400).json({ message: "Missing itemId" });
  const cart = carts.get(req.user.sub) || [];
  const found = cart.find((c) => c.itemId === itemId);
  if (found) {
    found.quantity += Number(quantity) || 1;
    // Update snapshot details if provided
    if (name) found.name = name;
    if (price != null) found.price = price;
    if (image) found.image = image;
  } else {
    cart.push({ itemId, quantity: Number(quantity) || 1, name, price, image });
  }
  carts.set(req.user.sub, cart);
  res.status(201).json({ cart });
});

app.put("/api/cart/:itemId", auth, (req, res) => {
  const { quantity } = req.body;
  const cart = carts.get(req.user.sub) || [];
  const found = cart.find((c) => c.itemId === req.params.itemId);
  if (!found) return res.status(404).json({ message: "Not found" });
  found.quantity = Math.max(1, Number(quantity) || 1);
  carts.set(req.user.sub, cart);
  res.json({ cart });
});

app.delete("/api/cart/:itemId", auth, (req, res) => {
  const cart = carts.get(req.user.sub) || [];
  const next = cart.filter((c) => c.itemId !== req.params.itemId);
  carts.set(req.user.sub, next);
  res.status(204).end();
});

// Seed a couple of items
function seed() {
  const sample = [
    {
      name: "Wireless Headphones",
      price: 99,
      category: "electronics",
      color: "black",
    },
    {
      name: "Smart Watch",
      price: 149,
      category: "electronics",
      color: "silver",
    },
  ];
  sample.forEach((s) => {
    const id = uuidv4();
    items.set(id, { id, ...s });
  });
}
seed();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
