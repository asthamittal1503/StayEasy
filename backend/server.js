const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Temporary property data
let properties = [
    {
        id: 1,
        name: "Beach Villa",
        location: "Goa",
        price: 3500
    },
    {
        id: 2,
        name: "Mountain Cottage",
        location: "Manali",
        price: 2500
    },
    {
        id: 3,
        name: "Royal Palace Stay",
        location: "Jaipur",
        price: 4000
    }
];

// GET API - Fetch all properties
app.get("/api/properties", function(req, res) {
    res.json(properties);
});

// POST API - Add a property
app.post("/api/properties", function(req, res) {
    const newProperty = {
        id: Date.now(),
        name: req.body.name,
        location: req.body.location,
        price: Number(req.body.price)
    };

    properties.push(newProperty);

    res.status(201).json({
        message: "Property added successfully!",
        property: newProperty
    });
});

// PUT API - Update a property
app.put("/api/properties/:id", function(req, res) {
    const id = Number(req.params.id);

    const property = properties.find(function(item) {
        return item.id === id;
    });

    if (!property) {
        return res.status(404).json({
            message: "Property not found"
        });
    }

    property.name = req.body.name ?? property.name;
    property.location = req.body.location ?? property.location;
    property.price = req.body.price ?? property.price;

    res.json({
        message: "Property updated successfully!",
        property: property
    });
});

// DELETE API - Delete a property
app.delete("/api/properties/:id", function(req, res) {
    const id = Number(req.params.id);

    const originalLength = properties.length;

    properties = properties.filter(function(item) {
        return item.id !== id;
    });

    if (properties.length === originalLength) {
        return res.status(404).json({
            message: "Property not found"
        });
    }

    res.json({
        message: "Property deleted successfully!"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, function() {
    console.log(`StayEasy server running on port ${PORT}`);
});

