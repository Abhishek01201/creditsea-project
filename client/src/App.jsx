/*
 * Import React hooks (useState) and axios for API calls.
 * Import the stylesheet.
 */
import React, { useState } from 'react';
import axios from 'axios';
import './App.css'; 

function App() {
  /*
   * Define component state variables for managing the selected file,
   * status messages, report data, and loading state.
   */
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  /*
   * Handle file selection from the input.
   * Resets the message and any existing report data.
   */
  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
    setMessage('');
    setReportData(null);
  };

  /*
   * Fetches the full report data from the backend
   * using the reportId received after uploading.
   */
  const fetchReport = async (reportId) => {
    try {
      setMessage('Processing... Fetching full report...');
      const response = await axios.get(`http://localhost:5000/api/reports/${reportId}`);
      setReportData(response.data);
      setMessage('Report generated successfully!');
    } catch (error) {
      setMessage(`Error fetching report: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  /*
   * Handles the file upload process when the user clicks submit.
   */
  const handleSubmit = async () => {
    if (!file) {
      setMessage('Please select a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file); 

    try {
      setIsLoading(true);
      setMessage('Uploading file...');
      
      /*
       * Step 1: Upload the file to the /api/upload endpoint.
       */
      const uploadResponse = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      /*
       * Step 2: If upload is successful, get the reportId
       * and call fetchReport to get the full data.
       */
      const { reportId } = uploadResponse.data;
      if (reportId) {
        await fetchReport(reportId);
      } else {
        setMessage('File uploaded, but no Report ID received.');
        setIsLoading(false);
      }

    } catch (error) {
      if (error.response) {
        setMessage(`Error: ${error.response.data}`);
      } else {
        setMessage(`Error: ${error.message}`);
      }
      setIsLoading(false);
    }
  };

  /*
   * Render the component JSX.
   */
  return (
    <div className="App">
      <h1>CreditSea XML Report Uploader</h1>

      {/* * SECTION 1: UPLOAD CARD
       * This card is now at the top, as per your sketch.
       */}
      <div className="upload-section">
        <input type="file" accept=".xml, text/xml" onChange={handleFileChange} />
        <button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? 'Processing...' : 'Upload and Process'}
        </button>
      </div>
      
      {/* * This message appears between the upload card
       * and the report cards.
       */}
      {message && <p className="message">{message}</p>}

      {/* * SECTION 2: REPORT CARDS
       * This container only appears if reportData exists.
       * The CSS will handle making this a 3-column grid.
       */}
      {reportData && (
        <div className="report-display">
          
          {/* Card: Basic Details */}
          {reportData.basicDetails && (
            <div className="card">
              <h3>Basic Details</h3>
              <p><strong>Name:</strong> {reportData.basicDetails.name}</p>
              <p><strong>Credit Score:</strong> {reportData.basicDetails.creditScore}</p>
              <p><strong>PAN:</strong> {reportData.basicDetails.pan}</p>
              <p><strong>Mobile:</strong> {reportData.basicDetails.mobile}</p>
            </div>
          )}

          {/* Card: Report Summary */}
          {reportData.reportSummary && (
            <div className="card">
              <h3>Report Summary</h3>
              <p><strong>Total Accounts:</strong> {reportData.reportSummary.totalAccounts}</p>
              <p><strong>Active Accounts:</strong> {reportData.reportSummary.activeAccounts}</p>
              <p><strong>Closed Accounts:</strong> {reportData.reportSummary.closedAccounts}</p>
              <p><strong>Total Current Balance:</strong> ₹{reportData.reportSummary.currentBalanceAmount}</p>
              <p><strong>Secured Balance:</strong> ₹{reportData.reportSummary.securedAccountsAmount}</p>
              <p><strong>Unsecured Balance:</strong> ₹{reportData.reportSummary.unsecuredAccountsAmount}</p>
              <p><strong>Enquiries (Last 7 days):</strong> {reportData.reportSummary.enquiriesLast7Days}</p>
            </div>
          )}

          {/* Card: Credit Accounts Information */}
          {reportData.creditAccounts && (
            <div className="card">
              <h3>Credit Accounts Information ({reportData.creditAccounts.length} Accounts)</h3>
              {reportData.creditAccounts.map((account, index) => (
                <div key={index} className="account-item">
                  <p><strong>Bank:</strong> {account.bankName}</p>
                  <p><strong>Account #:</strong> {account.accountNumber}</p>
                  <p><strong>Type:</strong> {account.accountType}</p>
                  <p><strong>Current Balance:</strong> ₹{account.currentBalance}</p>
                  <p><strong>Amount Overdue:</strong> ₹{account.amountOverdue}</p>
                  <p><strong>Address:</strong> {account.address}</p>
                </div>
              ))}
            </div>
          )}
            
        </div>
      )}
    </div>
  );
}

export default App;
