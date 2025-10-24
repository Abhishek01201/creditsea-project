/*
 * Import dependencies: Express router, Multer for file handling,
 * xml2js Parser, and the Report model.
 */
import express from 'express';
import multer from 'multer';
import { Parser } from 'xml2js';
import Report from '../models/Report.js';

const router = express.Router();

/*
 * Configure Multer for file uploads.
 */
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/xml' || file.mimetype === 'application/xml') {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only XML files are allowed.'), false);
    }
  }
});

/*
 * Define the POST endpoint for file uploads at '/api/upload'.
 */
router.post('/upload', upload.single('file'), (req, res) => {

  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }

  const xmlData = req.file.buffer.toString();
  const parser = new Parser();

  /*
   * Parse the XML string. The callback function is 'async'
   * to allow 'await' for saving to the database.
   */
  parser.parseString(xmlData, async (err, result) => {
    if (err) {
      return res.status(500).send('Error parsing XML file.');
    }

    try {
      /*
       * Access the main profile object.
       */
      const profile = result.INProfileResponse;
      if (!profile) {
        throw new Error('INProfileResponse tag not found in XML.');
      }

      /*
       * Block: Basic Details Extraction
       */
      const applicantDetails = profile.Current_Application?.[0]?.Current_Application_Details?.[0]?.Current_Applicant_Details?.[0];
      const firstName = applicantDetails?.First_Name?.[0];
      const lastName = applicantDetails?.Last_Name?.[0];
      const name = (firstName && lastName) ? `${firstName} ${lastName}` : 'Name not found';
      const creditScore = profile.SCORE?.[0]?.BureauScore?.[0];
      const pan1 = applicantDetails?.IncomeTaxPan?.[0];
      const pan2 = profile.CAIS_Account?.[0]?.CAIS_Account_DETAILS?.[0]?.CAIS_Holder_ID_Details?.[0]?.Income_TAX_PAN?.[0];
      const pan = pan1 || pan2 || 'PAN not found';
      const mobile = applicantDetails?.MobilePhoneNumber?.[0] || 'Mobile not found';

      /*
       * Block: Report Summary Extraction
       */
      const summary = profile.CAIS_Summary?.[0];
      const reportSummaryData = {
        totalAccounts: summary?.Credit_Account?.[0]?.CreditAccountTotal?.[0] || 0,
        activeAccounts: summary?.Credit_Account?.[0]?.CreditAccountActive?.[0] || 0,
        closedAccounts: summary?.Credit_Account?.[0]?.CreditAccountClosed?.[0] || 0,
        currentBalanceAmount: summary?.Total_Outstanding_Balance?.[0]?.Outstanding_Balance_All?.[0] || 0,
        securedAccountsAmount: summary?.Total_Outstanding_Balance?.[0]?.Outstanding_Balance_Secured?.[0] || 0,
        unsecuredAccountsAmount: summary?.Total_Outstanding_Balance?.[0]?.Outstanding_Balance_UnSecured?.[0] || 0,
        enquiriesLast7Days: profile.TotalCAPS_Summary?.[0]?.TotalCAPSLast7Days?.[0] || 0,
      };

      /*
       * Block: Credit Accounts & Address Extraction
       */
      const allAccounts = profile.CAIS_Account?.[0]?.CAIS_Account_DETAILS;
      let creditAccountsData = [];

      if (allAccounts && Array.isArray(allAccounts)) {
        creditAccountsData = allAccounts.map(account => {
          
          let accountType = account.Account_Type?.[0];
          if (accountType === '10') accountType = 'Credit Card';
          else if (accountType === '51' || accountType === '52') accountType = 'Personal Loan';
          else accountType = `Other (${accountType})`;

          /*
           * Extract address specific to this account (Corrected Logic)
           */
          const addressDetails = account.CAIS_Holder_Address_Details?.[0];
          let fullAddress = 'N/A'; // Default value
          
          if (addressDetails) {
            const addressParts = [
              addressDetails.First_Line_Of_Address_non_normalized?.[0],
              addressDetails.Second_Line_Of_Address_non_normalized?.[0],
              addressDetails.City_non_normalized?.[0],
              addressDetails.ZIP_Postal_Code_non_normalized?.[0]
            ].filter(Boolean); // Filters out null/undefined/empty strings

            // This 'if' check is the crucial fix:
            if (addressParts.length > 0) {
              fullAddress = addressParts.join(', ');
            }
            // If addressParts is empty, fullAddress remains 'N/A'
          }
          
          return {
            bankName: account.Subscriber_Name?.[0]?.trim() || 'N/A',
            accountNumber: account.Account_Number?.[0] || 'N/A',
            accountType: accountType,
            currentBalance: account.Current_Balance?.[0] || 0,
            amountOverdue: account.Amount_Past_Due?.[0] || 0,
            address: fullAddress, // This will now be correct
          };
        });
      }

      /*
       * Block: Report Object Creation
       */
      const newReport = new Report({
        basicDetails: { name, creditScore, pan, mobile },
        reportSummary: reportSummaryData,
        creditAccounts: creditAccountsData,
      });

      /*
       * Block: Database Save & Response
       */
      const savedReport = await newReport.save();
      res.json({
        message: 'Report uploaded and saved successfully!',
        reportId: savedReport._id
      });

    } catch (extractError) {
      /*
       * Catch any errors during extraction or saving.
       */
      console.error('Data extraction error:', extractError.message);
      res.status(500).send('Error extracting data from XML. Check server logs.');
    }
  });
});

/*
 * Export the router to be used in server.js.
 */
export default router;