const { Schema, model } = require('mongoose');

const addressSchema = new Schema({
    street: { type: String, trim: true, maxlength: [100, 'Street name must be less than 100 characters'] },
    city: { type: String, trim: true, maxlength: [50, 'City name must be less than 50 characters'] },
    region: { type: String, trim: true, maxlength: [50, 'Region name must be less than 50 characters'] },
    postalCode: { type: String, trim: true, maxlength: [10, 'Postal code must be less than 10 characters'] },
    country: { type: String, trim: true, default: 'Tanzania', maxlength: [50, 'Country name must be less than 50 characters'] },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

const AddressModel = model('Address', addressSchema);
module.exports = AddressModel;
module.exports.addressSchema = addressSchema;