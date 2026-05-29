const Service = require("../models/Service");
const User = require("../models/User");

// Check if user is an admin
const checkIsAdmin = async (uid) => {
    if (!uid) return false;
    const user = await User.findOne({ firebaseUid: uid });
    return user && user.role === "admin";
};

// Get all services
const getServices = async (req, res) => {
    try {
        const uid = req.user?.uid;
        const isAdmin = await checkIsAdmin(uid);

        let query = {};
        // Normal users only see active services
        if (!isAdmin) {
            query.active = true;
        }

        const services = await Service.find(query);
        return res.status(200).json({
            success: true,
            services,
        });
    } catch (error) {
        console.error("Get Services Error:", error);
        return res.status(500).json({ success: false, message: "Failed to load services" });
    }
};

// Update an existing service (Admin Only)
const updateService = async (req, res) => {
    try {
        const uid = req.user?.uid;
        const isAdmin = await checkIsAdmin(uid);

        if (!isAdmin) {
            return res.status(403).json({ success: false, message: "Access denied. Admins only." });
        }

        const { serviceKey } = req.params;
        const { pricing, active, title } = req.body;

        const updatedService = await Service.findOneAndUpdate(
            { serviceKey },
            { 
                $set: { 
                    ...(pricing !== undefined && { pricing }),
                    ...(active !== undefined && { active }),
                    ...(title !== undefined && { title })
                } 
            },
            { new: true, runValidators: true }
        );

        if (!updatedService) {
            return res.status(404).json({ success: false, message: "Service not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service: updatedService,
        });
    } catch (error) {
        console.error("Update Service Error:", error);
        return res.status(500).json({ success: false, message: "Failed to update service" });
    }
};

// Seed default services
const seedServices = async (req, res) => {
    try {
        const defaults = [
            {
                serviceKey: "pet_walking",
                title: "Pet Walking",
                active: true,
                pricing: {
                    morning: 15,
                    evening: 15,
                    both: 30,
                },
            },
            {
                serviceKey: "pet_sitting",
                title: "Pet Sitting",
                active: true,
                pricing: {
                    hourly: 15,
                    oneDay: 80,
                    overnightExtra: 25,
                },
            },
            {
                serviceKey: "pet_taxi",
                title: "Pet Taxi",
                active: true,
                pricing: {
                    pickup: 20,
                    drop: 20,
                    both: 35,
                },
            },
        ];

        for (const item of defaults) {
            await Service.findOneAndUpdate(
                { serviceKey: item.serviceKey },
                { $setOnInsert: item },
                { upsert: true, new: true }
            );
        }

        if (res) {
            return res.status(200).json({
                success: true,
                message: "Default services seeded successfully.",
            });
        }
    } catch (error) {
        console.error("Seed Services Error:", error);
        if (res) {
            return res.status(500).json({ success: false, message: "Failed to seed services" });
        }
    }
};

const createService = async (req, res) => {
  try {
    const uid = req.user?.uid;
    const isAdmin = await checkIsAdmin(uid);
    if (!isAdmin) {
      return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }

    const { title, serviceKey, active = true, pricing } = req.body;
    if (!title || !serviceKey || !pricing) {
      return res.status(400).json({ success: false, message: "Missing required fields (title, serviceKey, pricing)." });
    }

    // Ensure unique serviceKey
    const existing = await Service.findOne({ serviceKey });
    if (existing) {
      return res.status(400).json({ success: false, message: "Service with this key already exists." });
    }

    const newService = await Service.create({ title, serviceKey, active, pricing });
    return res.status(201).json({ success: true, service: newService });
  } catch (error) {
    console.error("Create Service Error:", error);
    return res.status(500).json({ success: false, message: "Failed to create service." });
  }
};

module.exports = {
    getServices,
    updateService,
    seedServices,
    createService,
};
