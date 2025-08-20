const nodemailer = require('nodemailer');

// Check if email password is configured
if (!process.env.EMAIL_PASSWORD) {
  console.warn('⚠️  EMAIL_PASSWORD environment variable is not set. Email functionality will be disabled.');
}

// Create transporter for Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'deepakkumawat1751@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'dummy_password' // Fallback to prevent crashes
  }
});

// Function to send welcome email for new user registration
const sendWelcomeEmailForUserRegistration = async (userEmail, userName, password, brandName = "EduV") => {
  try {
    // Check if email is properly configured
    if (!process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'dummy_password') {
      console.log('📧 Email not sent: EMAIL_PASSWORD not configured');
      return false;
    }

    console.log(`Email function received (User Registration): userEmail=${userEmail}, userName=${userName}, brandName=${brandName}`);

    const mailOptions = {
      from: 'deepakkumawat1751@gmail.com',
      to: userEmail,
      subject: `Welcome to ${brandName} - Your Account Details`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2c3e50; margin: 0; font-size: 28px;">Welcome to ${brandName}!</h1>
              <p style="color: #7f8c8d; margin: 10px 0 0 0; font-size: 16px;">Your Journey Starts Here</p>
            </div>
            
            <div style="margin-bottom: 25px;">
              <h2 style="color: #34495e; font-size: 20px; margin-bottom: 15px;">Hello ${userName},</h2>
              <p style="color: #2c3e50; line-height: 1.6; font-size: 16px;">
                Welcome to ${brandName}! We're excited to have you as part of our community. 
                Your account has been successfully created and you can now access our platform.
              </p>
            </div>
            
            <div style="background-color: #ecf0f1; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
              <h3 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">Your Login Credentials:</h3>
              <div style="margin-bottom: 10px;">
                <strong style="color: #34495e;">Email:</strong> 
                <span style="color: #2c3e50;">${userEmail}</span>
              </div>
              <div style="margin-bottom: 10px;">
                <strong style="color: #34495e;">Password:</strong> 
                <span style="color: #2c3e50;">${password}</span>
              </div>
            </div>
            
            <div style="text-align: center; margin-bottom: 25px;">
              <a href="http://localhost:3000/login" 
                 style="background-color: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                Login to Your Account
              </a>
            </div>
            
            <div style="border-top: 1px solid #ecf0f1; padding-top: 20px;">
              <p style="color: #7f8c8d; font-size: 14px; margin: 0;">
                <strong>Important:</strong> Please keep your login credentials safe and don't share them with anyone.
              </p>
              <p style="color: #7f8c8d; font-size: 14px; margin: 10px 0 0 0;">
                If you have any questions or need assistance, please don't hesitate to contact our support team.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ecf0f1;">
              <p style="color: #7f8c8d; font-size: 12px; margin: 0;">
                Best regards,<br>
                <strong>The ${brandName} Team</strong>
              </p>
            </div>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email (User Registration):', error.message);
    return false;
  }
};

// Function to send welcome email for new student registration
const sendWelcomeEmailForStudentRegistration = async (studentEmail, studentName, password, brandName = "EduVeritas") => {
  try {
    // Check if email is properly configured
    if (!process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'dummy_password') {
      console.log('📧 Email not sent: EMAIL_PASSWORD not configured');
      return false;
    }

    console.log(`Email function received (Student Registration): studentEmail=${studentEmail}, studentName=${studentName}, brandName=${brandName}`);

    const mailOptions = {
      from: 'deepakkumawat1751@gmail.com',
      to: studentEmail,
      subject: `Welcome to ${brandName} - Your Student Account Details`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2c3e50; margin: 0; font-size: 28px;">Welcome to ${brandName}!</h1>
              <p style="color: #7f8c8d; margin: 10px 0 0 0; font-size: 16px;">Your Educational Journey Starts Here</p>
            </div>
            
            <div style="margin-bottom: 25px;">
              <h2 style="color: #34495e; font-size: 20px; margin-bottom: 15px;">Hello ${studentName},</h2>
              <p style="color: #2c3e50; line-height: 1.6; font-size: 16px;">
                Welcome to ${brandName}! We're excited to have you as part of our learning community. 
                Your account has been successfully created and you can now access our platform.
              </p>
            </div>
            
            <div style="background-color: #ecf0f1; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
              <h3 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">Your Login Credentials:</h3>
              <div style="margin-bottom: 10px;">
                <strong style="color: #34495e;">Email:</strong> 
                <span style="color: #2c3e50;">${studentEmail}</span>
              </div>
              <div style="margin-bottom: 10px;">
                <strong style="color: #34495e;">Password:</strong> 
                <span style="color: #2c3e50;">${password}</span>
              </div>
            </div>
            
            <div style="text-align: center; margin-bottom: 25px;">
              <a href="http://localhost:3000/login" 
                 style="background-color: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                Login to Your Account
              </a>
            </div>
            
            <div style="border-top: 1px solid #ecf0f1; padding-top: 20px;">
              <p style="color: #7f8c8d; font-size: 14px; margin: 0;">
                <strong>Important:</strong> Please keep your login credentials safe and don't share them with anyone.
              </p>
              <p style="color: #7f8c8d; font-size: 14px; margin: 10px 0 0 0;">
                If you have any questions or need assistance, please don't hesitate to contact our support team.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ecf0f1;">
              <p style="color: #7f8c8d; font-size: 12px; margin: 0;">
                Best regards,<br>
                <strong>The ${brandName} Team</strong>
              </p>
            </div>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email (Student Registration):', error.message);
    return false;
  }
};

// Function to send email for user profile updates
const sendUserUpdateEmail = async (userEmail, userName, updatedFields, brandName = "EduV") => {
  try {
    if (!process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'dummy_password') {
      console.log('📧 Email not sent: EMAIL_PASSWORD not configured');
      return false;
    }

    console.log(`Email function received (User Update): userEmail=${userEmail}, userName=${userName}, updatedFields=${JSON.stringify(updatedFields)}, brandName=${brandName}`);

    const updatedFieldsHtml = Object.entries(updatedFields)
      .map(([key, value]) => `<li style="margin-bottom: 5px;"><strong style="color: #34495e;">${key}:</strong> <span style="color: #2c3e50;">${value}</span></li>`)
      .join('');

    const mailOptions = {
      from: 'deepakkumawat1751@gmail.com',
      to: userEmail,
      subject: `Your ${brandName} Profile Has Been Updated`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2c3e50; margin: 0; font-size: 28px;">Your ${brandName} Profile Update</h1>
              <p style="color: #7f8c8d; margin: 10px 0 0 0; font-size: 16px;">Important Information Regarding Your Account</p>
            </div>
            
            <div style="margin-bottom: 25px;">
              <h2 style="color: #34495e; font-size: 20px; margin-bottom: 15px;">Hello ${userName},</h2>
              <p style="color: #2c3e50; line-height: 1.6; font-size: 16px;">
                This email confirms that your profile on ${brandName} has been updated.
                Below are the details of the changes made:
              </p>
            </div>
            
            <div style="background-color: #ecf0f1; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
              <h3 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">Updated Fields:</h3>
              <ul style="list-style: none; padding: 0; margin: 0;">
                ${updatedFieldsHtml}
              </ul>
            </div>
            
            <div style="text-align: center; margin-bottom: 25px;">
              <a href="http://localhost:3000/profile" 
                 style="background-color: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                View Your Profile
              </a>
            </div>
            
            <div style="border-top: 1px solid #ecf0f1; padding-top: 20px;">
              <p style="color: #7f8c8d; font-size: 14px; margin: 0;">
                If you did not make these changes, please contact our support team immediately.
              </p>
              <p style="color: #7f8c8d; font-size: 14px; margin: 10px 0 0 0;">
                Thank you for being a part of the ${brandName} community.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ecf0f1;">
              <p style="color: #7f8c8d; font-size: 12px; margin: 0;">
                Best regards,<br>
                <strong>The ${brandName} Team</strong>
              </p>
            </div>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ User update email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending user update email:', error.message);
    return false;
  }
};

// Function to send email for student profile updates
const sendStudentUpdateEmail = async (studentEmail, studentName, updatedFields, brandName = "EduVeritas") => {
  try {
    if (!process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'dummy_password') {
      console.log('📧 Email not sent: EMAIL_PASSWORD not configured');
      return false;
    }

    console.log(`Email function received (Student Update): studentEmail=${studentEmail}, studentName=${studentName}, updatedFields=${JSON.stringify(updatedFields)}, brandName=${brandName}`);

    const updatedFieldsHtml = Object.entries(updatedFields)
      .map(([key, value]) => `<li style="margin-bottom: 5px;"><strong style="color: #34495e;">${key}:</strong> <span style="color: #2c3e50;">${value}</span></li>`)
      .join('');

    const mailOptions = {
      from: 'deepakkumawat1751@gmail.com',
      to: studentEmail,
      subject: `Your ${brandName} Student Profile Has Been Updated`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2c3e50; margin: 0; font-size: 28px;">Your ${brandName} Student Profile Update</h1>
              <p style="color: #7f8c8d; margin: 10px 0 0 0; font-size: 16px;">Important Information Regarding Your Student Account</p>
            </div>
            
            <div style="margin-bottom: 25px;">
              <h2 style="color: #34495e; font-size: 20px; margin-bottom: 15px;">Hello ${studentName},</h2>
              <p style="color: #2c3e50; line-height: 1.6; font-size: 16px;">
                This email confirms that your student profile on ${brandName} has been updated.
                Below are the details of the changes made:
              </p>
            </div>
            
            <div style="background-color: #ecf0f1; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
              <h3 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">Updated Fields:</h3>
              <ul style="list-style: none; padding: 0; margin: 0;">
                ${updatedFieldsHtml}
              </ul>
            </div>
            
            <div style="text-align: center; margin-bottom: 25px;">
              <a href="http://localhost:3000/student-profile" 
                 style="background-color: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                View Your Student Profile
              </a>
            </div>
            
            <div style="border-top: 1px solid #ecf0f1; padding-top: 20px;">
              <p style="color: #7f8c8d; font-size: 14px; margin: 0;">
                If you did not make these changes, please contact our support team immediately.
              </p>
              <p style="color: #7f8c8d; font-size: 14px; margin: 10px 0 0 0;">
                Thank you for being a part of the ${brandName} community.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ecf0f1;">
              <p style="color: #7f8c8d; font-size: 12px; margin: 0;">
                Best regards,<br>
                <strong>The ${brandName} Team</strong>
              </p>
            </div>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Student update email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending student update email:', error.message);
    return false;
  }
};

// Function to send email for user status updates
const sendUserStatusUpdateEmail = async (userEmail, userName, newStatus, brandName = "EduV") => {
  try {
    if (!process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'dummy_password') {
      console.log('📧 Email not sent: EMAIL_PASSWORD not configured');
      return false;
    }

    console.log(`Email function received (User Status Update): userEmail=${userEmail}, userName=${userName}, newStatus=${newStatus}, brandName=${brandName}`);

    const statusText = newStatus === 'Y' ? 'activated' : 'deactivated';
    const subject = `Your ${brandName} Account Has Been ${statusText.charAt(0).toUpperCase() + statusText.slice(1)}`;
    const message = newStatus === 'Y' 
      ? `Your account on ${brandName} has been successfully activated. You can now log in and access all features.`
      : `Your account on ${brandName} has been deactivated. If you believe this is an error, please contact support.`;

    const mailOptions = {
      from: 'deepakkumawat1751@gmail.com',
      to: userEmail,
      subject: subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2c3e50; margin: 0; font-size: 28px;">Account ${statusText.charAt(0).toUpperCase() + statusText.slice(1)} Notification</h1>
              <p style="color: #7f8c8d; margin: 10px 0 0 0; font-size: 16px;">Important Information Regarding Your ${brandName} Account</p>
            </div>
            
            <div style="margin-bottom: 25px;">
              <h2 style="color: #34495e; font-size: 20px; margin-bottom: 15px;">Hello ${userName},</h2>
              <p style="color: #2c3e50; line-height: 1.6; font-size: 16px;">
                ${message}
              </p>
            </div>
            
            <div style="text-align: center; margin-bottom: 25px;">
              <a href="http://localhost:3000/login" 
                 style="background-color: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                Login to Your Account
              </a>
            </div>
            
            <div style="border-top: 1px solid #ecf0f1; padding-top: 20px;">
              <p style="color: #7f8c8d; font-size: 14px; margin: 0;">
                If you have any questions or need further assistance, please don't hesitate to contact our support team.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ecf0f1;">
              <p style="color: #7f8c8d; font-size: 12px; margin: 0;">
                Best regards,<br>
                <strong>The ${brandName} Team</strong>
              </p>
            </div>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ User status update email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending user status update email:', error.message);
    return false;
  }
};

// Function to send email for user deletion
const sendUserDeletionEmail = async (userEmail, userName, brandName = "EduV") => {
  try {
    if (!process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'dummy_password') {
      console.log('📧 Email not sent: EMAIL_PASSWORD not configured');
      return false;
    }

    console.log(`Email function received (User Deletion): userEmail=${userEmail}, userName=${userName}, brandName=${brandName}`);

    const mailOptions = {
      from: 'deepakkumawat1751@gmail.com',
      to: userEmail,
      subject: `Your ${brandName} Account Has Been Deleted`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2c3e50; margin: 0; font-size: 28px;">Account Deletion Notification</h1>
              <p style="color: #7f8c8d; margin: 10px 0 0 0; font-size: 16px;">Important Information Regarding Your ${brandName} Account</p>
            </div>
            
            <div style="margin-bottom: 25px;">
              <h2 style="color: #34495e; font-size: 20px; margin-bottom: 15px;">Hello ${userName},</h2>
              <p style="color: #2c3e50; line-height: 1.6; font-size: 16px;">
                This is to confirm that your account on ${brandName} has been successfully deleted as per your request or due to administrative action.
                All your data associated with this account has been removed from our systems.
              </p>
              <p style="color: #2c3e50; line-height: 1.6; font-size: 16px;">
                If you believe this was done in error or have any questions, please contact our support team immediately.
              </p>
            </div>
            
            <div style="border-top: 1px solid #ecf0f1; padding-top: 20px;">
              <p style="color: #7f8c8d; font-size: 14px; margin: 0;">
                Thank you for having been a part of the ${brandName} community.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ecf0f1;">
              <p style="color: #7f8c8d; font-size: 12px; margin: 0;">
                Best regards,<br>
                <strong>The ${brandName} Team</strong>
              </p>
            </div>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ User deletion email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending user deletion email:', error.message);
    return false;
  }
};


module.exports = {
  sendWelcomeEmailForUserRegistration,
  sendWelcomeEmailForStudentRegistration,
  sendUserUpdateEmail,
  sendStudentUpdateEmail,
  sendUserStatusUpdateEmail,
  sendUserDeletionEmail
};
