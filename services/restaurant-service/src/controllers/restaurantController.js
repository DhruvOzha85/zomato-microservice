const mongoose = require("mongoose");
const Restaurant = require("../models/Restaurant");

const createRestaurant = async (req, res) => {
  try {
    const { name, address } = req.body || {};
    if (!name || !address) {
      return res.status(400).json({ message: "Name and address are required" });
    }

    const restaurant = await Restaurant.create({ name, address });
    res.status(201).json({ message: "Restaurant created", restaurant });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find().sort({ createdAt: -1 });
    res.json({ restaurants });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const getRestaurantById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid restaurant ID" });
    }

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    res.json({ restaurant });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { createRestaurant, getRestaurants, getRestaurantById };
