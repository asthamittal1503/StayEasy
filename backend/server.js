const express = require("express");
const cors = require("cors");
require("dotenv").config();

const supabase = require("./supabase");

const app = express();

app.use(cors());
app.use(express.json());
// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Please log in first."
            });
        }

        const token = authHeader.split(" ")[1];

        const { data, error } = await supabase.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({
                error: "Invalid or expired login session."
            });
        }

        req.user = data.user;
        next();

    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(401).json({
            error: "Authentication failed."
        });
    }
}

const PORT = process.env.PORT || 5000;

function sendError(res, error, status = 500) {
    console.error(error);

    return res.status(status).json({
        error: error.message || "Something went wrong."
    });
}


// ==========================================
// SUPABASE AUTHENTICATION MIDDLEWARE
// ==========================================

async function requireAuth(req, res, next) {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Please log in first."
            });
        }

        const token = authHeader.split(" ")[1];

        const { data, error } = await supabase.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({
                error: "Invalid or expired login session."
            });
        }

        req.user = data.user;

        next();

    } catch (error) {

        console.error("Authentication error:", error);

        return res.status(401).json({
            error: "Authentication failed."
        });

    }

}

app.get("/api/properties", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("properties")
            .select("*")
            .order("id", { ascending: true });

        if (error) return sendError(res, error);

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});

// GET ONLY THE LOGGED-IN HOST'S PROPERTIES

app.get("/api/host/properties", requireAuth, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("properties")
            .select("*")
            .eq("owner_id", req.user.id)
            .order("id", { ascending: true });

        if (error) return sendError(res, error);

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});

app.get("/api/properties/:id", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("properties")
            .select("*")
            .eq("id", req.params.id)
            .maybeSingle();

        if (error) return sendError(res, error);

        if (!data) {
            return res.status(404).json({
                error: "Property not found."
            });
        }

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});
app.post("/api/properties", requireAuth, async (req, res) => {
    try {
        const {
            name,
            location,
            price,
            type,
            description,
            image_url,
            guests,
            bedrooms,
            bathrooms,
            amenities
        } = req.body;

        if (
            !name?.trim() ||
            !location?.trim() ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0
        ) {
            return res.status(400).json({
                error: "Please provide valid property details."
            });
        }

        const property = {
            owner_id: req.user.id,
            name: name.trim(),
            location: location.trim(),
            price: Number(price),
            type: type || null,
            description: description || "",
            image_url: image_url || "",
            guests: Number(guests) || 1,
            bedrooms: Number(bedrooms) || 1,
            bathrooms: Number(bathrooms) || 1,
            amenities: Array.isArray(amenities) ? amenities : []
        };

        const { data, error } = await supabase
            .from("properties")
            .insert([property])
            .select()
            .single();

        if (error) return sendError(res, error, 400);

        res.status(201).json(data);

    } catch (error) {
        sendError(res, error);
    }
});

app.put("/api/properties/:id", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("properties")
            .update(req.body)
            .eq("id", req.params.id)
            .select()
            .maybeSingle();

        if (error) return sendError(res, error, 400);

        if (!data) {
            return res.status(404).json({
                error: "Property not found."
            });
        }

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});

app.delete("/api/properties/:id", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("properties")
            .delete()
            .eq("id", req.params.id)
            .select()
            .maybeSingle();

        if (error) return sendError(res, error, 400);

        if (!data) {
            return res.status(404).json({
                error: "Property not found."
            });
        }

        res.json({
            message: "Property deleted successfully.",
            data
        });

    } catch (error) {
        sendError(res, error);
    }
});

app.post("/api/reviews", async (req, res) => {
    try {
        const {
            property_id,
            reviewer_name,
            rating,
            review_text
        } = req.body;

        if (
            !Number.isInteger(Number(property_id)) ||
            Number(property_id) <= 0 ||
            !reviewer_name?.trim() ||
            !Number.isInteger(Number(rating)) ||
            Number(rating) < 1 ||
            Number(rating) > 5 ||
            !review_text?.trim()
        ) {
            return res.status(400).json({
                error: "Please provide valid review details."
            });
        }

        const { data, error } = await supabase
            .from("reviews")
            .insert([{
                property_id: Number(property_id),
                reviewer_name: reviewer_name.trim(),
                rating: Number(rating),
                review_text: review_text.trim()
            }])
            .select()
            .single();

        if (error) return sendError(res, error, 400);

        res.status(201).json(data);

    } catch (error) {
        sendError(res, error);
    }
});

app.get("/api/reviews/:propertyId", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("reviews")
            .select("*")
            .eq("property_id", req.params.propertyId)
            .order("created_at", { ascending: false });

        if (error) return sendError(res, error);

        const totalReviews = data.length;

        const averageRating = totalReviews
            ? data.reduce(
                (sum, review) => sum + Number(review.rating), 0
            ) / totalReviews
            : 0;

        res.json({
            totalReviews,
            averageRating: Number(averageRating.toFixed(2)),
            reviews: data
        });

    } catch (error) {
        sendError(res, error);
    }
});

app.get("/api/reviews", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("reviews")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) return sendError(res, error);

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});


app.post("/api/bookings", requireAuth, async (req, res) => {
    try {
        const {
            property_id,
            checkin,
            checkout,
            guests
        } = req.body;

        if (
            !Number.isInteger(Number(property_id)) ||
            Number(property_id) <= 0 ||
            !checkin ||
            !checkout ||
            !Number.isInteger(Number(guests)) ||
            Number(guests) < 1
        ) {
            return res.status(400).json({
                error: "Please provide valid booking details."
            });
        }

        const start = new Date(checkin + "T00:00:00");
        const end = new Date(checkout + "T00:00:00");

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end <= start
        ) {
            return res.status(400).json({
                error: "Please select valid booking dates."
            });
        }

        const { data: property, error: propertyError } =
            await supabase
                .from("properties")
                .select("*")
                .eq("id", property_id)
                .maybeSingle();

        if (propertyError) return sendError(res, propertyError);

        if (!property) {
            return res.status(404).json({
                error: "Property not found."
            });
        }

        if (
            Number(property.guests) > 0 &&
            Number(guests) > Number(property.guests)
        ) {
            return res.status(400).json({
                error: "Guest count exceeds the property limit."
            });
        }

        const { data: conflicts, error: conflictError } =
            await supabase
                .from("bookings")
                .select("id")
                .eq("property_id", property_id)
                .neq("status", "Cancelled")
                .lt("checkin", checkout)
                .gt("checkout", checkin);

        if (conflictError) return sendError(res, conflictError);

        if (conflicts.length > 0) {
            return res.status(409).json({
                error: "This property is already booked for these dates."
            });
        }

        const nights = Math.round(
            (end - start) / (1000 * 60 * 60 * 24)
        );

        const total = nights * Number(property.price);

        const booking = {
            property_id: Number(property_id),
            user_id: req.user.id,
            guest_name: req.user.user_metadata?.full_name || null,
            checkin,
            checkout,
            guests: Number(guests),
            nights,
            total,
            status: "Pending"      
          };

        const { data, error } = await supabase
            .from("bookings")
            .insert([booking])
            .select()
            .single();

        if (error) return sendError(res, error, 400);

        res.status(201).json({
            ...data,
            property_name: property.name,
            location: property.location
        });

    } catch (error) {
        sendError(res, error);
    }
});

app.get("/api/test", (req, res) => {
    res.json({
        message: "Correct StayEasy backend is running!"
    });
});
// GET ONLY THE LOGGED-IN USER'S BOOKINGS

app.get("/api/bookings", requireAuth, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("bookings")
            .select(`
                *,
                properties (
                    name,
                    location,
                    price
                )
            `)
            .eq("user_id", req.user.id)
            .order("created_at", { ascending: false });

        if (error) return sendError(res, error);

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});

// GET BOOKINGS FOR PROPERTIES OWNED BY THE LOGGED-IN HOST

app.get("/api/host/bookings", requireAuth, async (req, res) => {
    try {
        // Find properties owned by this host
        const { data: properties, error: propertyError } = await supabase
            .from("properties")
            .select("id")
            .eq("owner_id", req.user.id);

        if (propertyError) return sendError(res, propertyError);

        const propertyIds = properties.map(property => property.id);

        if (propertyIds.length === 0) {
            return res.json([]);
        }

        // Find bookings for those properties
        const { data, error } = await supabase
            .from("bookings")
            .select(`
                *,
                properties (
                    name,
                    location,
                    price
                )
            `)
            .in("property_id", propertyIds)
            .order("created_at", { ascending: false });

        if (error) return sendError(res, error);

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});

// GET ONE BOOKING

// PUBLIC PROPERTY AVAILABILITY
app.get("/api/availability", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("bookings")
            .select("property_id, checkin, checkout, status")
            .neq("status", "Cancelled");

        if (error) return sendError(res, error);

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});

app.get("/api/bookings/:id", requireAuth, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("bookings")
            .select(`
                *,
                properties (
                    name,
                    location,
                    price
                )
            `)
            .eq("id", req.params.id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (error) return sendError(res, error);

        if (!data) {
            return res.status(404).json({
                error: "Booking not found."
            });
        }

        res.json(data);

    } catch (error) {
        sendError(res, error);
    }
});
// DEMO PAYMENT CONFIRMATION
app.post("/api/bookings/:id/demo-payment", requireAuth, async (req, res) => {
    console.log("DEMO PAYMENT ROUTE HIT");
    try {
        const { data, error } = await supabase
            .from("bookings")
            .update({ status: "Confirmed" })
            .eq("id", req.params.id)
            .eq("user_id", req.user.id)
            .eq("status", "Pending")
            .select()
            .maybeSingle();

        if (error) return sendError(res, error, 400);

        if (!data) {
            return res.status(404).json({
                error: "Pending booking not found."
            });
        }

        res.json({
            message: "Demo booking confirmed.",
            booking: data
        });

    } catch (error) {
        sendError(res, error);
    }
});
// CANCEL ONLY THE LOGGED-IN USER'S BOOKING

app.patch("/api/bookings/:id/cancel", requireAuth, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("bookings")
            .update({ status: "Cancelled" })
            .eq("id", req.params.id)
            .eq("user_id", req.user.id)
            .neq("status", "Cancelled")
            .select()
            .maybeSingle();

        if (error) return sendError(res, error, 400);

        if (!data) {
            return res.status(404).json({
                error: "Booking not found or already cancelled."
            });
        }

        res.json({
            message: "Booking cancelled successfully.",
            booking: data
        });

    } catch (error) {
        sendError(res, error);
    }
});

console.log("RUNNING FILE:", __filename);
console.log("WORKING DIRECTORY:", process.cwd());
// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log("StayEasy server running on port " + PORT);
    console.log("Demo payment route registered");
});