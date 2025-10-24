/*
 * Import Mongoose to define the schema and model.
 */
import mongoose from 'mongoose';

/*
 * Define the schema for the 'Report' collection.
 * This structure maps directly to the data extracted from the XML.
 */
const reportSchema = new mongoose.Schema({
  basicDetails: {
    name: String,
    creditScore: Number,
    pan: String,
    mobile: String,
  },
  reportSummary: {
    totalAccounts: Number,
    activeAccounts: Number,
    closedAccounts: Number,
    currentBalanceAmount: Number,
    securedAccountsAmount: Number,
    unsecuredAccountsAmount: Number,
    enquiriesLast7Days: Number,
  },
  creditAccounts: [
    {
      bankName: String,
      accountNumber: String,
      accountType: String,
      currentBalance: Number,
      amountOverdue: Number,
      address: String, // <-- Address ko yahan add kiya gaya hai
    }
  ],
  // <-- Top-level 'addresses' array yahan se hata diya gaya hai
}, {
  /*
   * Enable timestamps to automatically add 'createdAt' 
   * and 'updatedAt' fields to each document.
   */
  timestamps: true
});

/*
 * Create the Mongoose model from the schema.
 */
const Report = mongoose.model('Report', reportSchema);

/*
 * Export the model to be used in other parts of the application.
 */
export default Report;