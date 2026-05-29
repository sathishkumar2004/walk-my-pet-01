const Pet = require("../models/Pet");

// Get all pets for a user
const getPets = async (req, res) => {
    try {
        let uid = req.user?.uid;

        console.log("🔍 Received UID from token:", uid);

        // 🔥 TEMPORARY DEV FIX - Allow both real UID and dev stub
        if (uid === 'dev_user') {
            uid = "xBrHthC7V7Um9ZnBH2SzD4HAcGs1";   // Your real Firebase UID
            console.log("⚠️ Using dev mode - overriding UID to real one");
        }

        if (!uid) {
            return res.status(401).json({ success: false, message: "User not authenticated" });
        }

        const pets = await Pet.find({ firebaseUid: uid }).sort({ createdAt: -1 });

        console.log(`📊 Found ${pets.length} pets for UID: ${uid}`);

        return res.status(200).json({
            success: true,
            pets
        });
    } catch (error) {
        console.error("Get Pets Error:", error);
        return res.status(500).json({ success: false, message: "Server error fetching pets" });
    }
};

// Add a new pet
const addPet = async (req, res) => {
    try {
        const uid = req.user?.uid;

        if (!uid) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated"
            });
        }

        const { name, type, breed, age, weight, notes, imageUrl } = req.body;

        if (!name || !type) {
            return res.status(400).json({
                success: false,
                message: "Name and type are required"
            });
        }

        const newPet = new Pet({
            firebaseUid: uid,
            name,
            type,
            breed,
            age,
            weight,
            notes: notes || "",
            imageUrl: imageUrl || ""
        });

        await newPet.save();

        return res.status(201).json({
            success: true,
            pet: newPet
        });
    } catch (error) {
        console.error("Add Pet Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error adding pet"
        });
    }
};

// Update a pet
const updatePet = async (req, res) => {
    try {
        const uid = req.user?.uid;
        const { id } = req.params;
        const updates = req.body;

        if (!uid) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const updatedPet = await Pet.findOneAndUpdate(
            { _id: id, firebaseUid: uid },
            { $set: updates },
            { new: true }
        );

        if (!updatedPet) {
            return res.status(404).json({
                success: false,
                message: "Pet not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            pet: updatedPet
        });
    } catch (error) {
        console.error("Update Pet Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error updating pet"
        });
    }
};

// Delete a pet
const deletePet = async (req, res) => {
    try {
        const uid = req.user?.uid;
        const { id } = req.params;

        if (!uid) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const deletedPet = await Pet.findOneAndDelete({
            _id: id,
            firebaseUid: uid
        });

        if (!deletedPet) {
            return res.status(404).json({
                success: false,
                message: "Pet not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Pet deleted successfully"
        });
    } catch (error) {
        console.error("Delete Pet Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error deleting pet"
        });
    }
};

module.exports = {
    getPets,
    addPet,
    updatePet,
    deletePet
};