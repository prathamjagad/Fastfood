const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

mongoose.connect("mongodb://localhost:27017/fastfood", {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"));

// Schema for Admin
const adminSchema = new mongoose.Schema({
    username: String,
    password: String
});
const Admin = mongoose.model("Admin", adminSchema);

// Schema for Inventory
const itemSchema = new mongoose.Schema({
    name: String,
    price: Number,
    quantity: Number
});
const Item = mongoose.model("Item", itemSchema);

// JWT Middleware
const authMiddleware = (req, res, next) => {
    const token = req.headers["authorization"];
    if (!token) return res.status(403).send("Access denied.");
    jwt.verify(token, "secretkey", (err, decoded) => {
        if (err) return res.status(403).send("Invalid token.");
        req.user = decoded;
        next();
    });
};

// Admin Login
app.post("/admin/login", async (req, res) => {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(404).send("Admin not found");
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).send("Wrong password");
    const token = jwt.sign({ id: admin._id }, "secretkey");
    res.json({ token });
});

// Get Inventory
app.get("/inventory", authMiddleware, async (req, res) => {
    const items = await Item.find();
    res.json(items);
});

// Update Inventory
app.put("/inventory/:id", authMiddleware, async (req, res) => {
    const { name, price, quantity } = req.body;
    await Item.findByIdAndUpdate(req.params.id, { name, price, quantity });
    res.send("Item updated");
});

// Add Item
app.post("/inventory", authMiddleware, async (req, res) => {
    const newItem = new Item(req.body);
    await newItem.save();
    res.send("Item added");
});

app.listen(5000, () => console.log("Server running on port 5000"));
// Orders Schema
const orderSchema = new mongoose.Schema({
    customerName: String,
    items: Array,
    totalPrice: Number,
    status: { type: String, default: "Pending" },
    date: { type: Date, default: Date.now }
});
const Order = mongoose.model("Order", orderSchema);

// Get Orders
app.get("/orders", authMiddleware, async (req, res) => {
    const orders = await Order.find().sort({ date: -1 });
    res.json(orders);
});

// Get Sales Data
app.get("/sales-data", authMiddleware, async (req, res) => {
    const sales = await Order.aggregate([
        { $group: { _id: { $dayOfMonth: "$date" }, total: { $sum: "$totalPrice" } } },
        { $sort: { _id: 1 } }
    ]);
    res.json(sales);
});
