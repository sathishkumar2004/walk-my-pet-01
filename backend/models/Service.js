const mongoose = require("mongoose");

const ServiceSchema = new mongoose.Schema({
  serviceKey: {
    type: String,
    required: true,
    unique: true,
  },

  title: String,

  active: {
    type: Boolean,
    default: true,
  },

  pricing: {
    type: Object,
    required: true,
  },
});

module.exports = mongoose.model("Service", ServiceSchema);

