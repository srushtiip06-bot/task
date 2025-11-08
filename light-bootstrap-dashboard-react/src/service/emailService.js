// // Create a new file: src/service/emailService.js

// /**
//  * Opens a mail client with pre-filled email details for equipment transfer
//  * @param {Object} transferData - Data about the equipment transfer
//  */
// export const sendTransferEmail = (transferData) => {
//     try {
//       const subject = `Equipment Transfer Notification: ${transferData.equipmentName}`;
      
//       // Create email body with HTML formatting
//       const body = `
//   Equipment Transfer Notification
  
//   Transaction Details:
//   -------------------
//   Transaction ID: ${transferData.transactionId}
//   Date & Time: ${new Date().toLocaleString()}
  
//   Transfer Information:
//   -------------------
//   From Site: ${transferData.fromSite}
//   To Site: ${transferData.toSite}
  
//   Equipment Information:
//   --------------------
//   Equipment ID: ${transferData.equipmentId}
//   Equipment Name: ${transferData.equipmentName}
//   Quantity: ${transferData.quantity || 1}
  
//   This is an automated message from the inventory management system.
//   `;
  
//       // Encode the subject and body for mailto URL
//       const encodedSubject = encodeURIComponent(subject);
//       const encodedBody = encodeURIComponent(body);
      
//       // Create the mailto URL
//       const mailtoURL = `mailto:hap.662000@gmail.com?subject=${encodedSubject}&body=${encodedBody}`;
      
//       // Open the default mail client
//       window.open(mailtoURL, '_blank');
      
//       return true;
//     } catch (error) {
//       console.error('Failed to open email client:', error);
//       return false;
//     }
//   };

import emailjs from 'emailjs-com';

// Initialize EmailJS with your user ID
// You'll need to sign up at https://www.emailjs.com/ and get these values
const EMAILJS_USER_ID = 'q5vjUQufk77io8BGj'; // Replace with your actual EmailJS user ID
const EMAILJS_SERVICE_ID = 'service_dhuomq9'; // Replace with your EmailJS service ID
const EMAILJS_TEMPLATE_ID = 'template_bgowwsm'; // Replace with your template ID

// Initialize EmailJS
emailjs.init(EMAILJS_USER_ID);

/**
 * Send an email notification about equipment transfer
 * @param {Object} transferDetails - Details about the transfer
 * @param {string} transferDetails.fromSite - Source site name
 * @param {string} transferDetails.toSite - Destination site name
 * @param {Object} transferDetails.equipment - Equipment being transferred
 * @param {string} transferDetails.equipment.name - Equipment name
 * @param {string} transferDetails.equipment.id - Equipment ID
 * @param {number} transferDetails.quantity - Quantity transferred
 * @param {string} transferDetails.transactionId - Transaction ID
 * @param {Array<string>} recipients - Array of recipient email addresses
 * @returns {Promise} - Promise resolving to the result of the email send operation
 */
export const sendTransferNotification = async (transferDetails, recipients) => {
    try {
      const { fromSite, toSite, equipment, quantity, transactionId } = transferDetails;
  
      // Common email content
      const baseParams = {
        from_email: 'noreply@syneur.ai',
        subject: `Equipment Transfer Notification: ${fromSite} → ${toSite}`,
        from_site: fromSite,
        to_site: toSite,
        equipment_name: equipment.name,
        equipment_id: equipment.id,
        quantity: quantity,
        transaction_id: transactionId,
        transfer_date: new Date().toLocaleString(),
      };
  
      const results = [];
  
      // Send email to each recipient separately
      for (const recipient of recipients) {
        const emailParams = {
          ...baseParams,
          to_email: recipient,
        };
  
        const response = await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          emailParams
        );
  
        console.log(`Email sent to: ${recipient}`, response);
        results.push({ recipient, status: 'sent', response });
      }
  
      return results;
    } catch (error) {
      console.error('Error sending email notification:', error);
      throw error;
    }
  };
  

/**
 * Get site manager email from the site name
 * @param {Object} userData - User data from Firebase
 * @param {string} siteName - Name of the site
 * @returns {string|null} - Email of the site manager or null if not found
 */
export const getSiteManagerEmail = (userData, siteName) => {
  if (!userData || !siteName) return null;

  // Find the user who is manager for this site
  for (const userId in userData) {
    const user = userData[userId];
    // Check if user has Sites property and if the site is in it
    if (user.Sites && user.Sites[siteName] && user.Email) {
      return user.Email;
    }
  }
  
  return null;
};