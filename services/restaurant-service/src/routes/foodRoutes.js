const router = require("express").Router();
const { createFood, getFoods } = require("../controllers/foodController");

router.post("/:restaurantId/foods", createFood);
router.get("/:restaurantId/foods", getFoods);

module.exports = router;
