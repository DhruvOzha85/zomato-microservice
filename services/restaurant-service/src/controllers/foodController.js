const mongoose = require("mongoose");
const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");

const createFood = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { name, price } = req.body || {};

    if (!mongoose.isValidObjectId(restaurantId)) {
      return res.status(400).json({ message: "Invalid restaurant ID" });
    }
    if (!name || price === undefined || Number.isNaN(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ message: "Valid name and price are required" });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    const food = await Food.create({ restaurantId, name, price: Number(price) });
    res.status(201).json({ message: "Food created", food });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const getFoods = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    if (!mongoose.isValidObjectId(restaurantId)) {
      return res.status(400).json({ message: "Invalid restaurant ID" });
    }

    const foods = await Food.find({ restaurantId }).sort({ createdAt: -1 });
    res.json({ foods });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { createFood, getFoods };
