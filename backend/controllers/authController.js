const admin = require("../firebaseAdmin");
const User = require("../models/User");

// Login / upsert user based on Firebase token
const loginUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    console.log('🔐 Received Authorization header:', authHeader);
    const idToken = authHeader && authHeader.split(' ')[1];
    if (!idToken) {
      console.warn('⚠️ No token provided in login request');
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    // Verify Firebase token
    const decoded = await admin.auth().verifyIdToken(idToken);
    console.log('🔑 Decoded token UID:', decoded.uid);

    const uid = decoded.uid || decoded.sub;
    const phone = decoded.phone_number || null;
    const email = decoded.email || null;
    // Use only the name from the Firebase token; ignore any client‑provided name
    const displayName = decoded.name || null;

    // Check for admin name or phone patterns for developer bypass
    const isAdminBypass = 
      (displayName && displayName.toLowerCase().includes("admin")) || 
      (phone && (phone.includes("555555555") || phone.includes("9999999999")));
      
    const roleToAssign = isAdminBypass ? 'admin' : (req.body?.role || 'user');

    // Upsert user – use $set to store fields on both insert & update
    const user = await User.findOneAndUpdate(
      { firebaseUid: uid },
      {
        $set: {
          firebaseUid: uid,
          phone,
          email,
          displayName,
          role: roleToAssign,
        },
      },
      { new: true, upsert: true }
    );

    console.log('✅ User upserted:', user);
    return res.status(200).json({ success: true, user });
  } catch (err) {
    console.error('Auth Error:', err);
    return res.status(401).json({ success: false, message: err.message || 'Invalid or expired token' });
  }
};

const getProfile = async (req, res) => {
    try {
        const uid = req.user.uid;
        let user = await User.findOne({ firebaseUid: uid });
        
        if (!user) {
            // Auto-create user profile in MongoDB from Firebase JWT metadata
            const phone = req.user.phone_number || null;
            const email = req.user.email || null;
            const displayName = req.user.name || 'Pet Parent';
            
            const isAdminBypass = 
              (displayName && displayName.toLowerCase().includes("admin")) || 
              (phone && (phone.includes("555555555") || phone.includes("9999999999")));
              
            const roleToAssign = isAdminBypass ? 'admin' : 'user';

            user = await User.create({
                firebaseUid: uid,
                phone,
                email,
                displayName,
                role: roleToAssign,
            });
            console.log('✅ Auto-created user profile in MongoDB:', user);
        } else {
            // Re-apply admin bypass on fetch if details match (to promote user easily during dev)
            const phone = user.phone || req.user.phone_number || '';
            const displayName = user.displayName || req.user.name || '';
            const isAdminBypass = 
              (displayName && displayName.toLowerCase().includes("admin")) || 
              (phone && (phone.includes("555555555") || phone.includes("9999999999")));
            
            if (isAdminBypass && user.role !== 'admin') {
                user.role = 'admin';
                await user.save();
                console.log('⚡ Developer Bypass: Promoted user to admin:', user.displayName);
            }
        }
        
        return res.status(200).json({ success: true, user });
    } catch (err) {
        console.error('Get Profile Error:', err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const uid = req.user.uid;
        const { displayName, phone, email, address } = req.body;

        const isAdminBypass = 
          (displayName && displayName.toLowerCase().includes("admin")) || 
          (phone && (phone.includes("555555555") || phone.includes("9999999999")));

        const updates = {
            displayName,
            phone,
            email,
            address,
        };

        if (isAdminBypass) {
            updates.role = 'admin';
        }

        const user = await User.findOneAndUpdate(
            { firebaseUid: uid },
            {
                $set: updates,
            },
            { new: true, upsert: true }
        );

        console.log('🗂️ Updated user profile:', user);
        return res.status(200).json({ success: true, user });
    } catch (err) {
        console.error('Update Profile Error:', err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { loginUser, getProfile, updateProfile };

